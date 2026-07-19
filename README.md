# Interview Trainer

> Practice technical and behavioural interviews with a calm, focused coach that turns each answer into specific next steps.

Interview Trainer is a full-stack mock-interview workspace for job seekers. Pick a target role, interview format, and difficulty; answer curated questions by typing or using speech-to-text; then receive a scorecard for clarity, confidence, structure, and content. The default coaching engine runs locally and stores your history only in your browser. An optional server-side AI provider can add more nuanced feedback without exposing secrets to the client.

## What it does

- Creates tailored technical, behavioural, system-design, and product mock interviews.
- Provides a focused interview mode with a countdown timer and speech-to-text support.
- Scores answers across clarity, confidence, and content, then explains exactly what to improve.
- Detects STAR storytelling signals for behavioural answers and action/result evidence in all answers.
- Saves recent sessions locally, shows progress trends, and exports a session as JSON.
- Falls back gracefully when no external AI key is configured; the product works immediately after setup.

## Tech stack

- **Client:** React 18, TypeScript, Vite, custom responsive CSS, Lucide icons
- **API:** Express 5, Zod input validation, TypeScript
- **Quality:** ESLint, Vitest, GitHub Actions CI

## Quick start

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer

### Run it locally

```bash
git clone https://github.com/<your-username>/interview-trainer.git
cd interview-trainer
npm install
copy .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API health check is at [http://localhost:8787/api/health](http://localhost:8787/api/health).

> On macOS/Linux, use `cp .env.example .env` instead of `copy`.

You can leave the AI variables blank (or remove `AI_PROVIDER`) and use the built-in local coaching engine. This is the recommended first run: there is no account, key, or network call required.

## Optional AI feedback

To enable the optional server-side provider:

1. Add `AI_PROVIDER=openai` to `.env`.
2. Add an `OPENAI_API_KEY`. Never commit this file.
3. Set `OPENAI_MODEL` to a model available to your API account that supports structured JSON responses.
4. Restart `npm run dev`.

If the provider is unavailable or returns an invalid response, Interview Trainer automatically uses the local evaluator so a practice session is never blocked.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API and web app together. |
| `npm run build` | Type-check and create a production web build. |
| `npm start` | Start the API server for a deployed build. |
| `npm test` | Run evaluator unit tests. |
| `npm run lint` | Lint TypeScript and React files. |
| `npm run check` | Run the same checks used by CI. |

## Project structure

```text
interview-trainer/
├── src/                 # React experience and browser-only helpers
│   ├── components/      # Reusable UI blocks
│   └── lib/             # Questions, scoring, local storage
├── server/              # API and optional AI provider adapter
│   └── lib/
├── tests/               # Fast evaluator tests
├── public/              # Static assets
└── .github/workflows/   # Continuous integration
```

For the request flow, privacy boundaries, and guidance on extending questions, see [Architecture notes](docs/ARCHITECTURE.md).

## How scoring works

The local evaluator is intentionally transparent. It reviews answer length, sentence structure, filler density, first-person ownership, quantitative evidence, action verbs, and (for behavioural interviews) STAR story elements. It returns a 0–100 overall score and three dimensions:

- **Clarity:** direct opening, readable sentences, low filler usage.
- **Confidence:** ownership language, decisive action verbs, concise delivery.
- **Content:** specific actions, evidence, measurable outcomes, and relevant structure.

These are coaching signals, not a hiring decision. Use them to choose one focused improvement for your next answer.

## Deployment

The app can be deployed with any platform that runs Node.js for the API and hosts the Vite `dist/` folder. Configure these environment variables in your host if enabling AI feedback: `AI_PROVIDER`, `OPENAI_API_KEY`, and `OPENAI_MODEL`.

For a simple single-service deployment:

```bash
npm ci
npm run build
npm start
```

Configure your platform to serve `dist/` as static files and reverse-proxy `/api` to the Express process. For production, also set `NODE_ENV=production` and put the app behind HTTPS.

## Privacy

Without the optional provider enabled, answers stay in the browser except for the local API request during a live session, and saved reports live in `localStorage`. With a provider enabled, your submitted answer is sent from the server to that provider for evaluation. Do not enter confidential interview questions, source code, customer data, or sensitive personal information.

## Contributing

1. Fork the repository and create a focused branch.
2. Make the change and add/update tests when evaluator behavior changes.
3. Run `npm run check`.
4. Open a pull request explaining the user impact.

## License

MIT — see [LICENSE](LICENSE).
