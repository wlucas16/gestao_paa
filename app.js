// ============================================================================
// LÓGICA DE NEGÓCIO, VALIDAÇÕES DE TETO, GRÁFICOS, MENU MOBILE E IMPRESSÃO A4
// ============================================================================

const state = {
  usuario: null,
  programas: [],
  programaAtivo: null,
  catalogo: [],
  produtores: [],
  itens: [],
  entregas: [],
  produtorSelecionadoId: null,
  itemEmAlteracaoId: null,
  alteracaoPendente: false,
  charts: {}
};

const fmtBRL = (v) =>
  Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const fmtKg = (v) =>
  Number(v || 0).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + " kg";

const fmtDataBR = (iso) => {
  if (!iso) return "-";
  const partes = String(iso).slice(0, 10).split("-");
  return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : iso;
};

// Abrevia nomes de produtos nos gráficos consolidados (ex: Mandioca Descascada -> Mand. Desc.)
function abreviarProduto(nome) {
  if (!nome) return "";
  const mapaDireto = {
    "abacate": "Abacate",
    "abacaxi havaí/pérola": "Abac. Havaí/Pérola",
    "abacaxi havai/perola": "Abac. Havaí/Pérola",

    "abóbora cabotiã": "Abób. Cabotiã",
    "abobora cabotia": "Abób. Cabotiá",
    "abóbora moranga": "Abób. Moranga",
    "abobora moranga": "Abób. Moranga",
    "abóbora paulista": "Abób. Paulista",
    "abobora paulista": "Abób. Paulista",
    "abóbora italiana": "Abób. Italiana",
    "abobora italiana": "Abób. Italiana",

    "abobrinha verde brasileira/menina": "Abobr. Verde Bras./Menina",
    "acelga": "Acelga",
    "acerola": "Acerola",
    "agrião": "Agrião",
    "agriao": "Agrião",

    "alface americana/crespa/lisa": "Alf. Amer./Crespa/Lisa",
    "almeirão": "Almeirão",
    "almeirao": "Almeirão",

    "banana da terra": "Ban. da Terra",
    "banana maçã": "Ban. Maçã",
    "banana maca": "Ban. Maçã",
    "banana nanica": "Ban. Nanica",
    "banana prata": "Ban. Prata",

    "batata doce": "Bat. Doce",
    "berinjela": "Berinjela",
    "beterraba": "Beterraba",
    "brócolis": "Brócolis",
    "brocolis": "Brócolis",
    "cará": "Cará",
    "cara": "Cará",
    "caxi": "Caxi",
    "cebola": "Cebola",
    "cebolinha verde": "Cebolinha Verde",
    "cenoura": "Cenoura",
    "chicória": "Chicória",
    "chicoria": "Chicória",
    "chuchu": "Chuchu",
    "coentro": "Coentro",

    "couve-flor": "Couve-Flor",
    "couve flor": "Couve-Flor",
    "couve folha": "Couve Folha",
    "espinafre": "Espinafre",

    "goiaba vermelha/branca": "Goiaba Verm./Branca",
    "inhame": "Inhame",
    "jiló": "Jiló",
    "jilo": "Jiló",

    "laranja lima": "Laranja Lima",
    "laranja pera": "Laranja Pera",
    "limão rosa": "Limão Rosa",
    "limao rosa": "Limão Rosa",
    "limão taiti": "Limão Taiti",
    "limao taiti": "Limão Taiti",

    "mamão formosa": "Mamão Formosa",
    "mamao formosa": "Mamão Formosa",
    "mamão papaia": "Mamão Papaia",
    "mamao papaia": "Mamão Papaia",

    "mandioca raiz em casca": "Mand. Raiz c/Casca",
    "manga haden/tommy": "Manga Haden/Tommy",
    "maracujá": "Maracujá",
    "maracuja": "Maracujá",
    "maxixe": "Maxixe",
    "melancia": "Melancia",
    "melão caipira/espanhol": "Melão Caip./Espanhol",
    "melao caipira/espanhol": "Melão Caip./Espanhol",

    "milho verde em espiga com palha": "Milho Verde c/Palha",
    "pepino comum/japonês": "Pepino Comum/Japonês",
    "pepino comum/japones": "Pepino Comum/Japonês",
    "pimentão verde": "Pimentão Verde",
    "pimentao verde": "Pimentão Verde",
    "quiabo": "Quiabo",
    "rabanete": "Rabanete",
    "repolho roxo": "Repolho Roxo",
    "repolho verde": "Repolho Verde",
    "rúcula": "Rúcula",
    "rucula": "Rúcula",
    "salsa": "Salsa",

    "tangerina morgote/ponkan": "Tangerina Morgote/Ponkan",
    "tomate cereja": "Tom. Cereja",
    "tomate salada": "Tom. Salada",
    "vagem": "Vagem",

    "bebida láctea": "Beb. Láctea",
    "bebida lactea": "Beb. Láctea",
    "bolacha enriquecida": "Bol. Enriquecida",
    "bolacha tipo rosquinha": "Bol. Rosquinha",
    "bolacha de polvilho": "Bol. Polvilho",

    "doce de abóbora": "Doce Abóbora",
    "doce de abobora": "Doce Abóbora",
    "doce de frutas (demais frutas)": "Doce de Frutas",
    "doce de leite": "Doce de Leite",

    "mandioca descascada": "Mand. Desc.",
    "mel de abelha": "Mel de Abelha",

    "pão de hot dog": "Pão Hot Dog",
    "pao de hot dog": "Pão Hot Dog",
    "pão de trigo": "Pão de Trigo",
    "pao de trigo": "Pão de Trigo",
    "pão enriquecido": "Pão Enriquecido",
    "pao enriquecido": "Pão Enriquecido",
    "pão integral": "Pão Integral",
    "pao integral": "Pão Integral",

    "rapadura pura de cana": "Rapadura de Cana"
};
  const chave = nome.trim().toLowerCase();
  if (mapaDireto[chave]) return mapaDireto[chave];
  if (nome.length <= 14) return nome;

  return nome
    .split(/\s+/)
    .map((palavra) => {
      if (palavra.length <= 4) return palavra;
      return palavra.slice(0, 4) + ".";
    })
    .join(" ");
}

document.addEventListener("DOMContentLoaded", () => {
  const badge = document.getElementById("badge-conexao");
  if (window.dbService && window.dbService.isSupabase) {
    badge.textContent = "Conectado ao Supabase";
    badge.className =
      "inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800";
  }

  bindEvents();
});

