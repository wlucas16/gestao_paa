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
    { id: "cat-1", programa_id: "prog-2026", nome: "Abacate", tipo_producao: "Convencional", preco_kg: 9.17 },
    { id: "cat-2", programa_id: "prog-2026", nome: "Abacate", tipo_producao: "Orgânico", preco_kg: 11.92 },
    { id: "cat-3", programa_id: "prog-2026", nome: "Abacaxi Havaí/Pérola", tipo_producao: "Convencional", preco_kg: 11.51 },
    { id: "cat-4", programa_id: "prog-2026", nome: "Abacaxi Havaí/Pérola", tipo_producao: "Orgânico", preco_kg: 14.96 },
    { id: "cat-5", programa_id: "prog-2026", nome: "Abóbora Cabotiá", tipo_producao: "Convencional", preco_kg: 3.95 },
    { id: "cat-6", programa_id: "prog-2026", nome: "Abóbora Cabotiá", tipo_producao: "Orgânico", preco_kg: 5.14 },
    { id: "cat-7", programa_id: "prog-2026", nome: "Abóbora Moranga", tipo_producao: "Convencional", preco_kg: 4.40 },
    { id: "cat-8", programa_id: "prog-2026", nome: "Abóbora Moranga", tipo_producao: "Orgânico", preco_kg: 5.72 },
    { id: "cat-9", programa_id: "prog-2026", nome: "Abóbora Paulista", tipo_producao: "Convencional", preco_kg: 5.04 },
    { id: "cat-10", programa_id: "prog-2026", nome: "Abóbora Paulista", tipo_producao: "Orgânico", preco_kg: 6.55 },
    { id: "cat-11", programa_id: "prog-2026", nome: "Abóbora Italiana", tipo_producao: "Convencional", preco_kg: 6.88 },
    { id: "cat-12", programa_id: "prog-2026", nome: "Abóbora Italiana", tipo_producao: "Orgânico", preco_kg: 8.94 },
    { id: "cat-13", programa_id: "prog-2026", nome: "Abobrinha Verde Brasileira/Menina", tipo_producao: "Convencional", preco_kg: 6.88 },
    { id: "cat-14", programa_id: "prog-2026", nome: "Abobrinha Verde Brasileira/Menina", tipo_producao: "Orgânico", preco_kg: 8.94 },
    { id: "cat-15", programa_id: "prog-2026", nome: "Acelga", tipo_producao: "Convencional", preco_kg: 11.75 },
    { id: "cat-16", programa_id: "prog-2026", nome: "Acelga", tipo_producao: "Orgânico", preco_kg: 15.28 },
    { id: "cat-17", programa_id: "prog-2026", nome: "Acerola", tipo_producao: "Convencional", preco_kg: 8.71 },
    { id: "cat-18", programa_id: "prog-2026", nome: "Acerola", tipo_producao: "Orgânico", preco_kg: 11.32 },
    { id: "cat-19", programa_id: "prog-2026", nome: "Agrião", tipo_producao: "Convencional", preco_kg: 21.75 },
    { id: "cat-20", programa_id: "prog-2026", nome: "Agrião", tipo_producao: "Orgânico", preco_kg: 28.28 },
    { id: "cat-21", programa_id: "prog-2026", nome: "Alface Americana/Crespa/Lisa", tipo_producao: "Convencional", preco_kg: 13.91 },
    { id: "cat-22", programa_id: "prog-2026", nome: "Alface Americana/Crespa/Lisa", tipo_producao: "Orgânico", preco_kg: 18.08 },
    { id: "cat-23", programa_id: "prog-2026", nome: "Almeirão", tipo_producao: "Convencional", preco_kg: 12.92 },
    { id: "cat-24", programa_id: "prog-2026", nome: "Almeirão", tipo_producao: "Orgânico", preco_kg: 16.80 },
    { id: "cat-25", programa_id: "prog-2026", nome: "Banana da Terra", tipo_producao: "Convencional", preco_kg: 12.40 },
    { id: "cat-26", programa_id: "prog-2026", nome: "Banana da Terra", tipo_producao: "Orgânico", preco_kg: 16.12 },
    { id: "cat-27", programa_id: "prog-2026", nome: "Banana Maçã", tipo_producao: "Convencional", preco_kg: 13.54 },
    { id: "cat-28", programa_id: "prog-2026", nome: "Banana Maçã", tipo_producao: "Orgânico", preco_kg: 17.60 },
    { id: "cat-29", programa_id: "prog-2026", nome: "Banana Nanica", tipo_producao: "Convencional", preco_kg: 6.65 },
    { id: "cat-30", programa_id: "prog-2026", nome: "Banana Nanica", tipo_producao: "Orgânico", preco_kg: 8.65 },
    { id: "cat-31", programa_id: "prog-2026", nome: "Banana Prata", tipo_producao: "Convencional", preco_kg: 9.00 },
    { id: "cat-32", programa_id: "prog-2026", nome: "Banana Prata", tipo_producao: "Orgânico", preco_kg: 11.70 },
    { id: "cat-33", programa_id: "prog-2026", nome: "Batata Doce", tipo_producao: "Convencional", preco_kg: 4.46 },
    { id: "cat-34", programa_id: "prog-2026", nome: "Batata Doce", tipo_producao: "Orgânico", preco_kg: 5.80 },
    { id: "cat-35", programa_id: "prog-2026", nome: "Berinjela", tipo_producao: "Convencional", preco_kg: 6.75 },
    { id: "cat-36", programa_id: "prog-2026", nome: "Berinjela", tipo_producao: "Orgânico", preco_kg: 8.78 },
    { id: "cat-37", programa_id: "prog-2026", nome: "Beterraba", tipo_producao: "Convencional", preco_kg: 5.26 },
    { id: "cat-38", programa_id: "prog-2026", nome: "Beterraba", tipo_producao: "Orgânico", preco_kg: 6.84 },
    { id: "cat-39", programa_id: "prog-2026", nome: "Brócolis", tipo_producao: "Convencional", preco_kg: 19.80 },
    { id: "cat-40", programa_id: "prog-2026", nome: "Brócolis", tipo_producao: "Orgânico", preco_kg: 25.74 },
    { id: "cat-41", programa_id: "prog-2026", nome: "Cará", tipo_producao: "Convencional", preco_kg: 13.45 },
    { id: "cat-42", programa_id: "prog-2026", nome: "Cará", tipo_producao: "Orgânico", preco_kg: 17.49 },
    { id: "cat-43", programa_id: "prog-2026", nome: "Caxi", tipo_producao: "Convencional", preco_kg: 5.44 },
    { id: "cat-44", programa_id: "prog-2026", nome: "Caxi", tipo_producao: "Orgânico", preco_kg: 7.07 },
    { id: "cat-45", programa_id: "prog-2026", nome: "Cebola", tipo_producao: "Convencional", preco_kg: 4.46 },
    { id: "cat-46", programa_id: "prog-2026", nome: "Cebola", tipo_producao: "Orgânico", preco_kg: 5.80 },
    { id: "cat-47", programa_id: "prog-2026", nome: "Cebolinha Verde", tipo_producao: "Convencional", preco_kg: 16.91 },
    { id: "cat-48", programa_id: "prog-2026", nome: "Cebolinha Verde", tipo_producao: "Orgânico", preco_kg: 21.98 },
    { id: "cat-49", programa_id: "prog-2026", nome: "Cenoura", tipo_producao: "Convencional", preco_kg: 5.94 },
    { id: "cat-50", programa_id: "prog-2026", nome: "Cenoura", tipo_producao: "Orgânico", preco_kg: 7.72 },
    { id: "cat-51", programa_id: "prog-2026", nome: "Chicória", tipo_producao: "Convencional", preco_kg: 10.35 },
    { id: "cat-52", programa_id: "prog-2026", nome: "Chicória", tipo_producao: "Orgânico", preco_kg: 13.46 },
    { id: "cat-53", programa_id: "prog-2026", nome: "Chuchu", tipo_producao: "Convencional", preco_kg: 5.47 },
    { id: "cat-54", programa_id: "prog-2026", nome: "Chuchu", tipo_producao: "Orgânico", preco_kg: 7.11 },
    { id: "cat-55", programa_id: "prog-2026", nome: "Coentro", tipo_producao: "Convencional", preco_kg: 15.23 },
    { id: "cat-56", programa_id: "prog-2026", nome: "Coentro", tipo_producao: "Orgânico", preco_kg: 19.80 },
    { id: "cat-57", programa_id: "prog-2026", nome: "Couve-Flor", tipo_producao: "Convencional", preco_kg: 18.01 },
    { id: "cat-58", programa_id: "prog-2026", nome: "Couve-Flor", tipo_producao: "Orgânico", preco_kg: 23.41 },
    { id: "cat-59", programa_id: "prog-2026", nome: "Couve Folha", tipo_producao: "Convencional", preco_kg: 13.10 },
    { id: "cat-60", programa_id: "prog-2026", nome: "Couve Folha", tipo_producao: "Orgânico", preco_kg: 17.03 },
    { id: "cat-61", programa_id: "prog-2026", nome: "Espinafre", tipo_producao: "Convencional", preco_kg: 14.72 },
    { id: "cat-62", programa_id: "prog-2026", nome: "Espinafre", tipo_producao: "Orgânico", preco_kg: 19.14 },
    { id: "cat-63", programa_id: "prog-2026", nome: "Goiaba Vermelha/Branca", tipo_producao: "Convencional", preco_kg: 11.14 },
    { id: "cat-64", programa_id: "prog-2026", nome: "Goiaba Vermelha/Branca", tipo_producao: "Orgânico", preco_kg: 14.48 },
    { id: "cat-65", programa_id: "prog-2026", nome: "Inhame", tipo_producao: "Convencional", preco_kg: 13.78 },
    { id: "cat-66", programa_id: "prog-2026", nome: "Inhame", tipo_producao: "Orgânico", preco_kg: 17.91 },
    { id: "cat-67", programa_id: "prog-2026", nome: "Jiló", tipo_producao: "Convencional", preco_kg: 11.97 },
    { id: "cat-68", programa_id: "prog-2026", nome: "Jiló", tipo_producao: "Orgânico", preco_kg: 15.56 },
    { id: "cat-69", programa_id: "prog-2026", nome: "Laranja Lima", tipo_producao: "Convencional", preco_kg: 10.98 },
    { id: "cat-70", programa_id: "prog-2026", nome: "Laranja Lima", tipo_producao: "Orgânico", preco_kg: 14.27 },
    { id: "cat-71", programa_id: "prog-2026", nome: "Laranja Pera", tipo_producao: "Convencional", preco_kg: 5.85 },
    { id: "cat-72", programa_id: "prog-2026", nome: "Laranja Pera", tipo_producao: "Orgânico", preco_kg: 7.61 },
    { id: "cat-73", programa_id: "prog-2026", nome: "Limão Rosa", tipo_producao: "Convencional", preco_kg: 7.10 },
    { id: "cat-74", programa_id: "prog-2026", nome: "Limão Rosa", tipo_producao: "Orgânico", preco_kg: 9.23 },
    { id: "cat-75", programa_id: "prog-2026", nome: "Limão Taiti", tipo_producao: "Convencional", preco_kg: 5.86 },
    { id: "cat-76", programa_id: "prog-2026", nome: "Limão Taiti", tipo_producao: "Orgânico", preco_kg: 7.62 },
    { id: "cat-77", programa_id: "prog-2026", nome: "Mamão Formosa", tipo_producao: "Convencional", preco_kg: 8.76 },
    { id: "cat-78", programa_id: "prog-2026", nome: "Mamão Formosa", tipo_producao: "Orgânico", preco_kg: 11.39 },
    { id: "cat-79", programa_id: "prog-2026", nome: "Mamão Papaia", tipo_producao: "Convencional", preco_kg: 11.09 },
    { id: "cat-80", programa_id: "prog-2026", nome: "Mamão Papaia", tipo_producao: "Orgânico", preco_kg: 14.42 },
    { id: "cat-81", programa_id: "prog-2026", nome: "Mandioca Raiz em Casca", tipo_producao: "Convencional", preco_kg: 4.92 },
    { id: "cat-82", programa_id: "prog-2026", nome: "Mandioca Raiz em Casca", tipo_producao: "Orgânico", preco_kg: 6.40 },
    { id: "cat-83", programa_id: "prog-2026", nome: "Manga Haden/Tommy", tipo_producao: "Convencional", preco_kg: 7.61 },
    { id: "cat-84", programa_id: "prog-2026", nome: "Manga Haden/Tommy", tipo_producao: "Orgânico", preco_kg: 9.89 },
    { id: "cat-85", programa_id: "prog-2026", nome: "Maracujá", tipo_producao: "Convencional", preco_kg: 17.06 },
    { id: "cat-86", programa_id: "prog-2026", nome: "Maracujá", tipo_producao: "Orgânico", preco_kg: 22.18 },
    { id: "cat-87", programa_id: "prog-2026", nome: "Maxixe", tipo_producao: "Convencional", preco_kg: 10.58 },
    { id: "cat-88", programa_id: "prog-2026", nome: "Maxixe", tipo_producao: "Orgânico", preco_kg: 13.75 },
    { id: "cat-89", programa_id: "prog-2026", nome: "Melancia", tipo_producao: "Convencional", preco_kg: 3.02 },
    { id: "cat-90", programa_id: "prog-2026", nome: "Melancia", tipo_producao: "Orgânico", preco_kg: 3.93 },
    { id: "cat-91", programa_id: "prog-2026", nome: "Melão Caipira/Espanhol", tipo_producao: "Convencional", preco_kg: 6.90 },
    { id: "cat-92", programa_id: "prog-2026", nome: "Melão Caipira/Espanhol", tipo_producao: "Orgânico", preco_kg: 8.97 },
    { id: "cat-93", programa_id: "prog-2026", nome: "Milho Verde em Espiga com Palha", tipo_producao: "Convencional", preco_kg: 10.80 },
    { id: "cat-94", programa_id: "prog-2026", nome: "Milho Verde em Espiga com Palha", tipo_producao: "Orgânico", preco_kg: 14.04 },
    { id: "cat-95", programa_id: "prog-2026", nome: "Pepino Comum/Japonês", tipo_producao: "Convencional", preco_kg: 6.98 },
    { id: "cat-96", programa_id: "prog-2026", nome: "Pepino Comum/Japonês", tipo_producao: "Orgânico", preco_kg: 9.07 },
    { id: "cat-97", programa_id: "prog-2026", nome: "Pimentão Verde", tipo_producao: "Convencional", preco_kg: 9.45 },
    { id: "cat-98", programa_id: "prog-2026", nome: "Pimentão Verde", tipo_producao: "Orgânico", preco_kg: 12.29 },
    { id: "cat-99", programa_id: "prog-2026", nome: "Quiabo", tipo_producao: "Convencional", preco_kg: 13.66 },
    { id: "cat-100", programa_id: "prog-2026", nome: "Quiabo", tipo_producao: "Orgânico", preco_kg: 17.76 },
    { id: "cat-101", programa_id: "prog-2026", nome: "Rabanete", tipo_producao: "Convencional", preco_kg: 10.55 },
    { id: "cat-102", programa_id: "prog-2026", nome: "Rabanete", tipo_producao: "Orgânico", preco_kg: 13.72 },
    { id: "cat-103", programa_id: "prog-2026", nome: "Repolho Roxo", tipo_producao: "Convencional", preco_kg: 7.26 },
    { id: "cat-104", programa_id: "prog-2026", nome: "Repolho Roxo", tipo_producao: "Orgânico", preco_kg: 9.44 },
    { id: "cat-105", programa_id: "prog-2026", nome: "Repolho Verde", tipo_producao: "Convencional", preco_kg: 3.71 },
    { id: "cat-106", programa_id: "prog-2026", nome: "Repolho Verde", tipo_producao: "Orgânico", preco_kg: 4.82 },
    { id: "cat-107", programa_id: "prog-2026", nome: "Rúcula", tipo_producao: "Convencional", preco_kg: 19.34 },
    { id: "cat-108", programa_id: "prog-2026", nome: "Rúcula", tipo_producao: "Orgânico", preco_kg: 25.14 },
    { id: "cat-109", programa_id: "prog-2026", nome: "Salsa", tipo_producao: "Convencional", preco_kg: 18.98 },
    { id: "cat-110", programa_id: "prog-2026", nome: "Salsa", tipo_producao: "Orgânico", preco_kg: 24.67 },
    { id: "cat-111", programa_id: "prog-2026", nome: "Tangerina Morgote/Ponkan", tipo_producao: "Convencional", preco_kg: 9.39 },
    { id: "cat-112", programa_id: "prog-2026", nome: "Tangerina Morgote/Ponkan", tipo_producao: "Orgânico", preco_kg: 12.21 },
    { id: "cat-113", programa_id: "prog-2026", nome: "Tomate Cereja", tipo_producao: "Convencional", preco_kg: 20.68 },
    { id: "cat-114", programa_id: "prog-2026", nome: "Tomate Cereja", tipo_producao: "Orgânico", preco_kg: 26.88 },
    { id: "cat-115", programa_id: "prog-2026", nome: "Tomate Salada", tipo_producao: "Convencional", preco_kg: 8.76 },
    { id: "cat-116", programa_id: "prog-2026", nome: "Tomate Salada", tipo_producao: "Orgânico", preco_kg: 11.39 },
    { id: "cat-117", programa_id: "prog-2026", nome: "Vagem", tipo_producao: "Convencional", preco_kg: 17.67 },
    { id: "cat-118", programa_id: "prog-2026", nome: "Vagem", tipo_producao: "Orgânico", preco_kg: 22.97 },
    { id: "cat-119", programa_id: "prog-2026", nome: "Bebida Láctea", tipo_producao: "Convencional", preco_kg: 6.64 },
    { id: "cat-120", programa_id: "prog-2026", nome: "Bolacha Enriquecida", tipo_producao: "Convencional", preco_kg: 24.00 },
    { id: "cat-121", programa_id: "prog-2026", nome: "Bolacha Tipo Rosquinha", tipo_producao: "Convencional", preco_kg: 24.52 },
    { id: "cat-122", programa_id: "prog-2026", nome: "Bolacha de Polvilho", tipo_producao: "Convencional", preco_kg: 46.35 },
    { id: "cat-123", programa_id: "prog-2026", nome: "Doce de Abóbora", tipo_producao: "Convencional", preco_kg: 25.66 },
    { id: "cat-124", programa_id: "prog-2026", nome: "Doce de Frutas (Demais Frutas)", tipo_producao: "Convencional", preco_kg: 28.45 },
    { id: "cat-125", programa_id: "prog-2026", nome: "Doce de Leite", tipo_producao: "Convencional", preco_kg: 28.01 },
    { id: "cat-126", programa_id: "prog-2026", nome: "Mandioca Descascada", tipo_producao: "Convencional", preco_kg: 8.96 },
    { id: "cat-127", programa_id: "prog-2026", nome: "Mel de Abelha", tipo_producao: "Convencional", preco_kg: 46.17 },
    { id: "cat-128", programa_id: "prog-2026", nome: "Pão de Hot Dog", tipo_producao: "Convencional", preco_kg: 23.65 },
    { id: "cat-129", programa_id: "prog-2026", nome: "Pão de Trigo", tipo_producao: "Convencional", preco_kg: 20.61 },
    { id: "cat-130", programa_id: "prog-2026", nome: "Pão Enriquecido", tipo_producao: "Convencional", preco_kg: 27.03 },
    { id: "cat-131", programa_id: "prog-2026", nome: "Pão Integral", tipo_producao: "Convencional", preco_kg: 25.87 },
    { id: "cat-132", programa_id: "prog-2026", nome: "Rapadura Pura de Cana", tipo_producao: "Convencional", preco_kg: 22.18 }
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
