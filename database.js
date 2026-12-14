// ============================================================================
// CAMADA DE DADOS (SUPABASE + FALLBACK LOCALSTORAGE)
// ============================================================================

class DatabaseService {
  constructor() {
    const cfg = window.APP_CONFIG || {};
    this.isSupabase = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
    this.client = this.isSupabase
      ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
      : null;

    this.storageKey = "portal_paa_db_v3";
    this._initLocalSeed();
  }

  _initLocalSeed() {
    if (localStorage.getItem(this.storageKey)) return;

    const admin = window.APP_CONFIG.ADMIN_DEMO;
    const seed = {
      usuarios: [
        {
          id: "usr-1",
          nome: admin.nome,
          cpf: admin.cpf,
          telefone: admin.telefone,
          email: admin.email,
          funcao: admin.funcao,
          role: "admin",
          senha: admin.senha
        }
      ],
      programas: [
        {
          id: "prog-2026",
          nome: "PAA 2026",
          numero_proposta: "02578-DS-05616-2026-5002704",
          teto_geral: 500000,
          teto_produtor: 7500
        }
      ],
      catalogo: [
        { id: "cat-1", programa_id: "prog-2026", nome: "Mandioca Descascada", tipo_producao: "Convencional", preco_kg: 5.50 },
        { id: "cat-2", programa_id: "prog-2026", nome: "Alface Crespa", tipo_producao: "Orgânico", preco_kg: 13.91 },
        { id: "cat-3", programa_id: "prog-2026", nome: "Abóbora Cabotiá", tipo_producao: "Convencional", preco_kg: 4.20 },
        { id: "cat-4", programa_id: "prog-2026", nome: "Tomate Cereja", tipo_producao: "Orgânico", preco_kg: 20.68 }
      ],
      produtores: [
        {
          id: "prod-1",
          programa_id: "prog-2026",
          nome: "Adriana Ventura Gonzales",
          genero: "Feminino",
          tipo_producao: "Orgânico",
          cpf: "009.589.791-70",
          caf: "MS042026.01.004717718CAF",
          inscricao_estadual: "28.883.441-0",
          localidade: "Chác. Das Mansões",
          municipio: "Campo Grande",
          telefone: "99180-2004",
          banco: "Banco do Brasil",
          agencia: "",
          conta: "",
          data_ultima_alteracao: "2026-03-10"
        },
        {
          id: "prod-2",
          programa_id: "prog-2026",
          nome: "João Batista da Silva",
          genero: "Masculino",
          tipo_producao: "Convencional",
          cpf: "123.456.789-00",
          caf: "MS2026001982",
          inscricao_estadual: "28.451.902-1",
          localidade: "Assentamento Conquista",
          municipio: "Campo Grande",
          telefone: "(67) 99123-4567",
          banco: "Banco do Brasil",
          agencia: "1234-5",
          conta: "54321-0",
          data_ultima_alteracao: "2026-03-12"
        }
      ],
      projeto_itens: [
        {
          id: "item-1",
          produtor_id: "prod-1",
          programa_id: "prog-2026",
          produto: "Alface Crespa",
          tipo_producao: "Orgânico",
          preco_unitario: 13.91,
          qtd_contratada: 243.3,
          qtd_entregue: 100,
          periodicidade: "outubro a abril"
        },
        {
          id: "item-2",
          produtor_id: "prod-2",
          programa_id: "prog-2026",
          produto: "Mandioca Descascada",
          tipo_producao: "Convencional",
          preco_unitario: 5.50,
          qtd_contratada: 500,
          qtd_entregue: 200,
          periodicidade: "outubro a abril"
        }
      ],
      entregas: [
        {
          id: "ent-1",
          programa_id: "prog-2026",
          produtor_id: "prod-1",
          item_id: "item-1",
          produto: "Alface Crespa",
          tipo_producao: "Orgânico",
          data_entrega: "2026-04-15",
          qtd_entregue: 100,
          valor_total: 1391.00
        },
        {
          id: "ent-2",
          programa_id: "prog-2026",
          produtor_id: "prod-2",
          item_id: "item-2",
          produto: "Mandioca Descascada",
          tipo_producao: "Convencional",
          data_entrega: "2026-04-18",
          qtd_entregue: 200,
          valor_total: 1100.00
        }
      ]
    };
    localStorage.setItem(this.storageKey, JSON.stringify(seed));
  }

