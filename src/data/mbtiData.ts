export type MbtiGroup = 'Analistas' | 'Diplomatas' | 'Sentinelas' | 'Exploradores';

export type SocialClassKey = 'baixa' | 'media_baixa' | 'media' | 'media_alta' | 'alta';

export interface MbtiInfo {
  code: string;
  name: string;
  group: MbtiGroup;
  stack: string;
  style: string;
  need: string;
}

import {
  type CidDomain,
  type CidInfo,
  CID11_CHAPTER_06,
  LEGACY_CODE_TO_CID11,
  formatCidLabel,
} from './cid11Data';
import {
  type RelationshipTypeKey,
  type RelationshipWeights,
  type RelationshipProfile,
  RELATIONSHIP_TYPES,
  RELATIONSHIP_MAP,
  VALID_RELATIONSHIP_KEYS,
  sanitizeRelationshipType,
  getRelationshipProfile,
} from './relationshipData';

export {
  type CidDomain,
  type CidInfo,
  CID11_CHAPTER_06,
  formatCidLabel,
  type RelationshipTypeKey,
  type RelationshipWeights,
  type RelationshipProfile,
  RELATIONSHIP_TYPES,
  RELATIONSHIP_MAP,
  VALID_RELATIONSHIP_KEYS,
  sanitizeRelationshipType,
  getRelationshipProfile,
};

export interface GroupPalette {
  group: MbtiGroup;
  primary: string;
  secondary: string;
  softBg: string;
  glowRgba: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
}

export const GROUP_PALETTES: Record<MbtiGroup, GroupPalette> = {
  Analistas: {
    group: 'Analistas',
    primary: '#88619A',
    secondary: '#6B467D',
    softBg: '#F3E8FF',
    glowRgba: 'rgba(136, 97, 154, 0.16)',
    badgeBg: '#F3E8FF',
    badgeBorder: 'rgba(136, 97, 154, 0.34)',
    badgeText: '#6B467D',
  },
  Diplomatas: {
    group: 'Diplomatas',
    primary: '#33A474',
    secondary: '#267D58',
    softBg: '#DCFCE7',
    glowRgba: 'rgba(51, 164, 116, 0.16)',
    badgeBg: '#DCFCE7',
    badgeBorder: 'rgba(51, 164, 116, 0.34)',
    badgeText: '#1F6B4B',
  },
  Sentinelas: {
    group: 'Sentinelas',
    primary: '#4298B4',
    secondary: '#2F778F',
    softBg: '#E0F2FE',
    glowRgba: 'rgba(66, 152, 180, 0.16)',
    badgeBg: '#E0F2FE',
    badgeBorder: 'rgba(66, 152, 180, 0.34)',
    badgeText: '#235E73',
  },
  Exploradores: {
    group: 'Exploradores',
    primary: '#E4AE3A',
    secondary: '#C48E1F',
    softBg: '#FEF3C7',
    glowRgba: 'rgba(228, 174, 58, 0.18)',
    badgeBg: '#FEF3C7',
    badgeBorder: 'rgba(228, 174, 58, 0.4)',
    badgeText: '#92640E',
  },
};

export const MBTI_DB: MbtiInfo[] = [
  { code: 'INTJ', name: 'Arquiteto', group: 'Analistas', stack: 'Ni - Te - Fi - Se', style: 'Pensa lá na frente, busca soluções estruturadas e guarda os sentimentos mais fundos para si.', need: 'Precisa de espaço sem pressão e conversas calmas para se abrir com confiança.' },
  { code: 'INTP', name: 'Lógico', group: 'Analistas', stack: 'Ti - Ne - Si - Fe', style: 'Analisa tudo por dentro, desmonta problemas complexos e foge de cobranças no calor da hora.', need: 'Precisa de tempo para processar sozinho antes de colocar em palavras o que pensa e sente.' },
  { code: 'ENTJ', name: 'Comandante', group: 'Analistas', stack: 'Te - Ni - Se - Fi', style: 'Assume a frente, organiza metas rápidas e pode parecer exigente quando quer proteger ou resolver algo.', need: 'Precisa lembrar que acolher a pessoa vale mais do que vencer a discussão.' },
  { code: 'ENTP', name: 'Inovador / Debatedor', group: 'Analistas', stack: 'Ne - Ti - Fe - Si', style: 'Mente rápida, adora debater ideias, usa humor e improviso para lidar com tensões.', need: 'Precisa desacelerar a fala e mostrar que leva o impacto emocional do outro a sério.' },
  { code: 'INFJ', name: 'Apoiador / Conselheiro', group: 'Diplomatas', stack: 'Ni - Fe - Ti - Se', style: 'Lê o clima emocional no ar, absorve a dor alheia e se fecha quando se sente incompreendido.', need: 'Precisa de ambientes gentis, validação sincera e zero gritaria.' },
  { code: 'INFP', name: 'Mediador', group: 'Diplomatas', stack: 'Fi - Ne - Si - Te', style: 'Sente tudo com muita profundidade, guia-se por valores internos e trava quando se sente julgado.', need: 'Precisa de escuta respeitosa sem críticas duras ou ironias.' },
  { code: 'ENFJ', name: 'Protagonista', group: 'Diplomatas', stack: 'Fe - Ni - Se - Ti', style: 'Cuida de todo mundo, busca harmonia intensa nas relações e sofre quando percebe frieza.', need: 'Precisa aprender a descansar sem tentar salvar ou consertar o outro o tempo todo.' },
  { code: 'ENFP', name: 'Ativista', group: 'Diplomatas', stack: 'Ne - Fi - Te - Si', style: 'Entusiasmado, expressivo, caloroso nas trocas e sensível a qualquer sinal de rejeição.', need: 'Precisa de confirmação clara de consideração e liberdade para ser autêntico.' },
  { code: 'ISTJ', name: 'Logístico', group: 'Sentinelas', stack: 'Si - Te - Fi - Ne', style: 'Demonstra cuidado cumprindo a palavra, mantendo a rotina segura e resolvendo o que é prático.', need: 'Precisa de combinados claros e previsibilidade sem mudanças bruscas.' },
  { code: 'ISFJ', name: 'Defensor', group: 'Sentinelas', stack: 'Si - Fe - Ti - Ne', style: 'Cuida nos pequenos detalhes do dia a dia, evita conflitos e guarda mágoas em silêncio.', need: 'Precisa ser reconhecido pelo que faz e ter espaço seguro para dizer o que incomoda.' },
  { code: 'ESTJ', name: 'Executivo', group: 'Sentinelas', stack: 'Te - Si - Ne - Fi', style: 'Prático, direto ao ponto, foca em fazer a vida funcionar e organizar responsabilidades.', need: 'Precisa suavizar o tom de voz para não soar como cobrança em momentos frágeis.' },
  { code: 'ESFJ', name: 'Cônsul', group: 'Sentinelas', stack: 'Fe - Si - Ne - Ti', style: 'Atencioso, atento ao bem-estar de quem convive consigo e abalado quando há distância ou conflito.', need: 'Precisa de consideração visível, reconhecimento sincero e presença confiável.' },
  { code: 'ISTP', name: 'Virtuoso', group: 'Exploradores', stack: 'Ti - Se - Ni - Fe', style: 'Calmo na crise, resolve problemas com a mão na massa e detesta drama prolongado.', need: 'Precisa de autonomia e conversas curtas, diretas e sem pressão.' },
  { code: 'ISFP', name: 'Aventureiro', group: 'Exploradores', stack: 'Fi - Se - Ni - Te', style: 'Gentil na presença e no momento atual, sensível a críticas e avesso a confrontos.', need: 'Precisa de delicadeza, respeito ao seu ritmo e gestos concretos de cuidado.' },
  { code: 'ESTP', name: 'Empresário', group: 'Exploradores', stack: 'Se - Ti - Fe - Ni', style: 'Energia pura, age rápido no presente, fala sem rodeios e vira a página depressa.', need: 'Precisa frear a impulsividade e ouvir até o fim antes de partir para a ação.' },
  { code: 'ESFP', name: 'Animador', group: 'Exploradores', stack: 'Se - Fi - Te - Ni', style: 'Caloroso, traz leveza para o ambiente, vive o agora e murcha em climas pesados.', need: 'Precisa de leveza, acolhimento caloroso e conversas sem tom de sermão.' },
];

export const MAX_CIDS_PER_PARTNER = 8;
export const MAX_CUSTOM_SCENARIOS = 15;

export interface SocialClassMeta {
  short: string;
  full: string;
  moneyLens: string;
  pressureNote: string;
  coupleNeed: string;
}

export const CLASS_LABELS: Record<SocialClassKey, SocialClassMeta> = {
  baixa: {
    short: 'Classe Baixa / Origem Popular',
    full: 'Segurança Material, Esforço Diário & Proteção',
    moneyLens: 'Valoriza segurança concreta, sente peso imediato com gastos imprevistos e carrega forte senso de responsabilidade prática.',
    pressureNote: 'Sob aperto financeiro ou imprevistos, pode entrar em estado de alerta e confundir descanso do outro com descaso.',
    coupleNeed: 'Transparência sobre recursos, respeito ao esforço diário e segurança de que vocês cooperam nas dificuldades.',
  },
  media_baixa: {
    short: 'Classe Média Baixa',
    full: 'Estabilidade, Planejamento de Contas & Cautela',
    moneyLens: 'Equilibra o orçamento mês a mês com cuidado, evita desperdícios e preza por combinados prévios antes de gastar.',
    pressureNote: 'Mudanças bruscas de planos ou despesas surpresa costumam gerar ansiedade silenciosa e tensão na conversa.',
    coupleNeed: 'Previsibilidade financeira, acordos claros e valorização das conquistas cotidianas.',
  },
  media: {
    short: 'Classe Média',
    full: 'Equilíbrio entre Rotina, Conforto & Metas',
    moneyLens: 'Busca conciliar responsabilidade financeira com pequenos prazeres, lazer e projetos de médio prazo.',
    pressureNote: 'Pode se desgastar tentando equilibrar trabalho, contas, rotina e tempo de qualidade sem pausa real.',
    coupleNeed: 'Alinhamento entre planos futuros e momentos simples de descanso sem cobrança excessiva de produtividade.',
  },
  media_alta: {
    short: 'Classe Média Alta',
    full: 'Qualidade de Vida, Carreira & Projetos',
    moneyLens: 'Acostumado a mais margem de escolha; tende a priorizar experiências, conforto e autonomia nas decisões.',
    pressureNote: 'Pode subestimar o peso emocional que gastos ou incertezas têm para quem cresceu com menos folga material.',
    coupleNeed: 'Diálogo honesto sobre expectativas de padrão de vida sem pressões invisíveis ou comparações.',
  },
  alta: {
    short: 'Classe Alta',
    full: 'Autonomia, Padrão de Vida & Propósito',
    moneyLens: 'Foca em liberdade, otimização de tempo, experiências e visão de longo prazo sem medo imediato de escassez.',
    pressureNote: 'Pode desconectar-se sem querer das preocupações práticas do outro ou cobrar alto desempenho emocional.',
    coupleNeed: 'Presença humana genuína além do conforto material e escuta paciente sem pressa de resolver tudo.',
  },
};

