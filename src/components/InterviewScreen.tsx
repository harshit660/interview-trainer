import { ArrowRight, CheckCircle2, Lightbulb, Mic, MicOff, Pause, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ScoreRing } from './ScoreRing';
import type { Evaluation, InterviewQuestion, InterviewSetup } from '../types';

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

interface SpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

interface InterviewScreenProps {
  setup: InterviewSetup;
  question: InterviewQuestion;
  questionNumber: number;
  totalQuestions: number;
  answer: string;
  onAnswerChange: (value: string) => void;
  evaluation: Evaluation | null;
  isEvaluating: boolean;
  onEvaluate: () => void;
  onNext: () => void;
}

function formatRemaining(seconds: number): string {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function InterviewScreen({
  setup, question, questionNumber, totalQuestions, answer, onAnswerChange, evaluation, isEvaluating, onEvaluate, onNext,
}: InterviewScreenProps) {
  const [seconds, setSeconds] = useState(setup.durationMinutes * 60);
  const [isPaused, setIsPaused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechSupported = useMemo(() => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition), []);

  useEffect(() => {
    setSeconds(setup.durationMinutes * 60);
    setIsPaused(false);
  }, [question.id, setup.durationMinutes]);

  useEffect(() => {
    if (isPaused || evaluation || seconds === 0) return undefined;
    const timer = window.setInterval(() => setSeconds((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [isPaused, evaluation, seconds]);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const toggleSpeech = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0]?.transcript ?? '').join(' ');
      onAnswerChange(`${answer}${answer ? ' ' : ''}${transcript}`.trim());
    };
    recognition.onend = () => { recognitionRef.current = null; setIsListening(false); };
    recognition.onerror = () => { recognitionRef.current = null; setIsListening(false); };
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  return (
    <section className="interview-layout" aria-label="Mock interview">
      <div className="interview-main">
        <header className="interview-header">
          <div><span className="eyebrow">{setup.track.replace('-', ' ')} · {setup.role}</span><p>Question {questionNumber} of {totalQuestions}</p></div>
          <div className={`timer ${seconds < 30 ? 'timer--urgent' : ''}`}><span>Time left</span><strong>{formatRemaining(seconds)}</strong><button type="button" onClick={() => setIsPaused((value) => !value)} aria-label={isPaused ? 'Resume timer' : 'Pause timer'}>{isPaused ? 'Resume' : <Pause size={15} />}</button></div>
        </header>

        <div className="progress" aria-label={`${questionNumber} of ${totalQuestions} questions`}><span style={{ width: `${(questionNumber / totalQuestions) * 100}%` }} /></div>

        <article className="question-card">
          <span className="question-card__label">Your interviewer asks</span>
          <h1>{question.prompt}</h1>
          <div className="focus-tags">{question.focus.map((item) => <span key={item}>{item}</span>)}</div>
        </article>

        <div className="answer-panel">
          <div className="answer-panel__header"><label htmlFor="answer">Your answer</label><span>{answer.trim().split(/\s+/).filter(Boolean).length} words</span></div>
          <textarea id="answer" value={answer} onChange={(event) => onAnswerChange(event.target.value)} disabled={Boolean(evaluation)} placeholder="Take a breath, then give your answer. Aim for a clear situation, your actions, and the result." />
          <div className="answer-panel__footer">
            {speechSupported ? <button className={`voice-button ${isListening ? 'is-listening' : ''}`} type="button" onClick={toggleSpeech} disabled={Boolean(evaluation)}>{isListening ? <MicOff size={17} /> : <Mic size={17} />}{isListening ? 'Stop listening' : 'Use voice'}</button> : <span className="voice-unavailable">Voice input is available in Chrome and Edge.</span>}
            {!evaluation ? <button className="primary-button" type="button" onClick={onEvaluate} disabled={isEvaluating || answer.trim().length < 20}>{isEvaluating ? <><span className="button-spinner" /> Coaching…</> : <><Sparkles size={18} /> Get feedback</>}</button> : <button className="primary-button" type="button" onClick={onNext}>{questionNumber === totalQuestions ? 'See my report' : <>Next question <ArrowRight size={18} /></>}</button>}
          </div>
        </div>
      </div>

      <aside className="coach-panel">
        {!evaluation ? <div className="coach-panel__empty"><div className="coach-orb"><Sparkles size={28} /></div><h2>Your coach is listening.</h2><p>Speak naturally. We’ll focus on the quality of the answer—not tiny grammar mistakes.</p><div className="coach-tip"><Lightbulb size={17} /><span><strong>Quiet confidence tip</strong>Start with the outcome, then show the reasoning that got you there.</span></div></div> : <Feedback evaluation={evaluation} followUp={question.followUp} />}
      </aside>
    </section>
  );
}

function Feedback({ evaluation, followUp }: { evaluation: Evaluation; followUp: string }) {
  return <div className="feedback-card">
    <div className="feedback-card__score"><ScoreRing score={evaluation.overallScore} /><div><span className="eyebrow">Answer score</span><h2>Good progress.</h2><p>{evaluation.summary}</p></div></div>
    <div className="dimension-list">{Object.values(evaluation.dimensions).map((dimension) => <div className="dimension" key={dimension.label}><div><strong>{dimension.label}</strong><span>{dimension.detail}</span></div><b>{dimension.score}</b></div>)}</div>
    <div className="feedback-section"><h3><CheckCircle2 size={16} /> Keep doing</h3><ul>{evaluation.strengths.map((item) => <li key={item}>{item}</li>)}</ul></div>
    <div className="feedback-section feedback-section--improve"><h3><Lightbulb size={16} /> Try next</h3><ul>{evaluation.improvements.map((item) => <li key={item}>{item}</li>)}</ul></div>
    <div className="follow-up"><span>Possible follow-up</span><p>{followUp}</p></div>
  </div>;
}
