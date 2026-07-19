import { ArrowLeft, Award, Download, RotateCcw, TrendingUp } from 'lucide-react';
import { ScoreRing } from './ScoreRing';
import type { SessionRecord } from '../types';

interface ReportScreenProps {
  session: SessionRecord;
  previousSessions: SessionRecord[];
  onRestart: () => void;
  onBackHome: () => void;
  onExport: () => void;
}

export function ReportScreen({ session, previousSessions, onRestart, onBackHome, onExport }: ReportScreenProps) {
  const previousAverage = previousSessions.length ? Math.round(previousSessions.reduce((sum, item) => sum + item.averageScore, 0) / previousSessions.length) : null;
  const scoreChange = previousAverage === null ? null : session.averageScore - previousAverage;
  const strongest = session.answers.flatMap((answer) => Object.values(answer.evaluation.dimensions)).sort((a, b) => b.score - a.score)[0];

  return <section className="report" aria-labelledby="report-title">
    <div className="report__topbar"><button type="button" className="text-button" onClick={onBackHome}><ArrowLeft size={17} /> Home</button><button type="button" className="outline-button" onClick={onExport}><Download size={17} /> Export session</button></div>
    <div className="report-hero">
      <div><span className="eyebrow">Session complete · {session.setup.track.replace('-', ' ')}</span><h1 id="report-title">You showed up. That’s the hard part.</h1><p>Here’s the short version of what to keep, what to sharpen, and what to practise next.</p></div>
      <div className="report-score"><ScoreRing score={session.averageScore} size="large" /><span>Average score</span></div>
    </div>

    <div className="report-grid">
      <article className="insight-card insight-card--highlight"><Award size={22} /><span className="eyebrow">Strongest signal</span><h2>{strongest.label}</h2><p>{strongest.detail}</p></article>
      <article className="insight-card"><TrendingUp size={22} /><span className="eyebrow">Progress</span><h2>{scoreChange === null ? 'First benchmark' : `${scoreChange >= 0 ? '+' : ''}${scoreChange} points`}</h2><p>{scoreChange === null ? 'Complete another session to unlock your trend.' : `Compared with your recent average of ${previousAverage}.`}</p></article>
      <article className="insight-card insight-card--action"><span className="eyebrow">Next practice</span><h2>One focused rep</h2><p>{session.answers[0]?.evaluation.nextStep}</p></article>
    </div>

    <section className="answer-review" aria-labelledby="review-title"><div className="section-heading"><div><span className="eyebrow">Answer review</span><h2 id="review-title">Your three moments</h2></div><button className="primary-button" type="button" onClick={onRestart}><RotateCcw size={18} /> Practise again</button></div>
      <div className="review-list">{session.answers.map((answer, index) => <article className="review-row" key={answer.question.id}><div className="review-row__number">0{index + 1}</div><div className="review-row__question"><span>{answer.question.track.replace('-', ' ')}</span><h3>{answer.question.prompt}</h3></div><div className="review-row__signals"><span>Clarity <b>{answer.evaluation.dimensions.clarity.score}</b></span><span>Confidence <b>{answer.evaluation.dimensions.confidence.score}</b></span><span>Content <b>{answer.evaluation.dimensions.content.score}</b></span></div><ScoreRing score={answer.evaluation.overallScore} /></article>)}</div>
    </section>
  </section>;
}
