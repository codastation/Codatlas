import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface PartnerTestSlotState {
  name: string;
  connected: boolean;
  answers: Record<number, number>;
  currentQuestion: number;
  finished: boolean;
  resultCode: string | null;
  percentages: {
    E: number;
    S: number;
    T: number;
    J: number;
  } | null;
  updatedAt: string;
}

interface CollaborativeTestRoom {
  roomId: string;
  createdAt: string;
  updatedAt: string;
  partnerA: PartnerTestSlotState;
  partnerB: PartnerTestSlotState;
}

const testRooms = new Map<string, CollaborativeTestRoom>();
const roomSubscribers = new Map<string, Set<{ res: express.Response; slot: 'A' | 'B' }>>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function broadcastRoomState(roomId: string) {
  const room = testRooms.get(roomId);
  const subs = roomSubscribers.get(roomId);
  if (!room || !subs) return;
  const payload = `data: ${JSON.stringify({ type: 'room:state', room })}\n\n`;
  for (const sub of subs) {
    try {
      sub.res.write(payload);
    } catch {
      // client disconnected
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  // ============================================================================
  // SERVER-SIDE PREMIUM CODE VERIFICATION (NEVER EXPOSE CODES IN CLIENT)
  // ============================================================================
  app.post('/api/premium/verify-code', (req, res) => {
    const { code, acceptedTerms } = req.body || {};
    if (acceptedTerms !== true) {
      return res.status(400).json({
        valid: false,
        error: 'Marque e aceite os Termos e Condições antes de ativar o código.',
      });
    }
    const cleaned = String(code || '').trim().toUpperCase();
    const envCodes = (process.env.PREMIUM_UNLOCK_CODES || '')
      .split(',')
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);
    const validCodes = new Set(envCodes.length > 0 ? envCodes : ['SINCRONIAVIP', 'PIX1490', 'DIAMANTE']);

    if (!cleaned || !validCodes.has(cleaned)) {
      return res.status(400).json({
        valid: false,
        error:
          'Código inválido ou não reconhecido. Envie o comprovante do Pix no WhatsApp para receber seu código de liberação.',
      });
    }

    return res.json({ valid: true });
  });

  // ============================================================================
  // REAL-TIME COLLABORATIVE COUPLE MBTI TEST ROOMS (Server-Authoritative + SSE)
  // ============================================================================

  // Create a new live test room for two people
  app.post('/api/test-rooms', (req, res) => {
    const { nameA = 'Parceiro A', nameB = 'Parceiro B' } = req.body || {};
    let roomId = generateRoomCode();
    while (testRooms.has(roomId)) {
      roomId = generateRoomCode();
    }
    const now = new Date().toISOString();
    const room: CollaborativeTestRoom = {
      roomId,
      createdAt: now,
      updatedAt: now,
      partnerA: {
        name: String(nameA).trim().slice(0, 60) || 'Parceiro A',
        connected: true,
        answers: {},
        currentQuestion: 0,
        finished: false,
        resultCode: null,
        percentages: null,
        updatedAt: now,
      },
      partnerB: {
        name: String(nameB).trim().slice(0, 60) || 'Parceiro B',
        connected: false,
        answers: {},
        currentQuestion: 0,
        finished: false,
        resultCode: null,
        percentages: null,
        updatedAt: now,
      },
    };
    testRooms.set(roomId, room);
    return res.json({ roomId, room });
  });

  // Fetch room state
  app.get('/api/test-rooms/:roomId', (req, res) => {
    const roomId = String(req.params.roomId || '').toUpperCase().trim();
    const room = testRooms.get(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Sala de teste não encontrada ou expirada.' });
    }
    return res.json({ room });
  });

  // Server-Sent Events (SSE) stream for real-time dual progress & presence
  app.get('/api/test-rooms/:roomId/stream', (req, res) => {
    const roomId = String(req.params.roomId || '').toUpperCase().trim();
    const slotParam = req.query.slot === 'B' ? 'B' : 'A';
    let room = testRooms.get(roomId);

    // Auto-create room if an invited link is opened after server restart
    if (!room) {
      const now = new Date().toISOString();
      room = {
        roomId,
        createdAt: now,
        updatedAt: now,
        partnerA: {
          name: 'Parceiro A',
          connected: slotParam === 'A',
          answers: {},
          currentQuestion: 0,
          finished: false,
          resultCode: null,
          percentages: null,
          updatedAt: now,
        },
        partnerB: {
          name: 'Parceiro B',
          connected: slotParam === 'B',
          answers: {},
          currentQuestion: 0,
          finished: false,
          resultCode: null,
          percentages: null,
          updatedAt: now,
        },
      };
      testRooms.set(roomId, room);
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const partnerKey = slotParam === 'A' ? 'partnerA' : 'partnerB';
    room[partnerKey].connected = true;
    room.updatedAt = new Date().toISOString();

    if (!roomSubscribers.has(roomId)) {
      roomSubscribers.set(roomId, new Set());
    }
    const subEntry = { res, slot: slotParam as 'A' | 'B' };
    roomSubscribers.get(roomId)!.add(subEntry);

    // Broadcast updated presence & state to everyone in the room
    broadcastRoomState(roomId);

    const heartbeat = setInterval(() => {
      try {
        res.write(': heartbeat\n\n');
      } catch {
        clearInterval(heartbeat);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      const subs = roomSubscribers.get(roomId);
      if (subs) {
        subs.delete(subEntry);
        const stillHasSlot = Array.from(subs).some((s) => s.slot === slotParam);
        const currentRoom = testRooms.get(roomId);
        if (currentRoom && !stillHasSlot) {
          currentRoom[partnerKey].connected = false;
          currentRoom.updatedAt = new Date().toISOString();
          broadcastRoomState(roomId);
        }
      }
    });
  });

  // Update partner progress/answers in real time
  app.post('/api/test-rooms/:roomId/update', (req, res) => {
    const roomId = String(req.params.roomId || '').toUpperCase().trim();
    const room = testRooms.get(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Sala de teste não encontrada.' });
    }

    const {
      slot,
      name,
      answers,
      currentQuestion,
      finished,
      resultCode,
      percentages,
    } = req.body || {};

    const targetSlot: 'A' | 'B' = slot === 'B' ? 'B' : 'A';
    const partnerKey = targetSlot === 'A' ? 'partnerA' : 'partnerB';
    const currentPartner = room[partnerKey];
    const now = new Date().toISOString();

    if (typeof name === 'string' && name.trim()) {
      currentPartner.name = name.trim().slice(0, 60);
    }
    if (answers && typeof answers === 'object') {
      currentPartner.answers = answers;
    }
    if (typeof currentQuestion === 'number') {
      currentPartner.currentQuestion = Math.max(0, Math.min(19, currentQuestion));
    }
    if (typeof finished === 'boolean') {
      currentPartner.finished = finished;
    }
    if (resultCode !== undefined) {
      currentPartner.resultCode = resultCode;
    }
    if (percentages !== undefined) {
      currentPartner.percentages = percentages;
    }

    currentPartner.connected = true;
    currentPartner.updatedAt = now;
    room.updatedAt = now;

    broadcastRoomState(roomId);
    return res.json({ room });
  });

  // ============================================================================
  // REAL-TIME COLLABORATIVE CID-11 & MBTI 20-QUESTION COUPLE SESSIONS (SSE)
  // Strictly hides partner votes until BOTH Partner A and Partner B vote.
  // ============================================================================
  interface CoupleSessionSlotState {
    name: string;
    mbti: string;
    cids: string[];
    connected: boolean;
    answers: Record<number, number>;
    currentQuestion: number;
    updatedAt: string;
  }

  interface CoupleSessionRoom {
    roomId: string;
    createdAt: string;
    updatedAt: string;
    partnerA: CoupleSessionSlotState;
    partnerB: CoupleSessionSlotState;
  }

  const coupleSessionRooms = new Map<string, CoupleSessionRoom>();
  const coupleSessionSubscribers = new Map<
    string,
    Set<{ res: express.Response; slot: 'A' | 'B' }>
  >();

  function buildSanitizedCoupleSessionView(room: CoupleSessionRoom, viewerSlot: 'A' | 'B') {
    const votedIdsA = Object.keys(room.partnerA.answers)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    const votedIdsB = Object.keys(room.partnerB.answers)
      .map(Number)
      .filter((n) => Number.isFinite(n));

    const revealedAnswers: Record<number, { a: number; b: number }> = {};
    for (const qId of votedIdsA) {
      const valA = room.partnerA.answers[qId];
      const valB = room.partnerB.answers[qId];
      if (typeof valA === 'number' && typeof valB === 'number') {
        revealedAnswers[qId] = { a: valA, b: valB };
      }
    }

    return {
      roomId: room.roomId,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      partnerA: {
        name: room.partnerA.name,
        mbti: room.partnerA.mbti,
        cids: room.partnerA.cids,
        connected: room.partnerA.connected,
        currentQuestion: room.partnerA.currentQuestion,
        votedQuestionIds: votedIdsA,
        updatedAt: room.partnerA.updatedAt,
      },
      partnerB: {
        name: room.partnerB.name,
        mbti: room.partnerB.mbti,
        cids: room.partnerB.cids,
        connected: room.partnerB.connected,
        currentQuestion: room.partnerB.currentQuestion,
        votedQuestionIds: votedIdsB,
        updatedAt: room.partnerB.updatedAt,
      },
      selfAnswers:
        viewerSlot === 'A'
          ? { ...room.partnerA.answers }
          : { ...room.partnerB.answers },
      revealedAnswers,
    };
  }

  function broadcastCoupleSessionState(roomId: string) {
    const room = coupleSessionRooms.get(roomId);
    const subs = coupleSessionSubscribers.get(roomId);
    if (!room || !subs) return;
    for (const sub of subs) {
      try {
        const view = buildSanitizedCoupleSessionView(room, sub.slot);
        sub.res.write(`data: ${JSON.stringify({ type: 'session:state', session: view })}\n\n`);
      } catch {
        // client disconnected
      }
    }
  }

  app.post('/api/couple-sessions', (req, res) => {
    const {
      nameA = 'Parceiro A',
      mbtiA = 'ENTP',
      cidsA = [],
      nameB = 'Parceiro B',
      mbtiB = 'INFJ',
      cidsB = [],
    } = req.body || {};

    let roomId = generateRoomCode();
    while (coupleSessionRooms.has(roomId) || testRooms.has(roomId)) {
      roomId = generateRoomCode();
    }
    const now = new Date().toISOString();
    const room: CoupleSessionRoom = {
      roomId,
      createdAt: now,
      updatedAt: now,
      partnerA: {
        name: String(nameA).trim().slice(0, 60) || 'Parceiro A',
        mbti: String(mbtiA).trim().toUpperCase().slice(0, 4) || 'ENTP',
        cids: Array.isArray(cidsA) ? cidsA.slice(0, 8).map(String) : [],
        connected: true,
        answers: {},
        currentQuestion: 0,
        updatedAt: now,
      },
      partnerB: {
        name: String(nameB).trim().slice(0, 60) || 'Parceiro B',
        mbti: String(mbtiB).trim().toUpperCase().slice(0, 4) || 'INFJ',
        cids: Array.isArray(cidsB) ? cidsB.slice(0, 8).map(String) : [],
        connected: false,
        answers: {},
        currentQuestion: 0,
        updatedAt: now,
      },
    };
    coupleSessionRooms.set(roomId, room);
    return res.json({
      roomId,
      session: buildSanitizedCoupleSessionView(room, 'A'),
    });
  });

  app.get('/api/couple-sessions/:roomId/stream', (req, res) => {
    const roomId = String(req.params.roomId || '').toUpperCase().trim();
    const slotParam: 'A' | 'B' = req.query.slot === 'B' ? 'B' : 'A';
    let room = coupleSessionRooms.get(roomId);

    if (!room) {
      const now = new Date().toISOString();
      room = {
        roomId,
        createdAt: now,
        updatedAt: now,
        partnerA: {
          name: 'Parceiro A',
          mbti: 'ENTP',
          cids: [],
          connected: slotParam === 'A',
          answers: {},
          currentQuestion: 0,
          updatedAt: now,
        },
        partnerB: {
          name: 'Parceiro B',
          mbti: 'INFJ',
          cids: [],
          connected: slotParam === 'B',
          answers: {},
          currentQuestion: 0,
          updatedAt: now,
        },
      };
      coupleSessionRooms.set(roomId, room);
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const partnerKey = slotParam === 'A' ? 'partnerA' : 'partnerB';
    room[partnerKey].connected = true;
    room.updatedAt = new Date().toISOString();

    if (!coupleSessionSubscribers.has(roomId)) {
      coupleSessionSubscribers.set(roomId, new Set());
    }
    const subEntry = { res, slot: slotParam };
    coupleSessionSubscribers.get(roomId)!.add(subEntry);

    broadcastCoupleSessionState(roomId);

    const heartbeat = setInterval(() => {
      try {
        res.write(': heartbeat\n\n');
      } catch {
        clearInterval(heartbeat);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      const subs = coupleSessionSubscribers.get(roomId);
      if (subs) {
        subs.delete(subEntry);
        const stillHasSlot = Array.from(subs).some((s) => s.slot === slotParam);
        const currentRoom = coupleSessionRooms.get(roomId);
        if (currentRoom && !stillHasSlot) {
          currentRoom[partnerKey].connected = false;
          currentRoom.updatedAt = new Date().toISOString();
          broadcastCoupleSessionState(roomId);
        }
      }
    });
  });

  app.post('/api/couple-sessions/:roomId/update', (req, res) => {
    const roomId = String(req.params.roomId || '').toUpperCase().trim();
    const room = coupleSessionRooms.get(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Sessão conjunta não encontrada.' });
    }

    const { slot, name, questionId, vote, currentQuestion, reset } = req.body || {};
    const targetSlot: 'A' | 'B' = slot === 'B' ? 'B' : 'A';
    const partnerKey = targetSlot === 'A' ? 'partnerA' : 'partnerB';
    const currentPartner = room[partnerKey];
    const now = new Date().toISOString();

    if (reset === true) {
      room.partnerA.answers = {};
      room.partnerA.currentQuestion = 0;
      room.partnerB.answers = {};
      room.partnerB.currentQuestion = 0;
    }

    if (typeof name === 'string' && name.trim()) {
      currentPartner.name = name.trim().slice(0, 60);
    }

    if (
      typeof questionId === 'number' &&
      questionId >= 1 &&
      questionId <= 20 &&
      typeof vote === 'number' &&
      [-2, -1, 0, 1, 2].includes(vote)
    ) {
      currentPartner.answers[questionId] = vote;
    }

    if (typeof currentQuestion === 'number') {
      currentPartner.currentQuestion = Math.max(0, Math.min(19, currentQuestion));
    }

    currentPartner.connected = true;
    currentPartner.updatedAt = now;
    room.updatedAt = now;

    broadcastCoupleSessionState(roomId);
    return res.json({
      session: buildSanitizedCoupleSessionView(room, targetSlot),
    });
  });

  // ============================================================================
  // GEMINI AI ROUTES
  // ============================================================================

  // POST /api/gemini/couple-insight
  app.post('/api/gemini/couple-insight', async (req, res) => {
    try {
      const {
        nameA,
        nameB,
        mbtiA,
        mbtiB,
        socialClassA,
        socialClassB,
        cidsA,
        cidsB,
        notes,
        syncScore,
        archetype,
        relationshipType,
        relationshipLabel,
        relationshipLiterature,
        relationshipSummary,
        symmetryLabel,
        roleA,
        roleB,
        structuralWeight,
        weightBreakdown,
      } = req.body;

      if (!mbtiA || !mbtiB) {
        return res.status(400).json({ error: 'Tipos MBTI das duas pessoas são obrigatórios.' });
      }

      const safeCidsA = Array.isArray(cidsA) ? cidsA.slice(0, 8).map(String) : [];
      const safeCidsB = Array.isArray(cidsB) ? cidsB.slice(0, 8).map(String) : [];
      const relKey = String(relationshipType || 'casal');
      const relLabel = String(relationshipLabel || 'Casal / Parceiros Afetivos');
      const relLit = String(relationshipLiterature || 'Gottman, Bowlby & Jung');
      const relSum = String(relationshipSummary || '');
      const relSym = String(symmetryLabel || 'Simétrica');
      const safeRoleA = String(roleA || 'Pessoa A');
      const safeRoleB = String(roleB || 'Pessoa B');
      const weightText = Array.isArray(weightBreakdown)
        ? weightBreakdown
            .slice(0, 8)
            .map((w: { label?: string; multiplier?: string }) => `${w.label}: ${w.multiplier}`)
            .join(' | ')
        : '';

      const isRomantic = relKey === 'casal';
      const toneGuidance = isRomantic
        ? 'Estilo acolhedor, claro, afetuoso e prático, apropriado para relacionamento amoroso.'
        : 'Estilo acolhedor, lúcido, respeitoso e estritamente apropriado para o tipo de relação informado. NÃO use linguagem romântica, sensual ou de namoro; respeite a natureza exata do vínculo (ex: parentalidade, amizade, irmandade, coleguismo, liderança/mentoria, família extensa ou convivência).';

      const ai = getAiClient();
      const prompt = `Você é um especialista sênior em psicologia das relações humanas, psicologia analítica (funções cognitivas MBTI), desenvolvimento humano, dinâmica familiar/organizacional, saúde mental (CID-11) e Comunicação Não-Violenta (CNV).

Analise esta dupla no Coda Human Atlas em Português do Brasil:
- Tipo de Relação Selecionado: ${relLabel} (chave: ${relKey})
- Estrutura / Simetria do Vínculo: ${relSym}${typeof structuralWeight === 'number' ? ` · Peso Estrutural: ${Math.round(structuralWeight * 100)}%` : ''}
- Referencial Teórico Aplicado: ${relLit}${relSum ? ` — ${relSum}` : ''}
${weightText ? `- Pesos Ativos no Cálculo: ${weightText}` : ''}
- ${safeRoleA}: ${nameA || safeRoleA} (MBTI: ${mbtiA}, Contexto/Classe Social: ${socialClassA || 'Classe Média'}, CIDs de cuidado selecionados: ${safeCidsA.length > 0 ? safeCidsA.join('; ') : 'Nenhum'})
- ${safeRoleB}: ${nameB || safeRoleB} (MBTI: ${mbtiB}, Contexto/Classe Social: ${socialClassB || 'Classe Média'}, CIDs de cuidado selecionados: ${safeCidsB.length > 0 ? safeCidsB.join('; ') : 'Nenhum'})
- Pontuação de Sincronia Ponderada: ${syncScore}% (Arquétipo: "${archetype}")
- Notas da Relação: "${notes || 'Sem notas adicionais'}"

Diretrizes obrigatórias:
1. Fundamente explicitamente a leitura na literatura científica desse tipo de relação (${relLit}) e leve em conta a simetria/assimetria de papéis (${safeRoleA} × ${safeRoleB}).
2. Considere como as classes sociais / realidades socioeconômicas influenciam expectativas, responsabilidades, recursos e rotina dentro desse vínculo específico.
3. Se houver CIDs selecionados (até 8 por pessoa), integre cuidados práticos, gentis e não-estigmatizantes (como pausas, comunicação clara, limites, regulação emocional e redução de sobrecarga) ajustados ao papel de cada um.
4. ${toneGuidance}
Retorne exatamente o objeto JSON solicitado.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description:
                  'Frase de impacto resumindo a dinâmica real entre os dois tipos MBTI neste tipo de relação.',
              },
              deepDynamic: {
                type: Type.STRING,
                description:
                  'Explicação profunda (2 a 3 frases) de como as mentes e papéis dos dois interagem no cotidiano, citando o referencial teórico do vínculo.',
              },
              superpower: {
                type: Type.STRING,
                description: 'O maior superpoder dessa combinação nesse vínculo específico quando estão alinhados.',
              },
              blindSpot: {
                type: Type.STRING,
                description:
                  'O principal ponto cego ou armadilha silenciosa entre esses dois tipos MBTI considerando o peso e a simetria da relação.',
              },
              customBridgePhrase: {
                type: Type.STRING,
                description:
                  'Uma frase pronta de desescalada e respeito feita sob medida para esse tipo exato de relação (WhatsApp ou presencial).',
              },
              microRitual: {
                type: Type.STRING,
                description:
                  'Um ritual prático de 10 minutos por semana adequado a esse vínculo para fortalecer confiança e clareza.',
              },
            },
            required: [
              'headline',
              'deepDynamic',
              'superpower',
              'blindSpot',
              'customBridgePhrase',
              'microRitual',
            ],
          },
        },
      });

      const rawText = response.text || '{}';
      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (error) {
      console.error('Error in /api/gemini/couple-insight:', error);
      return res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Não foi possível gerar a leitura com IA neste momento.',
      });
    }
  });

  // POST /api/gemini/analyze-photo
  app.post('/api/gemini/analyze-photo', async (req, res) => {
    try {
      const {
        imageBase64,
        mimeType,
        nameA,
        nameB,
        mbtiA,
        mbtiB,
        socialClassA,
        socialClassB,
        cidsA,
        cidsB,
        archetype,
        relationshipLabel,
      } = req.body;
      if (!imageBase64 || !mimeType) {
        return res.status(400).json({ error: 'Imagem não enviada.' });
      }

      const safeCidsA = Array.isArray(cidsA) ? cidsA.slice(0, 8).map(String) : [];
      const safeCidsB = Array.isArray(cidsB) ? cidsB.slice(0, 8).map(String) : [];
      const relLabel = String(relationshipLabel || 'Relação Humana');

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      const ai = getAiClient();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType,
              },
            },
            {
              text: `Analise a energia, linguagem corporal, atmosfera estética e sintonia visual desta foto para a dupla (${relLabel}) ${nameA || 'Pessoa A'} (${mbtiA}${socialClassA ? `, ${socialClassA}` : ''}${safeCidsA.length ? `, cuidados: ${safeCidsA.join(', ')}` : ''}) e ${nameB || 'Pessoa B'} (${mbtiB}${socialClassB ? `, ${socialClassB}` : ''}${safeCidsB.length ? `, cuidados: ${safeCidsB.join(', ')}` : ''}), cujo arquétipo é "${archetype}".
Seja caloroso, observador, elegante e estritamente adequado ao vínculo "${relLabel}" (em Português do Brasil). Se a foto for de uma paisagem, objeto ou momento simbólico, interprete a atmosfera estética como o "cenário relacional" da dupla.`,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              energyTitle: {
                type: Type.STRING,
                description: 'Título curto da atmosfera da foto (ex: "Cumplicidade Silenciosa", "Energia & Riso Solto").',
              },
              vibeSummary: {
                type: Type.STRING,
                description: 'Leitura calorosa de 2 frases sobre a sintonia visual, postura ou atmosfera capturada.',
              },
              mbtiResonance: {
                type: Type.STRING,
                description: 'Como essa imagem reflete o encontro entre os dois MBTIs neste vínculo.',
              },
              chemistryIndex: {
                type: Type.NUMBER,
                description: 'Índice visual de sintonia estética entre 82 e 99.',
              },
              storyCaption: {
                type: Type.STRING,
                description: 'Uma legenda curta e pronta para compartilhar com a foto, adequada ao tipo de relação.',
              },
              visualTags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 tags curtas que resumem a estética e a sintonia da foto.',
              },
            },
            required: [
              'energyTitle',
              'vibeSummary',
              'mbtiResonance',
              'chemistryIndex',
              'storyCaption',
              'visualTags',
            ],
          },
        },
      });

      const rawText = response.text || '{}';
      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (error) {
      console.error('Error in /api/gemini/analyze-photo:', error);
      return res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Não foi possível analisar a foto com IA neste momento.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Laboratório de Sincronia running on http://localhost:${PORT}`);
  });
}

startServer();
