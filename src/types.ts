export type InterviewTrack = 'technical' | 'behavioural' | 'system-design' | 'product';
export type Difficulty = 'starter' | 'intermediate' | 'advanced';
export type AppScreen = 'welcome' | 'setup' | 'interview' | 'report';

export interface InterviewSetup {
  role: string;
  track: InterviewTrack;
  difficulty: Difficulty;
  durationMinutes: number;
}

export interface InterviewQuestion {
  id: string;
  track: InterviewTrack;
  difficulty: Difficulty;
  prompt: string;
  followUp: string;
  focus: string[];
}

export interface ScoreDimension {
  score: number;
  label: string;
  detail: string;
}

export interface Evaluation {
  overallScore: number;
  summary: string;
  dimensions: {
    clarity: ScoreDimension;
    confidence: ScoreDimension;
    content: ScoreDimension;
  };
  strengths: string[];
  improvements: string[];
  nextStep: string;
  metrics: {
    wordCount: number;
    fillerCount: number;
    starSignals: string[];
  };
  evaluator: 'local' | 'ai';
}

export interface AnswerRecord {
  question: InterviewQuestion;
  answer: string;
  evaluation: Evaluation;
}

export interface SessionRecord {
  id: string;
  createdAt: string;
  setup: InterviewSetup;
  answers: AnswerRecord[];
  averageScore: number;
}

export interface EvaluateRequest {
  question: string;
  answer: string;
  track: InterviewTrack;
  role: string;
}
