# Architecture notes

Interview Trainer is deliberately small: the browser owns the interview experience, while the API protects optional provider credentials and provides a single evaluation boundary.

```text
Browser (React)
  ├─ Session setup and curated question selection
  ├─ Timer, answer editor, browser speech-to-text
  ├─ Local history in localStorage
  └─ POST /api/evaluate
          │
          ▼
Express API
  ├─ Zod input validation and request-size limit
  ├─ Optional provider adapter (server-side key only)
  └─ Transparent local evaluator fallback
          │
          ▼
Evaluation scorecard
  ├─ Clarity
  ├─ Confidence
  ├─ Content
  └─ Next practice step
```

## Evaluation strategy

The local evaluator is not a black box. It looks for practical coaching signals—answer length, filler density, ownership language, concrete action verbs, numerical evidence, and behavioural STAR signals—and turns those into dimension scores and short recommendations. This means the product remains usable offline from third-party AI services.

When the optional provider is enabled, the server asks it for the same fixed response shape. The response is accepted only when it contains the expected scorecard. Network failure, malformed output, and missing configuration all safely fall back to the local engine.

## Data and privacy boundaries

- The frontend never receives an AI provider key.
- Sessions are stored in the user’s browser under `localStorage` and can be exported as JSON.
- The API accepts only bounded text fields and has a small JSON body limit.
- Enable the provider only if the user is comfortable sending submitted answers to it. Never paste confidential questions or private source code.

## Adding a question set

Add one `QuestionSeed` to `src/lib/question-bank.ts` with a track, difficulty, main prompt, follow-up, and 2–3 focus tags. Keep questions open enough to encourage reasoning, not trivia recall. The selector falls back to questions from the same track when a level has fewer than three entries.