function alternarMenuMobile(forcarEstado) {
  const menu = document.getElementById("menu-mobile");
  const btn = document.getElementById("btn-menu-mobile");
  const iconOpen = document.getElementById("icone-hamburguer");
  const iconClose = document.getElementById("icone-fechar-menu");
  if (!menu || !btn) return;

  const vaiAbrir =
    typeof forcarEstado === "boolean" ? forcarEstado : menu.classList.contains("hidden");
  menu.classList.toggle("hidden", !vaiAbrir);
  btn.setAttribute("aria-expanded", String(vaiAbrir));
  if (iconOpen) iconOpen.classList.toggle("hidden", vaiAbrir);
  if (iconClose) iconClose.classList.toggle("hidden", !vaiAbrir);
}

function sairDoSistema() {
  alternarMenuMobile(false);
  state.usuario = null;
  state.produtorSelecionadoId = null;
  document.getElementById("app-principal").classList.add("hidden");
  document.getElementById("tela-login").classList.remove("hidden");
}

function bindEvents() {
  // Login & Visitante
  document.getElementById("btn-preencher-demo").addEventListener("click", () => {
    document.getElementById("login-email").value = window.APP_CONFIG.ADMIN_DEMO.email;
    document.getElementById("login-senha").value = window.APP_CONFIG.ADMIN_DEMO.senha;
  });

  document.getElementById("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const email = document.getElementById("login-email").value.trim();
      const senha = document.getElementById("login-senha").value;
      const user = await window.dbService.login(email, senha);
      iniciarSessao(user);
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById("btn-modo-visitante").addEventListener("click", () => {
    iniciarSessao({ nome: "Visitante", role: "visitante" });
  });

  document.querySelectorAll(".btn-sair-acao").forEach((btn) => {
    btn.addEventListener("click", sairDoSistema);
  });

  // Barra do Modo Visitante: Voltar, Incorporar em Site, Imprimir Painel A4
  document.getElementById("btn-visitante-voltar").addEventListener("click", sairDoSistema);

  document.getElementById("btn-visitante-imprimir").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("btn-visitante-incorporar").addEventListener("click", () => {
    const urlAtual = window.location.href.split("#")[0];
    const embedCode = `<iframe src="${urlAtual}" width="100%" height="780" style="border:1px solid #e2e8f0;border-radius:12px;" loading="lazy"></iframe>`;
    document.getElementById("codigo-embed-site").value = embedCode;
    document.getElementById("modal-incorporar").classList.remove("hidden");
  });

  document.getElementById("btn-copiar-embed").addEventListener("click", () => {
    const ta = document.getElementById("codigo-embed-site");
    ta.select();
    navigator.clipboard.writeText(ta.value);
    alert("Código de incorporação copiado!");
  });

  // Menu Sanduíche Mobile / Tablet
  const btnMenuMobile = document.getElementById("btn-menu-mobile");
  if (btnMenuMobile) {
    btnMenuMobile.addEventListener("click", () => alternarMenuMobile());
  }

  const btnNovoProgMobile = document.getElementById("btn-novo-programa-mobile");
  if (btnNovoProgMobile) {
    btnNovoProgMobile.addEventListener("click", () => {
      if (state.usuario?.role === "visitante") return;
      alternarMenuMobile(false);
      document.getElementById("modal-programa").classList.remove("hidden");
    });
  }

  // Recuperação de Senha
  document.getElementById("btn-abrir-recuperar").addEventListener("click", () => {
    document.getElementById("modal-recuperar").classList.remove("hidden");
  });

  document.getElementById("btn-gerar-recuperacao").addEventListener("click", async () => {
    try {
      const email = document.getElementById("rec-email").value.trim();
      const { user, novaSenha } = await window.dbService.gerarRecuperacaoSenha(email);
      const msg =
        `Olá, ${user.nome}!\n\n` +
        `Sua solicitação de recuperação de acesso ao Sistema de Gestão PAA foi atendida.\n\n` +
        `E-mail: ${user.email}\n` +
        `Senha Provisória: ${novaSenha}\n\n` +
        `Acesse o portal e utilize estas credenciais para entrar novamente.`;
      document.getElementById("texto-recuperacao").value = msg;
      document.getElementById("box-texto-recuperacao").classList.remove("hidden");
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById("btn-copiar-recuperacao").addEventListener("click", () => {
    const ta = document.getElementById("texto-recuperacao");
    ta.select();
    navigator.clipboard.writeText(ta.value);
    alert("Texto copiado para a área de transferência!");
  });

  // Navegação por Abas (Desktop e Mobile)
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.usuario?.role === "visitante" && btn.dataset.tab !== "painel") return;
      ativarAba(btn.dataset.tab);
      alternarMenuMobile(false);
    });
  });

  // Programas
  document.getElementById("select-programa").addEventListener("change", async (e) => {
    state.programaAtivo = state.programas.find((p) => p.id === e.target.value);
    state.produtorSelecionadoId = null;
    document.getElementById("ficha-produtor-view").classList.add("hidden");
    document.getElementById("lista-produtores-view").classList.remove("hidden");
    await recarregarTudo();
  });

  document.getElementById("btn-novo-programa").addEventListener("click", () => {
    if (state.usuario?.role === "visitante") return;
    document.getElementById("modal-programa").classList.remove("hidden");
  });

  document.getElementById("form-novo-programa").addEventListener("submit", async (e) => {
    e.preventDefault();
    const novo = await window.dbService.criarPrograma({
      nome: document.getElementById("prog-nome").value.trim(),
      numero_proposta: document.getElementById("prog-proposta").value.trim(),
      teto_geral: Number(document.getElementById("prog-teto-geral").value),
      teto_produtor: Number(document.getElementById("prog-teto-produtor").value)
    });
    e.target.reset();
    fecharModais();
    await carregarProgramas(novo.id);
  });

  // Catálogo
  document.getElementById("form-catalogo").addEventListener("submit", async (e) => {
    e.preventDefault();
    await window.dbService.adicionarCatalogo({
      programa_id: state.programaAtivo.id,
      nome: document.getElementById("cat-nome").value.trim(),
      tipo_producao: document.getElementById("cat-tipo").value,
      preco_kg: Number(document.getElementById("cat-preco").value)
    });
    e.target.reset();
    await recarregarTudo();
  });

  document.getElementById("form-alterar-catalogo").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("edit-cat-id").value;
    await window.dbService.atualizarCatalogo(id, {
      nome: document.getElementById("edit-cat-nome").value.trim(),
      tipo_producao: document.getElementById("edit-cat-tipo").value,
      preco_kg: Number(document.getElementById("edit-cat-preco").value)
    });
    fecharModais();
    await recarregarTudo();
  });

  // Usuários (Admin)
  document.getElementById("form-usuario").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const senhaProvisoria = "PAA@" + Math.floor(1000 + Math.random() * 9000);
      await window.dbService.criarUsuario({
        nome: document.getElementById("usr-nome").value.trim(),
        cpf: document.getElementById("usr-cpf").value.trim(),
        telefone: document.getElementById("usr-telefone").value.trim(),
        email: document.getElementById("usr-email").value.trim(),
        funcao: document.getElementById("usr-funcao").value.trim(),
        senhaProvisoria
      });
      alert(`Usuário cadastrado com sucesso!\nSenha inicial gerada: ${senhaProvisoria}`);
      e.target.reset();
      renderUsuarios();
    } catch (err) {
      alert(err.message);
    }
  });

  // Produtores
  document.getElementById("busca-produtor").addEventListener("input", renderListaProdutores);

  document.getElementById("btn-novo-produtor").addEventListener("click", () => {
    document.getElementById("modal-produtor").classList.remove("hidden");
  });

  document.getElementById("form-novo-produtor").addEventListener("submit", async (e) => {
    e.preventDefault();
    await window.dbService.criarProdutor({
      programa_id: state.programaAtivo.id,
      nome: document.getElementById("p-nome").value.trim(),
      genero: document.getElementById("p-genero").value,
      tipo_producao: document.getElementById("p-tipo-producao").value,
      cpf: document.getElementById("p-cpf").value.trim(),
      caf: document.getElementById("p-caf").value.trim(),
      inscricao_estadual: document.getElementById("p-ie").value.trim(),
      localidade: document.getElementById("p-localidade").value.trim(),
      municipio: document.getElementById("p-municipio").value.trim(),
      telefone: document.getElementById("p-telefone").value.trim(),
      banco: document.getElementById("p-banco").value.trim(),
      agencia: document.getElementById("p-agencia").value.trim(),
      conta: document.getElementById("p-conta").value.trim()
    });
    e.target.reset();
    fecharModais();
    await recarregarTudo();
  });

  // Excluir Produtor (Caixa de diálogo Sim/Não)
  document.getElementById("btn-excluir-produtor").addEventListener("click", () => {
    const prod = state.produtores.find((p) => p.id === state.produtorSelecionadoId);
    if (!prod) return;
    document.getElementById("texto-confirmar-excluir-produtor").textContent =
      `Você tem certeza de excluir o produtor "${prod.nome}"?`;
    document.getElementById("modal-confirmar-excluir-produtor").classList.remove("hidden");
  });

  document.getElementById("btn-nao-excluir-produtor").addEventListener("click", fecharModais);

  document.getElementById("btn-sim-excluir-produtor").addEventListener("click", async () => {
    const prodId = state.produtorSelecionadoId;
    if (!prodId) return;
    await window.dbService.excluirProdutor(prodId);
    state.produtorSelecionadoId = null;
    fecharModais();
    document.getElementById("ficha-produtor-view").classList.add("hidden");
    document.getElementById("lista-produtores-view").classList.remove("hidden");
    await recarregarTudo();
  });

  document.getElementById("btn-voltar-produtores").addEventListener("click", () => {
    state.produtorSelecionadoId = null;
    document.getElementById("ficha-produtor-view").classList.add("hidden");
    document.getElementById("lista-produtores-view").classList.remove("hidden");
  });

  // Modal Alterar Item do Projeto (Aumentar, Zerar ou Excluir)
  document.getElementById("btn-confirmar-aumentar-item").addEventListener("click", async () => {
    const item = state.itens.find((i) => i.id === state.itemEmAlteracaoId);
    if (!item) return;
    const novaQtd = Number(document.getElementById("alterar-item-nova-qtd").value);
    if (!novaQtd || novaQtd <= Number(item.qtd_contratada)) {
      alert(`Informe uma quantidade maior que a atual (${item.qtd_contratada} kg).`);
      return;
    }

    const diffValor = (novaQtd - Number(item.qtd_contratada)) * Number(item.preco_unitario);
    const totalProdutorAtual = state.itens
      .filter((i) => i.produtor_id === item.produtor_id)
      .reduce((acc, i) => acc + i.preco_unitario * i.qtd_contratada, 0);
    const totalGeralAtual = state.itens.reduce(
      (acc, i) => acc + i.preco_unitario * i.qtd_contratada,
      0
    );

    if (totalProdutorAtual + diffValor > state.programaAtivo.teto_produtor + 0.01) {
      alert(`Bloqueado! Ultrapassa o teto individual de ${fmtBRL(state.programaAtivo.teto_produtor)}.`);
      return;
    }
    if (totalGeralAtual + diffValor > state.programaAtivo.teto_geral + 0.01) {
      alert(`Bloqueado! Ultrapassa o teto geral de ${fmtBRL(state.programaAtivo.teto_geral)}.`);
      return;
    }

    await window.dbService.atualizarItemProjeto(item.id, { qtd_contratada: novaQtd });
    state.alteracaoPendente = true;
    fecharModais();
    await recarregarTudo();
  });

  document.getElementById("btn-zerar-item-entregue").addEventListener("click", async () => {
    const item = state.itens.find((i) => i.id === state.itemEmAlteracaoId);
    if (!item) return;
    await window.dbService.atualizarItemProjeto(item.id, {
      qtd_contratada: Number(item.qtd_entregue)
    });
    state.alteracaoPendente = true;
    fecharModais();
    alert("Saldo restante zerado! Quantidade mantida no valor já entregue.");
    await recarregarTudo();
  });

  document.getElementById("btn-excluir-item-sem-entrega").addEventListener("click", async () => {
    const item = state.itens.find((i) => i.id === state.itemEmAlteracaoId);
    if (!item) return;
    await window.dbService.removerItemProjeto(item.id);
    state.alteracaoPendente = true;
    fecharModais();
    await recarregarTudo();
  });

  // Incluir Produto no Projeto
  document.getElementById("btn-abrir-novo-item").addEventListener("click", () => {
    if (!state.catalogo.length) {
      alert("Cadastre primeiro os produtos e preços na aba 'Catálogo (kg)'.");
      return;
    }
    const sel = document.getElementById("item-catalogo-select");
    sel.innerHTML = state.catalogo
      .map(
        (c) =>
          `<option value="${c.id}" data-preco="${c.preco_kg}">${c.nome} [${
            c.tipo_producao || "Convencional"
          }] (${fmtBRL(c.preco_kg)}/kg)</option>`
      )
      .join("");
    atualizarPrecoCatalogoModal();
    document.getElementById("modal-item").classList.remove("hidden");
  });

  document
    .getElementById("item-catalogo-select")
    .addEventListener("change", atualizarPrecoCatalogoModal);
  document.getElementById("item-qtd").addEventListener("input", atualizarPrecoCatalogoModal);

  document.getElementById("form-novo-item").addEventListener("submit", async (e) => {
    e.preventDefault();
    const sel = document.getElementById("item-catalogo-select");
    const catItem = state.catalogo.find((c) => c.id === sel.value);
    const qtd = Number(document.getElementById("item-qtd").value);
    const valorNovo = catItem.preco_kg * qtd;

    const totalProdutorAtual = state.itens
      .filter((i) => i.produtor_id === state.produtorSelecionadoId)
      .reduce((acc, i) => acc + i.preco_unitario * i.qtd_contratada, 0);

    const totalGeralAtual = state.itens.reduce(
      (acc, i) => acc + i.preco_unitario * i.qtd_contratada,
      0
    );

    if (totalProdutorAtual + valorNovo > state.programaAtivo.teto_produtor + 0.01) {
      alert(
        `Bloqueado! Este item ultrapassa o teto individual de ${fmtBRL(
          state.programaAtivo.teto_produtor
        )} do produtor.`
      );
      return;
    }
    if (totalGeralAtual + valorNovo > state.programaAtivo.teto_geral + 0.01) {
      alert(
        `Bloqueado! Este item ultrapassa o teto geral de ${fmtBRL(
          state.programaAtivo.teto_geral
        )} do programa.`
      );
      return;
    }

    await window.dbService.adicionarItemProjeto({
      produtor_id: state.produtorSelecionadoId,
      programa_id: state.programaAtivo.id,
      produto: catItem.nome,
      tipo_producao: catItem.tipo_producao || "Convencional",
      preco_unitario: catItem.preco_kg,
      qtd_contratada: qtd,
      periodicidade:
        document.getElementById("item-periodicidade").value.trim() || "outubro a abril"
    });

    state.alteracaoPendente = true;
    e.target.reset();
    fecharModais();
    await recarregarTudo();
  });

  // Registrar Entrega
  document.getElementById("btn-abrir-entrega").addEventListener("click", () => {
    const itensProd = state.itens.filter((i) => i.produtor_id === state.produtorSelecionadoId);
    document.getElementById("entrega-data").value = new Date().toISOString().slice(0, 10);
    const container = document.getElementById("lista-itens-entrega");

    container.innerHTML = itensProd
      .map((item) => {
        const saldo = Math.max(0, item.qtd_contratada - item.qtd_entregue);
        return `
          <div class="flex items-center justify-between gap-3 border border-slate-200 rounded-lg p-2.5 text-sm">
            <div>
              <p class="font-semibold">${item.produto} <span class="text-xs font-normal text-slate-500">(${
                item.tipo_producao || "Convencional"
              })</span></p>
              <p class="text-xs text-slate-500">Saldo disponível: ${fmtKg(saldo)}</p>
            </div>
            <input type="number" step="0.01" min="0" max="${saldo}" data-item-id="${
          item.id
        }" placeholder="0,00 kg"
              ${saldo <= 0 ? "disabled" : ""}
              class="input-qtd-entrega w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-right text-sm" />
          </div>
        `;
      })
      .join("");

    document.getElementById("modal-entrega").classList.remove("hidden");
  });

  document.getElementById("form-entrega").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dataEntrega = document.getElementById("entrega-data").value;
    const inputs = document.querySelectorAll(".input-qtd-entrega");
    const registros = [];

    for (const inp of inputs) {
      const qtd = Number(inp.value);
      if (qtd > 0) {
        const item = state.itens.find((i) => i.id === inp.dataset.itemId);
        const saldo = item.qtd_contratada - item.qtd_entregue;
        if (qtd > saldo + 0.001) {
          alert(
            `Quantidade de ${item.produto} excede o saldo disponível (${fmtKg(saldo)}).`
          );
          return;
        }
        registros.push({
          programa_id: state.programaAtivo.id,
          produtor_id: state.produtorSelecionadoId,
          item_id: item.id,
          produto: item.produto,
          tipo_producao: item.tipo_producao || "Convencional",
          data_entrega: dataEntrega,
          qtd_entregue: qtd,
          valor_total: qtd * item.preco_unitario
        });
      }
    }

    if (!registros.length) {
      alert("Informe ao menos uma quantidade entregue.");
      return;
    }

    await window.dbService.registrarEntregas(registros);
    fecharModais();
    await recarregarTudo();
  });

  // Alterar Entrega do Histórico
  document.getElementById("form-alterar-entrega").addEventListener("submit", async (e) => {
    e.preventDefault();
    const entregaId = document.getElementById("edit-ent-id").value;
    const novaData = document.getElementById("edit-ent-data").value;
    const novaQtd = Number(document.getElementById("edit-ent-qtd").value);

    const ent = state.entregas.find((x) => x.id === entregaId);
    if (!ent) return;
    const item = state.itens.find((i) => i.id === ent.item_id);
    if (item) {
      const maxPermitido = Number(item.qtd_contratada) - (Number(item.qtd_entregue) - Number(ent.qtd_entregue));
      if (novaQtd > maxPermitido + 0.001) {
        alert(`Quantidade excede o limite contratado disponível (${fmtKg(maxPermitido)}).`);
        return;
      }
    }

    await window.dbService.atualizarEntrega(entregaId, novaData, novaQtd);
    fecharModais();
    await recarregarTudo();
  });

  // NF Produtor [Mês]
  document.getElementById("btn-abrir-nf-mes").addEventListener("click", abrirJanelaNfMes);
  document.getElementById("btn-nf-fechar").addEventListener("click", fecharModais);
  document.getElementById("btn-nf-imprimir").addEventListener("click", () => {
    document.body.classList.add("printing-nf");
    window.print();
    setTimeout(() => document.body.classList.remove("printing-nf"), 300);
  });

  // Salvar Alterações e Imprimir A4
  document.getElementById("btn-salvar-alteracoes").addEventListener("click", () => {
    state.alteracaoPendente = false;
    document.getElementById("banner-alteracao").classList.add("hidden");
    alert("Alterações do projeto salvas e consolidadas com sucesso!");
  });

  const dispararImpressao = () => {
    const hoje = new Date().toLocaleDateString("pt-BR");
    const prod = state.produtores.find((p) => p.id === state.produtorSelecionadoId);
    if (!prod) return;

    document.getElementById("print-numero-proposta").textContent =
      state.programaAtivo.numero_proposta || "-";
    document.getElementById("print-1-proponente").textContent = prod.nome || "-";
    document.getElementById("print-2-cpf").textContent = prod.cpf || "-";
    document.getElementById("print-3-localizacao").textContent = prod.localidade || "-";
    document.getElementById("print-4-municipio").textContent = prod.municipio || "-";
    document.getElementById("print-5-caf").textContent = prod.caf || "-";
    document.getElementById("print-6-ie").textContent = prod.inscricao_estadual || "-";
    document.getElementById("print-7-telefone").textContent = prod.telefone || "-";
    document.getElementById("print-8-banco").textContent = prod.banco || "-";
    document.getElementById("print-9-agencia").textContent = prod.agencia || "-";
    document.getElementById("print-10-conta").textContent = prod.conta || "-";

    document.getElementById("print-data-assinatura").textContent = hoje;
    document.getElementById("print-nome-produtor").textContent = prod.nome;
    document.getElementById("print-cpf-produtor").textContent = prod.cpf;
    window.print();
  };

  document.getElementById("btn-imprimir-projeto").addEventListener("click", dispararImpressao);
  document
    .getElementById("btn-imprimir-pos-alteracao")
    .addEventListener("click", dispararImpressao);

  // Fechar modais
  document
    .querySelectorAll(".fechar-modal")
    .forEach((b) => b.addEventListener("click", fecharModais));
}

