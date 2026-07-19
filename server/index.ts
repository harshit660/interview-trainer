import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { evaluateAnswer } from '../src/lib/evaluator';
import { getAiEvaluation } from './lib/ai';

const app = express();
const port = Number(process.env.PORT ?? 8787);
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(currentDir, '../dist');

const evaluateSchema = z.object({
  question: z.string().trim().min(8).max(1_000),
  answer: z.string().trim().min(20).max(12_000),
  track: z.enum(['technical', 'behavioural', 'system-design', 'product']),
  role: z.string().trim().min(2).max(80),
});

app.disable('x-powered-by');
app.use(cors({ origin: process.env.NODE_ENV === 'production' ? false : true }));
app.use(express.json({ limit: '48kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', provider: process.env.AI_PROVIDER === 'openai' && process.env.OPENAI_API_KEY ? 'openai' : 'local' });
});

app.post('/api/evaluate', async (request, response) => {
  const parsed = evaluateSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: 'Please provide a question, role, and an answer of at least 20 characters.' });
    return;
  }

  const localEvaluation = evaluateAnswer(parsed.data);
  const aiEvaluation = await getAiEvaluation(parsed.data);
  response.json(aiEvaluation ?? localEvaluation);
});

app.use(express.static(distPath, { index: false }));
app.use((request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/')) {
    next();
    return;
  }
  response.sendFile(path.join(distPath, 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.use((error: unknown, _request: express.Request, response: express.Response, next: express.NextFunction) => {
  void next;
  console.error(error);
  response.status(500).json({ error: 'Something went wrong while preparing feedback.' });
});

app.listen(port, () => {
  console.log(`Interview Trainer API listening on http://localhost:${port}`);
});