// Catálogo completo da CID-11 Capítulo 06 (6A00–6E8Z) importado de ./cid11Data.ts

export interface PartnerConfig {
  name: string;
  mbti: string;
  socialClass: SocialClassKey;
  cids: string[];
}

export interface CoupleSyncState {
  relationshipType: RelationshipTypeKey;
  partnerA: PartnerConfig;
  partnerB: PartnerConfig;
  notes: string;
  humanLensActive: boolean;
  premiumUnlocked: boolean;
  lastSyncLabel: string;
  lastSyncIso: string;
}

export const DEFAULT_COUPLE_STATE: CoupleSyncState = {
  relationshipType: 'casal',
  partnerA: {
    name: 'Lucas',
    mbti: 'ENTP',
    socialClass: 'media',
    cids: [],
  },
  partnerB: {
    name: 'Marina',
    mbti: 'INFJ',
    socialClass: 'media',
    cids: [],
  },
  notes: 'Conversas profundas, muita troca de ideias e aprendizado constante sobre o tempo de silêncio e o ritmo de cada um.',
  humanLensActive: true,
  premiumUnlocked: true,
  lastSyncLabel: '',
  lastSyncIso: '',
};

export interface PartnerMeta {
  config: PartnerConfig;
  mbti: MbtiInfo;
  palette: GroupPalette;
  cls: SocialClassMeta;
  cids: CidInfo[];
  domains: Set<CidDomain>;
  isE: boolean;
  isN: boolean;
  isT: boolean;
  isJ: boolean;
}

export function getMbti(code: string): MbtiInfo {
  return MBTI_DB.find((m) => m.code === code) || MBTI_DB[0];
}

export function getPartnerMeta(config: PartnerConfig): PartnerMeta {
  const mbti = getMbti(config.mbti);
  const palette = GROUP_PALETTES[mbti.group];
  const cls = CLASS_LABELS[config.socialClass] || CLASS_LABELS.media;
  const uniqueCodes = Array.from(new Set(config.cids || [])).slice(0, MAX_CIDS_PER_PARTNER);
  const resolvedCids = uniqueCodes
    .map((code) => {
      const normalizedCode = LEGACY_CODE_TO_CID11[code] || code;
      return CID11_CHAPTER_06.find((c) => c.code === normalizedCode);
    })
    .filter((c): c is CidInfo => Boolean(c));
  const domains = new Set<CidDomain>(resolvedCids.map((c) => c.domain));

  return {
    config,
    mbti,
    palette,
    cls,
    cids: resolvedCids,
    domains,
    isE: mbti.code[0] === 'E',
    isN: mbti.code[1] === 'N',
    isT: mbti.code[2] === 'T',
    isJ: mbti.code[3] === 'J',
  };
}

export function getPartnerPrimaryTraitLabel(meta: PartnerMeta, humanLens: boolean): string {
  if (humanLens) {
    return `${meta.mbti.name.split('/')[0].trim()} · ${meta.isE ? 'Expressão Rápida' : 'Reflexão Interna'}`;
  }
  return `Pilha ${meta.mbti.stack}`;
}

export interface ContextTipItem {
  id: string;
  category: 'classe' | 'cid' | 'sinergia';
  badge: string;
  title: string;
  text: string;
  actionTip: string;
}

export type SyncScoreTier = 'alta' | 'media' | 'baixa';

export interface SyncSubMetric {
  id: string;
  label: string;
  value: number;
  status: 'bom' | 'cautela' | 'critico';
  detail: string;
  weightLabel?: string;
}

export interface SyncTrendPoint {
  stage: string;
  harmony: number;
  friction: number;
}

export interface WeightBreakdownItem {
  axis: string;
  label: string;
  multiplier: number;
  note: string;
}

export interface NotesAnalysis {
  hasNotes: boolean;
  rawExcerpt: string;
  detectedThemes: string[];
  good: string;
  bad: string;
  caution: string;
}

export interface CoupleSyncResult {
  relationship: RelationshipProfile;
  weightBreakdown: WeightBreakdownItem[];
  score: number;
  scoreTier: SyncScoreTier;
  scoreVerdictTitle: string;
  scoreVerdictSummary: string;
  archetype: string;
  archetypeSubtitle: string;
  subMetrics: SyncSubMetric[];
  trendCurve: SyncTrendPoint[];
  notesAnalysis: NotesAnalysis;
  viralTags: string[];
  mbtiInsights: string[];
  collisions: { badge: string; text: string }[];
  contextTips: ContextTipItem[];
  socialClassSummary: string;
  seesaw: {
    title: string;
    subtitle: string;
    tip: string;
    curveA: string;
    curveB: string;
  };
}

const SOCIAL_CLASS_RANK: Record<SocialClassKey, number> = {
  baixa: 0,
  media_baixa: 1,
  media: 2,
  media_alta: 3,
  alta: 4,
};

export function buildSocialClassContextTip(
  metaA: PartnerMeta,
  metaB: PartnerMeta,
  relationshipType: RelationshipTypeKey = 'casal'
): { summary: string; tip: ContextTipItem } {
  const rel = getRelationshipProfile(relationshipType);
  const rankA = SOCIAL_CLASS_RANK[metaA.config.socialClass] ?? 2;
  const rankB = SOCIAL_CLASS_RANK[metaB.config.socialClass] ?? 2;
  const diff = Math.abs(rankA - rankB);
  const weightNote =
    rel.weights.socialClass >= 1.1
      ? `Em ${rel.pairNoun}, diferenças de recursos e padrão de vida têm peso alto (${rel.weights.socialClass.toFixed(2)}×) no cotidiano.`
      : rel.weights.socialClass <= 0.75
      ? `Em ${rel.pairNoun}, o peso socioeconômico é moderado (${rel.weights.socialClass.toFixed(2)}×), mas ainda influencia expectativas de tempo e custos.`
      : `Em ${rel.pairNoun}, o contexto socioeconômico (${rel.weights.socialClass.toFixed(2)}×) molda como cada um reage a pressão e prioridades.`;

  if (diff === 0) {
    return {
      summary: `Mesma origem/contexto: ${metaA.cls.short}`,
      tip: {
        id: 'classe-igual',
        category: 'classe',
        badge: `Contexto Social · ${metaA.cls.short} · Peso ${rel.weights.socialClass.toFixed(2)}×`,
        title: `Visão de Rotina & Recursos Alinhada (${metaA.cls.short})`,
        text: `${metaA.config.name} (${metaA.mbti.code}) e ${metaB.config.name} (${metaB.mbti.code}) compartilham o contexto de ${metaA.cls.short}. ${weightNote} ${metaA.cls.pressureNote}`,
        actionTip: metaA.cls.coupleNeed,
      },
    };
  }

  const cautious = rankA < rankB ? metaA : metaB;
  const flexible = rankA < rankB ? metaB : metaA;
  const gapLabel = diff >= 2 ? 'Contraste Forte de Origem' : 'Ajuste de Expectativa Material';

  return {
    summary: `${metaA.cls.short} × ${metaB.cls.short}`,
    tip: {
      id: 'classe-contraste',
      category: 'classe',
      badge: `${gapLabel} · Peso ${rel.weights.socialClass.toFixed(2)}×`,
      title: `Ponte entre ${cautious.config.name} (${cautious.cls.short}) e ${flexible.config.name} (${flexible.cls.short})`,
      text: `${weightNote} ${cautious.config.name} traz a lente de ${cautious.cls.short} (${cautious.cls.moneyLens.toLowerCase()}), enquanto ${flexible.config.name} vive a perspectiva de ${flexible.cls.short} (${flexible.cls.moneyLens.toLowerCase()}). Sem diálogo aberto, cautela parece frieza e espontaneidade parece descuido.`,
      actionTip:
        rel.key === 'trabalho' || rel.key === 'lider_liderado'
          ? `Alinhem expectativas de disponibilidade, ferramentas e custos do trabalho sem pressupor que ambos partem da mesma folga de tempo ou recursos.`
          : `Combinem limites transparentes para encontros, projetos e despesas sem julgamento: validem a busca por segurança de ${cautious.config.name} e a busca por leveza/autonomia de ${flexible.config.name}.`,
    },
  };
}

