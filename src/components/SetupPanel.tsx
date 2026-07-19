import { ArrowRight, Check, Clock3 } from 'lucide-react';
import { difficultyMeta, trackMeta } from '../lib/question-bank';
import type { Difficulty, InterviewSetup, InterviewTrack } from '../types';

interface SetupPanelProps {
  setup: InterviewSetup;
  onChange: (setup: InterviewSetup) => void;
  onStart: () => void;
}

const tracks = Object.keys(trackMeta) as InterviewTrack[];
const difficulties = Object.keys(difficultyMeta) as Difficulty[];

export function SetupPanel({ setup, onChange, onStart }: SetupPanelProps) {
  const update = <Key extends keyof InterviewSetup>(key: Key, value: InterviewSetup[Key]) => {
    onChange({ ...setup, [key]: value });
  };

  return (
    <section className="setup-panel" aria-labelledby="setup-title">
      <div className="setup-panel__heading">
        <span className="eyebrow">Session builder</span>
        <h1 id="setup-title">Make this practice feel real.</h1>
        <p>Choose one target. You’ll get three questions and focused feedback after every answer.</p>
      </div>

      <label className="field-label" htmlFor="role">Target role</label>
      <input
        id="role"
        className="role-input"
        value={setup.role}
        onChange={(event) => update('role', event.target.value)}
        placeholder="e.g. Frontend Engineer"
        maxLength={70}
      />

      <div className="choice-section">
        <span className="field-label">Interview type</span>
        <div className="track-grid">
          {tracks.map((track) => {
            const item = trackMeta[track];
            const selected = setup.track === track;
            return (
              <button
                className={`track-choice ${selected ? 'is-selected' : ''}`}
                type="button"
                key={track}
                aria-pressed={selected}
                onClick={() => update('track', track)}
              >
                <span className="track-choice__icon" aria-hidden="true">{item.icon}</span>
                <span><strong>{item.name}</strong><small>{item.description}</small></span>
                {selected && <Check size={18} aria-label="Selected" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="choice-section">
        <span className="field-label">Challenge level</span>
        <div className="difficulty-options">
          {difficulties.map((difficulty) => (
            <button
              className={`difficulty-choice ${setup.difficulty === difficulty ? 'is-selected' : ''}`}
              key={difficulty}
              type="button"
              aria-pressed={setup.difficulty === difficulty}
              onClick={() => update('difficulty', difficulty)}
            >
              <strong>{difficultyMeta[difficulty].name}</strong>
              <span>{difficultyMeta[difficulty].description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="choice-section duration-row">
        <span className="field-label"><Clock3 size={16} /> Answer time</span>
        <div className="duration-options">
          {[2, 3, 5].map((minutes) => (
            <button
              key={minutes}
              type="button"
              className={setup.durationMinutes === minutes ? 'is-selected' : ''}
              onClick={() => update('durationMinutes', minutes)}
            >{minutes} min</button>
          ))}
        </div>
      </div>

      <button className="primary-button primary-button--wide" type="button" onClick={onStart}>
        Start my interview <ArrowRight size={19} />
      </button>
    </section>
  );
}
