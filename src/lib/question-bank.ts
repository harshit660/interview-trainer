import type { Difficulty, InterviewQuestion, InterviewTrack } from '../types';

type QuestionSeed = Omit<InterviewQuestion, 'id'>;

const questionBank: QuestionSeed[] = [
  {
    track: 'technical', difficulty: 'starter',
    prompt: 'Walk me through how a web request becomes a page a user can see.',
    followUp: 'Where would you look first if the page were slow?',
    focus: ['Request lifecycle', 'Clear mental model', 'Performance awareness'],
  },
  {
    track: 'technical', difficulty: 'intermediate',
    prompt: 'Tell me about a time you improved a slow feature. How did you diagnose and validate the improvement?',
    followUp: 'What trade-off did you make and why?',
    focus: ['Measurement', 'Root cause', 'Validation'],
  },
  {
    track: 'technical', difficulty: 'advanced',
    prompt: 'A service has intermittent latency spikes after a release. Explain your incident plan from first alert to prevention.',
    followUp: 'How would you keep customers informed while the team investigates?',
    focus: ['Incident response', 'Observability', 'Prevention'],
  },
  {
    track: 'behavioural', difficulty: 'starter',
    prompt: 'Tell me about a time you received difficult feedback. What did you do with it?',
    followUp: 'What changed in your approach afterward?',
    focus: ['Self-awareness', 'Ownership', 'Learning'],
  },
  {
    track: 'behavioural', difficulty: 'intermediate',
    prompt: 'Describe a time you had to influence a decision without formal authority.',
    followUp: 'How did you respond to disagreement?',
    focus: ['Stakeholder management', 'Communication', 'Impact'],
  },
  {
    track: 'behavioural', difficulty: 'advanced',
    prompt: 'Tell me about a high-stakes decision you made with incomplete information.',
    followUp: 'What signals would have made you change course?',
    focus: ['Judgement', 'Risk management', 'Reflection'],
  },
  {
    track: 'system-design', difficulty: 'starter',
    prompt: 'Design a URL shortener for a small team. Start with requirements, then sketch the core components.',
    followUp: 'What would you change if traffic grew 100 times?',
    focus: ['Requirements', 'Data model', 'Simple trade-offs'],
  },
  {
    track: 'system-design', difficulty: 'intermediate',
    prompt: 'Design a notification service that can send email, push, and SMS messages reliably.',
    followUp: 'How would you handle duplicate delivery and provider outages?',
    focus: ['Reliability', 'Queues', 'Idempotency'],
  },
  {
    track: 'system-design', difficulty: 'advanced',
    prompt: 'Design a multi-region analytics platform that ingests high-volume events and serves near-real-time dashboards.',
    followUp: 'How do you make consistency and cost trade-offs explicit?',
    focus: ['Scale', 'Consistency', 'Cost'],
  },
  {
    track: 'product', difficulty: 'starter',
    prompt: 'How would you decide whether a new onboarding checklist is helping users?',
    followUp: 'What would you do if activation rose but long-term retention fell?',
    focus: ['Goal definition', 'Metrics', 'User empathy'],
  },
  {
    track: 'product', difficulty: 'intermediate',
    prompt: 'A popular feature has declining engagement. How would you investigate before proposing a solution?',
    followUp: 'How would you prioritize the possible fixes?',
    focus: ['Discovery', 'Segmentation', 'Prioritization'],
  },
  {
    track: 'product', difficulty: 'advanced',
    prompt: 'You must choose between a revenue feature and a trust-and-safety improvement. How would you frame the decision?',
    followUp: 'How would you align executives who disagree?',
    focus: ['Strategy', 'Trade-offs', 'Alignment'],
  },
];

export const trackMeta: Record<InterviewTrack, { name: string; description: string; icon: string }> = {
  technical: { name: 'Technical', description: 'Problem solving, engineering judgement, and depth.', icon: '⌘' },
  behavioural: { name: 'Behavioural', description: 'Storytelling, ownership, and collaboration.', icon: '◒' },
  'system-design': { name: 'System design', description: 'Architecture, trade-offs, and scale.', icon: '◇' },
  product: { name: 'Product sense', description: 'Customer thinking, metrics, and prioritisation.', icon: '↗' },
};

export const difficultyMeta: Record<Difficulty, { name: string; description: string }> = {
  starter: { name: 'Starter', description: 'Build fluency and a clear answer structure.' },
  intermediate: { name: 'Intermediate', description: 'Practise decisions, trade-offs, and outcomes.' },
  advanced: { name: 'Advanced', description: 'Handle ambiguity and leadership-level judgement.' },
};

export function getInterviewQuestions(track: InterviewTrack, difficulty: Difficulty, count = 3): InterviewQuestion[] {
  const matching = questionBank.filter((item) => item.track === track && item.difficulty === difficulty);
  const fallback = questionBank.filter((item) => item.track === track);
  const pool = matching.length >= count ? matching : [...matching, ...fallback];

  return Array.from({ length: count }, (_, index) => {
    const item = pool[index % pool.length];
    return { ...item, id: `${track}-${difficulty}-${index + 1}` };
  });
}
