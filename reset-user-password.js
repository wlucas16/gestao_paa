// Uso administrativo local: DATABASE_URL=... node reset-user-password.js email@dominio senhaNova
// Não execute nem publique este script com credenciais em um repositório público.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pg from 'pg';
const { Pool } = pg;
const [email, password] = process.argv.slice(2);
if (!process.env.DATABASE_URL || !email || !password || password.length < 10) {
  console.error('Uso: DATABASE_URL=... node reset-user-password.js email senha-com-10-ou-mais-caracteres');
  process.exit(1);
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false });
try {
  const hash = await bcrypt.hash(password, 12);
  const r = await pool.query('UPDATE usuarios_sistema SET senha_hash=$1 WHERE lower(email)=lower($2) RETURNING email', [hash, email]);
  if (!r.rowCount) throw new Error('Usuário não encontrado.');
  console.log(`Senha redefinida para ${r.rows[0].email}.`);
} finally { await pool.end(); }
