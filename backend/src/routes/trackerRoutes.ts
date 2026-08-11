import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// --- WATER TRACKER ---

// GET /api/trackers/water - Get today's total water intake
router.get('/water', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  try {
    const logs = await prisma.water.findMany({
      where: {
        userId: req.user.id,
        recordedAt: { gte: startOfDay }
      }
    });
    
    const totalMl = logs.reduce((sum, item) => sum + item.amountMl, 0);
    return res.json({ logs, totalMl });
  } catch (error) {
    console.error('Fetch water error:', error);
    return res.status(500).json({ error: 'Failed to retrieve water intake' });
  }
});

// POST /api/trackers/water - Log water intake
router.post('/water', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { amountMl } = req.body;

  if (!amountMl || isNaN(Number(amountMl))) {
    return res.status(400).json({ error: 'Intake amount in ml is required' });
  }

  try {
    const log = await prisma.water.create({
      data: {
        userId: req.user.id,
        amountMl: Number(amountMl)
      }
    });
    return res.status(201).json(log);
  } catch (error) {
    console.error('Log water error:', error);
    return res.status(500).json({ error: 'Failed to log water intake' });
  }
});

// --- SLEEP TRACKER ---

// GET /api/trackers/sleep - Get recent sleep entries
router.get('/sleep', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const logs = await prisma.sleep.findMany({
      where: { userId: req.user.id },
      orderBy: { recordedAt: 'desc' },
      take: 10
    });
    return res.json(logs);
  } catch (error) {
    console.error('Fetch sleep error:', error);
    return res.status(500).json({ error: 'Failed to retrieve sleep tracker logs' });
  }
});

// POST /api/trackers/sleep - Log sleep entry
router.post('/sleep', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { durationHours, quality } = req.body;

  if (!durationHours || isNaN(Number(durationHours))) {
    return res.status(400).json({ error: 'Duration in hours is required' });
  }

  try {
    const log = await prisma.sleep.create({
      data: {
        userId: req.user.id,
        durationHours: Number(durationHours),
        quality: quality || 'GOOD'
      }
    });
    return res.status(201).json(log);
  } catch (error) {
    console.error('Log sleep error:', error);
    return res.status(500).json({ error: 'Failed to log sleep' });
  }
});

// --- EXERCISE TRACKER ---

// GET /api/trackers/exercise - Get exercise entries
router.get('/exercise', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const logs = await prisma.exercise.findMany({
      where: { userId: req.user.id },
      orderBy: { recordedAt: 'desc' },
      take: 10
    });
    return res.json(logs);
  } catch (error) {
    console.error('Fetch exercise error:', error);
    return res.status(500).json({ error: 'Failed to retrieve exercise logs' });
  }
});

// POST /api/trackers/exercise - Log exercise entry
router.post('/exercise', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { activityType, durationMinutes, caloriesBurned, steps } = req.body;

  if (!activityType || !durationMinutes || isNaN(Number(durationMinutes))) {
    return res.status(400).json({ error: 'Activity type and duration in minutes are required' });
  }

  try {
    const log = await prisma.exercise.create({
      data: {
        userId: req.user.id,
        activityType,
        durationMinutes: Number(durationMinutes),
        caloriesBurned: caloriesBurned ? Number(caloriesBurned) : undefined,
        steps: steps ? Number(steps) : undefined
      }
    });
    return res.status(201).json(log);
  } catch (error) {
    console.error('Log exercise error:', error);
    return res.status(500).json({ error: 'Failed to log exercise' });
  }
});

// --- MOOD TRACKER ---

// GET /api/trackers/mood - Get mood logs
router.get('/mood', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const logs = await prisma.mood.findMany({
      where: { userId: req.user.id },
      orderBy: { recordedAt: 'desc' },
      take: 15
    });
    return res.json(logs);
  } catch (error) {
    console.error('Fetch mood error:', error);
    return res.status(500).json({ error: 'Failed to retrieve mood history' });
  }
});

// POST /api/trackers/mood - Log mood
router.post('/mood', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { value, notes } = req.body;

  if (!value) {
    return res.status(400).json({ error: 'Mood value is required' });
  }

  let aiAnalysis = '';
  if (value === 'SAD' || value === 'ANXIOUS') {
    aiAnalysis = 'Your logged mood suggests slight stress. Ensure you stay hydrated, take a short walking break, and double check that your active medications have been logged today!';
  } else {
    aiAnalysis = 'Positive emotional levels. Great job keeping consistent schedules!';
  }

  try {
    const log = await prisma.mood.create({
      data: {
        userId: req.user.id,
        value,
        aiAnalysis
      }
    });
    return res.status(201).json(log);
  } catch (error) {
    console.error('Log mood error:', error);
    return res.status(500).json({ error: 'Failed to record mood entry' });
  }
});

export default router;
