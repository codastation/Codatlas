import { type PartnerMeta, formatCidLabel } from './mbtiData';
import { type CidInfo } from './cid11Data';

export type CoupleQuizDimension = 'comunicacao' | 'rotina' | 'cuidado' | 'limites';

export interface CidMbtiCoupleQuestion {
  id: number;
  dimension: CoupleQuizDimension;
  /** +1 = concordar puxa para o polo esquerdo; -1 = concordar puxa para o polo direito */
  direction: 1 | -1;
  cidTag: string;
  mbtiTag: string;
  title: string;
  scenario: string;
  promptA: string;
  promptB: string;
  bridgeTip: string;
}

export const COUPLE_LIKERT_SCALE = [
  { value: -2, label: 'Discordo totalmente', shortLabel: 'Discordo tot.', pct: 0, color: '#EF4444' },
  { value: -1, label: 'Discordo um pouco', shortLabel: 'Discordo p.', pct: 25, color: '#F59E0B' },
  { value: 0, label: 'Neutro / Depende', shortLabel: 'Neutro', pct: 50, color: '#94A3B8' },
  { value: 1, label: 'Concordo um pouco', shortLabel: 'Concordo p.', pct: 75, color: '#0D9488' },
  { value: 2, label: 'Concordo totalmente', shortLabel: 'Concordo tot.', pct: 100, color: '#2563EB' },
] as const;

export function getLikertOption(value: number) {
  return (
    COUPLE_LIKERT_SCALE.find((opt) => opt.value === value) || COUPLE_LIKERT_SCALE[2]
  );
}

export const COUPLE_DIMENSION_AXES: {
  id: CoupleQuizDimension;
  leftPole: string;
  rightPole: string;
  color: string;
}[] = [
  {
    id: 'comunicacao',
    leftPole: 'Fala Imediata',
    rightPole: 'Silêncio / Pausa',
    color: '#2563EB',
  },
  {
    id: 'rotina',
    leftPole: 'Previsibilidade',
    rightPole: 'Espontaneidade',
    color: '#0D9488',
  },
  {
    id: 'cuidado',
    leftPole: 'Acolher Sentimento',
    rightPole: 'Solução Prática',
    color: '#0EA5E9',
  },
  {
    id: 'limites',
    leftPole: 'Proteção de Limites',
    rightPole: 'Entrega Intensa',
    color: '#F59E0B',
  },
];

function pickCidForDomain(
  cids: CidInfo[],
  preferredDomains: CidInfo['domain'][],
  fallbackIdx: number
): CidInfo | null {
  if (cids.length === 0) return null;
  const match = cids.find((c) => preferredDomains.includes(c.domain));
  return match || cids[fallbackIdx % cids.length] || null;
}

function describeMbtiStyleShort(meta: PartnerMeta): string {
  const eLabel = meta.isE ? 'falar na hora' : 'processar em silêncio';
  const tLabel = meta.isT ? 'buscar solução lógica' : 'validar o clima afetivo';
  return `${meta.mbti.code} (tende a ${eLabel} e ${tLabel})`;
}

/**
 * Gera exatamente 20 situações conjuntas envolvendo CID-11 (Cap. 06) + MBTI,
 * com enunciados personalizados para A e para B responderem na mesma escala do teste MBTI (-2 a +2).
 */
