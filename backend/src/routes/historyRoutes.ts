import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/history - Get all compliance history for current user
router.get('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const history = await prisma.medicationHistory.findMany({
      where: {
        medicine: {
          userId: req.user.id,
        },
      },
      include: {
        medicine: {
          select: {
            medicineName: true,
            dosage: true,
          },
        },
      },
      orderBy: { takenTime: 'desc' },
    });

    return res.json(history);
  } catch (error) {
    console.error('Fetch history error:', error);
    return res.status(500).json({ error: 'Failed to retrieve medication history' });
  }
});

// GET /api/history/report - Retrieve calculated statistics & adherence percentages
router.get('/report', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const history = await prisma.medicationHistory.findMany({
      where: {
        medicine: {
          userId: req.user.id,
        },
      },
    });

    const total = history.length;
    const taken = history.filter((h: any) => h.status === 'TAKEN').length;
    const skipped = history.filter((h: any) => h.status === 'SKIPPED').length;
    const missed = history.filter((h: any) => h.status === 'MISSED').length;

    const adherenceScore = total > 0 ? Math.round((taken / total) * 100) : 100;

    // Get weekly trends (compliance for last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentLogs = await prisma.medicationHistory.findMany({
      where: {
        medicine: { userId: req.user.id },
        takenTime: { gte: sevenDaysAgo },
      },
    });

    // Group recent logs by date
    const dailyComplianceMap: { [key: string]: { taken: number; total: number } } = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dailyComplianceMap[dateStr] = { taken: 0, total: 0 };
    }

    recentLogs.forEach((log: any) => {
      const dateStr = log.takenTime.toISOString().split('T')[0];
      if (dailyComplianceMap[dateStr]) {
        dailyComplianceMap[dateStr].total += 1;
        if (log.status === 'TAKEN') {
          dailyComplianceMap[dateStr].taken += 1;
        }
      }
    });

    const weeklyTrend = Object.keys(dailyComplianceMap).map((date) => {
      const data = dailyComplianceMap[date];
      const rate = data.total > 0 ? Math.round((data.taken / data.total) * 100) : 100;
      return { date, rate, taken: data.taken, total: data.total };
    });

    return res.json({
      summary: {
        total,
        taken,
        skipped,
        missed,
        adherenceScore,
      },
      weeklyTrend,
    });
  } catch (error) {
    console.error('Fetch report error:', error);
    return res.status(500).json({ error: 'Failed to build adherence metrics' });
  }
});

// POST /api/history - Log a compliance entry (TAKEN, SKIPPED, MISSED)
router.post('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { medicineId, status, takenTime } = req.body;

  if (!medicineId || !status) {
    return res.status(400).json({ error: 'medicineId and status are required' });
  }

  if (!['TAKEN', 'SKIPPED', 'MISSED'].includes(status)) {
    return res.status(400).json({ error: 'Status must be TAKEN, SKIPPED, or MISSED' });
  }

  try {
    // Verify ownership of the medicine
    const medicine = await prisma.medicine.findFirst({
      where: { id: medicineId, userId: req.user.id },
    });

    if (!medicine) {
      return res.status(404).json({ error: 'Medication not found or unauthorized' });
    }

    // Create history entry
    const log = await prisma.medicationHistory.create({
      data: {
        medicineId,
        status,
        takenTime: takenTime ? new Date(takenTime) : new Date(),
      },
    });

    // If TAKEN, decrement the medicine inventory stock
    if (status === 'TAKEN' && medicine.stockCount > 0) {
      await prisma.medicine.update({
        where: { id: medicineId },
        data: {
          stockCount: Math.max(0, medicine.stockCount - 1),
        },
      });
    }

    return res.status(201).json(log);
  } catch (error) {
    console.error('Create history error:', error);
    return res.status(500).json({ error: 'Failed to record compliance entry' });
  }
});

export default router;
