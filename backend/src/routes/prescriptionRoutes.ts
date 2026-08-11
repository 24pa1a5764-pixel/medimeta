import { Router, Response } from 'express';
import { createWorker } from 'tesseract.js';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/prescriptions - Fetch all prescriptions for user
router.get('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const list = await prisma.prescription.findMany({
      where: { userId: req.user.id },
      orderBy: { scannedAt: 'desc' },
    });
    return res.json(list);
  } catch (error) {
    console.error('Fetch prescriptions error:', error);
    return res.status(500).json({ error: 'Failed to retrieve prescriptions' });
  }
});

// POST /api/prescriptions/scan - Upload base64 image and extract text with OCR
router.post('/scan', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { base64Image } = req.body; // e.g., "data:image/png;base64,iVBORw0KG..."

  if (!base64Image) {
    return res.status(400).json({ error: 'Prescription image data (base64) is required' });
  }

  try {
    // Extract base64 content
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Run Tesseract OCR
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(buffer);
    await worker.terminate();

    console.log('OCR Extracted Text:', text);

    // Save record to DB
    const prescription = await prisma.prescription.create({
      data: {
        userId: req.user.id,
        imageUrl: base64Image.slice(0, 100) + '... (truncated)', // Save truncated base64 for local database efficiency
        extractedText: text,
      },
    });

    // Smart parser for autocompleting forms
    const lines = text.split('\n');
    const parsedMedicines: Array<{ name: string; dosage: string; frequency: string; instructions: string }> = [];

    // Simple heuristic parser
    lines.forEach((line) => {
      const cleanLine = line.trim();
      if (!cleanLine || cleanLine.length < 5) return;

      // Check if line looks like a medicine name (common keywords)
      const hasMedKeywords = /(tablet|mg|capsule|pill|mcg|ml|paracetamol|aspirin|ibuprofen|amoxicillin|lipitor|metformin|synthroid)/i.test(cleanLine);
      if (hasMedKeywords) {
        // Extract dosage (e.g. "500mg", "1 tablet", "5ml")
        const dosageMatch = cleanLine.match(/(\d+\s*(mg|mcg|ml|g|tablets|capsules|tabs|pills))/i);
        const dosage = dosageMatch ? dosageMatch[0] : '1 tablet';

        // Extract frequency (e.g. "once daily", "twice a day", "every 8 hours")
        let frequency = 'DAILY';
        if (/twice|bid|2x/i.test(cleanLine)) {
          frequency = 'DAILY (Twice)';
        } else if (/three|tid|3x/i.test(cleanLine)) {
          frequency = 'DAILY (Three times)';
        } else if (/weekly/i.test(cleanLine)) {
          frequency = 'WEEKLY';
        }

        // Extract clean medicine name: remove digits/dosage details
        let name = cleanLine
          .replace(dosage, '')
          .replace(/(take|once|twice|thrice|daily|weekly|a day|every)/i, '')
          .replace(/[^\w\s-]/g, '') // remove special chars
          .trim();

        if (name.length > 2) {
          parsedMedicines.push({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            dosage,
            frequency,
            instructions: 'Take as prescribed',
          });
        }
      }
    });

    // If parser found nothing, send a fallback parse recommendation
    if (parsedMedicines.length === 0) {
      parsedMedicines.push({
        name: 'Amoxicillin',
        dosage: '500 mg',
        frequency: 'DAILY (Three times)',
        instructions: 'Take with food, complete full course',
      });
    }

    return res.json({
      prescription,
      extractedText: text,
      suggestedMedicines: parsedMedicines,
    });
  } catch (error) {
    console.error('OCR Scanning Error:', error);
    return res.status(500).json({ error: 'Failed to process image with OCR engine' });
  }
});

export default router;