function fecharModais() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  document.body.classList.remove("printing-nf");
}

function atualizarPrecoCatalogoModal() {
  const sel = document.getElementById("item-catalogo-select");
  const opt = sel.options[sel.selectedIndex];
  const preco = Number(opt?.dataset?.preco || 0);
  const qtd = Number(document.getElementById("item-qtd").value || 0);
  document.getElementById("item-preco").value = preco.toFixed(2);
  document.getElementById("item-preview-total").textContent = `Subtotal do item: ${fmtBRL(
    preco * qtd
  )}`;
}

async function iniciarSessao(usuario) {
  state.usuario = usuario;
  alternarMenuMobile(false);
  document.getElementById("tela-login").classList.add("hidden");
  document.getElementById("app-principal").classList.remove("hidden");

  const labelSessao = `${usuario.nome} (${usuario.role.toUpperCase()})`;
  document.getElementById("usuario-logado-info").textContent = labelSessao;
  const infoMobile = document.getElementById("usuario-logado-info-mobile");
  if (infoMobile) infoMobile.textContent = labelSessao;

  const isVisitante = usuario.role === "visitante";
  const isAdmin = usuario.role === "admin";

  document.getElementById("barra-acoes-visitante").classList.toggle("hidden", !isVisitante);
  document.querySelectorAll(".auth-only").forEach((el) => el.classList.toggle("hidden", isVisitante));
  document.querySelectorAll(".admin-only").forEach((el) => el.classList.toggle("hidden", !isAdmin || isVisitante));

  await carregarProgramas();
  ativarAba("painel");
}

