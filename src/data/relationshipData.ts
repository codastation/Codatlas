export type RelationshipTypeKey =
  | 'casal'
  | 'pais_filhos'
  | 'irmaos'
  | 'amigos'
  | 'trabalho'
  | 'lider_liderado'
  | 'familia_extensa'
  | 'convivencia';

export interface RelationshipWeights {
  /** Multiplier on N/S (worldview, communication language) impact */
  ns: number;
  /** Multiplier on E/I (energy, speaking pace, solitude) impact */
  ei: number;
  /** Multiplier on T/F (logic vs. emotional validation) impact */
  tf: number;
  /** Multiplier on J/P (routine, deadlines, flexibility) impact */
  jp: number;
  /** Multiplier on social class / resource gap penalty */
  socialClass: number;
  /** Multiplier on CID-11 emotional/neurodivergence load impact */
  cidLoad: number;
  /** Multiplier on user notes emotional strain/positive impact */
  notes: number;
  /** Multiplier on classic golden-pair synergy bonus */
  goldenPair: number;
  /** Structural interdependence weight (0.75 = lighter voluntary bond, 1.25 = high-stakes daily/asymmetric bond) */
  structuralWeight: number;
}

export interface RelationshipProfile {
  key: RelationshipTypeKey;
  label: string;
  shortLabel: string;
  category: 'Afetivo' | 'Familiar' | 'Social' | 'Profissional' | 'Cotidiano';
  roleALabel: string;
  roleBLabel: string;
  pairNoun: string; // e.g., "o casal", "pai/mãe e filho(a)", "a amizade"
  pairNounCap: string;
  bondAdjective: string; // e.g., "afetivo", "intergeracional", "fraterno"
  symmetry: 'simetrica' | 'assimetrica';
  symmetryLabel: string;
  structuralWeightLabel: string;
  shortDescription: string;
  literatureRefs: string[];
  literatureSummary: string;
  keyDynamicFocus: string;
  carePrinciple: string;
  conflictTriggerNote: string;
  bridgeSignOff: string; // Appropriate tone for bridge phrases (never "Amor" for coworkers!)
  defaultNotesPlaceholder: string;
  weights: RelationshipWeights;
  pillarLabels: {
    visao: string;
    ritmo: string;
    afeto: string;
    rotina: string;
    blindagem: string;
  };
  trendStages: [string, string, string, string, string];
}

