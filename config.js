// ============================================================================
// CONFIGURAÇÃO DO SUPABASE E CREDENCIAIS DE DEMONSTRAÇÃO
// ============================================================================
// Cole aqui as chaves do seu projeto no Supabase (Project Settings -> API).
// Enquanto estiverem vazias, o sistema roda em Modo Demonstração Local.

window.APP_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  ADMIN_DEMO: {
    nome: "Administrador Geral GAF",
    email: "admin@gaf.ms.gov.br",
    senha: "admin123",
    cpf: "000.000.000-00",
    telefone: "(67) 99999-0000",
    funcao: "Admin Geral",
    role: "admin"
  }
};
