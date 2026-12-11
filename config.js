// ============================================================================
// CONFIGURAÇÃO DO SUPABASE E CREDENCIAIS DE DEMONSTRAÇÃO
// ============================================================================
// Nunca coloque chaves secretas (service_role / sb_secret_...) aqui.
// Use apenas a URL do projeto e a chave pública (anon) com RLS ativo.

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