export function buildCidContextTips(
  metaA: PartnerMeta,
  metaB: PartnerMeta,
  relationshipType: RelationshipTypeKey = 'casal'
): ContextTipItem[] {
  const rel = getRelationshipProfile(relationshipType);
  const tips: ContextTipItem[] = [];
  const isWork = rel.key === 'trabalho' || rel.key === 'lider_liderado';
  const isParentChild = rel.key === 'pais_filhos';

  const buildPartnerCidTip = (partner: PartnerMeta, other: PartnerMeta, slot: 'A' | 'B') => {
    if (partner.cids.length === 0) return;
    const codesLabel = partner.cids.map((c) => formatCidLabel(c)).join(', ');
    const impacts = partner.cids
      .slice(0, 3)
      .map((c) => `${formatCidLabel(c)} (${c.human}): ${c.impact}`);
    const multiNote =
      partner.cids.length >= 2
        ? ` Como ${partner.config.name} selecionou ${partner.cids.length} condições simultâneas (peso ${rel.weights.cidLoad.toFixed(2)}× em ${rel.shortLabel}), a sobrecarga se acumula mais rápido.`
        : '';

    const specialActions: string[] = [];
    if (partner.domains.has('vinculo')) {
      specialActions.push(
        isWork
          ? 'garantir previsibilidade e feedback sem ambiguidade ("nosso alinhamento segue firme, vamos retomar em 15 min")'
          : `reafirmar segurança antes de qualquer pausa ("${rel.bridgeSignOff}, só vou respirar 15 min e volto")`
      );
    }
    if (partner.domains.has('personalidade')) {
      specialActions.push('manter combinados objetivos, limites claros de respeito mútuo e comunicação sem ambiguidade');
    }
    if (partner.domains.has('neuro')) {
      specialActions.push(
        isParentChild
          ? 'usar rotinas visuais, instruções literais passo a passo e espaço de descompressão sensorial sem punição'
          : 'usar combinados visuais, mensagens diretas sem indiretas e tempo de descompressão sensorial'
      );
    }
    if (partner.domains.has('ansiedade') || partner.domains.has('trauma')) {
      specialActions.push('evitar tom de urgência, gritos ou cobranças surpresa');
    }
    if (partner.domains.has('humor') || partner.domains.has('somatico')) {
      specialActions.push('proteger descanso/sono e acolher dias de bateria baixa sem cobrar performance');
    }
    if (partner.domains.has('controle')) {
      specialActions.push('avisar mudanças de plano com antecedência e evitar críticas sobre hábitos/aparência');
    }
    if (partner.domains.has('impulso') || partner.domains.has('substancia')) {
      specialActions.push('aplicar regra da pausa de 10 minutos antes de responder no calor do momento e manter rede de apoio');
    }
    if (partner.domains.has('psicose') || partner.domains.has('organico') || partner.domains.has('intelectual')) {
      specialActions.push('usar frases calmas e concretas, manter rotina previsível e preservar acompanhamento médico contínuo');
    }

    tips.push({
      id: `cid-partner-${slot}`,
      category: 'cid',
      badge: `Cuidado ${partner.config.name} · ${partner.cids.length} CID${partner.cids.length > 1 ? 's' : ''} (${codesLabel})`,
      title: `Guia de Acolhimento para ${partner.config.name} (${partner.mbti.code}) em ${rel.shortLabel}`,
      text: `${impacts.join(' ')}${multiNote}`,
      actionTip: `Como ${other.config.name} (${other.mbti.code}) ajuda melhor: ${
        specialActions.length > 0
          ? specialActions.join('; ')
          : partner.cids[0].impact
      }.`,
    });
  };

  buildPartnerCidTip(metaA, metaB, 'A');
  buildPartnerCidTip(metaB, metaA, 'B');

  // Cross-pair CID & MBTI synergy tip
  if (metaA.cids.length > 0 && metaB.cids.length > 0) {
    const overlapDomains = Array.from(metaA.domains).filter((d) => metaB.domains.has(d));
    const totalCount = metaA.cids.length + metaB.cids.length;
    tips.push({
      id: 'cid-sinergia-dupla',
      category: 'sinergia',
      badge: `Sinergia de Cuidados · ${totalCount} CIDs ativos (${rel.shortLabel})`,
      title:
        overlapDomains.length > 0
          ? `Sensibilidade Compartilhada (${metaA.config.name} & ${metaB.config.name})`
          : `Equilíbrio de Cuidados Complementares`,
      text:
        overlapDomains.length > 0
          ? `Os dois carregam sensibilidades parecidas (${overlapDomains.join(', ')}). Quando o dia aperta para ambos ao mesmo tempo em ${rel.pairNoun}, evitem tentar "consertar" o outro na hora — priorizem calma, limites claros e descanso.`
          : `${metaA.config.name} (${metaA.cids.map((c) => formatCidLabel(c)).join(', ')}) e ${metaB.config.name} (${metaB.cids.map((c) => formatCidLabel(c)).join(', ')}) têm gatilhos diferentes. O segredo é não medir o limite do outro pela própria régua.`,
      actionTip:
        'Criem um sinal rápido de "modo pausa/cuidado" (uma palavra combinada) para avisar quando a carga emocional ou sensorial estiver alta antes de qualquer atrito.',
    });
  } else if (metaA.cids.length === 0 && metaB.cids.length === 0) {
    tips.push({
      id: 'cid-dica-opcional',
      category: 'sinergia',
      badge: 'CID-11 (Cap. 06) Opcional · Até 8 por Pessoa',
      title: 'Personalize ainda mais com CIDs de Cuidado Emocional',
      text: `Nenhum CID-11 foi adicionado ainda. Se ${metaA.config.name} ou ${metaB.config.name} convive com TDAH, autismo, ansiedade, depressão, transtornos de personalidade ou sensibilidade emocional, adicione até 8 códigos do Capítulo 06 na aba Perfis & Vínculo.`,
      actionTip: `O peso dos CIDs (${rel.weights.cidLoad.toFixed(2)}× em ${rel.shortLabel}) ajusta automaticamente a pontuação, o Simulador, o Relatório e a IA.`,
    });
  }

  return tips;
}

const ARCHETYPE_MATRIX: Record<string, { title: string; subtitle: string }> = {
  'Analistas-Analistas': {
    title: 'Arquitetos do Infinito',
    subtitle: 'Duas mentes estratégicas que constroem ideias, planos de futuro e conversas profundas sem superficialidade.',
  },
  'Analistas-Diplomatas': {
    title: 'Caos Criativo & Alma',
    subtitle: 'A ponte entre a lógica afiada e a intuição humana profunda — uma troca magnética que expande os dois.',
  },
  'Analistas-Sentinelas': {
    title: 'Estratégia & Porto Seguro',
    subtitle: 'Visão de longo prazo somada à confiabilidade prática que faz qualquer combinado sair do papel.',
  },
  'Analistas-Exploradores': {
    title: 'Laboratório de Alta Voltagem',
    subtitle: 'Curiosidade intelectual misturada com agilidade no presente — zero tédio e improviso criativo.',
  },
  'Diplomatas-Diplomatas': {
    title: 'Telepatia Humana',
    subtitle: 'Compreensão no olhar, conversas sobre propósito e um espaço onde nenhum sentimento é diminuído.',
  },
  'Diplomatas-Sentinelas': {
    title: 'Raízes & Sensibilidade',
    subtitle: 'O cuidado concreto do dia a dia acolhendo a profundidade de quem enxerga sentidos além da superfície.',
  },
  'Diplomatas-Exploradores': {
    title: 'Chama Livre & Empatia',
    subtitle: 'Profundidade emocional que encontra leveza, riso solto e coragem para viver o agora.',
  },
  'Sentinelas-Sentinelas': {
    title: 'Fortaleza Confiável',
    subtitle: 'Palavra cumprida, rotina protegida e lealdade consistente nos dias tranquilos e nos dias difíceis.',
  },
  'Sentinelas-Exploradores': {
    title: 'Âncora & Vento Livre',
    subtitle: 'O equilíbrio entre quem organiza o terreno e quem puxa o outro para viver novas perspectivas.',
  },
  'Exploradores-Exploradores': {
    title: 'Energia em Movimento',
    subtitle: 'Liberdade, presença prática intensa e decisões ágeis construídas na ação.',
  },
};

function normalizeNoteText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const POSITIVE_NOTE_TERMS = [
  'amor', 'carinho', 'quimica', 'calma', 'parceria', 'respeito', 'dialogo',
  'terapia', 'risada', 'apoio', 'saudade', 'abraco', 'sintonia', 'confianca',
  'paz', 'paciencia', 'madrugada', 'profund', 'juntos', 'cuidado', 'acolh',
  'leveza', 'feliz', 'alegria', 'compreens', 'cumplic', 'escuta',
];

const STRAIN_NOTE_TERMS = [
  'briga', 'brigando', 'discuss', 'atrito', 'frio', 'frieza', 'distanc',
  'cansa', 'exaust', 'ciume', 'medo', 'grito', 'choro', 'culpa', 'dinheiro',
  'divida', 'cobranca', 'cobrand', 'estresse', 'crise', 'termino', 'duvida',
  'desconfi', 'solidao', 'impacien', 'mentira', 'traic', 'raiva', 'pressao',
  'tenso', 'tensao', 'sufoc', 'abandono', 'trava', 'travando', 'machuc',
];