export function buildCidMbtiCoupleQuestions(
  metaA: PartnerMeta,
  metaB: PartnerMeta
): CidMbtiCoupleQuestion[] {
  const nameA = metaA.config.name || 'Parceiro A';
  const nameB = metaB.config.name || 'Parceiro B';
  const mbtiA = metaA.mbti.code;
  const mbtiB = metaB.mbti.code;
  const mbtiPair = `${mbtiA} × ${mbtiB}`;

  const cidNeuroA = pickCidForDomain(metaA.cids, ['neuro', 'intelectual'], 0);
  const cidNeuroB = pickCidForDomain(metaB.cids, ['neuro', 'intelectual'], 0);
  const cidAnsA = pickCidForDomain(metaA.cids, ['ansiedade', 'trauma', 'vinculo'], 0);
  const cidAnsB = pickCidForDomain(metaB.cids, ['ansiedade', 'trauma', 'vinculo'], 0);
  const cidHumorA = pickCidForDomain(metaA.cids, ['humor', 'somatico'], 0);
  const cidHumorB = pickCidForDomain(metaB.cids, ['humor', 'somatico'], 0);
  const cidPersA = pickCidForDomain(metaA.cids, ['personalidade', 'controle', 'impulso'], 0);
  const cidPersB = pickCidForDomain(metaB.cids, ['personalidade', 'controle', 'impulso'], 0);
  const cidSubA = pickCidForDomain(metaA.cids, ['substancia', 'impulso', 'psicose', 'organico'], 0);
  const cidSubB = pickCidForDomain(metaB.cids, ['substancia', 'impulso', 'psicose', 'organico'], 0);

  const labelCidA = (cid: CidInfo | null, fallback: string) =>
    cid ? `${formatCidLabel(cid)} de ${nameA}` : fallback;
  const labelCidB = (cid: CidInfo | null, fallback: string) =>
    cid ? `${formatCidLabel(cid)} de ${nameB}` : fallback;

  return [
    // =========================================================================
    // DIMENSÃO 1: COMUNICAÇÃO & RITMO (Q1–Q5)
    // =========================================================================
    {
      id: 1,
      dimension: 'comunicacao',
      direction: 1,
      cidTag: cidAnsA ? formatCidLabel(cidAnsA) : cidAnsB ? formatCidLabel(cidAnsB) : 'CID-11 · 6B00 Ansiedade (TAG)',
      mbtiTag: mbtiPair,
      title: '01. Mensagem Sem Resposta e Mente Acelerada',
      scenario: `Em um dia corrido, ${nameA} (${mbtiA}) ou ${nameB} (${mbtiB}) demora horas para responder por cansaço ou ansiedade (${labelCidA(cidAnsA, 'CID-11 6B00 · Ansiedade Generalizada')}).`,
      promptA: `Eu (${nameA}) prefiro conversar logo por áudio ou ligação quando o silêncio bate, em vez de deixar o outro pensando no pior.`,
      promptB: `Eu (${nameB}) consigo avisar rápido com uma frase curta ("tô ocupado, te amo, já volto") antes de mergulhar no meu silêncio.`,
      bridgeTip: 'Combinar uma palavra-sinal curta antes de ficar offline acalma a ansiedade (6B00/6B05) e respeita o ritmo de cada MBTI.',
    },
    {
      id: 2,
      dimension: 'comunicacao',
      direction: -1,
      cidTag: cidNeuroA ? formatCidLabel(cidNeuroA) : cidNeuroB ? formatCidLabel(cidNeuroB) : 'CID-11 · 6A02 Autismo (TEA)',
      mbtiTag: mbtiPair,
      title: '02. Subtextos, Indiretas vs Fala Literal',
      scenario: `No meio de uma conversa sensível (${labelCidB(cidNeuroB, 'CID-11 6A02 · Espectro do Autismo')}), um espera que o outro "perceba pelo clima" enquanto o outro precisa de palavras literais.`,
      promptA: `Eu (${nameA}) prefiro que me digam exatamente o que sentem sem rodeios ou ironias, mesmo que pareça direto.`,
      promptB: `Eu (${nameB}) me sinto confortável traduzindo minhas entrelinhas em pedidos objetivos quando percebo que ${nameA} não captou o clima.`,
      bridgeTip: `Entre ${describeMbtiStyleShort(metaA)} e ${describeMbtiStyleShort(metaB)}, falar literal evita leitura de mente e reduz desgaste neurológico.`,
    },
    {
      id: 3,
      dimension: 'comunicacao',
      direction: -1,
      cidTag: cidPersA ? formatCidLabel(cidPersA) : cidPersB ? formatCidLabel(cidPersB) : 'CID-11 · 6D11.5 Padrão Borderline',
      mbtiTag: mbtiPair,
      title: '03. Pausa na Discussão Sem Parecer Abandono',
      scenario: `A conversa esquenta e toca em gatilhos de vínculo (${labelCidA(cidPersA, 'CID-11 6D11.5 · Padrão Borderline')}). Um quer pausar para não explodir; o outro teme rejeição se a pessoa sair.`,
      promptA: `Quando o debate esquenta, eu (${nameA}) preciso de 15 a 20 minutos em outro cômodo para não falar nada do que vá me arrepender.`,
      promptB: `Se ${nameA} pedir uma pausa curta reafirmando "nós estamos bem, volto às X horas", eu (${nameB}) consigo esperar sem entrar em pânico.`,
      bridgeTip: 'Pausa só funciona sem gatilho de abandono quando tem horário exato de retorno e confirmação explícita do vínculo.',
    },
    {
      id: 4,
      dimension: 'comunicacao',
      direction: 1,
      cidTag: cidNeuroA ? formatCidLabel(cidNeuroA) : 'CID-11 · 6A05 TDAH',
      mbtiTag: mbtiPair,
      title: '04. Interrupções na Fala & Fio de Pensamento',
      scenario: `Durante um desabafo importante (${labelCidA(cidNeuroA, 'CID-11 6A05 · TDAH')}), a empolgação ou impulsividade faz um interromper ou mudar de assunto sem querer.`,
      promptA: `Quando estou ouvindo ${nameB}, eu (${nameA}) prefiro combinar um sinal discreto se eu acabar interrompendo sem perceber.`,
      promptB: `Eu (${nameB}) consigo lembrar que uma interrupção impulsiva não significa desinteresse por mim, desde que possamos retomar minha fala.`,
      bridgeTip: 'Usar um gesto combinado (ex: segurar a mão) freia a impulsividade sem gerar clima de bronca.',
    },
    {
      id: 5,
      dimension: 'comunicacao',
      direction: 1,
      cidTag: cidAnsB ? formatCidLabel(cidAnsB) : 'CID-11 · 6B04 Fobia Social',
      mbtiTag: mbtiPair,
      title: '05. Pressão em Festas ou Reuniões em Grupo',
      scenario: `Em um evento cheio de gente (${labelCidB(cidAnsB, 'CID-11 6B04 · Ansiedade Social')}), ${metaA.isE !== metaB.isE ? 'um quer socializar por horas enquanto o outro já está esgotado' : 'o excesso de estímulo pode drenar a bateria social'}.`,
      promptA: `Em rolês em grupo, eu (${nameA}) aceito sair mais cedo ou dar uma volta lá fora se perceber que meu par bateu no limite social.`,
      promptB: `Eu (${nameB}) me sinto seguro para avisar "minha bateria social acabou" sem medo de parecer chato ou estragar a noite de ${nameA}.`,
      bridgeTip: 'Combinar código de saída antecipada antes da festa protege quem tem ansiedade social ou introversão.',
    },

    // =========================================================================
    // DIMENSÃO 2: ROTINA, PREVISIBILIDADE & MUDANÇAS (Q6–Q10)
    // =========================================================================
    {
      id: 6,
      dimension: 'rotina',
      direction: 1,
      cidTag: cidNeuroB ? formatCidLabel(cidNeuroB) : 'CID-11 · 6A02 Autismo / 6A05 TDAH',
      mbtiTag: mbtiPair,
      title: '06. Mudança de Planos em cima da Hora',
      scenario: `Um compromisso combinado sofre alteração súbita de horário ou local (${labelCidB(cidNeuroB, 'CID-11 6A02 / 6B20 · Previsibilidade')}).`,
      promptA: `Para eu (${nameA}) relaxar no fim de semana, prefiro horários e planos combinados com antecedência, evitando surpresas de última hora.`,
      promptB: `Quando preciso mudar um plano de última hora, eu (${nameB}) aceito avisar o quanto antes e dar tempo para ${nameA} recalcular a rota.`,
      bridgeTip: `Especialmente entre tipos J e P com neurodivergência ou TOC, avisar mudanças cedo reduz metade do atrito.`,
    },
    {
      id: 7,
      dimension: 'rotina',
      direction: 1,
      cidTag: cidNeuroA ? formatCidLabel(cidNeuroA) : 'CID-11 · 6A05 TDAH (Cegueira Temporal)',
      mbtiTag: mbtiPair,
      title: '07. Esquecimentos Domésticos e Carga Mental',
      scenario: `Contas, louça ou recados esquecidos (${labelCidA(cidNeuroA, 'CID-11 6A05 · TDAH')}) ameaçam virar cobrança de "você nunca lembra de nada".`,
      promptA: `Eu (${nameA}) topo usar lembretes visuais, calendário compartilhado ou checklists juntos para não depender só da memória.`,
      promptB: `Eu (${nameB}) consigo separar esquecimento executivo de "falta de amor" quando combinamos sistemas visuais que funcionem para os dois.`,
      bridgeTip: 'Terceirizar a memória para um quadro ou app compartilhado tira o peso de "pai/mãe" dentro do namoro.',
    },
    {
      id: 8,
      dimension: 'rotina',
      direction: 1,
      cidTag: cidHumorA ? formatCidLabel(cidHumorA) : 'CID-11 · 6A60/6A61 Bipolaridade & Sono',
      mbtiTag: mbtiPair,
      title: '08. Proteção do Sono Após as 21h',
      scenario: `Uma conversa pesada ameaça começar tarde da noite, afetando o ciclo circadiano (${labelCidA(cidHumorA, 'CID-11 · Humor & Ritmo de Sono')}).`,
      promptA: `Eu (${nameA}) concordo em adiar DRs pesadas para o dia seguinte se já passou das 21h30 e um dos dois está exausto.`,
      promptB: `Mesmo odiando dormir sem resolver tudo, eu (${nameB}) topo deixar o assunto estacionado com hora marcada amanhã para proteger nosso sono.`,
      bridgeTip: 'Noites mal dormidas disparam crises de humor, ansiedade e impulsividade no dia seguinte — dormir bem protege a relação.',
    },
    {
      id: 9,
      dimension: 'rotina',
      direction: 1,
      cidTag: cidPersB ? formatCidLabel(cidPersB) : 'CID-11 · 6D11.4 Anancastia / 6B20 TOC',
      mbtiTag: mbtiPair,
      title: '09. Organização da Casa vs Flexibilidade',
      scenario: `A necessidade de ordem/ritual (${labelCidB(cidPersB, 'CID-11 6D11.4 · Perfeccionismo / 6B20 TOC')}) encontra o jeito mais livre ou distraído do par.`,
      promptA: `Eu (${nameA}) consigo respeitar zonas de ordem sagradas para meu par (ex: mesa ou quarto) sem achar que é "mania exagerada".`,
      promptB: `Eu (${nameB}) consigo flexibilizar pequenas bagunças temporárias no resto da casa sem transformar cada detalhe em crítica.`,
      bridgeTip: 'Definir "zonas de ordem obrigatória" e "zonas livres" concilia anancastia/TOC com perfis P.',
    },
    {
      id: 10,
      dimension: 'rotina',
      direction: -1,
      cidTag: cidSubA ? formatCidLabel(cidSubA) : 'CID-11 · 6C51 Telas & Jogos Digitais',
      mbtiTag: mbtiPair,
      title: '10. Hiperfoco, Celular ou Jogos à Noite',
      scenario: `Um mergulha em hiperfoco, trabalho ou jogos digitais (${labelCidA(cidSubA, 'CID-11 6C51 · Jogos / Hiperfoco')}) e perde a noção do tempo a dois.`,
      promptA: `Eu (${nameA}) aceito definir um horário combinado para largar telas/jogos e ter pelo menos 30 minutos reais de presença a dois.`,
      promptB: `Antes de puxar assunto profundo, eu (${nameB}) topo avisar com 15 min de antecedência para ${nameA} encerrar o ciclo de foco sem susto.`,
      bridgeTip: 'Transições avisadas ("daqui a 15 min a gente janta junto?") evitam irritação em quem está em hiperfoco.',
    },

    // =========================================================================
    // DIMENSÃO 3: CUIDADO EMOCIONAL, ACOLHIMENTO & CRISES (Q11–Q15)
    // =========================================================================
    {
      id: 11,
      dimension: 'cuidado',
      direction: 1,
      cidTag: cidHumorB ? formatCidLabel(cidHumorB) : 'CID-11 · 6A70/6A71 Depressão',
      mbtiTag: mbtiPair,
      title: '11. Dias de Bateria Zerada & Depressão',
      scenario: `Num dia de queda depressiva (${labelCidB(cidHumorB, 'CID-11 6A70/6A71 · Depressão')}), falta energia até para conversar ou demonstrar entusiasmo.`,
      promptA: `Quando ${nameB} está sem bateria emocional, eu (${nameA}) consigo oferecer companhia silenciosa sem tentar "animar à força" ou cobrar soluções rápidas.`,
      promptB: `Nos meus dias cinzentos, eu (${nameB}) consigo dizer em uma frase ("minha bateria está em 10%, não é sobre você") para evitar insegurança no outro.`,
      bridgeTip: `Tipos T (${metaA.isT || metaB.isT ? 'como um de vocês' : 'focados em resolver'}) precisam lembrar: presença calma cura mais que conselho pronto.`,
    },
    {
      id: 12,
      dimension: 'cuidado',
      direction: 1,
      cidTag: cidAnsA ? formatCidLabel(cidAnsA) : 'CID-11 · 6B01 Síndrome do Pânico',
      mbtiTag: mbtiPair,
      title: '12. Acolhimento em Crise de Pânico ou Choro',
      scenario: `Bate taquicardia, falta de ar ou crise aguda de ansiedade (${labelCidA(cidAnsA, 'CID-11 6B01 · Transtorno do Pânico')}).`,
      promptA: `Numa crise de ansiedade, eu (${nameA}) prefiro primeiro acolhimento físico/calmo e respiração junto antes de qualquer explicação racional.`,
      promptB: `Eu (${nameB}) consigo segurar a onda sem entrar em pânico junto nem minimizar ("é coisa da sua cabeça"), perguntando "água, abraço ou espaço?".`,
      bridgeTip: 'Perguntar "você prefere abraço, água ou espaço?" devolve senso de controle para quem está em crise.',
    },
    {
      id: 13,
      dimension: 'cuidado',
      direction: 1,
      cidTag: cidAnsB ? formatCidLabel(cidAnsB) : 'CID-11 · 6B40/6B41 TEPT & Trauma',
      mbtiTag: mbtiPair,
      title: '13. Gatilhos do Passado em Falas Comuns',
      scenario: `Um tom de voz firme ou frase normal reativa memória traumática (${labelCidB(cidAnsB, 'CID-11 6B41 · TEPT Complexo')}), parecendo ataque atual.`,
      promptA: `Se eu perceber que uma fala minha acionou um trauma antigo, eu (${nameA}) aceito validar o susto do outro antes de me defender dizendo "não foi minha intenção".`,
      promptB: `Quando um gatilho dispara, eu (${nameB}) tento avisar "isso ativou uma ferida antiga minha, não estou te acusando de maldade".`,
      bridgeTip: 'Separar a intenção do presente da dor do passado transforma conflitos explosivos em cura conjunta.',
    },
    {
      id: 14,
      dimension: 'cuidado',
      direction: 1,
      cidTag: cidHumorA ? formatCidLabel(cidHumorA) : 'CID-11 · 6C20 Angústia Corporal / Somatização',
      mbtiTag: mbtiPair,
      title: '14. Dores Físicas, Enxaqueca e Somatização',
      scenario: `O estresse vira dor real no corpo, tontura ou exaustão física (${labelCidA(cidHumorA, 'CID-11 6C20 · Sofrimento Corporal')}), atrapalhando planos combinados.`,
      promptA: `Eu (${nameA}) levo a sério o mal-estar físico do meu par mesmo quando exames médicos não mostram nada grave, adaptando nossos planos com carinho.`,
      promptB: `Quando o corpo trava de estresse, eu (${nameB}) me permito descansar sem carregar culpa de estar "decepcionando" ${nameA}.`,
      bridgeTip: 'Somatização é o corpo falando o que a mente aguentou calada; acolher reduz a duração da crise.',
    },
    {
      id: 15,
      dimension: 'cuidado',
      direction: -1,
      cidTag: cidPersA ? formatCidLabel(cidPersA) : 'CID-11 · 6B80–6B82 Imagem & Alimentação',
      mbtiTag: mbtiPair,
      title: '15. Comentários sobre Corpo, Comida ou Aparência',
      scenario: `Questões de imagem corporal, compulsão ou controle alimentar (${labelCidA(cidPersA, 'CID-11 6B21 / 6B82 · Imagem & Alimentação')}) tornam comentários leves muito sensíveis.`,
      promptA: `Eu (${nameA}) concordo em evitar comentários sobre peso, quantidade no prato ou comparações físicas, focando em elogios sobre quem o outro é.`,
      promptB: `Eu (${nameB}) me sinto seguro para dizer na hora quando algum comentário ou brincadeira mexeu com minha autoimagem.`,
      bridgeTip: 'Combinado de zero comentários sobre prato ou balança traz alívio imediato para o lar.',
    },

    // =========================================================================
    // DIMENSÃO 4: LIMITES SAUDÁVEIS, IMPULSOS & AUTONOMIA (Q16–Q20)
    // =========================================================================
    {
      id: 16,
      dimension: 'limites',
      direction: 1,
      cidTag: cidPersB ? formatCidLabel(cidPersB) : 'CID-11 · 6C73 Explosivo Intermitente',
      mbtiTag: mbtiPair,
      title: '16. Tom de Voz no Calor da Raiva',
      scenario: `Num pico de frustração (${labelCidB(cidPersB, 'CID-11 6C73 · Pavio Curto / Impulsividade')}), surge o risco de gritos, ironias ou falas que ferem.`,
      promptA: `Eu (${nameA}) aceito que respeito no tom de voz é limite inegociável: se subir o tom, paramos imediatamente até baixar a adrenalina.`,
      promptB: `Eu (${nameB}) me comprometo a sair da conversa por 10 minutos quando sentir a raiva subindo antes de soltar palavras duras.`,
      bridgeTip: 'O arrependimento depois da explosão não apaga a ferida; interromper o ciclo nos primeiros 30 segundos salva o respeito.',
    },
    {
      id: 17,
      dimension: 'limites',
      direction: 1,
      cidTag: cidSubB ? formatCidLabel(cidSubB) : 'CID-11 · 6C40–6C50 Álcool / Apostas / Impulsos',
      mbtiTag: mbtiPair,
      title: '17. Álcool, Substâncias ou Gastos Impulsivos',
      scenario: `Uso de álcool/substâncias ou decisões financeiras no impulso (${labelCidB(cidSubB, 'CID-11 6C40 / 6C50 · Substâncias & Impulsos')}) pode gerar tensão na confiança.`,
      promptA: `Eu (${nameA}) concordo que conversas sérias entre nós nunca devem acontecer quando alguém bebeu ou está sob efeito de substância.`,
      promptB: `Eu (${nameB}) aceito transparência sobre hábitos ou gastos que afetam nós dois e topo buscar apoio profissional se perder o freio.`,
      bridgeTip: 'Sobriedade em decisões e transparência combinada protegem tanto quem cuida quanto quem enfrenta o impulso.',
    },
    {
      id: 18,
      dimension: 'limites',
      direction: 1,
      cidTag: cidPersA ? formatCidLabel(cidPersA) : 'CID-11 · 6D11.2 / 6D11.0 Limites de Personalidade',
      mbtiTag: mbtiPair,
      title: '18. Saber Dizer "Não" Sem Culpa nem Sensação de Rejeição',
      scenario: `Um precisa dizer "hoje não consigo" (${labelCidA(cidPersA, 'CID-11 6D10/6D11 · Personalidade & Limites')}), testando a fronteira entre cuidado próprio e rejeição.`,
      promptA: `Eu (${nameA}) consigo dizer "não" ou pedir tempo sozinho sem sumir nem me sentir culpado por precisar de espaço.`,
      promptB: `Quando ${nameA} coloca um limite pessoal claro, eu (${nameB}) consigo respeitar sem interpretar como rejeição ou falta de consideração.`,
      bridgeTip: 'Limites saudáveis não afastam uma relação madura — eles impedem que o ressentimento silencioso cresça.',
    },
    {
      id: 19,
      dimension: 'limites',
      direction: -1,
      cidTag: cidHumorB ? formatCidLabel(cidHumorB) : 'CID-11 · 6A62 Ciclotimia / Oscilações de Humor',
      mbtiTag: mbtiPair,
      title: '19. Decisões Irreversíveis em Dias Ruins',
      scenario: `Num dia de oscilação intensa de humor (${labelCidB(cidHumorB, 'CID-11 6A62 · Oscilação de Humor')}), bate vontade de romper, brigar feio ou mudar tudo de repente.`,
      promptA: `Eu (${nameA}) aceito a regra das 48 horas: nunca tomar decisões definitivas sobre a relação no pico de uma crise emocional.`,
      promptB: `Eu (${nameB}) confio na nossa regra das 48 horas para atravessar tempestades emocionais sem rupturas no calor da hora.`,
      bridgeTip: 'Esperar 48h após o pico emocional impede decisões impulsivas motivadas por dor passageira.',
    },
    {
      id: 20,
      dimension: 'limites',
      direction: 1,
      cidTag:
        metaA.cids.length + metaB.cids.length > 0
          ? `${metaA.cids.length + metaB.cids.length} CID-11 Ativos na Dupla`
          : 'CID-11 Cap. 06 · Rede de Apoio & Terapia',
      mbtiTag: mbtiPair,
      title: '20. Parceria Além do Papel de "Terapeuta do Outro"',
      scenario: `Mesmo com cuidado genuíno entre ${nameA} (${mbtiA}) e ${nameB} (${mbtiB}), ninguém substitui psicoterapia ou cuidado médico quando necessário.`,
      promptA: `Eu (${nameA}) concordo que cuidar é caminhar ao lado, incentivando terapia/cuidado médico sem tentar carregar ou curar tudo sozinho.`,
      promptB: `Eu (${nameB}) aceito cuidar da minha saúde emocional também fora da relação, para que nosso vínculo seja espaço saudável e equilibrado.`,
      bridgeTip: 'Quando cada um cuida da própria saúde com apoio profissional, a relação ganha leveza e sustentabilidade.',
    },
  ];
}

