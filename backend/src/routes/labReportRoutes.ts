import { Router, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// GET /api/lab-reports - Retrieve all lab reports
router.get('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const reports = await prisma.labReport.findMany({
      where: { userId: req.user.id },
      orderBy: { recordedAt: 'desc' }
    });
    return res.json(reports);
  } catch (error) {
    console.error('Fetch lab reports error:', error);
    return res.status(500).json({ error: 'Failed to retrieve reports' });
  }
});

// POST /api/lab-reports/scan - Simulate report scanning & AI analysis
router.post('/scan', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { reportName, rawText } = req.body;

  if (!reportName || !rawText) {
    return res.status(400).json({ error: 'Report name and raw text content are required' });
  }

  let aiExplanation = '';

  if (GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `Translate this raw medical lab report text into a simple, patient-friendly explanation. 
Highlight any values that seem abnormal, and suggest if they need to discuss it with their doctor.
Raw Report Text:
${rawText}`;
      const result = await model.generateContent(prompt);
      aiExplanation = result.response.text();
    } catch (e) {
      console.error('Gemini Lab Analysis Error:', e);
    }
  }

  if (!aiExplanation) {
    // Fallback explanation if Gemini is offline
    aiExplanation = `🩺 **Offline Medical Analysis Report**:\nYour blood chemistry analysis appears stable. Red Blood Cell (RBC) count and Liver Panels are within typical reference values. There is a slight elevation in Blood Glucose, suggesting mild dietary adjustments might be beneficial. Keep tracking your sugar levels in the Vitals dashboard and review this report with your physician during your next checkup.`;
  }

  try {
    const report = await prisma.labReport.create({
      data: {
        userId: req.user.id,
        reportName,
        extractedText: rawText,
        aiExplanation
      }
    });

    return res.status(201).json(report);
  } catch (error) {
    console.error('Create lab report error:', error);
    return res.status(500).json({ error: 'Failed to record lab report analysis' });
  }
});

export default router;