  _getLocal() {
    return JSON.parse(localStorage.getItem(this.storageKey));
  }

  _saveLocal(data) {
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  async login(email, senha) {
    if (this.isSupabase) {
      const { error } = await this.client.auth.signInWithPassword({ email, senha });
      if (error) throw new Error(error.message);
      const { data: perfil } = await this.client
        .from("usuarios_sistema")
        .select("*")
        .eq("email", email)
        .single();
      return perfil || { nome: email, email, role: "admin" };
    }

    const db = this._getLocal();
    const user = db.usuarios.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.senha === senha
    );
    if (!user) throw new Error("E-mail ou senha inválidos, ou usuário não autorizado.");
    return user;
  }

  async listarUsuarios() {
    if (this.isSupabase) {
      const { data, error } = await this.client.from("usuarios_sistema").select("*").order("nome");
      if (error) throw error;
      return data;
    }
    return this._getLocal().usuarios;
  }

  async criarUsuario(novo) {
    if (this.isSupabase) {
      const { error } = await this.client.from("usuarios_sistema").insert([{ ...novo, role: "operador" }]);
      if (error) throw error;
      return;
    }
    const db = this._getLocal();
    if (db.usuarios.some((u) => u.email.toLowerCase() === novo.email.toLowerCase())) {
      throw new Error("Este e-mail já está cadastrado.");
    }
    db.usuarios.push({ id: "usr-" + Date.now(), ...novo, role: "operador", senha: novo.senhaProvisoria });
    this._saveLocal(db);
  }

  async gerarRecuperacaoSenha(email) {
    const usuarios = await this.listarUsuarios();
    const user = usuarios.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error("E-mail não localizado na lista de usuários cadastrados.");

    const novaSenha = "PAA@" + Math.floor(100000 + Math.random() * 900000);

    if (this.isSupabase) {
      await this.client.auth.resetPasswordForEmail(email);
    } else {
      const db = this._getLocal();
      const idx = db.usuarios.findIndex((u) => u.id === user.id);
      if (idx >= 0) db.usuarios[idx].senha = novaSenha;
      this._saveLocal(db);
    }

    return { user, novaSenha };
  }

  async listarProgramas() {
    if (this.isSupabase) {
      const { data, error } = await this.client.from("programas").select("*").order("criado_em");
      if (error) throw error;
      return data;
    }
    return this._getLocal().programas;
  }

  async criarPrograma(prog) {
    if (this.isSupabase) {
      const { data, error } = await this.client.from("programas").insert([prog]).select().single();
      if (error) throw error;
      return data;
    }
    const db = this._getLocal();
    const novo = { id: "prog-" + Date.now(), ...prog };
    db.programas.push(novo);
    this._saveLocal(db);
    return novo;
  }

  async listarCatalogo(programaId) {
    if (this.isSupabase) {
      const { data, error } = await this.client
        .from("catalogo_produtos")
        .select("*")
        .eq("programa_id", programaId)
        .order("nome");
      if (error) throw error;
      return data;
    }
    return this._getLocal().catalogo.filter((c) => c.programa_id === programaId);
  }

  async adicionarCatalogo(item) {
    if (this.isSupabase) {
      const { error } = await this.client.from("catalogo_produtos").insert([item]);
      if (error) throw error;
      return;
    }
    const db = this._getLocal();
    db.catalogo.push({ id: "cat-" + Date.now(), ...item });
    this._saveLocal(db);
  }

