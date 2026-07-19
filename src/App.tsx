import { BarChart3, ChevronRight, Clock3, ShieldCheck, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { InterviewScreen } from './components/InterviewScreen';
import { ReportScreen } from './components/ReportScreen';
import { SetupPanel } from './components/SetupPanel';
import { getInterviewQuestions, trackMeta } from './lib/question-bank';
import { requestEvaluation } from './lib/api';
import { exportSession, loadSessions, saveSession } from './lib/storage';
import type { AnswerRecord, AppScreen, Evaluation, InterviewQuestion, InterviewSetup, SessionRecord } from './types';

const initialSetup: InterviewSetup = { role: 'Frontend Engineer', track: 'technical', difficulty: 'intermediate', durationMinutes: 3 };

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('welcome');
  const [setup, setSetup] = useState<InterviewSetup>(initialSetup);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [sessions, setSessions] = useState<SessionRecord[]>(() => loadSessions());
  const [reportSession, setReportSession] = useState<SessionRecord | null>(null);

  const currentQuestion = questions[questionIndex];
  const sessionCountText = useMemo(() => sessions.length === 0 ? 'Your first session is waiting.' : `${sessions.length} saved practice ${sessions.length === 1 ? 'session' : 'sessions'}.`, [sessions.length]);

  const startInterview = () => {
    setQuestions(getInterviewQuestions(setup.track, setup.difficulty));
    setQuestionIndex(0);
    setAnswer('');
    setAnswers([]);
    setEvaluation(null);
    setScreen('interview');
  };

  const evaluateCurrentAnswer = async () => {
    if (!currentQuestion || answer.trim().length < 20) return;
    setIsEvaluating(true);
    const result = await requestEvaluation({ question: currentQuestion.prompt, answer, track: setup.track, role: setup.role });
    setEvaluation(result);
    setIsEvaluating(false);
  };

  const finishSession = (completedAnswers: AnswerRecord[]) => {
    const averageScore = Math.round(completedAnswers.reduce((sum, item) => sum + item.evaluation.overallScore, 0) / completedAnswers.length);
    const session: SessionRecord = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      setup,
      answers: completedAnswers,
      averageScore,
    };
    const updated = saveSession(session);
    setSessions(updated);
    setReportSession(session);
    setScreen('report');
  };

  const nextQuestion = () => {
    if (!currentQuestion || !evaluation) return;
    const completedAnswers = [...answers, { question: currentQuestion, answer, evaluation }];
    if (questionIndex === questions.length - 1) {
      finishSession(completedAnswers);
      return;
    }
    setAnswers(completedAnswers);
    setQuestionIndex((index) => index + 1);
    setAnswer('');
    setEvaluation(null);
  };

  const restart = () => setScreen('setup');

  return <div className="app-shell">
    <nav className="nav"><button className="brand" type="button" onClick={() => setScreen('welcome')} aria-label="Interview Trainer home"><span className="brand-mark"><Sparkles size={17} /></span><span>interview<span>trainer</span></span></button><div className="nav__right"><span className="nav-status"><span /> Local-first coaching</span><button className="nav-link" type="button" onClick={() => setScreen('setup')}>New session</button></div></nav>
    <main>
      {screen === 'welcome' && <Welcome onStart={() => setScreen('setup')} sessionCountText={sessionCountText} />}
      {screen === 'setup' && <SetupPanel setup={setup} onChange={setSetup} onStart={startInterview} />}
      {screen === 'interview' && currentQuestion && <InterviewScreen setup={setup} question={currentQuestion} questionNumber={questionIndex + 1} totalQuestions={questions.length} answer={answer} onAnswerChange={setAnswer} evaluation={evaluation} isEvaluating={isEvaluating} onEvaluate={evaluateCurrentAnswer} onNext={nextQuestion} />}
      {screen === 'report' && reportSession && <ReportScreen session={reportSession} previousSessions={sessions.filter((session) => session.id !== reportSession.id)} onRestart={restart} onBackHome={() => setScreen('welcome')} onExport={() => exportSession(reportSession)} />}
    </main>
    {screen !== 'interview' && <footer className="footer"><span>Practice thoughtfully. Improve deliberately.</span><span>Made for the moments before the interview.</span></footer>}
  </div>;
}

function Welcome({ onStart, sessionCountText }: { onStart: () => void; sessionCountText: string }) {
  return <>
    <section className="hero">
      <div className="hero__copy"><div className="hero-badge"><span /><span>Mock interviews that feel human</span></div><h1>Practise the answer<br />they’ll remember.</h1><p>Interview Trainer gives you a private place to think out loud, find your strongest stories, and walk into the real conversation feeling prepared.</p><div className="hero__actions"><button className="primary-button primary-button--large" type="button" onClick={onStart}>Build a session <ChevronRight size={20} /></button><span className="hero__session-note"><BarChart3 size={17} /> {sessionCountText}</span></div><div className="trust-row"><span><ShieldCheck size={17} /> Your answers stay yours</span><span><Clock3 size={17} /> 10 minutes to a first insight</span></div></div>
      <div className="hero__visual" aria-hidden="true"><div className="visual-glow" /><div className="visual-card visual-card--main"><div className="visual-card__top"><span className="visual-avatar">A</span><div><small>Interview coach</small><strong>Let’s hear your story.</strong></div><span className="visual-live">Live</span></div><p>“Tell me about a time you turned an ambiguous problem into a clear plan.”</p><div className="visual-wave"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><span className="visual-listening">Listening for clarity and impact</span></div><div className="visual-card visual-card--score"><span>Answer signal</span><strong>82</strong><small>↑ clear ownership</small></div><div className="visual-dot visual-dot--one" /><div className="visual-dot visual-dot--two" /></div>
    </section>
    <section className="value-grid"><article><span className="value-icon">01</span><h2>A focused room to practise</h2><p>One question at a time. A timer when you want pressure. Space to pause when you don’t.</p></article><article><span className="value-icon">02</span><h2>Feedback you can use</h2><p>See the exact signals behind every score—clarity, confidence, and meaningful evidence.</p></article><article><span className="value-icon">03</span><h2>Progress that compounds</h2><p>Save your sessions, spot patterns, and turn every rep into a better next answer.</p></article></section>
    <section className="tracks-preview"><div><span className="eyebrow">Four ways to prepare</span><h2>More than generic questions.</h2></div><div className="track-preview-list">{Object.entries(trackMeta).map(([key, item]) => <div key={key}><span>{item.icon}</span><strong>{item.name}</strong><small>{item.description}</small></div>)}</div></section>
  </>;
}
