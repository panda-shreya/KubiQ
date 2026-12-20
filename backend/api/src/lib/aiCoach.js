import { applyMoves, isSupportedMove } from '../cube.js';

const DEFAULT_AI_TIMEOUT_MS = 12000;
const MAX_MESSAGE_LENGTH = 700;
const MAX_HINT_CONTENT_LENGTH = 220;
const MAX_LIST_ITEMS = 8;
const MOVE_TOKEN_PATTERN = /^(?:[URFDLBMESurfdlbxyz])(?:2|')?$/;
const MOVE_EXTRACT_PATTERN = /(?:^|[^A-Z0-9])([URFDLBMES](?:2|')?)(?=$|[^A-Z0-9])/g;

function truncate(value, max) {
  if (value.length <= max) {
    return value;
  }
  return `${value.slice(0, max - 3)}...`;
}

function ensureNonEmptyString(value, maxLength = MAX_MESSAGE_LENGTH) {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  return truncate(trimmed, maxLength);
}

function limitSentences(value, maxSentences) {
  const parts = value.split(/(?<=[.!?])\s+/).filter((part) => part.trim().length > 0);
  if (parts.length <= maxSentences) {
    return value;
  }
  return parts.slice(0, maxSentences).join(' ').trim();
}

function normalizeStringList(value, maxItems = MAX_LIST_ITEMS) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item) => typeof item === 'string')
    .map((item) => truncate(item.trim(), 120))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function inverseMove(move) {
  if (move.endsWith('2')) {
    return move;
  }
  return move.endsWith("'") ? move.slice(0, -1) : `${move}'`;
}

function normalizeMoveToken(rawToken) {
  if (typeof rawToken !== 'string') {
    return null;
  }

  const normalized = rawToken
    .replace(/[’`]/g, "'")
    .replace(/2'/g, '2')
    .trim();

  if (!MOVE_TOKEN_PATTERN.test(normalized)) {
    return null;
  }
  return normalized;
}

function normalizeMoveList(value, maxItems = MAX_LIST_ITEMS) {
  if (!Array.isArray(value)) {
    return [];
  }

  const normalized = [];
  for (const item of value) {
    const token = normalizeMoveToken(item);
    if (!token) {
      continue;
    }
    normalized.push(token);
    if (normalized.length >= maxItems) {
      break;
    }
  }
  return normalized;
}

function extractMovesFromText(content, maxItems = MAX_LIST_ITEMS) {
  const normalizedContent = content
    .replace(/[,’]/g, ' ')
    .replace(/[()[\]{}]/g, ' ')
    .toUpperCase();

  const found = [];
  for (const match of normalizedContent.matchAll(MOVE_EXTRACT_PATTERN)) {
    const token = match[1];
    if (!token) {
      continue;
    }
    const normalized = normalizeMoveToken(token);
    if (!normalized) {
      continue;
    }
    found.push(normalized);
    if (found.length >= maxItems) {
      break;
    }
  }
  return found;
}

function normalizeRecentMoves(moveHistory, maxItems = 18) {
  return moveHistory
    .slice(-maxItems)
    .map(normalizeMoveToken)
    .filter((move) => Boolean(move));
}

function areInverseMoves(previous, current) {
  if (previous.endsWith('2') || current.endsWith('2')) {
    return previous === current;
  }
  return inverseMove(previous) === current;
}

function countInversePairs(moveHistory) {
  const recentMoves = normalizeRecentMoves(moveHistory, 12);
  let count = 0;

  for (let index = 1; index < recentMoves.length; index += 1) {
    if (areInverseMoves(recentMoves[index - 1], recentMoves[index])) {
      count += 1;
    }
  }

  return count;
}

function detectRepeatedLoop(moveHistory) {
  const recentMoves = normalizeRecentMoves(moveHistory, 16);
  if (recentMoves.length < 4) {
    return [];
  }

  for (let loopLength = 4; loopLength >= 2; loopLength -= 1) {
    if (recentMoves.length < loopLength * 2) {
      continue;
    }

    const current = recentMoves.slice(-loopLength);
    const prior = recentMoves.slice(-loopLength * 2, -loopLength);
    const isLoop = current.length === prior.length && current.every((move, idx) => move === prior[idx]);
    if (isLoop) {
      return current;
    }
  }

  return [];
}

function detectDominantFace(moveHistory) {
  const recentMoves = normalizeRecentMoves(moveHistory, 12);
  const counts = new Map();

  for (const move of recentMoves) {
    const face = move[0].toUpperCase();
    counts.set(face, (counts.get(face) ?? 0) + 1);
  }

  let dominantFace = null;
  let dominantCount = 0;
  for (const [face, count] of counts.entries()) {
    if (count > dominantCount) {
      dominantFace = face;
      dominantCount = count;
    }
  }

  return dominantCount >= 6 ? dominantFace : null;
}

function buildTutorSignals(moveHistory, idleMs) {
  const idleBand =
    idleMs >= 120000
      ? 'high'
      : idleMs >= 70000
        ? 'medium'
        : 'low';

  return {
    idleBand,
    inversePairsLast12: countInversePairs(moveHistory),
    repeatedLoop: detectRepeatedLoop(moveHistory),
    dominantFace: detectDominantFace(moveHistory),
  };
}

function buildTutorSignalHint(signals) {
  if (signals.repeatedLoop.length > 0) {
    return `You are repeating ${signals.repeatedLoop.join(' ')}. Pause after setup and confirm only the target pair moved.`;
  }

  if (signals.inversePairsLast12 >= 3) {
    return 'You are undoing recent turns. Slow down and re-check center alignment before each trigger.';
  }

  if (signals.dominantFace) {
    return `You are overusing ${signals.dominantFace} moves. Use setup turns and check side-center matching first.`;
  }

  if (signals.idleBand === 'high') {
    return 'Take a reset checkpoint: solve one small target before adding a new algorithm.';
  }

  return '';
}

function detectProgressStage(cubeState) {
  const solvedFaces = ['U', 'R', 'F', 'D', 'L', 'B']
    .map((face) => cubeState[face])
    .filter((stickers) => Array.isArray(stickers) && stickers.every((sticker) => sticker === stickers[4]))
    .length;

  if (solvedFaces >= 5) {
    return 'last-layer finishing';
  }
  if (solvedFaces >= 3) {
    return 'mid-solve pairing';
  }
  if (solvedFaces >= 1) {
    return 'early layer-building';
  }
  return 'full-cube recovery';
}

function buildQuestionAwareReply(message) {
  const normalized = message.trim().toLowerCase();
  const referencedMoves = extractMovesFromText(message, 6);

  if (/(notation|what does|mean|prime|counter|clockwise)/.test(normalized)) {
    return {
      content: 'Notation refresher: plain letters are clockwise turns, prime marks are counter-clockwise, and 2 means double turn.',
      nextActions: ['Pick one symbol you are unsure about.', 'Apply it once slowly.', 'Verify only that face/slice changed as expected.'],
    };
  }

  if (/(cross|white cross|first step)/.test(normalized)) {
    return {
      content: 'For the cross, prioritize edge-center color matching before locking each edge onto the U face.',
      nextActions: ['Find one white edge.', 'Match its side color to the center first.', 'Insert and preserve completed cross edges.'],
    };
  }

  if (/(f2l|first two layers|pair)/.test(normalized)) {
    return {
      content: 'In F2L, pair one corner-edge set in the top layer first, then insert without disturbing solved slots.',
      nextActions: ['Choose one unsolved slot.', 'Pair corner and edge above it.', 'Insert with a single clean trigger.'],
    };
  }

  if (/(oll|last layer orientation)/.test(normalized)) {
    return {
      content: 'OLL goal is orienting all top stickers first, even if side pieces are still permuted.',
      nextActions: ['Identify current OLL shape.', 'Use one matching algorithm only once.', 'Re-check top-face orientation after execution.'],
    };
  }

  if (/(pll|permute|last layer permutation)/.test(normalized)) {
    return {
      content: 'PLL is about moving pieces into correct positions while preserving top-face orientation.',
      nextActions: ['Find a solved bar if available.', 'Hold solved bar at the back.', 'Run one PLL algorithm and re-evaluate.'],
    };
  }

  if (referencedMoves.length > 0) {
    return {
      content: `About "${referencedMoves.join(' ')}": use it only when your setup is aligned to centers, then stop and verify piece targets before repeating.`,
      nextActions: ['Set up the target pair first.', 'Execute the sequence once.', 'Check which pieces moved and whether they were intended.'],
    };
  }

  return {
    content: 'Focus on one target pair at a time, align to centers, and avoid chaining algorithms without a checkpoint.',
    nextActions: ['State the exact piece you are solving.', 'Use one setup move at a time.', 'After each trigger, verify progress before continuing.'],
  };
}

function parseModelJson(raw) {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    const withoutFence = trimmed
      .replace(/^```(?:json)?/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(withoutFence);
  }
  return JSON.parse(trimmed);
}

function getFaceSize(cubeState) {
  const firstFace = cubeState?.U ?? Object.values(cubeState ?? {})[0];
  if (!Array.isArray(firstFace) || firstFace.length === 0) {
    return 3;
  }

  const size = Math.sqrt(firstFace.length);
  return Number.isInteger(size) ? size : 3;
}

function isSolvedState(cubeState) {
  return ['U', 'R', 'F', 'D', 'L', 'B'].every((face) => {
    const stickers = cubeState?.[face];
    return Array.isArray(stickers) && stickers.length > 0 && stickers.every((sticker) => sticker === stickers[0]);
  });
}

function inferHistorySolveMoves(cubeState, moveHistory) {
  if (!Array.isArray(moveHistory) || moveHistory.length === 0) {
    return null;
  }

  const size = getFaceSize(cubeState);
  const normalized = moveHistory
    .map((move) => normalizeMoveToken(move))
    .filter((move) => typeof move === 'string')
    .filter((move) => isSupportedMove(move, size));
  if (normalized.length === 0) {
    return null;
  }

  const moves = normalized
    .slice()
    .reverse()
    .map((move) => inverseMove(move));

  const replayed = applyMoves(cubeState, moves);
  return isSolvedState(replayed) ? moves : null;
}

function buildDefaultNextActions(payload) {
  const stage = detectProgressStage(payload.context.cubeState);
  if (payload.mode === 'hint') {
    return [
      'Pick one target pair only.',
      `Align it to centers for the current ${stage} position.`,
      'Execute one trigger slowly, then re-check alignment.',
    ];
  }

  if (payload.mode === 'guide') {
    return [
      'Identify one unsolved pair in the top layer.',
      'Use U turns to set up a clean insertion.',
      'Run the trigger and preserve solved pieces.',
      'Re-check center alignment before the next pair.',
    ];
  }

  if (payload.mode === 'solve') {
    return [
      'Apply the sequence exactly in order.',
      'Pause every 4 moves and confirm orientation.',
      'If pieces drift, undo the last 2 moves and retry.',
    ];
  }

  return [
    'Name the invariant this step preserves.',
    'Common mistake: forcing insertion before colors line up to centers.',
    'After one attempt, state why the setup enabled the insertion.',
  ];
}

function enforceModeQuality(payload, message) {
  const tuned = { ...message };

  if (payload.mode === 'hint') {
    tuned.content = truncate(limitSentences(tuned.content, 2), MAX_HINT_CONTENT_LENGTH);
    delete tuned.moves;
    if (!Array.isArray(tuned.nextActions) || tuned.nextActions.length === 0) {
      tuned.nextActions = buildDefaultNextActions(payload).slice(0, 3);
    } else {
      tuned.nextActions = tuned.nextActions.slice(0, 3);
    }
    return tuned;
  }

  if (payload.mode === 'guide') {
    if (!Array.isArray(tuned.nextActions) || tuned.nextActions.length < 3) {
      tuned.nextActions = buildDefaultNextActions(payload);
    } else {
      tuned.nextActions = tuned.nextActions.slice(0, 6);
    }
    return tuned;
  }

  if (payload.mode === 'solve') {
    if (!Array.isArray(tuned.moves) || tuned.moves.length === 0) {
      return null;
    }
    tuned.moves = tuned.moves.slice(0, MAX_LIST_ITEMS);
    if (!Array.isArray(tuned.nextActions) || tuned.nextActions.length === 0) {
      tuned.nextActions = buildDefaultNextActions(payload).slice(0, 2);
    } else {
      tuned.nextActions = tuned.nextActions.slice(0, 3);
    }
    return tuned;
  }

  if (!tuned.content.toLowerCase().startsWith('why this works:')) {
    tuned.content = `Why this works: ${tuned.content}`;
  }
  delete tuned.moves;
  if (!Array.isArray(tuned.nextActions) || tuned.nextActions.length === 0) {
    tuned.nextActions = buildDefaultNextActions(payload);
  } else {
    tuned.nextActions = tuned.nextActions.slice(0, 4);
  }
  return tuned;
}

function normalizeModelCoachMessage(payload, raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw;
  const baseContent = ensureNonEmptyString(candidate.content);
  const movesFromField = normalizeMoveList(candidate.moves, MAX_LIST_ITEMS);
  const movesFromContent = baseContent ? extractMovesFromText(baseContent, MAX_LIST_ITEMS) : [];
  const mergedMoves = movesFromField.length > 0 ? movesFromField : movesFromContent;

  const content = baseContent
    ?? (payload.mode === 'solve' && mergedMoves.length > 0
      ? `Try this sequence: ${mergedMoves.join(' ')}`
      : null);
  if (!content) {
    return null;
  }

  const message = {
    id: `coach_ai_${Date.now()}`,
    content,
  };

  if (mergedMoves.length > 0) {
    message.moves = mergedMoves;
  }

  const nextActions = normalizeStringList(candidate.nextActions, MAX_LIST_ITEMS);
  if (nextActions.length > 0) {
    message.nextActions = nextActions;
  }

  const disclaimer = ensureNonEmptyString(candidate.disclaimer, 240);
  if (disclaimer) {
    message.disclaimer = disclaimer;
  }

  return enforceModeQuality(payload, message);
}

function withFallbackDisclaimer(message, reason) {
  const shortReason = truncate(reason, 120);
  return {
    ...message,
    disclaimer: message.disclaimer
      ? `${message.disclaimer} Fallback reason: ${shortReason}`
      : `Fallback reason: ${shortReason}`,
  };
}

function resolveGenerationOptions(deps = {}) {
  return {
    provider: (deps.provider ?? process.env.AI_PROVIDER ?? 'mock').trim().toLowerCase(),
    model: deps.model ?? process.env.AI_MODEL ?? 'llama-3.3-70b-versatile',
    apiKey: deps.apiKey ?? process.env.AI_PROVIDER_API_KEY ?? '',
    timeoutMs: deps.timeoutMs ?? (Number(process.env.AI_REQUEST_TIMEOUT_MS) || DEFAULT_AI_TIMEOUT_MS),
    fetchImpl: deps.fetchImpl ?? fetch,
    baseUrl: (deps.baseUrl ?? process.env.AI_BASE_URL ?? 'https://api.groq.com/openai').replace(/\/+$/, ''),
    now: deps.now ?? (() => new Date()),
    solveCubeMoveListWithWasm: deps.solveCubeMoveListWithWasm,
    solveCubeStateWithPython: deps.solveCubeStateWithPython,
  };
}

async function callOpenAiJson(payload, options) {
  const { system, user } = buildCoachPrompt(payload);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs);

  try {
    const response = await options.fetchImpl(`${options.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify({
        model: options.model,
        temperature: 0.2,
        max_tokens: 450,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
      signal: controller.signal,
    });

    const body = await response.text();
    if (!response.ok) {
      throw new Error(`provider_http_${response.status}`);
    }

    const parsed = JSON.parse(body);
    const rawContent = parsed.choices?.[0]?.message?.content;
    if (typeof rawContent !== 'string' || rawContent.trim().length === 0) {
      throw new Error('provider_empty_content');
    }

    return parseModelJson(rawContent);
  } finally {
    clearTimeout(timeout);
  }
}

async function buildSolveModeResult(payload, options, baseMeta) {
  const size = getFaceSize(payload.context.cubeState);
  const verifiedHistoryMoves = inferHistorySolveMoves(payload.context.cubeState, payload.context.moveHistory);

  if (verifiedHistoryMoves && verifiedHistoryMoves.length > 0) {
    return {
      coachMessage: {
        id: 'coach_solve_v1',
        content: 'Verified solve sequence reconstructed from session move history.',
        moves: verifiedHistoryMoves,
        nextActions: [
          'Run the sequence in order without skipping setup turns.',
          'If alignment breaks, undo two turns and restart from the last checkpoint.',
        ],
      },
      meta: {
        ...baseMeta,
        isMock: false,
        solver: 'verified-history-inverse',
      },
    };
  }

  if (size === 3 && typeof options.solveCubeMoveListWithWasm === 'function') {
    try {
      const moves = await options.solveCubeMoveListWithWasm(payload.context.cubeState);
      const normalizedMoves = Array.isArray(moves)
        ? moves.filter((move) => typeof move === 'string' && move.trim().length > 0)
        : [];

      if (normalizedMoves.length > 0) {
        const replayed = applyMoves(payload.context.cubeState, normalizedMoves);
        if (isSolvedState(replayed)) {
          return {
            coachMessage: {
              id: 'coach_solve_v1',
              content: 'Solve sequence generated by the 3x3 WASM solver.',
              moves: normalizedMoves,
              nextActions: [
                'Apply every move in order.',
                'Pause every 4 moves and verify orientation.',
              ],
            },
            meta: {
              ...baseMeta,
              isMock: false,
              solver: 'eric-cpp-wasm-moves',
            },
          };
        }
      }
    } catch {
      // If the WASM solve lane fails, we still allow provider/mock fallbacks below.
    }
  }

  return null;
}

export function createMockCoachMessage(payload) {
  const { mode, context, message, previousCoachResponse } = payload;
  const stage = detectProgressStage(context.cubeState);
  const stageHint = `Current detected phase: ${stage}.`;
  const tutorSignals = buildTutorSignals(context.moveHistory, context.idleMs);
  const signalHint = buildTutorSignalHint(tutorSignals);
  const questionText = typeof message === 'string' ? message.trim() : '';
  const hasQuestion = questionText.length > 0;

  if (context.isSolved) {
    return {
      id: `coach_${mode}_solved`,
      content: 'Nice work, cube is already solved. Scramble again if you want a new coaching round.',
      nextActions: ['Tap Scramble', 'Start timer', 'Ask for a hint when stuck'],
    };
  }

  if (mode === 'hint') {
    const questionReply = hasQuestion ? buildQuestionAwareReply(questionText) : null;
    const content = signalHint.length > 0
      ? `${questionReply?.content ?? 'Focus on one pair and center alignment before turning.'} ${signalHint}`
      : `${questionReply?.content ?? `${stageHint} Focus on one pair and center alignment before turning.`}`;
    return {
      id: 'coach_hint_v1',
      content,
      nextActions: questionReply?.nextActions ?? [
        'Look for one target piece pair',
        'Align with matching centers',
        'Apply one insertion algorithm slowly',
      ],
    };
  }

  if (mode === 'guide') {
    const questionReply = hasQuestion ? buildQuestionAwareReply(questionText) : null;
    const guideActions = questionReply?.nextActions ?? [
      'Inspect top layer for a usable pair',
      'Set up with U turns only',
      'Insert with right-hand or left-hand trigger',
    ];
    if (signalHint.length > 0) {
      guideActions.push('Run one checkpoint: if pieces drift, reset setup before retrying.');
    }
    return {
      id: 'coach_guide_v1',
      content: signalHint.length > 0
        ? `${questionReply?.content ?? `${stageHint} Start by restoring one stable pair, then insert without disturbing solved pieces.`} ${signalHint}`
        : `${questionReply?.content ?? `${stageHint} Start by restoring one stable pair, then insert without disturbing solved pieces.`}`,
      nextActions: guideActions,
    };
  }

  if (mode === 'solve') {
    const verifiedMoves = inferHistorySolveMoves(context.cubeState, context.moveHistory);
    const moves = verifiedMoves ?? [];
    return {
      id: 'coach_solve_v1',
      content: moves.length > 0
        ? 'Verified solve sequence reconstructed from session move history.'
        : 'No verified session move history is available to reconstruct a solve sequence.',
      moves,
      nextActions: moves.length > 0
        ? [
          'Run the sequence in order without skipping setup turns.',
          'If alignment breaks, undo two turns and restart from the last checkpoint.',
        ]
        : [
          'Start from Scramble to capture complete move history.',
          'Use Guide mode to recover one pair at a time.',
        ],
      disclaimer: moves.length > 0
        ? undefined
        : signalHint.length > 0
          ? `Using fallback solve reconstruction. ${signalHint}`
          : 'Using fallback solve reconstruction.',
    };
  }

  const explainTarget = previousCoachResponse?.content ?? stageHint;
  const userContext = hasQuestion
    ? ` You asked: "${questionText}".`
    : '';
  const explainReference = previousCoachResponse
    ? `In your previous step, "${truncate(previousCoachResponse.content, 140)}". `
    : '';
  return {
    id: 'coach_explain_v1',
    content: `Why this works: ${explainReference}${explainTarget} This works because it controls one pair while preserving solved pieces and center alignment.${userContext}`,
    nextActions: [
      'Try one repetition slowly',
      'Common mistake: inserting before side colors match the centers',
      'Repeat at full speed after accuracy',
    ],
  };
}

export function buildCoachPrompt(payload) {
  const modeBehavior = {
    hint: [
      'Give one concise tactical nudge.',
      'Use 1-2 short sentences.',
      'Do not provide full solution moves.',
    ],
    guide: [
      'Provide ordered steps with practical checkpoints.',
      'Focus on preserving already solved pieces.',
      'Use 3-6 nextActions items.',
    ],
    solve: [
      'Provide an actionable sequence of legal cube move tokens.',
      'Always populate moves array if any sequence is known.',
      'Keep explanation short and execution-focused.',
    ],
    explain: [
      'Explain the underlying principle behind prior advice.',
      'Include cause/effect and one common mistake to avoid.',
      'Make it beginner-friendly and concrete.',
    ],
  };

  const estimatedSkillLevel =
    payload.context.moveHistory.length < 20 || payload.context.solveDepth < 12
      ? 'beginner'
      : payload.context.moveHistory.length < 80
        ? 'intermediate'
        : 'advanced';
  const tutorSignals = buildTutorSignals(payload.context.moveHistory, payload.context.idleMs);

  const system = [
    'You are an expert Rubik\'s Cube tutor.',
    'Output MUST be valid JSON object only. No markdown fences.',
    'Schema: {"content":"string","moves":["string"]?,"nextActions":["string"]?,"disclaimer":"string"?}.',
    'If mode is solve, prefer legal move tokens: U D L R F B M E S with optional \' or 2.',
    'Progressive tutoring policy: hint -> guide -> solve.',
    'Stay minimally revealing unless mode is explicitly solve.',
    'If there are repeated undo/loop signals, include one reset checkpoint to break the loop.',
    payload.mode === 'explain'
      ? 'For explain mode, explain the previous coach response directly when provided.'
      : '',
    `Current mode: ${payload.mode}.`,
    `Mode behavior requirements: ${modeBehavior[payload.mode].join(' ')}`,
    'Never include markdown fences or extra commentary outside JSON.',
  ].filter((line) => line.length > 0).join(' ');

  const recentMoves = payload.context.moveHistory.slice(-25);
  const recentScramble = payload.context.scramble.slice(-25);
  const user = JSON.stringify({
    mode: payload.mode,
    message: payload.message ?? '',
    previousCoachResponse: payload.previousCoachResponse ?? null,
    context: {
      timerMs: payload.context.timerMs,
      idleMs: payload.context.idleMs,
      solveDepth: payload.context.solveDepth,
      queueActive: payload.context.queueActive,
      isSolved: payload.context.isSolved,
      estimatedSkillLevel,
      tutorSignals,
      moveHistory: recentMoves,
      scramble: recentScramble,
      cubeState: payload.context.cubeState,
    },
  });

  return { system, user };
}

export async function generateAiCoachResult(payload, deps = {}) {
  const options = resolveGenerationOptions(deps);
  const baseMeta = {
    provider: options.provider,
    model: options.model,
    generatedAt: options.now().toISOString(),
  };

  const makeMockResult = (reason) => {
    const message = withFallbackDisclaimer(createMockCoachMessage(payload), reason);
    return {
      coachMessage: message,
      meta: {
        ...baseMeta,
        isMock: true,
      },
    };
  };

  if (payload.mode === 'solve') {
    const deterministicSolve = await buildSolveModeResult(payload, options, baseMeta);
    if (deterministicSolve) {
      return deterministicSolve;
    }
  }

  if (options.provider === 'mock') {
    const mockResult = {
      coachMessage: createMockCoachMessage(payload),
      meta: {
        ...baseMeta,
        isMock: true,
      },
    };
    if (payload.mode === 'solve' && (!mockResult.coachMessage.moves || mockResult.coachMessage.moves.length === 0)) {
      mockResult.coachMessage = withFallbackDisclaimer(mockResult.coachMessage, 'history-required-for-mvp');
      mockResult.meta.solver = 'history-required';
    }
    return mockResult;
  }

  if (!options.apiKey) {
    return makeMockResult('provider key missing');
  }

  if (options.provider !== 'openai') {
    return makeMockResult(`unsupported provider: ${options.provider}`);
  }

  try {
    const rawModelOutput = await callOpenAiJson(payload, {
      apiKey: options.apiKey,
      model: options.model,
      timeoutMs: options.timeoutMs,
      fetchImpl: options.fetchImpl,
      baseUrl: options.baseUrl,
    });

    const normalized = normalizeModelCoachMessage(payload, rawModelOutput);
    if (!normalized) {
      return makeMockResult('provider output normalization failed');
    }

    const result = {
      coachMessage: normalized,
      meta: {
        ...baseMeta,
        isMock: false,
      },
    };
    if (payload.mode === 'solve') {
      result.meta.solver = 'provider-sequence';
    }
    return result;
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'provider request failed';
    return makeMockResult(reason);
  }
}
