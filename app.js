// ============================================================================
// LÓGICA DE NEGÓCIO, VALIDAÇÕES DE TETO, GRÁFICOS E IMPRESSÃO A4
// ============================================================================

const state = {
  usuario: null, // null = não logado | { role: 'visitante' } | { role: 'admin'|'operador', ... }
  programas: [],
  programaAtivo: null,
  catalogo: [],
  produtores: [],
  itens: [],
  entregas: [],
  produtorSelecionadoId: null,
  alteracaoPendente: false,
  charts: {}
};

const fmtBRL = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtKg = (v) => Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " kg";

document.addEventListener("DOMContentLoaded", () => {
  const badge = document.getElementById("badge-conexao");
  if (window.dbService.isSupabase) {
    badge.textContent = "Conectado ao Supabase";
    badge.className = "inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800";
  }

  bindEvents();
});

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

  document.getElementById("btn-sair").addEventListener("click", () => {
    state.usuario = null;
    document.getElementById("app-principal").classList.add("hidden");
    document.getElementById("tela-login").classList.remove("hidden");
  });

  // Recuperar Senha
  document.getElementById("btn-abrir-recuperar").addEventListener("click", () => {
    document.getElementById("modal-recuperar").classList.remove("hidden");
  });

  document.getElementById("btn-gerar-recuperacao").addEventListener("click", async () => {
    try {
      const email = document.getElementById("rec-email").value.trim();
      const { user, novaSenha } = await window.dbService.gerarRecuperacaoSenha(email);
      const msg = `Olá, ${user.nome}!\n\nSua solicitação de recuperação de acesso ao Sistema de Gestão PAA foi atendida.\n\nE-mail: ${user.email}\nSenha Provisória: ${novaSenha}\n\nAcesse o portal e utilize estas credenciais para entrar novamente.`;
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

  // Navegação Abas
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => ativarAba(btn.dataset.tab));
  });

  // Programas
  document.getElementById("select-programa").addEventListener("change", async (e) => {
    state.programaAtivo = state.programas.find((p) => p.id === e.target.value);
    await recarregarTudo();
  });

  document.getElementById("btn-novo-programa").addEventListener("click", () => {
    document.getElementById("modal-programa").classList.remove("hidden");
  });

  document.getElementById("form-novo-programa").addEventListener("submit", async (e) => {
    e.preventDefault();
    const novo = await window.dbService.criarPrograma({
      nome: document.getElementById("prog-nome").value.trim(),
      teto_geral: Number(document.getElementById("prog-teto-geral").value),
      teto_produtor: Number(document.getElementById("prog-teto-produtor").value)
    });
    fecharModais();
    await carregarProgramas(novo.id);
  });

  // Catálogo
  document.getElementById("form-catalogo").addEventListener("submit", async (e) => {
    e.preventDefault();
    await window.dbService.adicionarCatalogo({
      programa_id: state.programaAtivo.id,
      nome: document.getElementById("cat-nome").value.trim(),
      preco_kg: Number(document.getElementById("cat-preco").value)
    });
    e.target.reset();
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
      cpf: document.getElementById("p-cpf").value.trim(),
      caf: document.getElementById("p-caf").value.trim(),
      inscricao_estadual: document.getElementById("p-ie").value.trim(),
      telefone: document.getElementById("p-telefone").value.trim(),
      localidade: document.getElementById("p-localidade").value.trim(),
      municipio: document.getElementById("p-municipio").value.trim()
    });
    e.target.reset();
    fecharModais();
    await recarregarTudo();
  });

  document.getElementById("btn-voltar-produtores").addEventListener("click", () => {
    state.produtorSelecionadoId = null;
    document.getElementById("ficha-produtor-view").classList.add("hidden");
    document.getElementById("lista-produtores-view").classList.remove("hidden");
  });

  // Incluir Produto no Projeto
  document.getElementById("btn-abrir-novo-item").addEventListener("click", () => {
    if (!state.catalogo.length) {
      alert("Cadastre primeiro os produtos e preços na aba 'Catálogo (kg)'.");
      return;
    }
    const sel = document.getElementById("item-catalogo-select");
    sel.innerHTML = state.catalogo
      .map((c) => `<option value="${c.id}" data-preco="${c.preco_kg}">${c.nome} (${fmtBRL(c.preco_kg)}/kg)</option>`)
      .join("");
    atualizarPrecoCatalogoModal();
    document.getElementById("modal-item").classList.remove("hidden");
  });

  document.getElementById("item-catalogo-select").addEventListener("change", atualizarPrecoCatalogoModal);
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

    const totalGeralAtual = state.itens.reduce((acc, i) => acc + i.preco_unitario * i.qtd_contratada, 0);

    if (totalProdutorAtual + valorNovo > state.programaAtivo.teto_produtor + 0.01) {
      alert(`Bloqueado! Este item ultrapassa o teto individual de ${fmtBRL(state.programaAtivo.teto_produtor)} do produtor.`);
      return;
    }
    if (totalGeralAtual + valorNovo > state.programaAtivo.teto_geral + 0.01) {
      alert(`Bloqueado! Este item ultrapassa o teto geral de ${fmtBRL(state.programaAtivo.teto_geral)} do programa.`);
      return;
    }

    await window.dbService.adicionarItemProjeto({
      produtor_id: state.produtorSelecionadoId,
      programa_id: state.programaAtivo.id,
      produto: catItem.nome,
      preco_unitario: catItem.preco_kg,
      qtd_contratada: qtd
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
              <p class="font-semibold">${item.produto}</p>
              <p class="text-xs text-slate-500">Saldo disponível: ${fmtKg(saldo)}</p>
            </div>
            <input type="number" step="0.01" min="0" max="${saldo}" data-item-id="${item.id}" placeholder="0,00 kg"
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
          alert(`Quantidade de ${item.produto} excede o saldo disponível (${fmtKg(saldo)}).`);
          return;
        }
        registros.push({
          programa_id: state.programaAtivo.id,
          produtor_id: state.produtorSelecionadoId,
          item_id: item.id,
          produto: item.produto,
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

  // Salvar Alterações e Imprimir A4
  document.getElementById("btn-salvar-alteracoes").addEventListener("click", () => {
    state.alteracaoPendente = false;
    document.getElementById("banner-alteracao").classList.add("hidden");
    alert("Alterações do projeto salvas e consolidadas com sucesso!");
  });

  const dispararImpressao = () => {
    const hoje = new Date().toLocaleDateString("pt-BR");
    const prod = state.produtores.find((p) => p.id === state.produtorSelecionadoId);
    document.getElementById("print-data-assinatura").textContent = hoje;
    document.getElementById("print-nome-produtor").textContent = prod.nome;
    document.getElementById("print-cpf-produtor").textContent = prod.cpf;
    window.print();
  };

  document.getElementById("btn-imprimir-projeto").addEventListener("click", dispararImpressao);
  document.getElementById("btn-imprimir-pos-alteracao").addEventListener("click", dispararImpressao);

  // Fechar modais
  document.querySelectorAll(".fechar-modal").forEach((b) => b.addEventListener("click", fecharModais));
}

function fecharModais() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
}

function atualizarPrecoCatalogoModal() {
  const sel = document.getElementById("item-catalogo-select");
  const opt = sel.options[sel.selectedIndex];
  const preco = Number(opt?.dataset?.preco || 0);
  const qtd = Number(document.getElementById("item-qtd").value || 0);
  document.getElementById("item-preco").value = preco.toFixed(2);
  document.getElementById("item-preview-total").textContent = `Subtotal do item: ${fmtBRL(preco * qtd)}`;
}

async function iniciarSessao(usuario) {
  state.usuario = usuario;
  document.getElementById("tela-login").classList.add("hidden");
  document.getElementById("app-principal").classList.remove("hidden");
  document.getElementById("usuario-logado-info").textContent = `${usuario.nome} (${usuario.role.toUpperCase()})`;

  const isVisitante = usuario.role === "visitante";
  const isAdmin = usuario.role === "admin";

  document.querySelectorAll(".auth-only").forEach((el) => el.classList.toggle("hidden", isVisitante));
  document.querySelectorAll(".admin-only").forEach((el) => el.classList.toggle("hidden", !isAdmin));

  await carregarProgramas();
  ativarAba("painel");
}

function ativarAba(nomeAba) {
  ["painel", "produtores", "catalogo", "usuarios"].forEach((tab) => {
    document.getElementById(`tab-${tab}`).classList.toggle("hidden", tab !== nomeAba);
  });
  if (nomeAba === "usuarios") renderUsuarios();
}

async function carregarProgramas(selecionarId) {
  state.programas = await window.dbService.listarProgramas();
  const sel = document.getElementById("select-programa");
  sel.innerHTML = state.programas.map((p) => `<option value="${p.id}">${p.nome}</option>`).join("");
  state.programaAtivo = state.programas.find((p) => p.id === selecionarId) || state.programas[0];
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
  document.getElementById("titulo-programa-ativo").textContent = `Painel Consolidado — ${prog.nome}`;
  document.getElementById("info-tetos-programa").textContent =
    `Teto Geral: ${fmtBRL(prog.teto_geral)} | Teto Individual: ${fmtBRL(prog.teto_produtor)}`;

  const totalPesoEntregue = state.entregas.reduce((acc, e) => acc + Number(e.qtd_entregue), 0);
  const totalContratadoR$ = state.itens.reduce((acc, i) => acc + i.preco_unitario * i.qtd_contratada, 0);

  document.getElementById("kpi-produtores").textContent = state.produtores.length;
  document.getElementById("kpi-produtos").textContent = state.catalogo.length;
  document.getElementById("kpi-entregas").textContent = state.entregas.length;
  document.getElementById("kpi-peso-total").textContent = fmtKg(totalPesoEntregue);

  const pct = Math.min(100, (totalContratadoR$ / prog.teto_geral) * 100);
  document.getElementById("texto-financeiro-geral").textContent = `${fmtBRL(totalContratadoR$)} / ${fmtBRL(prog.teto_geral)} (${pct.toFixed(1)}%)`;
  document.getElementById("barra-financeiro-geral").style.width = `${pct}%`;

  // Gráfico Geral 1: Produtos Solicitados (kg)
  const porProduto = {};
  state.itens.forEach((i) => {
    porProduto[i.produto] = (porProduto[i.produto] || 0) + Number(i.qtd_contratada);
  });

  renderChart("chart-geral-produtos", "bar", Object.keys(porProduto), Object.values(porProduto), "Quantidade Contratada (kg)", "#0f766e");

  // Gráfico Geral 2: Evolução Mensal (kg)
  const porMes = {};
  state.entregas.forEach((e) => {
    const mes = e.data_entrega.slice(0, 7);
    porMes[mes] = (porMes[mes] || 0) + Number(e.qtd_entregue);
  });
  const mesesOrdenados = Object.keys(porMes).sort();
  renderChart("chart-geral-mensal", "line", mesesOrdenados, mesesOrdenados.map((m) => porMes[m]), "Peso Entregue por Mês (kg)", "#059669");
}

function renderListaProdutores() {
  const termo = document.getElementById("busca-produtor").value.toLowerCase();
  const filtrados = state.produtores.filter(
    (p) => p.nome.toLowerCase().includes(termo) || (p.cpf && p.cpf.includes(termo))
  );

  const grid = document.getElementById("grid-botoes-produtores");
  grid.innerHTML = filtrados
    .map((p) => {
      const itensP = state.itens.filter((i) => i.produtor_id === p.id);
      const valContrato = itensP.reduce((acc, i) => acc + i.preco_unitario * i.qtd_contratada, 0);
      const valEntregue = itensP.reduce((acc, i) => acc + i.preco_unitario * i.qtd_entregue, 0);
      const pct = valContrato > 0 ? ((valEntregue / valContrato) * 100).toFixed(0) : 0;

      return `
        <button type="button" onclick="abrirFichaProdutor('${p.id}')"
          class="card-panel p-4 text-left hover:border-teal-600 transition space-y-1.5">
          <p class="font-bold text-slate-900 truncate">${p.nome}</p>
          <p class="text-xs text-slate-500">CPF: ${p.cpf}</p>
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
  document.getElementById("banner-alteracao").classList.toggle("hidden", !state.alteracaoPendente);

  document.getElementById("ficha-nome").textContent = prod.nome;
  document.getElementById("ficha-programa-label").textContent = state.programaAtivo.nome;
  document.getElementById("ficha-data-alteracao").textContent = `Atualizado em: ${new Date().toLocaleDateString("pt-BR")}`;
  document.getElementById("ficha-cpf").textContent = prod.cpf || "-";
  document.getElementById("ficha-caf").textContent = prod.caf || "-";
  document.getElementById("ficha-ie").textContent = prod.inscricao_estadual || "-";
  document.getElementById("ficha-telefone").textContent = prod.telefone || "-";
  document.getElementById("ficha-localidade").textContent = prod.localidade || "-";
  document.getElementById("ficha-municipio").textContent = prod.municipio || "-";

  const itensP = state.itens.filter((i) => i.produtor_id === prod.id);
  const valContrato = itensP.reduce((acc, i) => acc + i.preco_unitario * i.qtd_contratada, 0);
  const valEntregue = itensP.reduce((acc, i) => acc + i.preco_unitario * i.qtd_entregue, 0);
  const pct = valContrato > 0 ? ((valEntregue / valContrato) * 100).toFixed(1) : "0.0";

  document.getElementById("ficha-resumo-teto").textContent = `${fmtBRL(valContrato)} / ${fmtBRL(state.programaAtivo.teto_produtor)}`;
  document.getElementById("ficha-resumo-entregue").textContent = fmtBRL(valEntregue);
  document.getElementById("ficha-resumo-percentual").textContent = `${pct}%`;
  document.getElementById("ficha-tabela-total").textContent = fmtBRL(valContrato);

  const tbody = document.getElementById("tabela-itens-produtor");
  tbody.innerHTML = itensP
    .map((item) => {
      const saldo = Math.max(0, item.qtd_contratada - item.qtd_entregue);
      const totalItem = item.preco_unitario * item.qtd_contratada;
      return `
        <tr>
          <td class="p-2.5 font-medium">${item.produto}</td>
          <td class="p-2.5 text-right">${fmtBRL(item.preco_unitario)}</td>
          <td class="p-2.5 text-right">${fmtKg(item.qtd_contratada)}</td>
          <td class="p-2.5 text-right hide-on-print text-emerald-700 font-medium">${fmtKg(item.qtd_entregue)}</td>
          <td class="p-2.5 text-right hide-on-print">${fmtKg(saldo)}</td>
          <td class="p-2.5 text-right font-semibold">${fmtBRL(totalItem)}</td>
          <td class="p-2.5 text-center no-print">
            <button type="button" onclick="alterarItemProjeto('${item.id}')"
              class="text-xs font-semibold text-amber-700 hover:underline">
              Alterar Produto
            </button>
          </td>
        </tr>
      `;
    })
    .join("");

  // Gráficos Individuais
  renderChart(
    "chart-produtor-produtos",
    "doughnut",
    itensP.map((i) => i.produto),
    itensP.map((i) => i.qtd_contratada),
    "Quantidade Contratada (kg)",
    ["#0f766e", "#0284c7", "#d97706", "#059669", "#7c3aed"]
  );

  const entProd = state.entregas.filter((e) => e.produtor_id === prod.id);
  const porMes = {};
  entProd.forEach((e) => {
    const m = e.data_entrega.slice(0, 7);
    porMes[m] = (porMes[m] || 0) + Number(e.qtd_entregue);
  });
  const meses = Object.keys(porMes).sort();
  renderChart("chart-produtor-mensal", "bar", meses, meses.map((m) => porMes[m]), "Entregas por Mês (kg)", "#0f766e");
};

// Trava Inteligente de Alteração de Produto
window.alterarItemProjeto = async function (itemId) {
  const item = state.itens.find((i) => i.id === itemId);
  if (!item) return;

  if (Number(item.qtd_entregue) > 0) {
    const entrada = prompt(
      `Produtor tem quantidade "${item.qtd_entregue} kg" já entregue de ${item.produto}.\nPor favor, digite o valor já entregue (${item.qtd_entregue}) para zerar o saldo restante deste produto:`
    );
    if (entrada === null) return;
    if (Math.abs(Number(entrada) - Number(item.qtd_entregue)) > 0.01) {
      alert(`O valor digitado deve corresponder exatamente à quantidade já entregue (${item.qtd_entregue} kg).`);
      return;
    }

    await window.dbService.atualizarItemProjeto(item.id, { qtd_contratada: Number(item.qtd_entregue) });
    state.alteracaoPendente = true;
    alert("Produto zerado na quantidade já entregue! O saldo financeiro foi liberado para você clicar em '+ Novo Produto'.");
    await recarregarTudo();
    return;
  }

  if (confirm(`Nenhuma entrega foi feita para "${item.produto}". Deseja remover este item para substituí-lo?`)) {
    await window.dbService.removerItemProjeto(item.id);
    state.alteracaoPendente = true;
    await recarregarTudo();
  }
};

function renderCatalogo() {
  const tbody = document.getElementById("tabela-catalogo");
  tbody.innerHTML = state.catalogo
    .map(
      (c) => `
      <tr>
        <td class="p-2.5 font-medium">${c.nome}</td>
        <td class="p-2.5 text-right">${fmtBRL(c.preco_kg)}</td>
        <td class="p-2.5 text-center">
          <button type="button" onclick="excluirCatalogo('${c.id}')" class="text-xs text-rose-600 hover:underline">Excluir</button>
        </td>
      </tr>
    `
    )
    .join("");
}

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
      datasets: [{ label, data, backgroundColor: color, borderColor: Array.isArray(color) ? "#ffffff" : color, borderWidth: 2 }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}