export interface CoupleSessionSummary {
  totalRevealed: number;
  alignmentPercent: number;
  exactMatches: number;
  closeMatches: number;
  strongContrasts: number;
  axisPercentages: {
    id: CoupleQuizDimension;
    leftPole: string;
    rightPole: string;
    pctA: number;
    pctB: number;
    color: string;
  }[];
  topAlignments: CidMbtiCoupleQuestion[];
  topContrasts: CidMbtiCoupleQuestion[];
}

export function computeCoupleSessionSummary(
  questions: CidMbtiCoupleQuestion[],
  revealedAnswers: Record<number, { a: number; b: number }>
): CoupleSessionSummary {
  let revealedCount = 0;
  let similaritySum = 0;
  let exactMatches = 0;
  let closeMatches = 0;
  let strongContrasts = 0;

  const axisSumA: Record<CoupleQuizDimension, number> = {
    comunicacao: 0,
    rotina: 0,
    cuidado: 0,
    limites: 0,
  };
  const axisSumB: Record<CoupleQuizDimension, number> = {
    comunicacao: 0,
    rotina: 0,
    cuidado: 0,
    limites: 0,
  };
  const axisMax: Record<CoupleQuizDimension, number> = {
    comunicacao: 0,
    rotina: 0,
    cuidado: 0,
    limites: 0,
  };

  const scoredItems: { q: CidMbtiCoupleQuestion; diff: number }[] = [];

  for (const q of questions) {
    const rev = revealedAnswers[q.id];
    if (!rev) continue;
    revealedCount += 1;
    const diff = Math.abs(rev.a - rev.b); // 0..4
    const sim = 1 - diff / 4;
    similaritySum += sim;

    if (diff === 0) exactMatches += 1;
    else if (diff === 1) closeMatches += 1;
    else if (diff >= 3) strongContrasts += 1;

    axisSumA[q.dimension] += rev.a * q.direction;
    axisSumB[q.dimension] += rev.b * q.direction;
    axisMax[q.dimension] += 2;
    scoredItems.push({ q, diff });
  }

  const toPct = (sum: number, max: number) => {
    if (max <= 0) return 50;
    const raw = Math.round(((sum + max) / (max * 2)) * 100);
    return Math.max(5, Math.min(95, raw));
  };

  const axisPercentages = COUPLE_DIMENSION_AXES.map((ax) => ({
    id: ax.id,
    leftPole: ax.leftPole,
    rightPole: ax.rightPole,
    color: ax.color,
    pctA: toPct(axisSumA[ax.id], axisMax[ax.id]),
    pctB: toPct(axisSumB[ax.id], axisMax[ax.id]),
  }));

  const sortedByDiffAsc = [...scoredItems].sort((x, y) => x.diff - y.diff);
  const sortedByDiffDesc = [...scoredItems].sort((x, y) => y.diff - x.diff);

  return {
    totalRevealed: revealedCount,
    alignmentPercent:
      revealedCount > 0 ? Math.round((similaritySum / revealedCount) * 100) : 0,
    exactMatches,
    closeMatches,
    strongContrasts,
    axisPercentages,
    topAlignments: sortedByDiffAsc.slice(0, 3).map((x) => x.q),
    topContrasts: sortedByDiffDesc.filter((x) => x.diff >= 2).slice(0, 3).map((x) => x.q),
  };
}
