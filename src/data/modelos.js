// Modelos de fluxo do app, com os mesmos nomes, ordem e cores das colunas.
const AZUL = '#3B82F6';
const LARANJA = '#F97316';
const AMARELO = '#EAB308';
const CINZA = '#6B7280';
const VERDE = '#22C55E';
const VERMELHO = '#EF4444';
const VIOLETA = '#8B5CF6';

/** @typedef {{ nome: string, cor: string, cat: 'aberta' | 'em_espera' | 'pausada' | 'concluida' | 'nao_feita' }} Coluna */
/** @typedef {{ id: string, nome: string, resumo: string, tipo: 'individual' | 'time', colunas: Coluna[], exemplos: { t: string, cor: string, col: number }[] }} Modelo */

/** @type {(nome: string, cor: string, cat: Coluna['cat']) => Coluna} */
const col = (nome, cor, cat) => ({ nome, cor, cat });

/** @type {Modelo[]} */
export const MODELOS = [
  {
    id: 'simples',
    nome: 'Simples',
    tipo: 'individual',
    resumo: 'O básico para organizar o dia.',
    colunas: [col('A fazer', AZUL, 'aberta'), col('Fazendo', LARANJA, 'aberta'), col('Feito', VERDE, 'concluida'), col('Não feito', VERMELHO, 'nao_feita')],
    exemplos: [
      { t: 'Marcar o dentista', cor: '#EC4899', col: 0 },
      { t: 'Separar documentos', cor: '#14B8A6', col: 0 },
      { t: 'Montar a estante', cor: '#F97316', col: 1 },
      { t: 'Pagar a internet', cor: '#22C55E', col: 2 },
    ],
  },
  {
    id: 'completo',
    nome: 'Completo',
    tipo: 'individual',
    resumo: 'Para quem quer acompanhar cada etapa.',
    colunas: [
      col('A fazer', AZUL, 'aberta'), col('Fazendo', LARANJA, 'aberta'), col('Esperando', AMARELO, 'em_espera'),
      col('Pausado', CINZA, 'pausada'), col('Feito', VERDE, 'concluida'), col('Não feito', VERMELHO, 'nao_feita'),
    ],
    exemplos: [
      { t: 'Renovar o seguro', cor: '#3B82F6', col: 0 },
      { t: 'Declarar imposto', cor: '#8B5CF6', col: 1 },
      { t: 'Orçamento do pintor', cor: '#F97316', col: 2 },
      { t: 'Vender a bicicleta', cor: '#14B8A6', col: 3 },
      { t: 'Trocar a lâmpada', cor: '#EAB308', col: 4 },
    ],
  },
  {
    id: 'metas',
    nome: 'Metas',
    tipo: 'individual',
    resumo: 'Objetivos maiores, passo a passo.',
    colunas: [
      col('Metas', AZUL, 'aberta'), col('Em andamento', LARANJA, 'aberta'), col('Pausada', CINZA, 'pausada'),
      col('Alcançada', VERDE, 'concluida'), col('Não alcançada', VERMELHO, 'nao_feita'),
    ],
    exemplos: [
      { t: 'Juntar para a viagem', cor: '#14B8A6', col: 0 },
      { t: 'Correr 5 km', cor: '#22C55E', col: 1 },
      { t: 'Ler 12 livros', cor: '#8B5CF6', col: 1 },
      { t: 'Aprender violão', cor: '#EC4899', col: 2 },
      { t: 'Quitar o cartão', cor: '#F97316', col: 3 },
    ],
  },
  {
    id: 'estudos',
    nome: 'Estudos',
    tipo: 'individual',
    resumo: 'Matérias, cursos e revisões.',
    colunas: [
      col('Para estudar', AZUL, 'aberta'), col('Estudando', LARANJA, 'aberta'), col('Revisar', VIOLETA, 'aberta'),
      col('Aprendido', VERDE, 'concluida'), col('Não feito', VERMELHO, 'nao_feita'),
    ],
    exemplos: [
      { t: 'Probabilidade', cor: '#3B82F6', col: 0 },
      { t: 'Revolução Francesa', cor: '#EF4444', col: 0 },
      { t: 'Verbos em inglês', cor: '#EC4899', col: 1 },
      { t: 'Função afim', cor: '#3B82F6', col: 2 },
      { t: 'Fotossíntese', cor: '#22C55E', col: 3 },
    ],
  },
  {
    id: 'dia',
    nome: 'Dia a dia',
    tipo: 'individual',
    resumo: 'Rotina e tarefas da casa.',
    colunas: [col('Hoje', AZUL, 'aberta'), col('Fazendo', LARANJA, 'aberta'), col('Feito', VERDE, 'concluida'), col('Não feito', VERMELHO, 'nao_feita')],
    exemplos: [
      { t: 'Regar as plantas', cor: '#22C55E', col: 0 },
      { t: 'Feira da semana', cor: '#F97316', col: 0 },
      { t: 'Lavar a roupa', cor: '#3B82F6', col: 1 },
      { t: 'Passear com o cachorro', cor: '#EAB308', col: 2 },
    ],
  },
  {
    id: 'tarefas',
    nome: 'Tarefas',
    tipo: 'individual',
    resumo: 'Lista de tarefas com acompanhamento.',
    colunas: [
      col('Pendente', AZUL, 'aberta'), col('Em andamento', LARANJA, 'aberta'), col('Aguardando', AMARELO, 'em_espera'),
      col('Concluída', VERDE, 'concluida'), col('Não feita', VERMELHO, 'nao_feita'),
    ],
    exemplos: [
      { t: 'Atualizar o currículo', cor: '#8B5CF6', col: 0 },
      { t: 'Escrever o artigo', cor: '#3B82F6', col: 1 },
      { t: 'Resposta do banco', cor: '#EAB308', col: 2 },
      { t: 'Enviar a proposta', cor: '#14B8A6', col: 3 },
    ],
  },
  {
    id: 'time-completo',
    nome: 'Modelo Completo Padrão',
    tipo: 'time',
    resumo: 'Todas as etapas de um time, com espera e pausa.',
    colunas: [
      col('A fazer', AZUL, 'aberta'), col('Fazendo', LARANJA, 'aberta'), col('Feito', VERDE, 'concluida'),
      col('Esperando devolutiva', AMARELO, 'em_espera'), col('Pausado', CINZA, 'pausada'), col('Não feito', VERMELHO, 'nao_feita'),
    ],
    exemplos: [
      { t: 'Montar a proposta', cor: '#3B82F6', col: 0 },
      { t: 'Revisar contrato', cor: '#8B5CF6', col: 1 },
      { t: 'Enviar relatório', cor: '#14B8A6', col: 2 },
      { t: 'Aprovação do cliente', cor: '#EAB308', col: 3 },
      { t: 'Novo catálogo', cor: '#EC4899', col: 4 },
    ],
  },
  {
    id: 'suporte',
    nome: 'Time de suporte',
    tipo: 'time',
    resumo: 'Do chamado novo ao resolvido.',
    colunas: [
      col('Novo', AZUL, 'aberta'), col('Em atendimento', LARANJA, 'aberta'), col('Aguardando cliente', AMARELO, 'em_espera'),
      col('Resolvido', VERDE, 'concluida'), col('Não feito', VERMELHO, 'nao_feita'),
    ],
    exemplos: [
      { t: 'Erro ao entrar', cor: '#EF4444', col: 0 },
      { t: 'Dúvida na fatura', cor: '#3B82F6', col: 0 },
      { t: 'Relatório em branco', cor: '#F97316', col: 1 },
      { t: 'Enviar comprovante', cor: '#EAB308', col: 2 },
      { t: 'Trocar o e-mail', cor: '#22C55E', col: 3 },
    ],
  },
  {
    id: 'campo',
    nome: 'Time de campo',
    tipo: 'time',
    resumo: 'Para quem trabalha na rua.',
    colunas: [
      col('A fazer', AZUL, 'aberta'), col('Em campo', LARANJA, 'aberta'), col('Aguardando', AMARELO, 'em_espera'),
      col('Concluído', VERDE, 'concluida'), col('Não feito', VERMELHO, 'nao_feita'),
    ],
    exemplos: [
      { t: 'Visita na loja 12', cor: '#8B5CF6', col: 0 },
      { t: 'Instalar o roteador', cor: '#3B82F6', col: 1 },
      { t: 'Peça de reposição', cor: '#EAB308', col: 2 },
      { t: 'Vistoria do galpão', cor: '#14B8A6', col: 3 },
    ],
  },
  {
    id: 'time-simples',
    nome: 'Simples',
    tipo: 'time',
    resumo: 'O mínimo para o time enxergar o dia.',
    colunas: [col('A fazer', AZUL, 'aberta'), col('Fazendo', LARANJA, 'aberta'), col('Feito', VERDE, 'concluida'), col('Não feito', VERMELHO, 'nao_feita')],
    exemplos: [
      { t: 'Escala de sábado', cor: '#EC4899', col: 0 },
      { t: 'Contar o estoque', cor: '#F97316', col: 1 },
      { t: 'Abrir a loja', cor: '#22C55E', col: 2 },
    ],
  },
];

/** @param {string} id */
export const modelo = (id) => {
  const m = MODELOS.find((x) => x.id === id);
  if (!m) throw new Error(`Modelo desconhecido: ${id}`);
  return m;
};