function analyzeCoupleNotes(
  metaA: PartnerMeta,
  metaB: PartnerMeta,
  rawNotes: string,
  scoreTier: SyncScoreTier,
  rel: RelationshipProfile
): NotesAnalysis {
  const trimmed = (rawNotes || '').trim();
  const hasNotes = trimmed.length > 0;
  const norm = normalizeNoteText(trimmed);

  const detectedThemes: string[] = [];
  if (/(quimica|amor|carinho|abraco|paixao|saudade|sintonia|profund|madrugada|alma|amizade|confianca|parceria)/.test(norm)) {
    detectedThemes.push('Conexão & Sintonia');
  }
  if (/(conversa|dialogo|falar|silencio|ouvir|escuta|mensagem|whatsapp|tempo|feedback|reuniao)/.test(norm)) {
    detectedThemes.push('Ritmo de Comunicação');
  }
  if (/(briga|discuss|atrito|grito|raiva|critica|cobranca|orgulho|teimos|sermao|autoritar)/.test(norm)) {
    detectedThemes.push('Atrito & Cobrança');
  }
  if (/(frio|frieza|distanc|solidao|afast|ausenc|sumi)/.test(norm)) {
    detectedThemes.push('Distanciamento');
  }
  if (/(dinheiro|conta|gasto|divida|trabalho|cansac|exaust|rotina|plano|futuro|casa|prazo|entrega|estudo|horario)/.test(norm)) {
    detectedThemes.push('Rotina, Prazos & Pressão');
  }
  if (/(ciume|medo|duvida|desconfi|abandono|ansiedade|crise|insegur|controle|limite)/.test(norm)) {
    detectedThemes.push('Limites & Alerta Emocional');
  }
  if (detectedThemes.length === 0) {
    detectedThemes.push(hasNotes ? `Contexto de ${rel.shortLabel}` : `Base MBTI, Vínculo (${rel.shortLabel}) & CIDs`);
  }

  const nA = metaA.config.name;
  const nB = metaB.config.name;
  const cA = metaA.mbti.code;
  const cB = metaB.mbti.code;
  const domA = metaA.mbti.stack.split(' - ')[0];
  const domB = metaB.mbti.stack.split(' - ')[0];
  const infA = metaA.mbti.stack.split(' - ')[3];
  const infB = metaB.mbti.stack.split(' - ')[3];

  const excerpt = hasNotes
    ? trimmed.length > 150
      ? `${trimmed.slice(0, 147)}...`
      : trimmed
    : `Nenhuma nota registrada ainda — leitura gerada pela matriz de ${rel.label}.`;

  const cidListA = metaA.cids.map((c) => formatCidLabel(c)).join(', ');
  const cidListB = metaB.cids.map((c) => formatCidLabel(c)).join(', ');
  const classDiff = Math.abs(
    (SOCIAL_CLASS_RANK[metaA.config.socialClass] ?? 2) -
      (SOCIAL_CLASS_RANK[metaB.config.socialClass] ?? 2)
  );

  const hasTheme = (t: string) => detectedThemes.includes(t);

  // 1) POR QUE ISSO PODE SER BOM
  const goodParts: string[] = [];
  if (hasTheme('Conexão & Sintonia') || hasTheme('Ritmo de Comunicação')) {
    goodParts.push(
      hasNotes
        ? `Em ${rel.pairNoun}, o registro (“${excerpt}”) ativa o encontro entre ${domA} de ${nA} (${cA}) e ${domB} de ${nB} (${cB}).`
        : `Em ${rel.pairNoun}, ${nA} (${cA}, ${rel.roleALabel}) e ${nB} (${cB}, ${rel.roleBLabel}) possuem pontos complementares de troca (${domA} × ${domB}).`
    );
  } else if (hasNotes) {
    goodParts.push(
      `Mesmo quando as notas citam desafios em ${rel.pairNoun} (“${excerpt}”), nomear o momento dá a ${nA} (${cA}) e ${nB} (${cB}) clareza para recalibrar combinados.`
    );
  } else {
    goodParts.push(
      `Na dinâmica de ${rel.label}, o potencial entre ${nA} (${cA}) e ${nB} (${cB}) se apoia na complementaridade de ${domA} × ${domB}.`
    );
  }

  if (metaA.isN && metaB.isN) {
    goodParts.push(
      `Como ambos usam intuição (N × N), conversas sobre sentido, ideias e longo prazo fluem rapidamente (peso ${rel.weights.ns.toFixed(2)}× nesta relação).`
    );
  } else if (metaA.isN !== metaB.isN) {
    const intuit = metaA.isN ? metaA : metaB;
    const sens = metaA.isN ? metaB : metaA;
    goodParts.push(
      rel.key === 'trabalho' || rel.key === 'lider_liderado'
        ? `A diversidade cognitiva N × S é valiosa em projetos: ${intuit.config.name} (${intuit.mbti.code}) enxerga estratégia enquanto ${sens.config.name} (${sens.mbti.code}) garante execução concreta.`
        : `${intuit.config.name} (${intuit.mbti.code}) traz leitura de entrelinhas e horizontes enquanto ${sens.config.name} (${sens.mbti.code}) ancora ${rel.pairNoun} em fatos e cuidado concreto.`
    );
  } else {
    goodParts.push(
      `Com percepção prática compartilhada (S × S), vocês constroem confiança no cotidiano real e em gestos objetivos.`
    );
  }

  if (metaA.isT !== metaB.isT) {
    const tP = metaA.isT ? metaA : metaB;
    const fP = metaA.isT ? metaB : metaA;
    goodParts.push(
      `Na hora de decidir, a objetividade de ${tP.config.name} (${tP.mbti.code}) equilibra a leitura humana de ${fP.config.name} (${fP.mbti.code}).`
    );
  } else {
    goodParts.push(
      `Compartilhar o eixo ${metaA.isT ? 'lógico (T × T)' : 'empático (F × F)'} reduz ruído sobre intenção e tom de resposta.`
    );
  }

  // 2) POR QUE ISSO PODE SER RUIM
  const badParts: string[] = [];
  if (hasTheme('Atrito & Cobrança') || hasTheme('Distanciamento') || hasTheme('Limites & Alerta Emocional')) {
    badParts.push(
      `Os sinais registrados (“${excerpt}”) pressionam os pontos mais vulneráveis em ${rel.pairNoun}: sob estresse, ${nA} (${cA}) cai na função inferior ${infA} e ${nB} (${cB}) reage via ${infB}.`
    );
  } else if (hasNotes) {
    badParts.push(
      `Mesmo num cenário favorável (“${excerpt}”), ${rel.conflictTriggerNote}`
    );
  } else {
    badParts.push(
      `${rel.conflictTriggerNote} Sem combinados claros, pequenas divergências entre ${nA} (${cA}) e ${nB} (${cB}) acumulam desgaste silencioso.`
    );
  }

  if (metaA.isE !== metaB.isE) {
    const ext = metaA.isE ? metaA : metaB;
    const intr = metaA.isE ? metaB : metaA;
    badParts.push(
      `${ext.config.name} (${ext.mbti.code}) pode pressionar por resposta imediata enquanto ${intr.config.name} (${intr.mbti.code}) precisa recuar para pensar — esse descompasso pesa ${rel.weights.ei.toFixed(2)}× em ${rel.shortLabel}.`
    );
  } else if (metaA.isJ !== metaB.isJ) {
    const jP = metaA.isJ ? metaA : metaB;
    const pP = metaA.isJ ? metaB : metaA;
    badParts.push(
      `A busca por estrutura/prazo de ${jP.config.name} (${jP.mbti.code}) choca com o ritmo adaptável de ${pP.config.name} (${pP.mbti.code}) — atrito de peso ${rel.weights.jp.toFixed(2)}× nesta relação.`
    );
  }

  if (classDiff >= 1 && rel.weights.socialClass >= 0.85) {
    badParts.push(
      `A diferença de contexto material (${metaA.cls.short} × ${metaB.cls.short}) pode gerar expectativas silenciosas sobre custos, folga e prioridades.`
    );
  }

  if (metaA.cids.length > 0 || metaB.cids.length > 0) {
    const cidDesc = [
      metaA.cids.length > 0 ? `${nA}: ${cidListA}` : '',
      metaB.cids.length > 0 ? `${nB}: ${cidListB}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    badParts.push(
      `Com condições CID-11 ativas (${cidDesc}, peso ${rel.weights.cidLoad.toFixed(2)}×), a reserva emocional/sensorial encurta rápido e cobranças fora de hora escalam o estresse.`
    );
  }

  // 3) POR QUE EXIGE CAUTELA
  const cautionParts: string[] = [];
  if (scoreTier === 'baixa') {
    cautionParts.push(
      `Com o índice em zona crítica para ${rel.pairNoun}, ${nA} (${rel.roleALabel}) e ${nB} (${rel.roleBLabel}) não podem operar no piloto automático.`
    );
  } else if (scoreTier === 'media') {
    cautionParts.push(
      `A faixa mediana em ${rel.shortLabel} engana: parece funcionar na superfície, mas pede manutenção consciente (${rel.carePrinciple.toLowerCase()}).`
    );
  } else {
    cautionParts.push(
      `Alta sintonia não dispensa cuidado: ${rel.carePrinciple}`
    );
  }

  if (rel.symmetry === 'assimetrica') {
    cautionParts.push(
      `Por ser uma relação assimétrica (${rel.roleALabel} → ${rel.roleBLabel}, peso estrutural ${rel.weights.structuralWeight.toFixed(2)}×), cabe especialmente a ${nA} zelar pela segurança psicológica e calibrar o tom das cobranças.`
    );
  } else if (hasTheme('Rotina, Prazos & Pressão') || classDiff >= 1) {
    cautionParts.push(
      `Alinhem expectativas práticas e limites de ${metaA.cls.short} / ${metaB.cls.short} com acordos explícitos antes da tensão crescer.`
    );
  }

  if (metaA.domains.has('vinculo') || metaB.domains.has('vinculo') || metaA.domains.has('trauma') || metaB.domains.has('trauma')) {
    cautionParts.push(
      `Com sensibilidade de vínculo/trauma ativa, toda pausa exige confirmação explícita de respeito e horário de retorno.`
    );
  } else if (metaA.domains.has('neuro') || metaB.domains.has('neuro')) {
    cautionParts.push(
      `Com perfil neurodivergente ativo, substituam indiretas por combinações literais, visuais e previsíveis.`
    );
  } else {
    cautionParts.push(
      `Respeitem o ciclo ${metaA.isE ? 'fala-processa' : 'silêncio-fala'} de ${nA} e ${metaB.isE ? 'fala-processa' : 'silêncio-fala'} de ${nB} usando pausas combinadas de 15 min.`
    );
  }

  return {
    hasNotes,
    rawExcerpt: excerpt,
    detectedThemes,
    good: goodParts.join(' '),
    bad: badParts.join(' '),
    caution: cautionParts.join(' '),
  };
}

export function computeCoupleSync(
  metaA: PartnerMeta,
  metaB: PartnerMeta,
  notes = '',
  relationshipType: RelationshipTypeKey = 'casal'
): CoupleSyncResult {
  const rel = getRelationshipProfile(relationshipType);
  const w = rel.weights;

  // Base score varies slightly by structural interdependence (voluntary friendships have lower structural friction than asymmetric/high-stakes bonds)
  let score = 62;
  if (rel.key === 'amigos') score += 4; // Rawlins: voluntary affinity buffer
  else if (rel.key === 'familia_extensa') score += 2; // Minuchin: periodic contact reduces daily friction
  else if (rel.key === 'pais_filhos') score -= 2; // Baumrind/Bowen: intergenerational asymmetry demands active care
  else if (rel.key === 'lider_liderado') score -= 1; // Hersey-Blanchard: power asymmetry amplifies feedback impact

  // Sub-metric raw calculations (0-100) tailored by relationship literature
  let eiScore =
    metaA.isE !== metaB.isE
      ? rel.key === 'convivencia'
        ? 72
        : 84
      : metaA.isE
      ? rel.key === 'trabalho' || rel.key === 'amigos'
        ? 76
        : 68
      : rel.key === 'convivencia' || rel.key === 'trabalho'
      ? 80
      : 74;

  let nsScore =
    metaA.isN === metaB.isN
      ? 90
      : rel.key === 'trabalho' || rel.key === 'lider_liderado'
      ? 68 // Belbin/Edmondson: strategic + operational diversity adds value in teams
      : rel.key === 'irmaos' || rel.key === 'convivencia'
      ? 62 // Sulloway: sibling de-identification & roommates don't need same N/S
      : rel.key === 'pais_filhos'
      ? 58
      : 46;

  let tfScore =
    metaA.isT === metaB.isT
      ? !metaA.isT
        ? 88
        : rel.key === 'trabalho' || rel.key === 'lider_liderado'
        ? 86
        : 76
      : rel.key === 'pais_filhos' && metaA.isT && !metaB.isT
      ? 44 // Baumrind: dry T parent vs sensitive F child needs extra warmth
      : rel.key === 'amigos'
      ? 64
      : 54;

  let jpScore =
    metaA.isJ === metaB.isJ
      ? metaA.isJ
        ? 88
        : rel.key === 'trabalho'
        ? 70 // P×P work teams need explicit deadlines
        : 80
      : rel.key === 'amigos' || rel.key === 'familia_extensa'
      ? 68 // Less daily routine collision
      : rel.key === 'trabalho' || rel.key === 'convivencia'
      ? 42 // High deadline/chore friction
      : 48;

  // Weighted N/S worldview harmony
  const rawNsDelta =
    metaA.isN === metaB.isN
      ? 11
      : rel.key === 'trabalho' || rel.key === 'lider_liderado'
      ? 3 // Complementary strategic/practical view is a plus when structured
      : rel.key === 'irmaos' || rel.key === 'convivencia'
      ? -3
      : -8;
  score += rawNsDelta * w.ns;

  // Weighted E/I energy & communication rhythm
  const rawEiDelta =
    metaA.isE !== metaB.isE
      ? rel.key === 'convivencia'
        ? -2 // Quiet home vs social home friction
        : 5
      : !metaA.isE && !metaB.isE
      ? 4
      : rel.key === 'amigos'
      ? 5
      : 2;
  score += rawEiDelta * w.ei;

  // Weighted T/F empathy vs logic bridge
  let rawTfDelta =
    metaA.isT === metaB.isT
      ? !metaA.isT
        ? 8
        : rel.key === 'trabalho' || rel.key === 'lider_liderado'
        ? 9
        : 6
      : -4;
  // Baumrind (authoritative warmth) & Kim Scott (Radical Candor) asymmetry checks
  if (rel.key === 'pais_filhos') {
    if (!metaA.isT && metaB.isT) rawTfDelta += 3; // Warm parent + logical child communicates well
    if (metaA.isT && !metaB.isT) rawTfDelta -= 4; // Strict logical parent + sensitive child needs deliberate warmth
    if (metaA.isT && metaA.isJ && !metaB.isT && !metaB.isJ) {
      score -= 5; // Authoritarian rigidity clash risk (Baumrind)
      tfScore = Math.max(36, tfScore - 6);
    }
  } else if (rel.key === 'lider_liderado') {
    if (metaA.isT && !metaB.isT) rawTfDelta -= 3; // Leader needs empathy-first framing (Radical Candor)
    if (!metaA.isT && metaA.isJ) score += 3; // Supportive structured mentor bonus (Vygotsky scaffolding)
  }
  score += rawTfDelta * w.tf;

  // Weighted J/P structure & deadline rhythm
  const rawJpDelta =
    metaA.isJ === metaB.isJ
      ? metaA.isJ
        ? 7
        : rel.key === 'trabalho'
        ? 2
        : 6
      : -6;
  score += rawJpDelta * w.jp;

  // Golden pair & temperament synergy (weighted heavily for couples/friends, lightly for work/family)
  const pairSet = new Set([metaA.mbti.code, metaB.mbti.code]);
  const isGoldenPair =
    (pairSet.has('ENTP') && pairSet.has('INFJ')) ||
    (pairSet.has('ENFP') && pairSet.has('INTJ')) ||
    (pairSet.has('ENTJ') && pairSet.has('INFP')) ||
    (pairSet.has('ENFJ') && pairSet.has('INFP')) ||
    (pairSet.has('ESTP') && pairSet.has('ISFJ')) ||
    (pairSet.has('ISTP') && pairSet.has('ESFJ'));

  if (isGoldenPair) {
    score += 11 * w.goldenPair;
  } else if (metaA.mbti.code === metaB.mbti.code) {
    score += rel.key === 'trabalho' ? 2 : 4;
  }

  // Work & leadership specific team synergy (Belbin / Edmondson): structured strategist + empathetic/practical executor
  if ((rel.key === 'trabalho' || rel.key === 'lider_liderado') && metaA.isN !== metaB.isN && (metaA.isJ || metaB.isJ)) {
    score += 4;
  }

  if (
    (metaA.mbti.group === 'Analistas' && metaB.mbti.group === 'Diplomatas') ||
    (metaA.mbti.group === 'Diplomatas' && metaB.mbti.group === 'Analistas') ||
    (metaA.mbti.group === 'Diplomatas' && metaB.mbti.group === 'Diplomatas') ||
    (metaA.mbti.group === 'Sentinelas' && metaB.mbti.group === 'Sentinelas')
  ) {
    score += Math.round(4 * Math.max(0.5, w.goldenPair));
  } else if (
    metaA.isN !== metaB.isN &&
    metaA.isT !== metaB.isT &&
    metaA.isJ !== metaB.isJ
  ) {
    score -= Math.round(4 * w.structuralWeight);
  }

  // Social class gap impact weighted by relationship type
  const classDiff = Math.abs(
    (SOCIAL_CLASS_RANK[metaA.config.socialClass] ?? 2) -
      (SOCIAL_CLASS_RANK[metaB.config.socialClass] ?? 2)
  );
  const rawClassDelta = classDiff === 0 ? 2 : classDiff === 1 ? -2 : classDiff === 2 ? -6 : -11;
  score += rawClassDelta * w.socialClass;

  // CID load impact weighted by relationship type
  const totalCids = metaA.cids.length + metaB.cids.length;
  const rawCidPenalty = Math.min(24, totalCids * (totalCids >= 3 ? 4 : 3));
  const isHeavyDomain = (m: PartnerMeta) =>
    m.domains.has('vinculo') ||
    m.domains.has('trauma') ||
    m.domains.has('impulso') ||
    m.domains.has('personalidade') ||
    m.domains.has('psicose') ||
    m.domains.has('substancia');
  const rawHeavyPenalty = isHeavyDomain(metaA) && isHeavyDomain(metaB) ? 5 : 0;
  const cidPenalty = Math.round(rawCidPenalty * w.cidLoad);
  const heavyDomainPenalty = Math.round(rawHeavyPenalty * w.cidLoad);
  score -= cidPenalty + heavyDomainPenalty;

  // Notes impact weighted by relationship type
  const normNotes = normalizeNoteText(notes);
  let posHits = 0;
  let strainHits = 0;
  for (const term of POSITIVE_NOTE_TERMS) {
    if (normNotes.includes(term)) posHits += 1;
  }
  for (const term of STRAIN_NOTE_TERMS) {
    if (normNotes.includes(term)) strainHits += 1;
  }
  const rawNotesDelta = Math.min(8, posHits * 2) - Math.min(18, strainHits * 4);
  const notesDelta = Math.round(rawNotesDelta * w.notes);
  score += notesDelta;

  score = Math.max(18, Math.min(98, Math.round(score)));

  const scoreTier: SyncScoreTier =
    score >= 80 ? 'alta' : score >= 55 ? 'media' : 'baixa';

  const scoreVerdictTitle =
    scoreTier === 'alta'
      ? `SINTONIA ALTA (${rel.shortLabel.toUpperCase()}) · VÍNCULO RESILIENTE`
      : scoreTier === 'media'
      ? `ZONA SENSÍVEL (${rel.shortLabel.toUpperCase()}) · PEDE COMBINADOS ATIVOS`
      : `ALERTA DE ATRITO (${rel.shortLabel.toUpperCase()}) · ALTA CARGA DE AJUSTE`;

  const scoreVerdictSummary =
    scoreTier === 'alta'
      ? `Excelente índice (${score}%) para ${rel.pairNoun}: a combinação cognitiva e os pesos de ${rel.shortLabel} favorecem fluidez, confiança e margem real para atravessar dias exigentes.`
      : scoreTier === 'media'
      ? `Índice intermediário (${score}%) para ${rel.pairNoun}: funciona bem na superfície, mas os eixos de maior peso em ${rel.shortLabel} pedem alinhamento explícito para evitar desgaste silencioso.`
      : `Índice crítico (${score}%) para ${rel.pairNoun}: forte colisão nos eixos que mais pesam neste tipo de vínculo (${rel.keyDynamicFocus.toLowerCase()}). Estruturar conversas aqui protege os dois.`;

  // Contextual Blindagem sub-metric
  const contextShieldScore = Math.max(
    18,
    Math.min(
      96,
      Math.round(
        86 -
          classDiff * 10 * w.socialClass -
          cidPenalty * 1.6 -
          heavyDomainPenalty * 1.8 +
          notesDelta * 1.8
      )
    )
  );

  const toStatus = (v: number): 'bom' | 'cautela' | 'critico' =>
    v >= 75 ? 'bom' : v >= 55 ? 'cautela' : 'critico';

  const goldenBoost = isGoldenPair ? Math.round(14 * w.goldenPair) : 0;
  const clampSub = (v: number) => Math.max(22, Math.min(98, Math.round(v)));

  const nsFinal = clampSub(nsScore + goldenBoost * 0.4);
  const eiFinal = clampSub(eiScore + goldenBoost * 0.3);
  const tfFinal = clampSub(tfScore + goldenBoost * 0.6);
  const jpFinal = clampSub(jpScore + goldenBoost * 0.4);

  const subMetrics: SyncSubMetric[] = [
    {
      id: 'visao',
      label: rel.pillarLabels.visao,
      value: nsFinal,
      status: toStatus(nsFinal),
      detail: metaA.isN === metaB.isN ? 'Mesmo idioma mental' : rel.key === 'trabalho' ? 'Estratégia × Execução' : 'Abstrato × Concreto',
      weightLabel: `Peso ${w.ns.toFixed(2)}×`,
    },
    {
      id: 'ritmo',
      label: rel.pillarLabels.ritmo,
      value: eiFinal,
      status: toStatus(eiFinal),
      detail: metaA.isE !== metaB.isE ? 'Expressão × Pausa' : metaA.isE ? 'Dupla expansiva' : 'Dupla reservada',
      weightLabel: `Peso ${w.ei.toFixed(2)}×`,
    },
    {
      id: 'afeto',
      label: rel.pillarLabels.afeto,
      value: tfFinal,
      status: toStatus(tfFinal),
      detail: metaA.isT === metaB.isT ? 'Critério parecido' : 'Lógica × Acolhimento',
      weightLabel: `Peso ${w.tf.toFixed(2)}×`,
    },
    {
      id: 'rotina',
      label: rel.pillarLabels.rotina,
      value: jpFinal,
      status: toStatus(jpFinal),
      detail: metaA.isJ === metaB.isJ ? 'Ritmo de agenda alinhado' : 'Estrutura × Flexibilidade',
      weightLabel: `Peso ${w.jp.toFixed(2)}×`,
    },
    {
      id: 'blindagem',
      label: rel.pillarLabels.blindagem,
      value: contextShieldScore,
      status: toStatus(contextShieldScore),
      detail: `${totalCids} CID(s) · ${classDiff === 0 ? 'Mesma classe' : `Dif. classe ${classDiff}`}`,
      weightLabel: `Peso ${w.cidLoad.toFixed(2)}×`,
    },
  ];

  const weightBreakdown: WeightBreakdownItem[] = [
    {
      axis: 'T/F',
      label: rel.pillarLabels.afeto,
      multiplier: w.tf,
      note: w.tf >= 1.25 ? 'Peso crítico nesta relação' : w.tf >= 1.05 ? 'Peso relevante' : 'Peso moderado',
    },
    {
      axis: 'J/P',
      label: rel.pillarLabels.rotina,
      multiplier: w.jp,
      note: w.jp >= 1.25 ? 'Peso crítico em prazos/regras' : w.jp <= 0.85 ? 'Baixa rigidez estrutural' : 'Peso equilibrado',
    },
    {
      axis: 'N/S',
      label: rel.pillarLabels.visao,
      multiplier: w.ns,
      note: w.ns >= 1.2 ? 'Afinidade de visão decisiva' : w.ns <= 0.9 ? 'Diferenças são toleradas' : 'Complementaridade ativa',
    },
    {
      axis: 'E/I',
      label: rel.pillarLabels.ritmo,
      multiplier: w.ei,
      note: w.ei >= 1.2 ? 'Espaço e silêncio pesam alto' : 'Ritmo negociável',
    },
    {
      axis: 'CID-11',
      label: 'Carga Emocional & Neuro',
      multiplier: w.cidLoad,
      note: w.cidLoad >= 1.2 ? 'Alta exigência de cuidado' : 'Impacto moderado',
    },
    {
      axis: 'Classe',
      label: 'Contexto Socioeconômico',
      multiplier: w.socialClass,
      note: w.socialClass >= 1.1 ? 'Alto impacto no dia a dia' : w.socialClass <= 0.75 ? 'Impacto reduzido neste vínculo' : 'Impacto moderado',
    },
  ];

  // Trend curve across 5 relationship-specific stages
  const baseH = score;
  const baseF = Math.max(8, 100 - score);
  const clampPct = (v: number) => Math.max(8, Math.min(96, Math.round(v)));
  const stages = rel.trendStages;
  const trendCurve: SyncTrendPoint[] = [
    {
      stage: stages[0],
      harmony: clampPct(baseH + 8),
      friction: clampPct(baseF * 0.44),
    },
    {
      stage: stages[1],
      harmony: clampPct(baseH - (metaA.isJ !== metaB.isJ ? Math.round(7 * w.jp) : 2)),
      friction: clampPct(baseF * 0.72 + classDiff * 4 * w.socialClass),
    },
    {
      stage: stages[2],
      harmony: clampPct(baseH - Math.round(13 * w.structuralWeight) - cidPenalty * 0.38),
      friction: clampPct(baseF * 1.04 + cidPenalty * 0.55),
    },
    {
      stage: stages[3],
      harmony: clampPct(baseH - Math.round(20 * w.structuralWeight) - (metaA.isE !== metaB.isE ? Math.round(5 * w.ei) : 2)),
      friction: clampPct(baseF * 1.24 * Math.min(1.15, w.structuralWeight) + strainHits * 4),
    },
    {
      stage: stages[4],
      harmony: clampPct(scoreTier === 'baixa' ? baseH + 4 : baseH + 7),
      friction: clampPct(scoreTier === 'baixa' ? baseF * 0.9 : baseF * 0.52),
    },
  ];

  const notesAnalysis = analyzeCoupleNotes(metaA, metaB, notes, scoreTier, rel);

  // Archetype lookup
  const key1 = `${metaA.mbti.group}-${metaB.mbti.group}`;
  const key2 = `${metaB.mbti.group}-${metaA.mbti.group}`;
  let arch = ARCHETYPE_MATRIX[key1] || ARCHETYPE_MATRIX[key2] || {
    title: 'Sincronia Singular',
    subtitle: 'Duas trajetórias únicas aprendendo a caminhar no mesmo compasso.',
  };

  if (metaA.mbti.code === 'ENTP' && metaB.mbti.code === 'INFJ') {
    arch = {
      title: 'Caos Criativo & Profundidade',
      subtitle: `Na dinâmica de ${rel.shortLabel}, a mente elétrica do Inovador encontra o olhar intuitivo do Conselheiro — troca rara de visão e sentido.`,
    };
  } else if (metaA.mbti.code === metaB.mbti.code) {
    arch = {
      title: `Espelho ${metaA.mbti.code}`,
      subtitle: `Em ${rel.pairNoun}, vocês reconhecem instantaneamente as forças e os pontos sensíveis um do outro.`,
    };
  } else {
    arch = {
      title: arch.title,
      subtitle: `${arch.subtitle} (${rel.shortLabel} · ${rel.symmetry === 'assimetrica' ? 'vínculo assimétrico' : 'vínculo horizontal'}).`,
    };
  }

  // 7 Viral Quick Tags for the 9:16 Stories Card (tailored to relationship type!)
  const tag1 = `Vínculo: ${rel.shortLabel} (${rel.weights.structuralWeight.toFixed(2)}×)`;

  const tag2 =
    metaA.isN && metaB.isN
      ? rel.key === 'trabalho' || rel.key === 'lider_liderado'
        ? 'Visão estratégica compartilhada'
        : 'Conversas profundas sem filtro'
      : metaA.isN !== metaB.isN
      ? rel.key === 'trabalho' || rel.key === 'lider_liderado'
        ? 'Estratégia + Execução prática'
        : 'Ideias altas + Pé no chão'
      : 'Confiança no dia a dia concreto';

  const riskLevel =
    metaA.isE && metaB.isE
      ? 'Ritmo de fala: Alto (Fogo × Fogo)'
      : metaA.isE !== metaB.isE
      ? 'Ritmo: Expressão × Pausa (15 min)'
      : 'Ritmo: Silêncio longo (falar cedo)';

  const tag4 =
    metaA.isT !== metaB.isT
      ? rel.key === 'pais_filhos'
        ? 'Firmeza + Acolhimento seguro'
        : rel.key === 'trabalho' || rel.key === 'lider_liderado'
        ? 'Clareza técnica + Clima humano'
        : 'Equilíbrio Razão & Empatia'
      : metaA.isT
      ? 'Sinceridade direta e objetiva'
      : 'Empatia e cuidado mútuo';

  const tag5 =
    metaA.isJ !== metaB.isJ
      ? rel.key === 'trabalho' || rel.key === 'lider_liderado'
        ? 'Método + Criatividade flexível'
        : 'Planejamento + Improviso livre'
      : metaA.isJ
      ? 'Combinados e prazos alinhados'
      : 'Leveza e adaptação no caminho';

  const tag6 = `Sincronia ${metaA.mbti.code} × ${metaB.mbti.code}: ${score}%`;

  const tag7 =
    rel.key === 'pais_filhos'
      ? 'Regra de ouro: Ouvir antes de corrigir'
      : rel.key === 'trabalho' || rel.key === 'lider_liderado'
      ? 'Regra de ouro: Combinado por escrito'
      : rel.key === 'amigos'
      ? 'Humor interno & lealdade real'
      : metaA.isE !== metaB.isE
      ? 'Regra de ouro: Pausa de 15 min'
      : 'Respeito ao espaço de cada um';

  const viralTags = [tag1, tag2, riskLevel, tag4, tag5, tag6, tag7];

  // Pure MBTI + Relationship Insights
  const mbtiInsights: string[] = [
    `Lente do Vínculo (${rel.label}): ${rel.literatureSummary}`,
  ];
  if (metaA.isE !== metaB.isE) {
    const ext = metaA.isE ? metaA : metaB;
    const intr = metaA.isE ? metaB : metaA;
    mbtiInsights.push(
      `Ritmo de Energia (E × I · peso ${w.ei.toFixed(2)}×): ${ext.config.name} (${ext.mbti.code}) organiza as ideias falando na hora; ${intr.config.name} (${intr.mbti.code}) precisa de silêncio interno antes de responder.`
    );
  } else {
    mbtiInsights.push(
      `Mesma Polaridade (${metaA.isE ? 'E × E' : 'I × I'} · peso ${w.ei.toFixed(2)}×): Ambos compartilham ritmo parecido de ${
        metaA.isE ? 'expressão rápida e conversa viva' : 'introspecção e reserva'
      }.`
    );
  }

  if (metaA.isT !== metaB.isT) {
    const thinker = metaA.isT ? metaA : metaB;
    const feeler = metaA.isT ? metaB : metaA;
    mbtiInsights.push(
      `Decisão (T × F · peso ${w.tf.toFixed(2)}×): ${thinker.config.name} (${thinker.mbti.code}) foca na lógica objetiva do problema; ${feeler.config.name} (${feeler.mbti.code}) precisa sentir respeito e conexão humana antes de partir para soluções.`
    );
  } else {
    mbtiInsights.push(
      `Sintonia de Julgamento (${metaA.isT ? 'T × T' : 'F × F'} · peso ${w.tf.toFixed(2)}×): Facilidade para ${
        metaA.isT ? 'alinhar critérios objetivos e diretos' : 'priorizar o impacto humano nas decisões'
      }.`
    );
  }

  if (metaA.isN !== metaB.isN) {
    const intuitive = metaA.isN ? metaA : metaB;
    const sensor = metaA.isN ? metaB : metaA;
    mbtiInsights.push(
      `Percepção (N × S · peso ${w.ns.toFixed(2)}×): ${intuitive.config.name} (${intuitive.mbti.code}) enxerga padrões futuros e possibilidades; ${sensor.config.name} (${sensor.mbti.code}) ancora ${rel.pairNoun} no presente concreto.`
    );
  } else {
    mbtiInsights.push(
      `Visão Compartilhada (${metaA.isN ? 'N × N' : 'S × S'} · peso ${w.ns.toFixed(2)}×): Conexão rápida em ${
        metaA.isN ? 'conversas conceituais, ideias e futuro' : 'experiências reais, práticas e sensoriais'
      }.`
    );
  }

  if (metaA.isJ !== metaB.isJ) {
    const judger = metaA.isJ ? metaA : metaB;
    const perceiver = metaA.isJ ? metaB : metaA;
    mbtiInsights.push(
      `Estilo de Organização (J × P · peso ${w.jp.toFixed(2)}×): ${judger.config.name} (${judger.mbti.code}) relaxa quando o combinado está fechado; ${perceiver.config.name} (${perceiver.mbti.code}) rende melhor mantendo margem de adaptação.`
    );
  }

  // Social Class & CID Contextual Guidance
  const socialCtx = buildSocialClassContextTip(metaA, metaB, rel.key);
  const cidTips = buildCidContextTips(metaA, metaB, rel.key);
  const contextTips: ContextTipItem[] = [socialCtx.tip, ...cidTips];

  // Cognitive Collisions & Bridges (enriched with Relationship + CIDs + Social Class)
  const collisions: { badge: string; text: string }[] = [
    {
      badge: `Foco ${rel.shortLabel} · ${rel.symmetry === 'assimetrica' ? 'Vínculo Assimétrico' : 'Vínculo Horizontal'}`,
      text: `${rel.conflictTriggerNote} Princípio de cuidado: ${rel.carePrinciple}`,
    },
    {
      badge: `Pilha ${metaA.mbti.code} (${metaA.mbti.stack.split(' - ')[0]}) × ${metaB.mbti.code} (${metaB.mbti.stack.split(' - ')[0]})`,
      text: `Sob cansaço, ${metaA.config.name} (${rel.roleALabel}) tende a acionar seu modo automático (${metaA.mbti.style.toLowerCase()}), enquanto ${metaB.config.name} (${rel.roleBLabel}) busca ${metaB.mbti.need.toLowerCase()}`,
    },
    {
      badge: metaA.isE !== metaB.isE ? 'Velocidade de Fala × Tempo de Pausa' : 'Sobrecarga Simultânea de Ritmo',
      text:
        metaA.isE !== metaB.isE
          ? 'Quando um insiste para resolver tudo no mesmo minuto, o outro pode travar por excesso de estímulo. Combinar 15 minutos de pausa protege os dois.'
          : 'Como vocês têm velocidade parecida, cuidem para não acumularem tensão ou falarem ao mesmo tempo sem ouvir a necessidade por trás da frase.',
    },
  ];

  if (metaA.config.socialClass !== metaB.config.socialClass) {
    collisions.push({
      badge: `Contexto Social (${metaA.cls.short} × ${metaB.cls.short})`,
      text: socialCtx.tip.actionTip,
    });
  }

  if (metaA.cids.length > 0 || metaB.cids.length > 0) {
    const allCids = [...metaA.cids, ...metaB.cids];
    const hasSleep = allCids.some(
      (c) => c.domain === 'somatico' || c.domain === 'humor' || c.code.startsWith('6C2')
    );
    const hasVinculo = allCids.some((c) => c.domain === 'vinculo' || c.domain === 'trauma');
    collisions.push({
      badge: `Cuidado Emocional (${allCids.slice(0, 3).map((c) => formatCidLabel(c)).join(', ')}${allCids.length > 3 ? '...' : ''})`,
      text: hasVinculo
        ? `Com sensibilidade de vínculo/trauma ativa em ${rel.shortLabel}, pausas precisam vir acompanhadas de confirmação explícita de respeito e horário de retorno.`
        : hasSleep
        ? 'Com fadiga/insônia presente, evitem conversas difíceis à noite e protejam o descanso antes de alinhar problemas.'
        : allCids[0].impact,
    });
  }

  // Seesaw waves math
  let seesaw = {
    title: 'Ondas de Sincronia na Conversa',
    subtitle: `Como a energia de fala e escuta de ${metaA.config.name} e ${metaB.config.name} se comporta durante um desacordo em ${rel.pairNoun}`,
    tip: 'Combinem uma pausa curta de 15 minutos com horário marcado para retomar a conversa.',
    curveA: 'M 40,145 C 120,25 220,35 300,115 C 340,145 380,105 415,98',
    curveB: 'M 40,145 C 120,185 220,180 300,120 C 340,95 380,105 415,102',
  };

  if (metaA.isE && !metaB.isE) {
    seesaw = {
      title: `Gangorra de Ritmo: Expressão (${metaA.config.name}) × Reflexão (${metaB.config.name})`,
      subtitle: `${metaA.config.name} (${metaA.mbti.code}) quer conversar na hora para aliviar a tensão; ${metaB.config.name} (${metaB.mbti.code}) precisa de silêncio para processar.`,
      tip: `${metaA.config.name} concede 15 min sem insistir; ${metaB.config.name} confirma que voltará para conversar logo após a pausa.`,
      curveA: 'M 40,150 C 115,20 205,25 290,110 C 345,140 385,102 415,96',
      curveB: 'M 40,150 C 115,185 205,185 290,125 C 345,95 385,104 415,102',
    };
  } else if (!metaA.isE && metaB.isE) {
    seesaw = {
      title: `Gangorra de Ritmo: Reflexão (${metaA.config.name}) × Expressão (${metaB.config.name})`,
      subtitle: `${metaB.config.name} (${metaB.mbti.code}) busca resolver falando rápido; ${metaA.config.name} (${metaA.mbti.code}) recua para organizar os pensamentos.`,
      tip: `${metaA.config.name} avisa: "${rel.bridgeSignOff} — só preciso de 15 minutos para organizar as ideias e já volto."`,
      curveA: 'M 40,150 C 115,185 205,185 290,125 C 345,95 385,104 415,102',
      curveB: 'M 40,150 C 115,20 205,25 290,110 C 345,140 385,102 415,96',
    };
  } else if (metaA.isE && metaB.isE) {
    seesaw = {
      title: `Ressoador Duplo (${metaA.mbti.code} × ${metaB.mbti.code})`,
      subtitle: 'As duas curvas sobem rápido juntas — muita energia e expressividade, mas risco de falarem ao mesmo tempo.',
      tip: 'Usem turnos de 2 minutos onde um fala até o fim sem ser interrompido antes do outro responder.',
      curveA: 'M 40,160 C 120,20 210,30 295,95 C 345,120 385,100 415,95',
      curveB: 'M 40,160 C 120,38 210,45 295,108 C 345,125 385,105 415,100',
    };
  } else {
    seesaw = {
      title: `Maré Silenciosa (${metaA.mbti.code} × ${metaB.mbti.code})`,
      subtitle: 'Ambos tendem a guardar o incômodo para evitar desgaste, podendo criar distância sem perceber.',
      tip: 'Não deixem passar de 24h sem colocar em palavras calmas e diretas o que cada um precisava.',
      curveA: 'M 40,130 C 120,175 210,170 295,125 C 345,105 385,100 415,98',
      curveB: 'M 40,130 C 120,185 210,182 295,135 C 345,112 385,105 415,102',
    };
  }

  if (metaA.domains.has('vinculo') || metaB.domains.has('vinculo')) {
    seesaw.tip += ` Dica extra (vínculo): sempre digam "${rel.bridgeSignOff}" antes de iniciar a pausa.`;
  } else if (metaA.domains.has('neuro') || metaB.domains.has('neuro')) {
    seesaw.tip += ' Dica extra (neurodivergência): definam um horário exato no relógio para retomar a conversa.';
  }

  return {
    relationship: rel,
    weightBreakdown,
    score,
    scoreTier,
    scoreVerdictTitle,
    scoreVerdictSummary,
    archetype: arch.title,
    archetypeSubtitle: arch.subtitle,
    subMetrics,
    trendCurve,
    notesAnalysis,
    viralTags,
    mbtiInsights,
    collisions,
    contextTips,
    socialClassSummary: socialCtx.summary,
    seesaw,
  };
}

export function computeRadarValues(meta: PartnerMeta): [number, number, number, number, number] {
  const v0 = Math.min(1, Math.max(0.32, (meta.isJ ? 0.84 : 0.56) + (meta.isT ? 0.08 : 0)));
  const v1 = Math.min(1, Math.max(0.32, (meta.isE ? 0.88 : 0.44) + (meta.isN ? 0.06 : 0)));
  const v2 = Math.min(1, Math.max(0.32, (!meta.isE ? 0.90 : 0.48) + (!meta.isT ? 0.05 : 0)));
  const v3 = Math.min(1, Math.max(0.32, (meta.isT ? 0.86 : 0.54) + (!meta.isJ ? 0.08 : 0)));
  const v4 = Math.min(1, Math.max(0.32, (!meta.isT ? 0.92 : 0.64) + (meta.isN ? 0.04 : 0)));
  return [v0, v1, v2, v3, v4];
}

export function computeRadarPoints(
  meta: PartnerMeta,
  cx = 210,
  cy = 170,
  scale = 1
): string {
  const outer = [
    [210, 40],
    [350, 120],
    [310, 270],
    [110, 270],
    [70, 120],
  ];
  const vals = computeRadarValues(meta);
  return outer
    .map(([ox, oy], i) => {
      const dx = (ox - 210) * scale;
      const dy = (oy - 170) * scale;
      const x = Math.round(cx + dx * vals[i]);
      const y = Math.round(cy + dy * vals[i]);
      return `${x},${y}`;
    })
    .join(' ');
}

export interface CustomCoupleScenario {
  id: string;
  title: string;
  context: string;
  optionA1: string;
  optionA2: string;
  optionB1: string;
  optionB2: string;
  humanNote: string;
  bridge: string;
}

export interface ConflictScenario {
  id: number | string;
  title: string;
  context: string;
  optionsA: [string, string];
  optionsB: [string, string];
  humanNote: string;
  clinicalNote: string;
  bridge: string;
  isCustom?: boolean;
}

export function buildDynamicScenarios(
  metaA: PartnerMeta,
  metaB: PartnerMeta,
  _humanLens: boolean,
  relationshipType: RelationshipTypeKey = 'casal'
): ConflictScenario[] {
  const rel = getRelationshipProfile(relationshipType);
  const nA = metaA.config.name;
  const nB = metaB.config.name;
  const isWork = rel.key === 'trabalho' || rel.key === 'lider_liderado';
  const isParentChild = rel.key === 'pais_filhos';
  const isCouple = rel.key === 'casal';
  const hasVinculo = metaA.domains.has('vinculo') || metaB.domains.has('vinculo');
  const hasAnsiedade = metaA.domains.has('ansiedade') || metaB.domains.has('ansiedade');
  const hasNeuro = metaA.domains.has('neuro') || metaB.domains.has('neuro');
  const hasHumorOrSleep =
    metaA.domains.has('humor') ||
    metaB.domains.has('humor') ||
    metaA.domains.has('somatico') ||
    metaB.domains.has('somatico');
  const hasTrauma = metaA.domains.has('trauma') || metaB.domains.has('trauma');
  const classDiff = metaA.config.socialClass !== metaB.config.socialClass;

  return [
    {
      id: 1,
      title: '1. Silêncio ou Mensagem Curta no Dia Corrido',
      context: `Em ${rel.pairNoun}, um dos dois demora a responder ou manda apenas "Ok" durante a correria.`,
      optionsA: [
        `${nA} (${metaA.mbti.code}) pergunta logo se aconteceu alguma coisa`,
        `${nA} (${metaA.mbti.code}) fica em silêncio esperando o outro ter tempo`,
      ],
      optionsB: [
        `${nB} (${metaB.mbti.code}) sente que precisa de espaço para terminar o dia`,
        `${nB} (${metaB.mbti.code}) acha que o outro está distante ou chateado`,
      ],
      humanNote: hasVinculo || hasAnsiedade
        ? `Não é descaso. Em ${rel.pairNoun}, quem convive com ansiedade ou sensibilidade de vínculo lê silêncio curto como sinal de alerta — um aviso de 5 segundos evita horas de desgaste.`
        : `Não é falta de consideração. É o encontro entre o ritmo de ${metaA.mbti.code} (${metaA.mbti.stack}) e ${metaB.mbti.code} (${metaB.mbti.stack}) sob cansaço.`,
      clinicalNote: `Leitura Cognitiva (${metaA.mbti.code} × ${metaB.mbti.code} · ${rel.shortLabel}): Diferença entre processamento extrovertido de contato imediato e recolhimento introvertido de energia.${hasNeuro ? ' Com neurodivergência ativa, distrações e hiperfoco também explicam demoras sem frieza.' : ''}`,
      bridge: isWork
        ? '“Dia bem corrido por aqui, mas está tudo alinhado! Assim que terminar essa entrega te respondo com calma.”'
        : `“Dia corrido por aqui, mas está tudo bem entre nós! ${rel.bridgeSignOff} — mais tarde conversamos com calma.”`,
    },
    {
      id: 2,
      title: isWork ? '2. Atrito sob Pressão de Prazo' : '2. Desacordo no Fim do Dia',
      context: isWork
        ? 'Surge um desalinhamento de prioridade ou entrega no fim do expediente com ambos exaustos.'
        : 'Surge um atrito à noite quando os dois já estão com a energia mental esgotada.',
      optionsA: [
        `${nA} quer resolver e fechar o assunto imediatamente`,
        `${nA} prefere pausar e retomar de cabeça fria amanhã`,
      ],
      optionsB: [
        `${nB} sente sobrecarga mental e precisa de pausa e silêncio`,
        `${nB} não consegue relaxar enquanto o clima estiver mal resolvido`,
      ],
      humanNote: hasHumorOrSleep
        ? `Com sensibilidade de sono, burnout ou humor no perfil, discutir no limite do cansaço multiplica o desgaste de ${nA} e ${nB}. Proteger o descanso preserva o diálogo de amanhã.`
        : `Quando ${nA} e ${nB} tentam alinhar algo exaustos em ${rel.pairNoun}, as funções inferiores da pilha cognitiva assumem o volante.`,
      clinicalNote: `Fadiga Cognitiva (${metaA.mbti.stack.split(' - ')[3]} × ${metaB.mbti.stack.split(' - ')[3]}): Sob exaustão, o cérebro perde capacidade de empatia e regulação fina.`,
      bridge: isCouple
        ? '“Eu valorizo muito nós dois e quero resolver isso, mas estamos exaustos. Vamos descansar e conversar amanhã às 19h?”'
        : isWork
        ? '“Quero resolver esse ponto com qualidade, mas estamos sobrecarregados agora. Podemos retomar amanhã às 9h30 de cabeça fria?”'
        : `“${rel.bridgeSignOff}. Estamos cansados agora — vamos respirar e retomar essa conversa amanhã com calma?”`,
    },
    {
      id: 3,
      title: isWork
        ? '3. Planejamento, Prazos & Método de Trabalho'
        : isParentChild
        ? '3. Regras, Horários & Espaço de Autonomia'
        : '3. Planos, Orçamento & Ritmo de Agenda',
      context: isWork
        ? 'Vocês precisam definir cronograma, critérios de entrega e nível de flexibilidade de um projeto.'
        : isParentChild
        ? 'Momento de combinar horários, estudos/rotina ou saídas equilibrando responsabilidade e autonomia.'
        : 'Vocês estão decidindo planos em conjunto — tempo, energia e orçamento envolvidos.',
      optionsA: [
        `${nA} (${metaA.mbti.code}) prefere planejamento prévio e combinados bem definidos`,
        `${nA} (${metaA.mbti.code}) quer manter margem aberta para ajustar conforme o andamento`,
      ],
      optionsB: [
        `${nB} (${metaB.mbti.code}) precisa de previsibilidade e ritmo sustentável para não se sobrecarregar`,
        `${nB} (${metaB.mbti.code}) quer espaço de escolha, novidade ou liberdade de execução`,
      ],
      humanNote: classDiff
        ? `Além do eixo ${metaA.isJ ? 'J' : 'P'} × ${metaB.isJ ? 'J' : 'P'} (peso ${rel.weights.jp.toFixed(2)}× em ${rel.shortLabel}), vocês trazem lentes diferentes de ${metaA.cls.short} e ${metaB.cls.short}. Alinhar limites antes evita frustração.`
        : `Em ${rel.pairNoun}, o eixo J/P tem peso ${rel.weights.jp.toFixed(2)}×: equilibrar ${metaA.isJ ? 'estrutura' : 'flexibilidade'} (${metaA.mbti.code}) com ${metaB.isJ ? 'previsibilidade' : 'autonomia'} (${metaB.mbti.code}) evita cobranças silenciosas.`,
      clinicalNote: `Eixo J/P & Contexto (${metaA.cls.short} × ${metaB.cls.short}): Tornar explícitos prazos, limites e margens de liberdade.`,
      bridge: isWork
        ? '“Vamos fechar os marcos essenciais por escrito e deixar o caminho de execução flexível dentro desse prazo?”'
        : isParentChild
        ? '“Quero ouvir sua ideia primeiro: quais combinados deixam você com autonomia e me deixam tranquilo(a) ao mesmo tempo?”'
        : '“Vamos combinar um ponto fixo que dê tranquilidade e deixar o restante aberto para o ritmo do dia?”',
    },
    {
      id: 4,
      title: '4. Desabafo Emocional vs. Solução Prática',
      context: `Em ${rel.pairNoun}, um dos dois compartilha uma situação difícil que viveu recentemente.`,
      optionsA: [
        `${nA} já começa a sugerir soluções práticas, conselhos ou correções lógicas`,
        `${nA} escuta com atenção e pergunta como o outro está se sentindo`,
      ],
      optionsB: [
        `${nB} só queria escuta sem receber uma lista de tarefas ou sermão`,
        `${nB} quer ajuda objetiva para destravar o problema rápido`,
      ],
      humanNote: `Em ${rel.shortLabel} (peso T/F ${rel.weights.tf.toFixed(2)}×), para perfis ${metaA.isT || metaB.isT ? 'Racionais (T)' : 'Práticos'}, dar solução é forma de cuidado; para perfis ${!metaA.isT || !metaB.isT ? 'Empáticos (F)' : 'Sensíveis'}, acolher o sentimento vem antes.${hasNeuro ? ' Em perfis neurodivergentes, perguntar diretamente evita adivinhação errada.' : ''}`,
      clinicalNote: `Eixo T/F (${metaA.mbti.code} × ${metaB.mbti.code}): Alinhar se a demanda do momento é escuta acolhedora (Fe/Fi) ou estruturação prática (Te/Ti).`,
      bridge: isWork
        ? '“Você quer primeiro só ventilar o cenário para organizar as ideias, ou já quer que a gente desenhe um plano de ação juntos?”'
        : '“Agora você prefere que eu só te escute com calma, ou quer que a gente pense numa solução juntos?”',
    },
    {
      id: 5,
      title: isWork ? '5. Excesso de Reuniões vs. Tempo de Foco' : '5. Bateria Social em Encontros e Convivência',
      context: isWork
        ? 'Semana cheia de reuniões, mensagens paralelas e trocas rápidas com pouca pausa para foco profundo.'
        : 'Vocês estão num encontro, almoço de família ou ambiente movimentado há mais de duas horas.',
      optionsA: [
        `${nA} ainda está animado trocando ideias e interagindo`,
        `${nA} começa a ficar quieto sentindo a bateria social/mental zerar`,
      ],
      optionsB: [
        `${nB} precisa de silêncio ou pausa para recarregar as energias`,
        `${nB} fica preocupado achando que o outro não está bem ou está chateado`,
      ],
      humanNote: hasNeuro || hasAnsiedade
        ? `Com sensibilidade sensorial ou ansiedade selecionada, excesso de estímulos drena a energia muito rápido — pedir pausa ou sair cedo é cuidado físico, não má vontade.`
        : `Quando a bateria social de um introvertido zera em ${rel.pairNoun}, não é rejeição ao outro — é necessidade biológica de silêncio.`,
      clinicalNote: `Estímulo Sensorial & Social (${metaA.mbti.code} × ${metaB.mbti.code}): Respeitar o limite de estimulação externa sem personalizar o cansaço.`,
      bridge: isWork
        ? '“Estou super engajado no projeto, mas preciso de 2 horas sem reunião para focar fundo. Depois te chamo para alinhar!”'
        : '“Estou gostando muito de estar aqui, só minha bateria de barulho que está no fim. Tudo bem se eu der uma respirada ou irmos encerrando?”',
    },
    {
      id: 6,
      title: '6. Tom de Voz Direto vs. Sensibilidade no Feedback',
      context: `Durante uma conversa rápida em ${rel.pairNoun}, uma frase ou correção sai mais seca do que o esperado.`,
      optionsA: [
        `${nA} falou focando apenas na objetividade, sem intenção de ferir`,
        `${nA} sentiu um aperto com a forma como ouviu a resposta`,
      ],
      optionsB: [
        `${nB} se fecha na hora para se proteger`,
        `${nB} explica que foi apenas objetivo e pede para não levar para o lado pessoal`,
      ],
      humanNote: hasTrauma || hasVinculo
        ? `Quando há sensibilidade de vínculo ou trauma no perfil, um tom mais seco dispara alarme emocional na hora. Suavizar a voz desarma a defesa.`
        : `A objetividade de um nunca deve apagar o respeito humano; e a sensibilidade do outro merece ouvir que o vínculo segue preservado.`,
      clinicalNote: `Comunicação Cognitiva (${rel.shortLabel}): Separar o conteúdo da mensagem da temperatura relacional.`,
      bridge: `“Desculpa se meu tom saiu seco, minha cabeça estava focada no problema. ${rel.bridgeSignOff}.”`,
    },
  ];
}

export interface SosCard {
  id: string;
  partnerName: string;
  mbtiCode: string;
  accentHex: string;
  humanTitle: string;
  clinicalTitle: string;
  step1: string;
  step2: string;
  forOther: string;
  whatsapp: string;
}

export function buildPartnerSosCards(
  slot: 'A' | 'B',
  meta: PartnerMeta,
  relationshipType: RelationshipTypeKey = 'casal'
): SosCard[] {
  const rel = getRelationshipProfile(relationshipType);
  const name = meta.config.name;
  const accentHex = meta.palette.primary;
  const firstCid = meta.cids[0];
  const isWork = rel.key === 'trabalho' || rel.key === 'lider_liderado';
  const cidBadge =
    meta.cids.length > 0
      ? ` (${meta.cids.slice(0, 2).map((c) => formatCidLabel(c)).join(' + ')}${meta.cids.length > 2 ? '…' : ''})`
      : '';

  return [
    {
      id: `${slot.toLowerCase()}1`,
      partnerName: name,
      mbtiCode: meta.mbti.code,
      accentHex,
      humanTitle: meta.isE
        ? `Acalmar a Urgência de Resolver Tudo Agora${cidBadge}`
        : `Pausa para Organizar a Mente em Silêncio${cidBadge}`,
      clinicalTitle: `Regulação da Função Dominante (${meta.mbti.stack.split(' - ')[0]}) · ${rel.shortLabel}`,
      step1: 'Soltar os ombros, beber um copo de água devagar e puxar o ar em 4 segundos, soltando em 6 segundos.',
      step2: firstCid
        ? `Lembrar do cuidado ativo (${formatCidLabel(firstCid)}): ${firstCid.impact}`
        : meta.isE
        ? 'Anotar o que quer dizer no bloco de notas antes de mandar várias mensagens seguidas.'
        : 'Avisar com clareza que precisa de 15 minutos de pausa e dizer que horas volta para a conversa.',
      forOther: meta.domains.has('vinculo')
        ? `Confirmar respeito e permanência antes da pausa e honrar o horário combinado. (${meta.mbti.need})`
        : `${meta.mbti.need}`,
      whatsapp: isWork
        ? `Oi, meu modo ${meta.mbti.code} ficou sobrecarregado agora e quero responder com qualidade. Vou fazer uma pausa de 15 minutos para organizar os pontos e já retorno.`
        : `${rel.bridgeSignOff}. Meu modo ${meta.mbti.code} ficou sobrecarregado agora — vou respirar 15 minutinhos para te ouvir com calma e já volto.`,
    },
    {
      id: `${slot.toLowerCase()}2`,
      partnerName: name,
      mbtiCode: meta.mbti.code,
      accentHex,
      humanTitle: meta.isT
        ? 'Ouvir a Pessoa Antes de Dar Solução Lógica'
        : 'Pedir Escuta e Clareza Sem Medo de Julgamento',
      clinicalTitle: `Equilíbrio Razão & Empatia (${meta.mbti.stack})`,
      step1: `Lembrar que em ${rel.pairNoun} vocês estão do mesmo lado resolvendo um desafio, não em disputa pessoal.`,
      step2: 'Trocar frases acusatórias ("Você sempre...") por observações em primeira pessoa ("Quando isso acontece, eu fico...").',
      forOther: `Considerar o contexto de ${meta.cls.short} e o princípio de ${rel.shortLabel}: validar a escuta antes de cobrar mudanças.`,
      whatsapp: isWork
        ? 'Não quero transformar isso em disputa — quero que a gente encontre uma solução justa para os dois. Podemos alinhar os fatos com calma?'
        : `Eu não quero vencer uma discussão contra você, quero que a gente fique bem. ${rel.bridgeSignOff} — podemos conversar com calma?`,
    },
    {
      id: `${slot.toLowerCase()}3`,
      partnerName: name,
      mbtiCode: meta.mbti.code,
      accentHex,
      humanTitle: 'Aviso Gentil de Bateria Social & Mental Baixa',
      clinicalTitle: `Proteção da Função Inferior (${meta.mbti.stack.split(' - ')[3]})`,
      step1: 'Reconhecer que o cansaço do dia está deixando tudo mais sensível do que realmente é.',
      step2: meta.domains.has('somatico') || meta.domains.has('humor')
        ? 'Reduzir estímulos de luz/som e deixar decisões práticas ou difíceis para amanhã.'
        : 'Sinalizar limite de energia cedo para evitar respostas curtas ou desgastes evitáveis.',
      forOther: `Acolher o cansaço de ${name} (${meta.cls.short}) sem interpretar quietude como frieza ou desinteresse.`,
      whatsapp: isWork
        ? 'Minha energia mental hoje chegou no limite, então prefiro revisar esse ponto amanhã cedo com a mente descansada para entregarmos melhor.'
        : `Minha bateria hoje chegou nos 15%, mas meu respeito por você segue em 100%. Vamos deixar conversas pesadas para amanhã descansados?`,
    },
  ];
}
