CREATE TABLE IF NOT EXISTS usuarios_sistema (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  cpf TEXT,
  telefone TEXT,
  email TEXT NOT NULL UNIQUE,
  funcao TEXT,
  role TEXT NOT NULL DEFAULT 'operador' CHECK (role IN ('admin','operador')),
  senha_hash TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  numero_proposta TEXT,
  teto_geral NUMERIC(14,2) NOT NULL DEFAULT 0,
  teto_produtor NUMERIC(14,2) NOT NULL DEFAULT 0,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS catalogo_produtos (
  id TEXT PRIMARY KEY,
  programa_id TEXT NOT NULL REFERENCES programas(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  tipo_producao TEXT NOT NULL DEFAULT 'Convencional',
  preco_kg NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (preco_kg >= 0)
);

CREATE TABLE IF NOT EXISTS produtores (
  id TEXT PRIMARY KEY,
  programa_id TEXT NOT NULL REFERENCES programas(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  genero TEXT,
  tipo_producao TEXT,
  cpf TEXT,
  caf TEXT,
  inscricao_estadual TEXT,
  localidade TEXT,
  municipio TEXT,
  telefone TEXT,
  banco TEXT,
  agencia TEXT,
  conta TEXT,
  data_ultima_alteracao DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS projeto_itens (
  id TEXT PRIMARY KEY,
  produtor_id TEXT NOT NULL REFERENCES produtores(id) ON DELETE CASCADE,
  programa_id TEXT NOT NULL REFERENCES programas(id) ON DELETE CASCADE,
  produto TEXT NOT NULL,
  tipo_producao TEXT,
  preco_unitario NUMERIC(14,2) NOT NULL DEFAULT 0,
  qtd_contratada NUMERIC(14,3) NOT NULL DEFAULT 0 CHECK (qtd_contratada >= 0),
  qtd_entregue NUMERIC(14,3) NOT NULL DEFAULT 0 CHECK (qtd_entregue >= 0),
  periodicidade TEXT
);

CREATE TABLE IF NOT EXISTS entregas (
  id TEXT PRIMARY KEY,
  programa_id TEXT NOT NULL REFERENCES programas(id) ON DELETE CASCADE,
  produtor_id TEXT NOT NULL REFERENCES produtores(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES projeto_itens(id) ON DELETE CASCADE,
  produto TEXT NOT NULL,
  tipo_producao TEXT,
  data_entrega DATE NOT NULL,
  qtd_entregue NUMERIC(14,3) NOT NULL CHECK (qtd_entregue > 0),
  valor_total NUMERIC(14,2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_catalogo_programa ON catalogo_produtos(programa_id);
CREATE INDEX IF NOT EXISTS idx_produtores_programa ON produtores(programa_id);
CREATE INDEX IF NOT EXISTS idx_itens_programa ON projeto_itens(programa_id);
CREATE INDEX IF NOT EXISTS idx_entregas_programa_data ON entregas(programa_id, data_entrega);
CREATE INDEX IF NOT EXISTS idx_entregas_item ON entregas(item_id);
