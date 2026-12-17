import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pg from 'pg';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const { Pool } = pg;
const required = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'CORS_ORIGIN'];
for (const key of required) if (!process.env[key]) throw new Error(`Variável obrigatória ausente: ${key}`);
if (process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});
const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN.split(',').map(v => v.trim()), methods: ['GET','POST','PATCH','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }));

const id = prefix => `${prefix}-${randomUUID()}`;
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const publicUser = u => ({ id:u.id, nome:u.nome, cpf:u.cpf, telefone:u.telefone, email:u.email, funcao:u.funcao, role:u.role });
function auth(req,res,next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Sessão inválida ou expirada. Entre novamente.' }); }
}
function admin(req,res,next) { if (req.user?.role !== 'admin') return res.status(403).json({error:'Apenas o administrador pode executar esta operação.'}); next(); }
const query = (sql, params=[]) => pool.query(sql, params);

async function initialize() {
  await query(await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const exists = await query('SELECT id FROM usuarios_sistema WHERE lower(email)=$1', [email]);
  if (!exists.rowCount) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await query('INSERT INTO usuarios_sistema (id,nome,email,role,senha_hash) VALUES ($1,$2,$3,$4,$5)', [id('usr'), process.env.ADMIN_NAME || 'Administrador', email, 'admin', hash]);
    console.log(`Administrador inicial criado: ${email}`);
  }
  const programs = await query('SELECT id FROM programas ORDER BY criado_em LIMIT 1');
  let programId = programs.rows[0]?.id;
  if (!programId) {
    const created = await query('INSERT INTO programas (id,nome,numero_proposta,teto_geral,teto_produtor) VALUES ($1,$2,$3,$4,$5) RETURNING id', [id('prog'), 'PAA 2026', '', 500000, 7500]);
    programId = created.rows[0].id;
  }
  // Popula somente o catálogo de produtos original; não importa produtores ou dados pessoais de demonstração.
  const catalogCount = await query('SELECT COUNT(*)::int AS total FROM catalogo_produtos WHERE programa_id=$1', [programId]);
  if (catalogCount.rows[0].total === 0) {
    const catalog = JSON.parse(await fs.readFile(new URL('./catalogo-inicial.json', import.meta.url), 'utf8'));
    for (const item of catalog) {
      await query('INSERT INTO catalogo_produtos (id,programa_id,nome,tipo_producao,preco_kg) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING', [item.id, programId, item.nome, item.tipo_producao, item.preco_kg]);
    }
    console.log(`Catálogo inicial importado: ${catalog.length} produtos.`);
  }
}

app.get('/api/health', asyncRoute(async (_req,res) => { await query('SELECT 1'); res.json({ok:true,service:'portal-paa-api'}); }));
app.post('/api/auth/login', asyncRoute(async (req,res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const result = await query('SELECT * FROM usuarios_sistema WHERE lower(email)=$1', [email]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.senha_hash))) return res.status(401).json({error:'E-mail ou senha inválidos.'});
  const token = jwt.sign({sub:user.id, role:user.role, email:user.email}, process.env.JWT_SECRET, {expiresIn:'8h'});
  res.json({token,user:publicUser(user)});
}));
app.get('/api/auth/me', auth, asyncRoute(async (req,res) => {
  const r = await query('SELECT * FROM usuarios_sistema WHERE id=$1', [req.user.sub]);
  if (!r.rowCount) return res.status(401).json({error:'Usuário não encontrado.'});
  res.json({user:publicUser(r.rows[0])});
}));

app.get('/api/users', auth, admin, asyncRoute(async (_req,res) => { const r=await query('SELECT * FROM usuarios_sistema ORDER BY nome'); res.json(r.rows.map(publicUser)); }));
app.post('/api/users', auth, admin, asyncRoute(async (req,res) => {
  const {nome,cpf,telefone,email,funcao,senhaProvisoria} = req.body;
  if (![nome,email,senhaProvisoria].every(v => typeof v==='string' && v.trim())) return res.status(400).json({error:'Nome, e-mail e senha inicial são obrigatórios.'});
  if (senhaProvisoria.length < 8) return res.status(400).json({error:'A senha inicial deve ter pelo menos 8 caracteres.'});
  const hash=await bcrypt.hash(senhaProvisoria,12);
  const r=await query('INSERT INTO usuarios_sistema (id,nome,cpf,telefone,email,funcao,role,senha_hash) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',[id('usr'),nome.trim(),cpf||null,telefone||null,email.trim().toLowerCase(),funcao||null,'operador',hash]);
  res.status(201).json(publicUser(r.rows[0]));
}));