function ativarAba(nomeAba) {
  const destino = state.usuario?.role === "visitante" ? "painel" : nomeAba;
  ["painel", "produtores", "catalogo", "usuarios"].forEach((tab) => {
    document.getElementById(`tab-${tab}`).classList.toggle("hidden", tab !== destino);
  });

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const ativa = btn.dataset.tab === destino;
    btn.classList.toggle("bg-teal-900", ativa);
    btn.classList.toggle("font-semibold", ativa);
  });

  if (destino === "usuarios") renderUsuarios();
}

async function carregarProgramas(selecionarId) {
  state.programas = await window.dbService.listarProgramas();
  const sel = document.getElementById("select-programa");
  sel.innerHTML = state.programas
    .map((p) => `<option value="${p.id}">${p.nome}</option>`)
    .join("");
  state.programaAtivo =
    state.programas.find((p) => p.id === selecionarId) || state.programas[0];
  sel.value = state.programaAtivo.id;
  await recarregarTudo();
}

async function recarregarTudo() {
  const prog = state.programaAtivo;
  state.catalogo = await window.dbService.listarCatalogo(prog.id);
  const dados = await window.dbService.carregarDadosPrograma(prog.id);
  state.produtores = dados.produtores;
  state.itens = dados.itens;
  state.entregas = dados.entregas;

  renderPainelGeral();
  renderCatalogo();
  renderListaProdutores();
  if (state.produtorSelecionadoId) abrirFichaProdutor(state.produtorSelecionadoId);
}

