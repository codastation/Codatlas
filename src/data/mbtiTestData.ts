export type MbtiAxis = 'EI' | 'SN' | 'TF' | 'JP';

export interface MbtiQuestion {
  id: number;
  axis: MbtiAxis;
  /** +1 means agreeing pushes toward first pole (E, S, T, J); -1 pushes toward second pole (I, N, F, P) */
  direction: 1 | -1;
  context: string;
  statement: string;
}

export const MBTI_TEST_QUESTIONS: MbtiQuestion[] = [
  // E vs I (5 questions)
  {
    id: 1,
    axis: 'EI',
    direction: 1,
    context: 'Energia no Amor',
    statement: 'Quando algo mexe comigo na relação, prefiro conversar na hora em voz alta do que guardar para pensar sozinho.',
  },
  {
    id: 2,
    axis: 'EI',
    direction: -1,
    context: 'Recarga Emocional',
    statement: 'Mesmo amando muito meu par, preciso de momentos em silêncio absoluto para recarregar minha bateria interna.',
  },
  {
    id: 3,
    axis: 'EI',
    direction: 1,
    context: 'Vida a Dois',
    statement: 'Sinto minha energia subir quando saímos com amigos, conhecemos pessoas novas ou agitamos o fim de semana.',
  },
  {
    id: 4,
    axis: 'EI',
    direction: -1,
    context: 'Intimidade',
    statement: 'Em um encontro ideal, prefiro um jantar reservado a dois com conversa profunda do que um lugar barulhento.',
  },
  {
    id: 5,
    axis: 'EI',
    direction: 1,
    context: 'Ritmo de Fala',
    statement: 'Costumo organizar meus pensamentos enquanto falo; o silêncio longo do outro me deixa inquieto.',
  },

  // S vs N (5 questions)
  {
    id: 6,
    axis: 'SN',
    direction: 1,
    context: 'Demonstração de Afeto',
    statement: 'Para mim, amor se prova nos gestos concretos do dia a dia (cuidar, ajudar, cumprir combinados) mais do que em grandes teorias.',
  },
  {
    id: 7,
    axis: 'SN',
    direction: -1,
    context: 'Conexão Mental',
    statement: 'Amo madrugadas conversando sobre futuro, universos paralelos, significados ocultos e "e se a gente...".',
  },
  {
    id: 8,
    axis: 'SN',
    direction: 1,
    context: 'Memória do Casal',
    statement: 'Lembro facilmente de detalhes reais: o lugar exato, a roupa, o sabor da comida e o que cada um disse.',
  },
  {
    id: 9,
    axis: 'SN',
    direction: -1,
    context: 'Intuição Afetiva',
    statement: 'Percebo o clima emocional da relação nas entrelinhas antes mesmo de alguém falar uma palavra.',
  },
  {
    id: 10,
    axis: 'SN',
    direction: -1,
    context: 'Sonhos em Conjunto',
    statement: 'Me empolgo muito mais imaginando novos caminhos e reinvenções do casal do que mantendo a mesma rotina segura.',
  },

  // T vs F (5 questions)
  {
    id: 11,
    axis: 'TF',
    direction: 1,
    context: 'Resolução de Conflitos',
    statement: 'Quando surge um problema, meu primeiro instinto é achar a causa lógica e resolver logo, mesmo que pareça direto demais.',
  },
  {
    id: 12,
    axis: 'TF',
    direction: -1,
    context: 'Acolhimento',
    statement: 'Antes de buscar qualquer solução prática, preciso sentir que meus sentimentos foram acolhidos com carinho.',
  },
  {
    id: 13,
    axis: 'TF',
    direction: 1,
    context: 'Verdade vs Harmonia',
    statement: 'Acredito que uma verdade honesta e objetiva protege mais a relação do que suavizar palavras para evitar desconforto.',
  },
  {
    id: 14,
    axis: 'TF',
    direction: -1,
    context: 'Empatia',
    statement: 'Sinto o humor do meu par quase como se fosse meu e priorizo manter o coração dos dois em paz.',
  },
  {
    id: 15,
    axis: 'TF',
    direction: -1,
    context: 'Decisões do Casal',
    statement: 'Ao tomar uma decisão importante a dois, o impacto emocional pesa mais na minha escolha do que apenas planilhas ou lógica.',
  },

  // J vs P (5 questions)
  {
    id: 16,
    axis: 'JP',
    direction: 1,
    context: 'Combinados & Planos',
    statement: 'Fico muito mais tranquilo quando já sabemos o horário, o lugar e o plano do nosso encontro com antecedência.',
  },
  {
    id: 17,
    axis: 'JP',
    direction: -1,
    context: 'Espontaneidade',
    statement: 'Adoro improvisar na hora — mudar o destino no meio do caminho deixa o romance mais vivo.',
  },
  {
    id: 18,
    axis: 'JP',
    direction: 1,
    context: 'Fechamento de Conversas',
    statement: 'Odeio deixar uma DR ou decisão em aberto; prefiro resolver e fechar o combinado antes de dormir.',
  },
  {
    id: 19,
    axis: 'JP',
    direction: -1,
    context: 'Ritmo Livre',
    statement: 'Regras rígidas demais na rotina me sufocam; prefiro fluir conforme a energia do dia.',
  },
  {
    id: 20,
    axis: 'JP',
    direction: 1,
    context: 'Segurança',
    statement: 'Previsibilidade e constância são a base que me permite relaxar e me entregar por inteiro no amor.',
  },
];

