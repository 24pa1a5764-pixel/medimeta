import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/health/profile - Retrieve patient profile
router.get('/profile', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const profile = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id }
    });
    return res.json(profile || {});
  } catch (error) {
    console.error('Fetch profile error:', error);
    return res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// POST /api/health/profile - Upsert patient profile
router.post('/profile', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { bloodGroup, age, gender, heightCm, weightKg, allergies, chronicDiseases, emergencyContactNotes } = req.body;

  try {
    const profile = await prisma.patientProfile.upsert({
      where: { userId: req.user.id },
      update: {
        bloodGroup,
        age: age ? Number(age) : undefined,
        gender,
        heightCm: heightCm ? Number(heightCm) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        allergies,
        chronicDiseases,
        emergencyContactNotes
      },
      create: {
        userId: req.user.id,
        bloodGroup,
        age: age ? Number(age) : undefined,
        gender,
        heightCm: heightCm ? Number(heightCm) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        allergies,
        chronicDiseases,
        emergencyContactNotes
      }
    });

    return res.status(200).json(profile);
  } catch (error) {
    console.error('Upsert profile error:', error);
    return res.status(500).json({ error: 'Failed to save patient profile' });
  }
});

// GET /api/health/records - Get all recorded vitals
router.get('/records', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const records = await prisma.healthRecord.findMany({
      where: { userId: req.user.id },
      orderBy: { recordedAt: 'desc' },
      take: 50
    });
    return res.json(records);
  } catch (error) {
    console.error('Fetch vitals error:', error);
    return res.status(500).json({ error: 'Failed to retrieve health records' });
  }
});

// POST /api/health/records - Log new vitals/health record
router.post('/records', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { heartRate, bloodPressure, bloodSugar, weightKg, heightCm, calories } = req.body;

  try {
    let bmi: number | undefined;
    if (weightKg && heightCm) {
      const heightM = heightCm / 100;
      bmi = Number((weightKg / (heightM * heightM)).toFixed(2));
    }

    const record = await prisma.healthRecord.create({
      data: {
        userId: req.user.id,
        heartRate: heartRate ? Number(heartRate) : undefined,
        bloodPressure,
        bloodSugar: bloodSugar ? Number(bloodSugar) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        bmi,
        calories: calories ? Number(calories) : undefined
      }
    });

    return res.status(201).json(record);
  } catch (error) {
    console.error('Log vitals error:', error);
    return res.status(500).json({ error: 'Failed to record vitals' });
  }
});

export default router;