export const RELATIONSHIP_TYPES: RelationshipProfile[] = [
  {
    key: 'casal',
    label: 'Casal / Relacionamento Afetivo',
    shortLabel: 'Casal',
    category: 'Afetivo',
    roleALabel: 'Parceiro(a) A',
    roleBLabel: 'Parceiro(a) B',
    pairNoun: 'o casal',
    pairNounCap: 'O casal',
    bondAdjective: 'afetivo-conjugal',
    symmetry: 'simetrica',
    symmetryLabel: 'Simétrica · Alta interdependência diária',
    structuralWeightLabel: 'Peso Relacional 1.00× (Referência de Alta Convivência)',
    shortDescription:
      'Namoro, noivado ou casamento: alta interdependência emocional, rotina compartilhada e corregulação diária.',
    literatureRefs: [
      'Teoria do Apego Adulto (Bowlby; Hazan & Shaver)',
      'Método Gottman (Proporção 5:1 e Reparo Emocional)',
      'Teoria da Interdependência (Rusbult)',
    ],
    literatureSummary:
      'Segundo Gottman e a Teoria do Apego Adulto, relacionamentos conjugais têm alto peso de corregulação emocional (eixo T/F), ritmo de intimidade (E/I) e divisão prática de vida/recursos (J/P e contexto socioeconômico).',
    keyDynamicFocus: 'Segurança afetiva, reparo rápido após atritos e alinhamento de rotina/futuro.',
    carePrinciple: 'Validar o sentimento antes de debater soluções e confirmar o vínculo antes de pausas.',
    conflictTriggerNote:
      'Em vínculos conjugais, silêncio sem aviso costuma disparar alarme de rejeição e diferenças de classe/rotina viram cobrança silenciosa.',
    bridgeSignOff: 'Eu valorizo muito nós dois',
    defaultNotesPlaceholder:
      'Ex: Conversas profundas à noite, divisão da rotina e aprendizado sobre o tempo de silêncio de cada um...',
    weights: {
      ns: 1.1,
      ei: 1.15,
      tf: 1.3,
      jp: 1.2,
      socialClass: 1.25,
      cidLoad: 1.2,
      notes: 1.2,
      goldenPair: 1.0,
      structuralWeight: 1.0,
    },
    pillarLabels: {
      visao: 'Visão de Futuro (N/S)',
      ritmo: 'Ritmo & Intimidade (E/I)',
      afeto: 'Acolhimento × Razão (T/F)',
      rotina: 'Rotina & Planos (J/P)',
      blindagem: 'Blindagem do Vínculo',
    },
    trendStages: ['Leveza', 'Rotina', 'Cansaço', 'Tensão', 'Pós-Pausa'],
  },
  {
    key: 'pais_filhos',
    label: 'Pais & Filhos (Intergeracional)',
    shortLabel: 'Pais & Filhos',
    category: 'Familiar',
    roleALabel: 'Pai / Mãe / Responsável',
    roleBLabel: 'Filho(a)',
    pairNoun: 'a relação pais e filhos',
    pairNounCap: 'A relação pais e filhos',
    bondAdjective: 'intergeracional de cuidado',
    symmetry: 'assimetrica',
    symmetryLabel: 'Assimétrica · Cuidado, limites & diferenciação',
    structuralWeightLabel: 'Peso Relacional 1.25× (Alta Sensibilidade a Crítica e Regras)',
    shortDescription:
      'Vínculo entre cuidador(a) e filho(a) em qualquer idade: equilibra proteção, autonomia, regras e segurança emocional.',
    literatureRefs: [
      'Estilos Parentais (Diana Baumrind — Autoritativo vs. Autoritário)',
      'Base Segura & Apego (Bowlby & Ainsworth)',
      'Diferenciação do Self na Família (Murray Bowen)',
    ],
    literatureSummary:
      'Na psicologia do desenvolvimento (Baumrind, Bowlby e Bowen), a relação entre pais e filhos é estruturalmente assimétrica: o impacto de críticas/validação (T/F), regras vs. autonomia (J/P) e cuidados de neurodesenvolvimento/saúde mental (CID-11) tem peso ampliado, cabendo ao responsável liderar a regulação emocional.',
    keyDynamicFocus: 'Equilíbrio entre acolhimento seguro (F) e limites consistentes sem rigidez (J/P).',
    carePrinciple:
      'Separar quem o(a) filho(a) é do comportamento em questão; oferecer escuta antes de dar sermão ou impor solução.',
    conflictTriggerNote:
      'Diferenças de J/P (regras vs. liberdade) e T/F (correção seca vs. necessidade de acolhimento) geram ciclos de controle e afastamento intergeracional.',
    bridgeSignOff: 'Eu me importo com você e quero te ouvir com respeito',
    defaultNotesPlaceholder:
      'Ex: Diferença de gerações, combinados de horários/estudos, vontade de conversar sem virar sermão...',
    weights: {
      ns: 0.9,
      ei: 1.1,
      tf: 1.4,
      jp: 1.35,
      socialClass: 0.7,
      cidLoad: 1.35,
      notes: 1.25,
      goldenPair: 0.35,
      structuralWeight: 1.22,
    },
    pillarLabels: {
      visao: 'Ponte Geracional (N/S)',
      ritmo: 'Abertura × Espaço (E/I)',
      afeto: 'Acolhimento × Correção (T/F)',
      rotina: 'Limites & Autonomia (J/P)',
      blindagem: 'Base Segura & Cuidado',
    },
    trendStages: ['Conexão', 'Combinados', 'Pressão', 'Conflito', 'Reparo'],
  },
  {
    key: 'irmaos',
    label: 'Irmãos / Família Nuclear',
    shortLabel: 'Irmãos',
    category: 'Familiar',
    roleALabel: 'Irmão / Irmã A',
    roleBLabel: 'Irmão / Irmã B',
    pairNoun: 'a dupla de irmãos',
    pairNounCap: 'A dupla de irmãos',
    bondAdjective: 'fraterno',
    symmetry: 'simetrica',
    symmetryLabel: 'Horizontal · História compartilhada & diferenciação',
    structuralWeightLabel: 'Peso Relacional 0.95× (Histórico Comum & Comparação)',
    shortDescription:
      'Vínculo entre irmãos ou irmãs: raízes comuns, humor interno, divisão de responsabilidades familiares e respeito às diferenças.',
    literatureRefs: [
      'Dinâmica Fraterna & Desidentificação (Sulloway; Bank & Kahn)',
      'Teoria dos Sistemas Familiares (Murray Bowen)',
      'Lealdades Invisíveis (Boszormenyi-Nagy)',
    ],
    literatureSummary:
      'A literatura sobre vínculos fraternos (Bank & Kahn; Sulloway) mostra que irmãos frequentemente desenvolvem papéis opostos para conquistar espaço próprio. Por isso, diferenças de visão (N/S) são esperadas e saudáveis, enquanto justiça nas tarefas (J/P) e ausência de comparações (T/F) definem a harmonia.',
    keyDynamicFocus: 'Desarmar comparações antigas, repartir responsabilidades e respeitar escolhas distintas.',
    carePrinciple: 'Tratar o outro como indivíduo único, não pelo papel que ocupava na infância.',
    conflictTriggerNote:
      'Frases curtas ou cobranças reativam rapidamente rivalidades antigas e sensação de injustiça familiar.',
    bridgeSignOff: 'A gente cresceu diferente, mas estamos do mesmo lado',
    defaultNotesPlaceholder:
      'Ex: Divisão de cuidados com a família, temperamentos opostos, jeito de rir junto sem entrar em disputa...',
    weights: {
      ns: 0.85,
      ei: 1.05,
      tf: 1.15,
      jp: 1.15,
      socialClass: 0.85,
      cidLoad: 1.1,
      notes: 1.1,
      goldenPair: 0.45,
      structuralWeight: 0.95,
    },
    pillarLabels: {
      visao: 'Olhares de Vida (N/S)',
      ritmo: 'Energia & Presença (E/I)',
      afeto: 'Empatia × Franqueza (T/F)',
      rotina: 'Divisão & Combinados (J/P)',
      blindagem: 'Blindagem Fraterna',
    },
    trendStages: ['Parceria', 'Família', 'Cobrança', 'Atrito', 'Alívio'],
  },
  {
    key: 'amigos',
    label: 'Amigos / Amizade Próxima',
    shortLabel: 'Amigos',
    category: 'Social',
    roleALabel: 'Amigo(a) A',
    roleBLabel: 'Amigo(a) B',
    pairNoun: 'a amizade',
    pairNounCap: 'A amizade',
    bondAdjective: 'de amizade voluntária',
    symmetry: 'simetrica',
    symmetryLabel: 'Simétrica · Vínculo voluntário de afinidade',
    structuralWeightLabel: 'Peso Relacional 0.78× (Baixa Obrigação Diária · Alta Afinidade)',
    shortDescription:
      'Amizades próximas ou de longa data: vínculo escolhido livremente, guiado por conversas, confiança, humor e reciprocidade.',
    literatureRefs: [
      'Teoria da Penetração Social (Altman & Taylor)',
      'Dialética da Amizade: Liberdade × Presença (William Rawlins)',
      'Teoria da Troca Social & Reciprocidade (Kelley & Thibaut)',
    ],
    literatureSummary:
      'Segundo Rawlins e Altman & Taylor, a amizade é um vínculo voluntário com menor atrito de convivência diária: diferenças de rotina (J/P) ou classe pesam bem menos do que num casal, enquanto sintonia de assunto e visão de mundo (N/S) e respeito ao tempo social (E/I) têm peso decisivo.',
    keyDynamicFocus: 'Afinidade de conversas, lealdade sem cobrança de presença diária e escuta sem julgamento.',
    carePrinciple: 'Honrar o ritmo social do amigo: ausência temporária por cansaço não significa fim da amizade.',
    conflictTriggerNote:
      'Diferenças de bateria social (E/I) e expectativas de retorno em mensagens geram distanciamento silencioso quando não conversadas.',
    bridgeSignOff: 'Nossa amizade importa muito pra mim',
    defaultNotesPlaceholder:
      'Ex: Conversas longas quando nos vemos, sumiços na semana corrida, apoio nos momentos difíceis...',
    weights: {
      ns: 1.35,
      ei: 1.1,
      tf: 1.0,
      jp: 0.65,
      socialClass: 0.75,
      cidLoad: 0.85,
      notes: 1.0,
      goldenPair: 0.85,
      structuralWeight: 0.78,
    },
    pillarLabels: {
      visao: 'Sintonia de Papo (N/S)',
      ritmo: 'Bateria Social (E/I)',
      afeto: 'Escuta & Lealdade (T/F)',
      rotina: 'Rolês & Espontaneidade (J/P)',
      blindagem: 'Leveza & Reciprocidade',
    },
    trendStages: ['Encontro', 'Distância', 'Cansaço', 'Ruído', 'Reencontro'],
  },
  {
    key: 'trabalho',
    label: 'Colegas de Trabalho / Sócios',
    shortLabel: 'Trabalho',
    category: 'Profissional',
    roleALabel: 'Colega / Sócio(a) A',
    roleBLabel: 'Colega / Sócio(a) B',
    pairNoun: 'a parceria profissional',
    pairNounCap: 'A parceria profissional',
    bondAdjective: 'profissional e colaborativo',
    symmetry: 'simetrica',
    symmetryLabel: 'Funcional · Foco em entregas e segurança psicológica',
    structuralWeightLabel: 'Peso Relacional 1.15× (Alto Peso em Prazos, Clareza e Feedback)',
    shortDescription:
      'Sócios, dupla de projeto ou colegas de equipe: exige clareza de papéis, prazos confiáveis, feedback direto e respeito cognitivo.',
    literatureRefs: [
      'Segurança Psicológica em Equipes (Amy Edmondson)',
      'Conflito de Tarefa vs. Conflito Relacional (Karen Jehn)',
      'Tipologia Cognitiva & Complementaridade de Equipes (Belbin; Myers-Briggs)',
    ],
    literatureSummary:
      'Estudos de Amy Edmondson e Karen Jehn demonstram que em equipes o conflito de ideias (N/S) pode enriquecer decisões se houver segurança psicológica. Em contrapartida, desalinhamentos de prazo/método (J/P) e feedback percebido como ataque pessoal (T/F) têm peso crítico no desempenho e no desgaste.',
    keyDynamicFocus: 'Acordos objetivos de prazo (J/P), separação entre crítica à ideia e crítica à pessoa (T/F).',
    carePrinciple: 'Documentar combinados por escrito e alinhar expectativas antes de cobrar urgência.',
    conflictTriggerNote:
      'Sob prazo apertado, perfis J/T cobram fechamento seco enquanto perfis P/F sentem microgerenciamento ou desrespeito.',
    bridgeSignOff: 'Estamos no mesmo time para esse projeto dar certo',
    defaultNotesPlaceholder:
      'Ex: Divisão de tarefas, prazos apertados, alinhamento entre estratégia e execução...',
    weights: {
      ns: 1.05,
      ei: 1.05,
      tf: 1.2,
      jp: 1.45,
      socialClass: 0.55,
      cidLoad: 0.95,
      notes: 1.1,
      goldenPair: 0.3,
      structuralWeight: 1.15,
    },
    pillarLabels: {
      visao: 'Visão × Execução (N/S)',
      ritmo: 'Reunião × Foco (E/I)',
      afeto: 'Feedback & Clima (T/F)',
      rotina: 'Prazos & Método (J/P)',
      blindagem: 'Segurança Psicológica',
    },
    trendStages: ['Kickoff', 'Sprint', 'Sobrecarga', 'Prazo Crítico', 'Retro'],
  },
  {
    key: 'lider_liderado',
    label: 'Mentor & Mentorado / Líder & Liderado',
    shortLabel: 'Mentor & Liderado',
    category: 'Profissional',
    roleALabel: 'Mentor(a) / Líder',
    roleBLabel: 'Mentorado(a) / Liderado(a)',
    pairNoun: 'a relação de mentoria/liderança',
    pairNounCap: 'A relação de mentoria/liderança',
    bondAdjective: 'de liderança e desenvolvimento',
    symmetry: 'assimetrica',
    symmetryLabel: 'Assimétrica · Direção, autonomia & desenvolvimento',
    structuralWeightLabel: 'Peso Relacional 1.20× (Alto Impacto de Feedback e Expectativa)',
    shortDescription:
      'Liderança, docência ou mentoria: exige calibrar clareza de expectativa, espaço de erro seguro e autonomia progressiva.',
    literatureRefs: [
      'Liderança Situacional (Hersey & Blanchard)',
      'Segurança Psicológica (Amy Edmondson) & Empatia Assertiva (Kim Scott)',
      'Zona de Desenvolvimento Proximal (Lev Vygotsky)',
    ],
    literatureSummary:
      'Na Liderança Situacional (Hersey & Blanchard) e na teoria de Vygotsky, a assimetria de papel exige que quem lidera adapte seu estilo de feedback (T/F) e nível de estrutura (J/P) ao perfil cognitivo de quem está se desenvolvendo, preservando autonomia e clareza.',
    keyDynamicFocus: 'Feedback claro com respeito humano, critérios explícitos de sucesso e autonomia calibrada.',
    carePrinciple: 'Perguntar qual nível de apoio o outro precisa antes de intervir ou delegar no escuro.',
    conflictTriggerNote:
      'Feedback excessivamente direto (T) sem contexto ou mudanças frequentes de prioridade (P) minam rapidamente a confiança.',
    bridgeSignOff: 'Quero alinhar expectativas para te apoiar da melhor forma',
    defaultNotesPlaceholder:
      'Ex: Alinhamento de metas, estilo de feedback, autonomia nas entregas e comunicação semanal...',
    weights: {
      ns: 1.15,
      ei: 1.1,
      tf: 1.3,
      jp: 1.35,
      socialClass: 0.65,
      cidLoad: 1.0,
      notes: 1.15,
      goldenPair: 0.3,
      structuralWeight: 1.2,
    },
    pillarLabels: {
      visao: 'Direção & Aprendizado (N/S)',
      ritmo: 'Check-in × Autonomia (E/I)',
      afeto: 'Feedback & Confiança (T/F)',
      rotina: 'Estrutura & Metas (J/P)',
      blindagem: 'Clima de Desenvolvimento',
    },
    trendStages: ['Alinhamento', 'Execução', 'Desafio', 'Feedback', 'Evolução'],
  },
  {
    key: 'familia_extensa',
    label: 'Família Extensa (Avós, Tios, Sogros, Primos)',
    shortLabel: 'Família Extensa',
    category: 'Familiar',
    roleALabel: 'Familiar A',
    roleBLabel: 'Familiar B',
    pairNoun: 'o vínculo familiar',
    pairNounCap: 'O vínculo familiar',
    bondAdjective: 'familiar ampliado',
    symmetry: 'simetrica',
    symmetryLabel: 'Intergeracional / Periódica · Fronteiras & respeito',
    structuralWeightLabel: 'Peso Relacional 0.88× (Convivência Periódica & Limites)',
    shortDescription:
      'Avós, tios, sogros, cunhados ou primos: encontros periódicos onde fronteiras claras e respeito a costumes preservam a paz.',
    literatureRefs: [
      'Terapia Familiar Estrutural & Fronteiras (Salvador Minuchin)',
      'Teoria da Solidariedade Intergeracional (Vern Bengtson)',
      'Comunicação Não-Violenta (Marshall Rosenberg)',
    ],
    literatureSummary:
      'Conforme Minuchin e Bengtson, relações de família extensa prosperam com fronteiras nítidas e diplomacia: como não há convivência diária integral, o peso de rotina (J/P) é menor, mas divergências de valores/tradição (N/S) e comentários invasivos (T/F) pedem tato.',
    keyDynamicFocus: 'Limites gentis, respeito a costumes diferentes e evitar triangulações em reuniões.',
    carePrinciple: 'Acolher o afeto sem absorver palpites não solicitados como ataques pessoais.',
    conflictTriggerNote:
      'Encontros longos em datas festivas somam bateria social baixa (E/I) com diferenças geracionais de visão (N/S).',
    bridgeSignOff: 'Respeito muito nossa família e quero manter a paz entre nós',
    defaultNotesPlaceholder:
      'Ex: Almoços de domingo, diferenças de costumes/opiniões, jeito gentil de colocar limites...',
    weights: {
      ns: 1.15,
      ei: 0.95,
      tf: 1.2,
      jp: 0.85,
      socialClass: 0.95,
      cidLoad: 0.85,
      notes: 1.05,
      goldenPair: 0.35,
      structuralWeight: 0.88,
    },
    pillarLabels: {
      visao: 'Valores & Tradição (N/S)',
      ritmo: 'Tempo de Convívio (E/I)',
      afeto: 'Tato & Respeito (T/F)',
      rotina: 'Combinados de Encontro (J/P)',
      blindagem: 'Fronteiras Saudáveis',
    },
    trendStages: ['Encontro', 'Conversa', 'Palpite', 'Limite', 'Harmonia'],
  },
  {
    key: 'convivencia',
    label: 'Moradia / Vizinhos / Qualquer Relação',
    shortLabel: 'Convivência',
    category: 'Cotidiano',
    roleALabel: 'Pessoa A',
    roleBLabel: 'Pessoa B',
    pairNoun: 'a convivência entre vocês',
    pairNounCap: 'A convivência entre vocês',
    bondAdjective: 'de convivência cotidiana',
    symmetry: 'simetrica',
    symmetryLabel: 'Prática · Espaço compartilhado & combinados',
    structuralWeightLabel: 'Peso Relacional 0.98× (Alto Peso em Rotina, Espaço e Contas)',
    shortDescription:
      'Colegas de apartamento, vizinhos, parceiros de viagem ou qualquer relação humana onde rotina, espaço e respeito importam.',
    literatureRefs: [
      'Psicologia Ambiental & Territorialidade (Irwin Altman)',
      'Comunicação Não-Violenta (Marshall Rosenberg)',
      'Acordos de Convivência & Justiça Distributiva',
    ],
    literatureSummary:
      'Na psicologia ambiental de Irwin Altman e na CNV de Marshall Rosenberg, a convivência cotidiana depende acima de tudo de previsibilidade doméstica (J/P), respeito ao silêncio/espaço pessoal (E/I), clareza financeira (classe/recursos) e sensibilidades sensoriais (CID-11).',
    keyDynamicFocus: 'Regras claras de espaço, ruído, limpeza/contas e acordos diretos sem passivo-agressividade.',
    carePrinciple: 'Falar do incômodo prático cedo, com foco no combinado e não no caráter da pessoa.',
    conflictTriggerNote:
      'Diferenças de ordem/improviso (J/P), horários de silêncio (E/I) e divisão de custos criam atrito rápido quando ficam implícitas.',
    bridgeSignOff: 'Quero que a convivência funcione bem e com respeito pros dois',
    defaultNotesPlaceholder:
      'Ex: Divisão da casa/viagem, horários de silêncio, combinados práticos do dia a dia...',
    weights: {
      ns: 0.7,
      ei: 1.25,
      tf: 1.0,
      jp: 1.35,
      socialClass: 1.15,
      cidLoad: 0.95,
      notes: 1.05,
      goldenPair: 0.35,
      structuralWeight: 0.98,
    },
    pillarLabels: {
      visao: 'Estilo de Vida (N/S)',
      ritmo: 'Espaço & Silêncio (E/I)',
      afeto: 'Diálogo Sem Ruído (T/F)',
      rotina: 'Ordem & Combinados (J/P)',
      blindagem: 'Equilíbrio Cotidiano',
    },
    trendStages: ['Acordo', 'Dia a Dia', 'Desgaste', 'Ajuste', 'Fluidez'],
  },
];

export const RELATIONSHIP_MAP: Record<RelationshipTypeKey, RelationshipProfile> =
  RELATIONSHIP_TYPES.reduce(
    (acc, item) => {
      acc[item.key] = item;
      return acc;
    },
    {} as Record<RelationshipTypeKey, RelationshipProfile>
  );

export const VALID_RELATIONSHIP_KEYS = new Set<RelationshipTypeKey>(
  RELATIONSHIP_TYPES.map((r) => r.key)
);

export function sanitizeRelationshipType(val: unknown): RelationshipTypeKey {
  return typeof val === 'string' && VALID_RELATIONSHIP_KEYS.has(val as RelationshipTypeKey)
    ? (val as RelationshipTypeKey)
    : 'casal';
}

export function getRelationshipProfile(key?: RelationshipTypeKey | string | null): RelationshipProfile {
  return RELATIONSHIP_MAP[sanitizeRelationshipType(key)];
}