  async atualizarCatalogo(id, campos) {
    if (this.isSupabase) {
      const { error } = await this.client.from("catalogo_produtos").update(campos).eq("id", id);
      if (error) throw error;
      return;
    }
    const db = this._getLocal();
    const idx = db.catalogo.findIndex((c) => c.id === id);
    if (idx >= 0) db.catalogo[idx] = { ...db.catalogo[idx], ...campos };
    this._saveLocal(db);
  }

  async removerCatalogo(id) {
    if (this.isSupabase) {
      await this.client.from("catalogo_produtos").delete().eq("id", id);
      return;
    }
    const db = this._getLocal();
    db.catalogo = db.catalogo.filter((c) => c.id !== id);
    this._saveLocal(db);
  }

  async carregarDadosPrograma(programaId) {
    if (this.isSupabase) {
      const [prodRes, itensRes, entRes] = await Promise.all([
        this.client.from("produtores").select("*").eq("programa_id", programaId).order("nome"),
        this.client.from("projeto_itens").select("*").eq("programa_id", programaId),
        this.client.from("entregas").select("*").eq("programa_id", programaId).order("data_entrega")
      ]);
      return {
        produtores: prodRes.data || [],
        itens: itensRes.data || [],
        entregas: entRes.data || []
      };
    }

    const db = this._getLocal();
    return {
      produtores: db.produtores.filter((p) => p.programa_id === programaId),
      itens: db.projeto_itens.filter((i) => i.programa_id === programaId),
      entregas: db.entregas.filter((e) => e.programa_id === programaId)
    };
  }

  async criarProdutor(produtor) {
    if (this.isSupabase) {
      const { error } = await this.client.from("produtores").insert([produtor]);
      if (error) throw error;
      return;
    }
    const db = this._getLocal();
    db.produtores.push({
      id: "prod-" + Date.now(),
      ...produtor,
      data_ultima_alteracao: new Date().toISOString().slice(0, 10)
    });
    this._saveLocal(db);
  }

  async excluirProdutor(produtorId) {
    if (this.isSupabase) {
      await this.client.from("entregas").delete().eq("produtor_id", produtorId);
      await this.client.from("projeto_itens").delete().eq("produtor_id", produtorId);
      const { error } = await this.client.from("produtores").delete().eq("id", produtorId);
      if (error) throw error;
      return;
    }
    const db = this._getLocal();
    db.produtores = db.produtores.filter((p) => p.id !== produtorId);
    db.projeto_itens = db.projeto_itens.filter((i) => i.produtor_id !== produtorId);
    db.entregas = db.entregas.filter((e) => e.produtor_id !== produtorId);
    this._saveLocal(db);
  }

  async adicionarItemProjeto(item) {
    if (this.isSupabase) {
      const { error } = await this.client.from("projeto_itens").insert([{ ...item, qtd_entregue: 0 }]);
      if (error) throw error;
      return;
    }
    const db = this._getLocal();
    db.projeto_itens.push({ id: "item-" + Date.now(), ...item, qtd_entregue: 0 });
    this._saveLocal(db);
  }

  async atualizarItemProjeto(itemId, campos) {
    if (this.isSupabase) {
      const { error } = await this.client.from("projeto_itens").update(campos).eq("id", itemId);
      if (error) throw error;
      return;
    }
    const db = this._getLocal();
    const idx = db.projeto_itens.findIndex((i) => i.id === itemId);
    if (idx >= 0) db.projeto_itens[idx] = { ...db.projeto_itens[idx], ...campos };
    this._saveLocal(db);
  }

  async removerItemProjeto(itemId) {
    if (this.isSupabase) {
      await this.client.from("projeto_itens").delete().eq("id", itemId);
      return;
    }
    const db = this._getLocal();
    db.projeto_itens = db.projeto_itens.filter((i) => i.id !== itemId);
    this._saveLocal(db);
  }

