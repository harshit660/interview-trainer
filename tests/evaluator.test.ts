import { describe, expect, it } from 'vitest';
import { evaluateAnswer } from '../src/lib/evaluator';

describe('local coaching evaluator', () => {
  it('rewards a specific, outcome-led behavioural answer', () => {
    const result = evaluateAnswer({
      question: 'Tell me about an ambiguous project.',
      track: 'behavioural',
      role: 'Product Manager',
      answer: 'When onboarding completion dropped, I led a short discovery sprint with support and design. My goal was to find the largest friction point before changing the flow. I analysed 2,400 sessions, interviewed eight customers, and built a simpler first-run checklist. As a result, activation increased 18% in six weeks and support tickets fell by 22%.',
    });

    expect(result.overallScore).toBeGreaterThan(70);
    expect(result.dimensions.content.score).toBeGreaterThan(75);
    expect(result.metrics.starSignals).toContain('result');
    expect(result.strengths.some((item) => item.includes('evidence'))).toBe(true);
  });

  it('asks for specificity when an answer is too short', () => {
    const result = evaluateAnswer({
      question: 'How do you work with others?',
      track: 'behavioural',
      role: 'Engineer',
      answer: 'I work well with others and try my best.',
    });

    expect(result.overallScore).toBeLessThan(70);
    expect(result.improvements.some((item) => item.includes('specific example'))).toBe(true);
  });
});