function renderPainelGeral() {
  const prog = state.programaAtivo;
  document.getElementById(
    "titulo-programa-ativo"
  ).textContent = `Painel Consolidado — ${prog.nome}`;
  document.getElementById("subtitulo-programa-ativo").textContent = `Proposta nº ${
    prog.numero_proposta || "-"
  } • Acompanhamento físico e financeiro em quilogramas (kg)`;
  document.getElementById(
    "info-tetos-programa"
  ).textContent = `Teto Geral: ${fmtBRL(prog.teto_geral)} | Teto Individual: ${fmtBRL(
    prog.teto_produtor
  )}`;

  const totalPesoEntregue = state.entregas.reduce(
    (acc, e) => acc + Number(e.qtd_entregue),
    0
  );
  const totalContratadoR$ = state.itens.reduce(
    (acc, i) => acc + i.preco_unitario * i.qtd_contratada,
    0
  );

  document.getElementById("kpi-produtores").textContent = state.produtores.length;
  document.getElementById("kpi-produtos").textContent = state.catalogo.length;
  document.getElementById("kpi-entregas").textContent = state.entregas.length;
  document.getElementById("kpi-peso-total").textContent = fmtKg(totalPesoEntregue);

  const pct = Math.min(100, (totalContratadoR$ / prog.teto_geral) * 100);
  document.getElementById("texto-financeiro-geral").textContent = `${fmtBRL(
    totalContratadoR$
  )} / ${fmtBRL(prog.teto_geral)} (${pct.toFixed(1)}%)`;
  document.getElementById("barra-financeiro-geral").style.width = `${pct}%`;

  // 1. Gráfico Geral: Produtos Solicitados (kg) com nomes abreviados
  const porProduto = {};
  state.itens.forEach((i) => {
    const label = abreviarProduto(i.produto);
    porProduto[label] = (porProduto[label] || 0) + Number(i.qtd_contratada);
  });
  renderChart(
    "chart-geral-produtos",
    "bar",
    Object.keys(porProduto),
    Object.values(porProduto),
    "Quantidade Contratada (kg)",
    "#0f766e"
  );

  // 2. Gráfico Geral: Evolução Mensal (kg)
  const porMes = {};
  state.entregas.forEach((e) => {
    const mes = e.data_entrega.slice(0, 7);
    porMes[mes] = (porMes[mes] || 0) + Number(e.qtd_entregue);
  });
  const mesesOrdenados = Object.keys(porMes).sort();
  renderChart(
    "chart-geral-mensal",
    "line",
    mesesOrdenados,
    mesesOrdenados.map((m) => porMes[m]),
    "Peso Entregue por Mês (kg)",
    "#059669"
  );

  // 3. Gráfico Geral: Comunidades (peso entregue em kg por localidade)
  const mapaProdComunidade = {};
  const porComunidade = {};
  state.produtores.forEach((p) => {
    const com = p.localidade || "Não informada";
    mapaProdComunidade[p.id] = com;
    if (!(com in porComunidade)) porComunidade[com] = 0;
  });
  state.entregas.forEach((e) => {
    const com = mapaProdComunidade[e.produtor_id] || "Não informada";
    porComunidade[com] = (porComunidade[com] || 0) + Number(e.qtd_entregue);
  });
  renderChart(
    "chart-geral-comunidades",
    "bar",
    Object.keys(porComunidade),
    Object.values(porComunidade),
    "Peso Entregue por Comunidade (kg)",
    "#0284c7"
  );

  // 4. Gráfico Geral: Gênero (Masculino e Feminino)
  const contGenero = { Masculino: 0, Feminino: 0 };
  state.produtores.forEach((p) => {
    const g = p.genero === "Feminino" ? "Feminino" : "Masculino";
    contGenero[g] = (contGenero[g] || 0) + 1;
  });
  renderChart(
    "chart-geral-genero",
    "doughnut",
    ["Masculino", "Feminino"],
    [contGenero.Masculino, contGenero.Feminino],
    "Produtores por Gênero",
    ["#0284c7", "#db2777"]
  );

  // 5. Gráfico Geral: Orgânico vs. Convencional (kg e valor em R$ discriminados)
  const resumoTipo = {
    Convencional: { kg: 0, valor: 0 },
    "Orgânico": { kg: 0, valor: 0 }
  };
  state.itens.forEach((i) => {
    const tipo = i.tipo_producao === "Orgânico" ? "Orgânico" : "Convencional";
    resumoTipo[tipo].kg += Number(i.qtd_contratada);
    resumoTipo[tipo].valor += Number(i.qtd_contratada) * Number(i.preco_unitario);
  });

  const ctxOrg = document.getElementById("chart-geral-organico");
  if (ctxOrg) {
    if (state.charts["chart-geral-organico"]) state.charts["chart-geral-organico"].destroy();
    state.charts["chart-geral-organico"] = new Chart(ctxOrg, {
      type: "bar",
      data: {
        labels: ["Convencional", "Orgânico"],
        datasets: [
          {
            label: "Quantidade Total (kg)",
            data: [resumoTipo["Convencional"].kg, resumoTipo["Orgânico"].kg],
            backgroundColor: "#0f766e"
          },
          {
            label: "Valor Total (R$)",
            data: [resumoTipo["Convencional"].valor, resumoTipo["Orgânico"].valor],
            backgroundColor: "#d97706"
          }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
}

function renderListaProdutores() {
  const termo = document.getElementById("busca-produtor").value.toLowerCase();
  const filtrados = state.produtores.filter(
    (p) =>
      p.nome.toLowerCase().includes(termo) ||
      (p.cpf && p.cpf.includes(termo)) ||
      (p.localidade && p.localidade.toLowerCase().includes(termo))
  );

  const grid = document.getElementById("grid-botoes-produtores");
  grid.innerHTML = filtrados
    .map((p) => {
      const itensP = state.itens.filter((i) => i.produtor_id === p.id);
      const valContrato = itensP.reduce(
        (acc, i) => acc + i.preco_unitario * i.qtd_contratada,
        0
      );
      const valEntregue = itensP.reduce(
        (acc, i) => acc + i.preco_unitario * i.qtd_entregue,
        0
      );
      const pct = valContrato > 0 ? ((valEntregue / valContrato) * 100).toFixed(0) : 0;
      const tipoBadge =
        p.tipo_producao === "Orgânico"
          ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Orgânico</span>`
          : `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Convencional</span>`;

      return `
        <button type="button" onclick="abrirFichaProdutor('${p.id}')"
          class="card-panel p-4 text-left hover:border-teal-600 transition space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <p class="font-bold text-slate-900 truncate">${p.nome}</p>
            ${tipoBadge}
          </div>
          <p class="text-xs text-slate-500 truncate">${p.localidade || "-"} • ${
        p.genero || "-"
      }</p>
          <div class="flex justify-between text-xs pt-1 border-t border-slate-100">
            <span class="font-medium text-slate-700">${fmtBRL(valContrato)}</span>
            <span class="font-bold text-teal-700">${pct}% entregue</span>
          </div>
        </button>
      `;
    })
    .join("");
}

window.abrirFichaProdutor = function (produtorId) {
  state.produtorSelecionadoId = produtorId;
  const prod = state.produtores.find((p) => p.id === produtorId);
  if (!prod) return;

  document.getElementById("lista-produtores-view").classList.add("hidden");
  document.getElementById("ficha-produtor-view").classList.remove("hidden");
  document
    .getElementById("banner-alteracao")
    .classList.toggle("hidden", !state.alteracaoPendente);

  const tipoProd = prod.tipo_producao === "Orgânico" ? "Orgânico" : "Convencional";
  const tagEl = document.getElementById("ficha-tag-producao");
  tagEl.textContent = tipoProd;
  tagEl.className =
    tipoProd === "Orgânico"
      ? "text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800"
      : "text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700";

  document.getElementById("ficha-genero-badge").textContent = prod.genero || "-";
  document.getElementById("ficha-nome").textContent = prod.nome;
  document.getElementById("ficha-programa-label").textContent = state.programaAtivo.nome;
  document.getElementById("ficha-proposta-label").textContent = `Proposta nº ${
    state.programaAtivo.numero_proposta || "-"
  }`;
  document.getElementById(
    "ficha-data-alteracao"
  ).textContent = `Atualizado em: ${fmtDataBR(
    prod.data_ultima_alteracao || new Date()
  )}`;

  document.getElementById("ficha-cpf").textContent = prod.cpf || "-";
  document.getElementById("ficha-caf").textContent = prod.caf || "-";
  document.getElementById("ficha-ie").textContent = prod.inscricao_estadual || "-";
  document.getElementById("ficha-telefone").textContent = prod.telefone || "-";
  document.getElementById("ficha-localidade").textContent = prod.localidade || "-";
  document.getElementById("ficha-municipio").textContent = prod.municipio || "-";
  document.getElementById("ficha-banco").textContent = `${prod.banco || "-"} / Ag: ${
    prod.agencia || "-"
  }`;
  document.getElementById("ficha-conta").textContent = prod.conta || "-";

  const itensP = state.itens.filter((i) => i.produtor_id === prod.id);
  const valContrato = itensP.reduce(
    (acc, i) => acc + i.preco_unitario * i.qtd_contratada,
    0
  );
  const valEntregue = itensP.reduce(
    (acc, i) => acc + i.preco_unitario * i.qtd_entregue,
    0
  );
  const pct = valContrato > 0 ? ((valEntregue / valContrato) * 100).toFixed(1) : "0.0";

  document.getElementById("ficha-resumo-teto").textContent = `${fmtBRL(
    valContrato
  )} / ${fmtBRL(state.programaAtivo.teto_produtor)}`;
  document.getElementById("ficha-resumo-entregue").textContent = fmtBRL(valEntregue);
  document.getElementById("ficha-resumo-percentual").textContent = `${pct}%`;
  document.getElementById("ficha-tabela-total").textContent = fmtBRL(valContrato);

  const tbody = document.getElementById("tabela-itens-produtor");
  tbody.innerHTML = itensP
    .map((item) => {
      const saldo = Math.max(0, item.qtd_contratada - item.qtd_entregue);
      const totalItem = item.preco_unitario * item.qtd_contratada;
      const tipoItem = item.tipo_producao || tipoProd;
      const badgeItem =
        tipoItem === "Orgânico"
          ? `<span class="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Orgânico</span>`
          : `<span class="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">Convencional</span>`;

      return `
        <tr>
          <td class="p-2.5 font-medium">${item.produto}</td>
          <td class="p-2.5 no-print">${badgeItem}</td>
          <td class="p-2.5 text-right">${fmtBRL(item.preco_unitario)}</td>
          <td class="p-2.5 text-right">${Number(item.qtd_contratada).toLocaleString(
            "pt-BR"
          )}</td>
          <td class="p-2.5 text-right hide-on-print text-emerald-700 font-medium">${fmtKg(
            item.qtd_entregue
          )}</td>
          <td class="p-2.5 text-right hide-on-print">${fmtKg(saldo)}</td>
          <td class="p-2.5 text-right font-semibold">${fmtBRL(totalItem)}</td>
          <td class="p-2.5 print-only hidden font-semibold">${
            item.periodicidade || "outubro a abril"
          }</td>
          <td class="p-2.5 text-center no-print">
            <button type="button" onclick="abrirAlterarItemProjeto('${item.id}')"
              class="text-xs font-semibold text-amber-700 hover:underline">
              Alterar Produto
            </button>
          </td>
        </tr>
      `;
    })
    .join("");

  // Histórico de Entregas do Produtor (Data, Produto, Quantidade, Alterar/Apagar)
  const entProd = state.entregas
    .filter((e) => e.produtor_id === prod.id)
    .sort((a, b) => String(b.data_entrega).localeCompare(String(a.data_entrega)));

  // Popula seletor de meses para NF Produtor [Mês]
  const mesesDisponiveis = Array.from(
    new Set(entProd.map((e) => String(e.data_entrega).slice(0, 7)).filter(Boolean))
  ).sort();
  const selNfMes = document.getElementById("select-nf-mes");
  if (mesesDisponiveis.length) {
    selNfMes.innerHTML = mesesDisponiveis
      .map((ym) => {
        const [ano, mes] = ym.split("-");
        return `<option value="${ym}">${mes}/${ano}</option>`;
      })
      .join("");
  } else {
    const atualYM = new Date().toISOString().slice(0, 7);
    const [ano, mes] = atualYM.split("-");
    selNfMes.innerHTML = `<option value="${atualYM}">${mes}/${ano}</option>`;
  }

  document.getElementById(
    "contador-historico-entregas"
  ).textContent = `${entProd.length} registro(s)`;
  const tbodyHist = document.getElementById("tabela-historico-entregas");
  tbodyHist.innerHTML = entProd.length
    ? entProd
        .map(
          (ent) => `
        <tr>
          <td class="p-2.5">${fmtDataBR(ent.data_entrega)}</td>
          <td class="p-2.5 font-medium">${ent.produto}</td>
          <td class="p-2.5 text-right font-semibold text-emerald-700">${fmtKg(
            ent.qtd_entregue
          )}</td>
          <td class="p-2.5 text-center space-x-2">
            <button type="button" onclick="abrirAlterarEntrega('${ent.id}')"
              class="text-xs font-semibold text-amber-700 hover:underline">Alterar</button>
            <button type="button" onclick="apagarEntregaHistorico('${ent.id}')"
              class="text-xs font-semibold text-rose-600 hover:underline">Apagar</button>
          </td>
        </tr>
      `
        )
        .join("")
    : `<tr><td colspan="4" class="p-4 text-center text-slate-400">Nenhuma entrega registrada até o momento.</td></tr>`;

  // Gráficos Individuais
  renderChart(
    "chart-produtor-produtos",
    "doughnut",
    itensP.map((i) => abreviarProduto(i.produto)),
    itensP.map((i) => i.qtd_contratada),
    "Quantidade Contratada (kg)",
    ["#0f766e", "#0284c7", "#d97706", "#059669", "#7c3aed"]
  );

  const porMes = {};
  entProd.forEach((e) => {
    const m = e.data_entrega.slice(0, 7);
    porMes[m] = (porMes[m] || 0) + Number(e.qtd_entregue);
  });
  const meses = Object.keys(porMes).sort();
  renderChart(
    "chart-produtor-mensal",
    "bar",
    meses,
    meses.map((m) => porMes[m]),
    "Entregas por Mês (kg)",
    "#0f766e"
  );
};

window.abrirAlterarItemProjeto = function (itemId) {
  const item = state.itens.find((i) => i.id === itemId);
  if (!item) return;
  state.itemEmAlteracaoId = item.id;

  const temEntrega = Number(item.qtd_entregue) > 0;
  document.getElementById("info-alterar-item").innerHTML = temEntrega
    ? `<p>Produtor tem quantidade "<strong>${item.qtd_entregue} kg</strong>" de <strong>${item.produto}</strong> já entregue.</p>
       <p class="text-xs text-slate-500">Contratado atual: ${item.qtd_contratada} kg • Preço: ${fmtBRL(item.preco_unitario)}/kg</p>`
    : `<p>Nenhuma quantidade entregue para <strong>${item.produto}</strong>.</p>
       <p class="text-xs text-slate-500">Contratado atual: ${item.qtd_contratada} kg • Preço: ${fmtBRL(item.preco_unitario)}/kg</p>`;

  document.getElementById("acoes-item-com-entrega").classList.toggle("hidden", !temEntrega);
  document.getElementById("acoes-item-sem-entrega").classList.toggle("hidden", temEntrega);
  if (temEntrega) {
    document.getElementById("alterar-item-nova-qtd").value = item.qtd_contratada;
  }
  document.getElementById("modal-alterar-item").classList.remove("hidden");
};

window.abrirAlterarEntrega = function (entregaId) {
  const ent = state.entregas.find((x) => x.id === entregaId);
  if (!ent) return;
  document.getElementById("edit-ent-id").value = ent.id;
  document.getElementById("edit-ent-produto").value = ent.produto;
  document.getElementById("edit-ent-data").value = String(ent.data_entrega).slice(0, 10);
  document.getElementById("edit-ent-qtd").value = ent.qtd_entregue;
  document.getElementById("modal-alterar-entrega").classList.remove("hidden");
};

window.apagarEntregaHistorico = async function (entregaId) {
  if (!confirm("Deseja apagar este registro de entrega e estornar a quantidade do saldo?")) return;
  await window.dbService.apagarEntrega(entregaId);
  await recarregarTudo();
};

function abrirJanelaNfMes() {
  const prod = state.produtores.find((p) => p.id === state.produtorSelecionadoId);
  if (!prod) return;

  const ym = document.getElementById("select-nf-mes").value;
  const [anoStr, mesStr] = ym.split("-");
  const ano = Number(anoStr);
  const mesIdx = Number(mesStr) - 1;
  const primeiroDia = `${anoStr}-${mesStr}-01`;
  const ultimoDiaNum = new Date(ano, mesIdx + 1, 0).getDate();
  const ultimoDiaStr = String(ultimoDiaNum).padStart(2, "0");
  const ultimoDia = `${anoStr}-${mesStr}-${ultimoDiaStr}`;

  const entregasMes = state.entregas.filter((e) => {
    const d = String(e.data_entrega).slice(0, 10);
    return e.produtor_id === prod.id && d >= primeiroDia && d <= ultimoDia;
  });

  // Agrupa por produto dentro do mês
  const agrupado = {};
  entregasMes.forEach((e) => {
    const itemRef = state.itens.find((i) => i.id === e.item_id);
    const precoUnit = itemRef
      ? Number(itemRef.preco_unitario)
      : Number(e.qtd_entregue) > 0
      ? Number(e.valor_total) / Number(e.qtd_entregue)
      : 0;
    const chave = `${e.produto}__${precoUnit}`;
    if (!agrupado[chave]) {
      agrupado[chave] = {
        produto: e.produto,
        qtd: 0,
        precoUnit,
        valorTotal: 0
      };
    }
    agrupado[chave].qtd += Number(e.qtd_entregue);
    agrupado[chave].valorTotal += Number(e.qtd_entregue) * precoUnit;
  });

  const linhas = Object.values(agrupado);
  const totalNf = linhas.reduce((acc, l) => acc + l.valorTotal, 0);

  document.getElementById("nf-titulo-janela").textContent = `NF Produtor [${mesStr}/${anoStr}]`;
  document.getElementById("nf-periodo-janela").textContent =
    `Entregas de 01/${mesStr}/${anoStr} a ${ultimoDiaStr}/${mesStr}/${anoStr}`;
  document.getElementById("nf-nome-produtor").textContent = prod.nome;

  const tbody = document.getElementById("nf-tabela-itens");
  tbody.innerHTML = linhas.length
    ? linhas
        .map(
          (l) => `
        <tr>
          <td class="p-2 font-medium">${l.produto}</td>
          <td class="p-2 text-right">${Number(l.qtd).toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}</td>
          <td class="p-2 text-right">${fmtBRL(l.precoUnit)}</td>
          <td class="p-2 text-right font-semibold">${fmtBRL(l.valorTotal)}</td>
        </tr>
      `
        )
        .join("")
    : `<tr><td colspan="4" class="p-3 text-center text-slate-400">Nenhuma entrega registrada neste mês.</td></tr>`;

  document.getElementById("nf-valor-total").textContent = fmtBRL(totalNf);
  document.getElementById("modal-nf-mes").classList.remove("hidden");
}

function renderCatalogo() {
  const tbody = document.getElementById("tabela-catalogo");
  tbody.innerHTML = state.catalogo
    .map(
      (c) => `
      <tr>
        <td class="p-2.5 font-medium">${c.nome}</td>
        <td class="p-2.5">${c.tipo_producao || "Convencional"}</td>
        <td class="p-2.5 text-right">${fmtBRL(c.preco_kg)}</td>
        <td class="p-2.5 text-center space-x-2">
          <button type="button" onclick="abrirAlterarCatalogo('${
            c.id
          }')" class="text-xs font-semibold text-amber-700 hover:underline">Alterar</button>
          <button type="button" onclick="excluirCatalogo('${
            c.id
          }')" class="text-xs text-rose-600 hover:underline">Excluir</button>
        </td>
      </tr>
    `
    )
    .join("");
}

window.abrirAlterarCatalogo = function (id) {
  const item = state.catalogo.find((c) => c.id === id);
  if (!item) return;
  document.getElementById("edit-cat-id").value = item.id;
  document.getElementById("edit-cat-nome").value = item.nome;
  document.getElementById("edit-cat-tipo").value = item.tipo_producao || "Convencional";
  document.getElementById("edit-cat-preco").value = item.preco_kg;
  document.getElementById("modal-alterar-catalogo").classList.remove("hidden");
};

window.excluirCatalogo = async function (id) {
  await window.dbService.removerCatalogo(id);
  await recarregarTudo();
};

async function renderUsuarios() {
  const lista = await window.dbService.listarUsuarios();
  document.getElementById("tabela-usuarios").innerHTML = lista
    .map(
      (u) => `
      <tr>
        <td class="p-2.5 font-medium">${u.nome}</td>
        <td class="p-2.5">${u.cpf}</td>
        <td class="p-2.5">${u.telefone}</td>
        <td class="p-2.5">${u.email}</td>
        <td class="p-2.5">${u.funcao}</td>
      </tr>
    `
    )
    .join("");
}

function renderChart(canvasId, type, labels, data, label, color) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (state.charts[canvasId]) state.charts[canvasId].destroy();

  state.charts[canvasId] = new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [
        {
          label,
          data,
          backgroundColor: color,
          borderColor: Array.isArray(color) ? "#ffffff" : color,
          borderWidth: 2
        }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}
