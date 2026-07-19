import type { Evaluation, EvaluateRequest } from '../../src/types';

type RemoteOutput = {
  output_text?: unknown;
  output?: Array<{ content?: Array<{ text?: unknown }> }>;
};

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function getOutputText(payload: RemoteOutput): string | null {
  const direct = asString(payload.output_text);
  if (direct) return direct;
  const nested = payload.output?.flatMap((item) => item.content ?? []).map((item) => asString(item.text)).find(Boolean);
  return nested ?? null;
}

function isEvaluation(value: unknown): value is Evaluation {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  const dimensions = record.dimensions as Record<string, unknown> | undefined;
  return typeof record.overallScore === 'number'
    && typeof record.summary === 'string'
    && Array.isArray(record.strengths)
    && Array.isArray(record.improvements)
    && typeof record.nextStep === 'string'
    && Boolean(dimensions?.clarity && dimensions.confidence && dimensions.content);
}

const responseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['overallScore', 'summary', 'dimensions', 'strengths', 'improvements', 'nextStep', 'metrics', 'evaluator'],
  properties: {
    overallScore: { type: 'number' },
    summary: { type: 'string' },
    dimensions: {
      type: 'object', additionalProperties: false, required: ['clarity', 'confidence', 'content'],
      properties: {
        clarity: { $ref: '#/$defs/dimension' }, confidence: { $ref: '#/$defs/dimension' }, content: { $ref: '#/$defs/dimension' },
      },
    },
    strengths: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 3 },
    improvements: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 3 },
    nextStep: { type: 'string' },
    metrics: {
      type: 'object', additionalProperties: false, required: ['wordCount', 'fillerCount', 'starSignals'],
      properties: { wordCount: { type: 'number' }, fillerCount: { type: 'number' }, starSignals: { type: 'array', items: { type: 'string' } } },
    },
    evaluator: { type: 'string', enum: ['ai'] },
  },
  $defs: {
    dimension: {
      type: 'object', additionalProperties: false, required: ['score', 'label', 'detail'],
      properties: { score: { type: 'number' }, label: { type: 'string' }, detail: { type: 'string' } },
    },
  },
} as const;

export async function getAiEvaluation(input: EvaluateRequest): Promise<Evaluation | null> {
  const key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL;
  if (process.env.AI_PROVIDER !== 'openai' || !key || !model) return null;

  const system = `You are an encouraging but exacting interview coach. Evaluate only the candidate answer. Do not claim it guarantees hiring. Give concise, actionable feedback. Scores are 0-100. Return three dimensions: clarity, confidence, content. For behavioural answers, recognize STAR structure. The JSON evaluator value must be "ai".`;
  const user = `Target role: ${input.role}\nInterview type: ${input.track}\nQuestion: ${input.question}\nCandidate answer: ${input.answer}`;

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        input: [{ role: 'system', content: system }, { role: 'user', content: user }],
        text: { format: { type: 'json_schema', name: 'interview_evaluation', strict: true, schema: responseSchema } },
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return null;
    const responsePayload = await response.json() as RemoteOutput;
    const output = getOutputText(responsePayload);
    if (!output) return null;
    const evaluation: unknown = JSON.parse(output);
    return isEvaluation(evaluation) ? evaluation : null;
  } catch {
    return null;
  }
}
