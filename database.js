// Cliente HTTP da API hospedada no Render. Nenhuma credencial do PostgreSQL fica no navegador.
class DatabaseService {
  constructor() {
    this.apiBase = String(window.APP_CONFIG?.API_BASE_URL || '').replace(/\/$/, '');
    this.tokenKey = 'portal_paa_access_token';
    this.isApi = Boolean(this.apiBase && !this.apiBase.includes('SEU-SERVICO'));
  }

  async request(path, options = {}) {
    if (!this.apiBase) throw new Error('Configure API_BASE_URL no arquivo config.js.');
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = localStorage.getItem(this.tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;
    let response;
    try {
      response = await fetch(`${this.apiBase}${path}`, { ...options, headers });
    } catch {
      throw new Error('Não foi possível conectar à API do Render. Confira a URL e se o serviço está ativo.');
    }
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) localStorage.removeItem(this.tokenKey);
      throw new Error(payload.error || `Erro HTTP ${response.status}`);
    }
    return payload;
  }

  async login(email, senha) {
    const result = await this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password: senha }) });
    localStorage.setItem(this.tokenKey, result.token);
    return result.user;
  }

  logout() { localStorage.removeItem(this.tokenKey); }

  async listarUsuarios() { return this.request('/users'); }
  async criarUsuario(novo) { return this.request('/users', { method: 'POST', body: JSON.stringify(novo) }); }

  async gerarRecuperacaoSenha(_email) {
    throw new Error('A recuperação automática ainda não foi configurada. Solicite ao administrador que redefina seu acesso.');
  }

  async listarProgramas() { return this.request('/programs'); }
  async criarPrograma(prog) { return this.request('/programs', { method: 'POST', body: JSON.stringify(prog) }); }
  async listarCatalogo(programaId) { return this.request(`/programs/${encodeURIComponent(programaId)}/catalog`); }
  async adicionarCatalogo(item) { return this.request('/catalog', { method: 'POST', body: JSON.stringify(item) }); }
  async atualizarCatalogo(id, campos) { return this.request(`/catalog/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(campos) }); }
  async removerCatalogo(id) { return this.request(`/catalog/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
  async carregarDadosPrograma(programaId) { return this.request(`/programs/${encodeURIComponent(programaId)}/data`); }
  async criarProdutor(produtor) { return this.request('/producers', { method: 'POST', body: JSON.stringify(produtor) }); }
  async excluirProdutor(id) { return this.request(`/producers/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
  async adicionarItemProjeto(item) { return this.request('/items', { method: 'POST', body: JSON.stringify(item) }); }
  async atualizarItemProjeto(id, campos) { return this.request(`/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(campos) }); }
  async removerItemProjeto(id) { return this.request(`/items/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
  async registrarEntregas(listaEntregas) { return this.request('/deliveries/batch', { method: 'POST', body: JSON.stringify({ entries: listaEntregas }) }); }
  async atualizarEntrega(id, novaData, novaQtd) { return this.request(`/deliveries/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ data_entrega: novaData, qtd_entregue: novaQtd }) }); }
  async apagarEntrega(id) { return this.request(`/deliveries/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
}
window.dbService = new DatabaseService();