app.get('/api/programs', auth, asyncRoute(async (_req,res) => { const r=await query('SELECT * FROM programas ORDER BY criado_em'); res.json(r.rows); }));
app.post('/api/programs', auth, admin, asyncRoute(async (req,res) => {
  const {nome,numero_proposta,teto_geral,teto_produtor}=req.body;
  if (!nome) return res.status(400).json({error:'Nome do programa é obrigatório.'});
  const r=await query('INSERT INTO programas (id,nome,numero_proposta,teto_geral,teto_produtor) VALUES ($1,$2,$3,$4,$5) RETURNING *',[id('prog'),nome,numero_proposta||null,Number(teto_geral)||0,Number(teto_produtor)||0]);
  res.status(201).json(r.rows[0]);
}));
app.get('/api/programs/:programId/catalog', auth, asyncRoute(async (req,res) => { const r=await query('SELECT * FROM catalogo_produtos WHERE programa_id=$1 ORDER BY nome',[req.params.programId]); res.json(r.rows); }));
app.post('/api/catalog', auth, asyncRoute(async (req,res) => { const {programa_id,nome,tipo_producao,preco_kg}=req.body; const r=await query('INSERT INTO catalogo_produtos (id,programa_id,nome,tipo_producao,preco_kg) VALUES ($1,$2,$3,$4,$5) RETURNING *',[id('cat'),programa_id,nome,tipo_producao||'Convencional',Number(preco_kg)||0]); res.status(201).json(r.rows[0]); }));
app.patch('/api/catalog/:id', auth, asyncRoute(async (req,res) => { const fields=['nome','tipo_producao','preco_kg']; const sets=[]; const vals=[]; for(const f of fields) if(req.body[f]!==undefined){vals.push(req.body[f]);sets.push(`${f}=$${vals.length}`)} if(!sets.length)return res.json({ok:true}); vals.push(req.params.id); const r=await query(`UPDATE catalogo_produtos SET ${sets.join(',')} WHERE id=$${vals.length} RETURNING *`,vals); if(!r.rowCount)return res.status(404).json({error:'Produto não encontrado.'}); res.json(r.rows[0]); }));
app.delete('/api/catalog/:id', auth, asyncRoute(async (req,res)=>{await query('DELETE FROM catalogo_produtos WHERE id=$1',[req.params.id]);res.json({ok:true});}));

