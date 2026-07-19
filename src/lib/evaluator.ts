import type { EvaluateRequest, Evaluation } from '../types';

const fillerPattern = /\b(um+|uh+|like|basically|actually|literally|you know|kind of|sort of)\b/gi;
const actionPattern = /\b(led|built|created|improved|delivered|designed|launched|reduced|increased|resolved|partnered|analysed|analyzed|prioritised|prioritized|implemented|measured)\b/gi;
const numberPattern = /\b\d+(?:\.\d+)?(?:%|x|\+)?\b/g;

function clamp(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function plural(value: number, single: string, multiple = `${single}s`): string {
  return `${value} ${value === 1 ? single : multiple}`;
}

export function evaluateAnswer({ answer, track }: EvaluateRequest): Evaluation {
  const trimmed = answer.trim();
  const words = trimmed.match(/\b[\w'-]+\b/g) ?? [];
  const wordCount = words.length;
  const sentences = trimmed.split(/[.!?]+/).map((sentence) => sentence.trim()).filter(Boolean);
  const fillers = trimmed.match(fillerPattern) ?? [];
  const actions = trimmed.match(actionPattern) ?? [];
  const numbers = trimmed.match(numberPattern) ?? [];
  const hasFirstPerson = /\b(I|my|we|our)\b/i.test(trimmed);
  const hasOpening = /^(I|In |When |At |The |My )/i.test(trimmed);
  const starSignals = [
    /\b(situation|context|challenge|problem)\b/i.test(trimmed) ? 'situation' : '',
    /\b(task|goal|responsib)/i.test(trimmed) ? 'task' : '',
    /\b(action|I (led|built|created|decided|worked|implemented|analysed|analyzed))/i.test(trimmed) ? 'action' : '',
    /\b(result|impact|outcome|improved|reduced|increased|saved|grew)\b/i.test(trimmed) ? 'result' : '',
  ].filter(Boolean);

  const lengthScore = wordCount < 35 ? 35 : wordCount < 75 ? 58 : wordCount < 220 ? 84 : wordCount < 360 ? 76 : 60;
  const sentenceScore = sentences.length >= 2 && sentences.length <= 12 ? 12 : 4;
  const clarity = clamp(lengthScore * 0.7 + sentenceScore + (hasOpening ? 9 : 4) - fillers.length * 3);
  const confidence = clamp(48 + (hasFirstPerson ? 12 : 0) + Math.min(actions.length, 5) * 6 + Math.min(numbers.length, 3) * 4 - fillers.length * 3);
  const structureBonus = track === 'behavioural' ? starSignals.length * 7 : Math.min(sentences.length, 5) * 3;
  const content = clamp(32 + Math.min(actions.length, 5) * 8 + Math.min(numbers.length, 3) * 8 + structureBonus + (wordCount >= 70 ? 9 : 0));
  const overallScore = clamp(clarity * 0.33 + confidence * 0.3 + content * 0.37);

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (actions.length >= 2) strengths.push('You describe concrete actions instead of speaking only in generalities.');
  if (numbers.length > 0) strengths.push('You include evidence of impact, which makes the answer more credible.');
  if (track === 'behavioural' && starSignals.length >= 3) strengths.push('Your story has a clear STAR-style spine that is easy to follow.');
  if (wordCount >= 75 && wordCount <= 260) strengths.push('Your answer has a useful level of detail for a live interview.');
  if (strengths.length === 0) strengths.push('You have a starting point; one clear example will make this answer much stronger.');

  if (wordCount < 70) improvements.push('Add one specific example: the context, what you personally did, and the result.');
  if (numbers.length === 0) improvements.push('Quantify the impact where possible: time saved, scale, adoption, reliability, or revenue.');
  if (fillers.length >= 2) improvements.push(`Remove ${plural(fillers.length, 'filler phrase')} and pause briefly instead when you need to think.`);
  if (track === 'behavioural' && !starSignals.includes('result')) improvements.push('Close with the outcome and what you learned, not just the steps you took.');
  if (track === 'system-design' && !/\b(trade-off|scale|reliab|latency|database|cache|queue)\b/i.test(trimmed)) improvements.push('Name the key trade-off and explain why your design choice fits the requirement.');
  if (improvements.length === 0) improvements.push('Lead with your conclusion in one sentence, then use the rest of the answer as evidence.');

  const summary = overallScore >= 80
    ? 'A strong, evidence-led answer. Tighten the opening and keep the same specificity.'
    : overallScore >= 60
      ? 'A promising answer with good raw material. One sharper example and outcome will raise it quickly.'
      : 'The core idea is there. Give the interviewer a clearer story with a specific action and result.';

  return {
    overallScore,
    summary,
    dimensions: {
      clarity: { score: clarity, label: 'Clarity', detail: fillers.length ? `Readable structure, with ${plural(fillers.length, 'filler phrase')} to remove.` : 'Clear, interview-friendly delivery.' },
      confidence: { score: confidence, label: 'Confidence', detail: hasFirstPerson ? 'You take ownership of your contribution.' : 'Use “I” to make your ownership unmistakable.' },
      content: { score: content, label: 'Content', detail: numbers.length ? 'Grounded in specific evidence and impact.' : 'Add evidence, trade-offs, or measurable outcomes.' },
    },
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
    nextStep: improvements[0],
    metrics: { wordCount, fillerCount: fillers.length, starSignals },
    evaluator: 'local',
  };
}
