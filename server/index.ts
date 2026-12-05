import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { CALCULUS_LAB_ADVENTURE } from '../src/data/calculusLabAdventure.ts';
import { buildDemoExpedition } from '../src/data/demoExpedition.ts';
import {
  applyThemeToAdventure,
  generateExpeditionWithGemini,
  previewStudyOutlineWithGemini,
  resolveGeminiApiKey,
  resolveGeminiModel,
} from './geminiService.ts';
import { validateAndNormalizeAdventure } from './adventureValidator.ts';
import { BookShelfSelection, StageCountPreference } from '../src/types/game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 8080;

app.use(cors());
// 40mb JSON body limit so up to 20mb PDFs (which expand ~33% in base64) upload cleanly
app.use(express.json({ limit: '40mb' }));

/**
 * Health check endpoint for Cloud Run & frontend API key status banner.
 */
app.get('/api/health', (_req, res) => {
  const apiKey = resolveGeminiApiKey();
  res.json({
    status: 'ok',
    service: 'escape-reality-engine',
    phase: 'phase-3-multistage',
    geminiConfigured: Boolean(apiKey),
    model: resolveGeminiModel(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * Explicitly labelled Predefined Demo Adventure endpoint.
 */
app.get('/api/adventures/demo', (_req, res) => {
  const check = validateAndNormalizeAdventure(CALCULUS_LAB_ADVENTURE);
  res.json({
    mode: 'demo',
    adventure: check.adventure,
  });
});

/**
 * Fast Gemini 4 Hydrogen Study Material Preview Endpoint.
 * Analyzes uploaded PDF or pasted notes and returns detected subject,
 * recommended linked chambers, and progressive sub-topics for the Landing Page preview card.
 */
app.post('/api/adventures/preview', async (req, res) => {
  try {
    const {
      mode,
      sourceTitle = 'Uploaded Study Material',
      textContent,
      pdfBase64,
    } = req.body ?? {};

    if (mode === 'demo') {
      res.json({
        mode: 'demo',
        preview: {
          expeditionTitle: 'Calculus Mastery Chronicle (3 Linked Chambers)',
          subject: 'Differential & Integral Calculus',
          recommendedStageCount: 3,
          topicBreadthSummary:
            '3 linked sub-topic chambers progressing from Foundations to Applied Integration and Exam Boss Synthesis.',
          stages: [
            {
              subtopic: 'Derivatives & Instantaneous Rates',
              tierLabel: 'Stage 1 • Foundations',
              focusNotes: 'Power rule differentiation, tangent slopes, and instantaneous rate evaluation.',
              outgoingRelicName: 'Harmonic Upper Bound',
              outgoingRelicValue: '6',
              outgoingRelicDescription: 'Upper integration bound K₁ carried into Stage 2.',
            },
            {
              subtopic: 'Definite Integrals & Accumulation',
              tierLabel: 'Stage 2 • Application',
              focusNotes: 'Fundamental Theorem of Calculus, polynomial integration, and average function value.',
              outgoingRelicName: 'Accumulation Synthesis Constant',
              outgoingRelicValue: '12',
              outgoingRelicDescription: 'Optimization coefficient M₂ carried into Stage 3.',
            },
            {
              subtopic: 'Optimization & Multi-Topic Mastery',
              tierLabel: 'Stage 3 • Exam Boss',
              focusNotes: 'Critical points, kinematics integration, chain rule, and cross-stage synthesis.',
              outgoingRelicName: 'Final Clearance',
              outgoingRelicValue: '128',
              outgoingRelicDescription: 'Final multi-relic verification to escape.',
            },
          ],
        },
      });
      return;
    }

    const preview = await previewStudyOutlineWithGemini({
      sourceTitle,
      textContent,
      pdfBase64,
      stageCountPreference: 'auto',
    });

    res.json({
      mode: 'gemini-live',
      preview,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Preview analysis failed';
    const isMissingKey = message.includes('MISSING_GEMINI_API_KEY');
    console.error('[Escape Reality] /api/adventures/preview error:', message);
    res.status(isMissingKey ? 503 : 400).json({
      error: message.replace('MISSING_GEMINI_API_KEY: ', ''),
      code: isMissingKey ? 'MISSING_GEMINI_API_KEY' : 'PREVIEW_FAILED',
    });
  }
});

/**
 * Live Gemini 4 Hydrogen Multi-Stage Adventure Generation Endpoint.
 * Accepts uploaded PDF (base64) or pasted study text, difficulty, theme/selection,
 * stageCountPreference ('auto' | 1 | 2 | 3), and optional precomputedOutline.
 * Also supports explicit mode === 'demo' when the user chooses Predefined Demo Mode.
 */
app.post('/api/adventures/generate', async (req, res) => {
  try {
    const {
      mode,
      difficulty = 'Intermediate',
      theme = 'Abandoned Laboratory',
      themeSelection,
      stageCountPreference = 'auto',
      sourceTitle = 'Uploaded Study Material',
      textContent,
      pdfBase64,
      precomputedOutline,
    } = req.body ?? {};

    const resolvedSelection: BookShelfSelection = themeSelection || theme || 'Abandoned Laboratory';
    const resolvedStagePref: StageCountPreference =
      stageCountPreference === 1 || stageCountPreference === 2 || stageCountPreference === 3
        ? stageCountPreference
        : 'auto';

    if (mode === 'demo') {
      const demoExpedition = buildDemoExpedition(
        resolvedSelection,
        difficulty,
        resolvedStagePref,
        (adv, targetTheme, stageIndex) => {
          const themed = applyThemeToAdventure(adv, targetTheme, stageIndex);
          return validateAndNormalizeAdventure(themed).adventure;
        }
      );

      res.json({
        mode: 'demo',
        expedition: demoExpedition,
        adventure: demoExpedition.stages[0].adventure,
      });
      return;
    }

    const generatedExpedition = await generateExpeditionWithGemini({
      difficulty,
      themeSelection: resolvedSelection,
      stageCountPreference: resolvedStagePref,
      sourceTitle,
      textContent,
      pdfBase64,
      precomputedOutline,
    });

    res.json({
      mode: 'gemini-live',
      expedition: generatedExpedition,
      adventure: generatedExpedition.stages[0].adventure,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown generation error';
    const isMissingKey = message.includes('MISSING_GEMINI_API_KEY');
    console.error('[Escape Reality] /api/adventures/generate error:', message);
    res.status(isMissingKey ? 503 : 400).json({
      error: message.replace('MISSING_GEMINI_API_KEY: ', ''),
      code: isMissingKey ? 'MISSING_GEMINI_API_KEY' : 'GENERATION_FAILED',
    });
  }
});

// Ensure oversized payloads or malformed JSON return clean JSON instead of HTML
app.use(
  (
    err: { type?: string; status?: number; message?: string } | null,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (!err) {
      next();
      return;
    }
    if (err.type === 'entity.too.large' || err.status === 413) {
      res.status(413).json({
        error: 'Uploaded PDF is too large for processing. Please upload a PDF smaller than 20 MB.',
        code: 'PAYLOAD_TOO_LARGE',
      });
      return;
    }
    res.status(err.status || 400).json({
      error: err.message || 'Invalid request payload.',
      code: 'BAD_REQUEST',
    });
  }
);

// Serve static Vite build in production (Cloud Run single-container deployment)
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    next();
    return;
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send(
        'Escape Reality API Server is running. Start Vite client on http://localhost:5173 during development.'
      );
    }
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `[Escape Reality] Server listening on http://0.0.0.0:${PORT} (model: ${resolveGeminiModel()}, Gemini API key configured: ${Boolean(
      resolveGeminiApiKey()
    )})`
  );
});