app.get('/api/programs/:programId/data', auth, asyncRoute(async (req,res)=>{
 const [p,i,e]=await Promise.all([
  query('SELECT * FROM produtores WHERE programa_id=$1 ORDER BY nome',[req.params.programId]),
  query('SELECT * FROM projeto_itens WHERE programa_id=$1',[req.params.programId]),
  query('SELECT * FROM entregas WHERE programa_id=$1 ORDER BY data_entrega',[req.params.programId])
 ]); res.json({produtores:p.rows,itens:i.rows,entregas:e.rows});
}));
app.post('/api/producers', auth, asyncRoute(async (req,res)=>{ const d=req.body; const r=await query(`INSERT INTO produtores (id,programa_id,nome,genero,tipo_producao,cpf,caf,inscricao_estadual,localidade,municipio,telefone,banco,agencia,conta) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,[id('prod'),d.programa_id,d.nome,d.genero||null,d.tipo_producao||null,d.cpf||null,d.caf||null,d.inscricao_estadual||null,d.localidade||null,d.municipio||null,d.telefone||null,d.banco||null,d.agencia||null,d.conta||null]);res.status(201).json(r.rows[0]);}));
app.delete('/api/producers/:id', auth, asyncRoute(async (req,res)=>{await query('DELETE FROM produtores WHERE id=$1',[req.params.id]);res.json({ok:true});}));
app.post('/api/items', auth, asyncRoute(async (req,res)=>{const d=req.body;const r=await query('INSERT INTO projeto_itens (id,produtor_id,programa_id,produto,tipo_producao,preco_unitario,qtd_contratada,qtd_entregue,periodicidade) VALUES ($1,$2,$3,$4,$5,$6,$7,0,$8) RETURNING *',[id('item'),d.produtor_id,d.programa_id,d.produto,d.tipo_producao||null,Number(d.preco_unitario)||0,Number(d.qtd_contratada)||0,d.periodicidade||null]);res.status(201).json(r.rows[0]);}));
app.patch('/api/items/:id', auth, asyncRoute(async (req,res)=>{const allowed=['produto','tipo_producao','preco_unitario','qtd_contratada','qtd_entregue','periodicidade'];const sets=[],vals=[];for(const f of allowed)if(req.body[f]!==undefined){vals.push(req.body[f]);sets.push(`${f}=$${vals.length}`)}if(!sets.length)return res.json({ok:true});vals.push(req.params.id);const r=await query(`UPDATE projeto_itens SET ${sets.join(',')} WHERE id=$${vals.length} RETURNING *`,vals);if(!r.rowCount)return res.status(404).json({error:'Item não encontrado.'});res.json(r.rows[0]);}));
app.delete('/api/items/:id', auth, asyncRoute(async (req,res)=>{await query('DELETE FROM projeto_itens WHERE id=$1',[req.params.id]);res.json({ok:true});}));

app.post('/api/deliveries/batch', auth, asyncRoute(async (req,res)=>{
 const entries=req.body.entries; if(!Array.isArray(entries)||!entries.length)return res.status(400).json({error:'Nenhuma entrega informada.'});
 const client=await pool.connect(); try {await client.query('BEGIN'); const created=[];
  for(const e of entries){const item=await client.query('SELECT * FROM projeto_itens WHERE id=$1 FOR UPDATE',[e.item_id]);if(!item.rowCount)throw new Error('Item do projeto não encontrado.');const it=item.rows[0];const qty=Number(e.qtd_entregue);if(!(qty>0)||Number(it.qtd_entregue)+qty>Number(it.qtd_contratada)+0.001)throw new Error('Quantidade entregue excede o saldo contratado.');const r=await client.query('INSERT INTO entregas (id,programa_id,produtor_id,item_id,produto,tipo_producao,data_entrega,qtd_entregue,valor_total) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',[id('ent'),e.programa_id,e.produtor_id,e.item_id,e.produto,e.tipo_producao||null,e.data_entrega,qty,qty*Number(it.preco_unitario)]);await client.query('UPDATE projeto_itens SET qtd_entregue=qtd_entregue+$1 WHERE id=$2',[qty,e.item_id]);created.push(r.rows[0]);}
  await client.query('COMMIT');res.status(201).json(created);
 } catch(err){await client.query('ROLLBACK');throw err;} finally{client.release();}
}));
app.patch('/api/deliveries/:id', auth, asyncRoute(async (req,res)=>{const {data_entrega,qtd_entregue}=req.body;const qty=Number(qtd_entregue);if(!(qty>0))return res.status(400).json({error:'Quantidade deve ser maior que zero.'});const c=await pool.connect();try{await c.query('BEGIN');const old=await c.query('SELECT * FROM entregas WHERE id=$1 FOR UPDATE',[req.params.id]);if(!old.rowCount){await c.query('ROLLBACK');return res.status(404).json({error:'Entrega não encontrada.'});}const ent=old.rows[0];const itemR=await c.query('SELECT * FROM projeto_itens WHERE id=$1 FOR UPDATE',[ent.item_id]);const item=itemR.rows[0];const nextTotal=Number(item.qtd_entregue)-Number(ent.qtd_entregue)+qty;if(nextTotal>Number(item.qtd_contratada)+0.001)throw new Error('Quantidade ultrapassa o saldo contratado.');const r=await c.query('UPDATE entregas SET data_entrega=$1,qtd_entregue=$2,valor_total=$3 WHERE id=$4 RETURNING *',[data_entrega,qty,qty*Number(item.preco_unitario),req.params.id]);await c.query('UPDATE projeto_itens SET qtd_entregue=$1 WHERE id=$2',[Math.max(0,nextTotal),ent.item_id]);await c.query('COMMIT');res.json(r.rows[0]);}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}));
app.delete('/api/deliveries/:id', auth, asyncRoute(async (req,res)=>{const c=await pool.connect();try{await c.query('BEGIN');const old=await c.query('SELECT * FROM entregas WHERE id=$1 FOR UPDATE',[req.params.id]);if(old.rowCount){const e=old.rows[0];await c.query('UPDATE projeto_itens SET qtd_entregue=GREATEST(0,qtd_entregue-$1) WHERE id=$2',[e.qtd_entregue,e.item_id]);await c.query('DELETE FROM entregas WHERE id=$1',[req.params.id]);}await c.query('COMMIT');res.json({ok:true});}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}));

app.use((err,_req,res,_next)=>{console.error(err);if(err.code==='23505')return res.status(409).json({error:'Já existe um registro com esses dados.'});if(err.code==='23503')return res.status(400).json({error:'Operação não permitida: existem registros relacionados.'});res.status(400).json({error:err.message||'Erro ao processar solicitação.'});});
const port=Number(process.env.PORT)||10000;
initialize().then(()=>app.listen(port,'0.0.0.0',()=>console.log(`API PAA ativa na porta ${port}`))).catch(err=>{console.error('Falha ao iniciar API:',err);process.exit(1);});
