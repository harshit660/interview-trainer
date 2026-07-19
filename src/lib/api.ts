import { evaluateAnswer } from './evaluator';
import type { EvaluateRequest, Evaluation } from '../types';

export async function requestEvaluation(payload: EvaluateRequest): Promise<Evaluation> {
  try {
    const response = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error('Evaluation service unavailable');
    return await response.json() as Evaluation;
  } catch {
    return evaluateAnswer(payload);
  }
}