  async registrarEntregas(listaEntregas) {
    for (const ent of listaEntregas) {
      if (this.isSupabase) {
        await this.client.from("entregas").insert([ent]);
        const { data: itemAtual } = await this.client
          .from("projeto_itens")
          .select("qtd_entregue")
          .eq("id", ent.item_id)
          .single();
        await this.client
          .from("projeto_itens")
          .update({ qtd_entregue: Number(itemAtual.qtd_entregue) + Number(ent.qtd_entregue) })
          .eq("id", ent.item_id);
      } else {
        const db = this._getLocal();
        db.entregas.push({ id: "ent-" + Date.now() + Math.random(), ...ent });
        const idx = db.projeto_itens.findIndex((i) => i.id === ent.item_id);
        if (idx >= 0) {
          db.projeto_itens[idx].qtd_entregue =
            Number(db.projeto_itens[idx].qtd_entregue) + Number(ent.qtd_entregue);
        }
        this._saveLocal(db);
      }
    }
  }

  async atualizarEntrega(entregaId, novaData, novaQtd) {
    if (this.isSupabase) {
      const { data: antiga } = await this.client.from("entregas").select("*").eq("id", entregaId).single();
      if (!antiga) return;
      const diff = Number(novaQtd) - Number(antiga.qtd_entregue);
      const { data: itemAtual } = await this.client.from("projeto_itens").select("*").eq("id", antiga.item_id).single();
      const novoValor = Number(novaQtd) * Number(itemAtual.preco_unitario);
      await this.client.from("entregas").update({ data_entrega: novaData, qtd_entregue: Number(novaQtd), valor_total: novoValor }).eq("id", entregaId);
      await this.client.from("projeto_itens").update({ qtd_entregue: Math.max(0, Number(itemAtual.qtd_entregue) + diff) }).eq("id", antiga.item_id);
      return;
    }

    const db = this._getLocal();
    const entIdx = db.entregas.findIndex((e) => e.id === entregaId);
    if (entIdx < 0) return;
    const antiga = db.entregas[entIdx];
    const diff = Number(novaQtd) - Number(antiga.qtd_entregue);
    const itemIdx = db.projeto_itens.findIndex((i) => i.id === antiga.item_id);
    const preco = itemIdx >= 0 ? Number(db.projeto_itens[itemIdx].preco_unitario) : Number(antiga.valor_total) / (Number(antiga.qtd_entregue) || 1);

    db.entregas[entIdx] = {
      ...antiga,
      data_entrega: novaData,
      qtd_entregue: Number(novaQtd),
      valor_total: Number(novaQtd) * preco
    };

    if (itemIdx >= 0) {
      db.projeto_itens[itemIdx].qtd_entregue = Math.max(0, Number(db.projeto_itens[itemIdx].qtd_entregue) + diff);
    }
    this._saveLocal(db);
  }

  async apagarEntrega(entregaId) {
    if (this.isSupabase) {
      const { data: antiga } = await this.client.from("entregas").select("*").eq("id", entregaId).single();
      if (!antiga) return;
      const { data: itemAtual } = await this.client.from("projeto_itens").select("*").eq("id", antiga.item_id).single();
      if (itemAtual) {
        await this.client.from("projeto_itens").update({ qtd_entregue: Math.max(0, Number(itemAtual.qtd_entregue) - Number(antiga.qtd_entregue)) }).eq("id", antiga.item_id);
      }
      await this.client.from("entregas").delete().eq("id", entregaId);
      return;
    }

    const db = this._getLocal();
    const entIdx = db.entregas.findIndex((e) => e.id === entregaId);
    if (entIdx < 0) return;
    const antiga = db.entregas[entIdx];
    const itemIdx = db.projeto_itens.findIndex((i) => i.id === antiga.item_id);
    if (itemIdx >= 0) {
      db.projeto_itens[itemIdx].qtd_entregue = Math.max(0, Number(db.projeto_itens[itemIdx].qtd_entregue) - Number(antiga.qtd_entregue));
    }
    db.entregas.splice(entIdx, 1);
    this._saveLocal(db);
  }
}

window.dbService = new DatabaseService();