export interface MbtiTestResult {
  code: string;
  percentages: {
    E: number;
    I: number;
    S: number;
    N: number;
    T: number;
    F: number;
    J: number;
    P: number;
  };
}

/**
 * Computes MBTI type and exact axis percentages from a map of questionId -> score (-2..+2).
 */
export function calculateMbtiTestResult(answers: Record<number, number>): MbtiTestResult {
  const sums: Record<MbtiAxis, number> = { EI: 0, SN: 0, TF: 0, JP: 0 };
  const maxPerAxis = 10; // 5 questions * max 2 points

  for (const q of MBTI_TEST_QUESTIONS) {
    const raw = answers[q.id] ?? 0;
    sums[q.axis] += raw * q.direction;
  }

  const toPct = (val: number) => {
    const pct = Math.round(((val + maxPerAxis) / (maxPerAxis * 2)) * 100);
    return Math.max(5, Math.min(95, pct));
  };

  const E = toPct(sums.EI);
  const S = toPct(sums.SN);
  const T = toPct(sums.TF);
  const J = toPct(sums.JP);

  const code = [
    sums.EI >= 0 ? 'E' : 'I',
    sums.SN >= 0 ? 'S' : 'N',
    sums.TF >= 0 ? 'T' : 'F',
    sums.JP >= 0 ? 'J' : 'P',
  ].join('');

  return {
    code,
    percentages: {
      E,
      I: 100 - E,
      S,
      N: 100 - S,
      T,
      F: 100 - T,
      J,
      P: 100 - J,
    },
  };
}

export const MBTI_LOVE_SIGNATURES: Record<string, string> = {
  INTJ: 'Ama com profundidade estratégica, lealdade silenciosa e planos reais de futuro.',
  INTP: 'Ama compartilhando descobertas, humor inteligente e uma devoção genuína sem máscaras.',
  ENTJ: 'Ama protegendo, construindo conquistas juntos e investindo energia total no casal.',
  ENTP: 'Ama provocando risadas, debates até tarde e mantendo a chama da curiosidade acesa.',
  INFJ: 'Ama enxergando a alma do outro, criando um refúgio emocional raro e verdadeiro.',
  INFP: 'Ama com poesia, entrega sincera e desejo de construir um mundo seguro a dois.',
  ENFJ: 'Ama cuidando de cada detalhe emocional, celebrando o par e fortalecendo o vínculo.',
  ENFP: 'Ama com entusiasmo contagiante, afeto criativo e presença luminosa.',
  ISTJ: 'Ama através da constância, da palavra cumprida e da segurança que nunca falha.',
  ISFJ: 'Ama lembrando dos pequenos detalhes, acolhendo com ternura e proteção diária.',
  ESTJ: 'Ama organizando uma vida sólida, cuidando da rotina e defendendo quem ama.',
  ESFJ: 'Ama criando calor de lar, carinho visível e atenção dedicada ao bem-estar do par.',
  ISTP: 'Ama com calma nos momentos difíceis, gestos práticos e espaço respeitoso.',
  ISFP: 'Ama pela beleza do momento presente, toque gentil e autenticidade pura.',
  ESTP: 'Ama vivendo aventuras intensas, energia vibrante e presença sem enrolação.',
  ESFP: 'Ama transformando dias comuns em celebração, carinho espontâneo e leveza.',
};
