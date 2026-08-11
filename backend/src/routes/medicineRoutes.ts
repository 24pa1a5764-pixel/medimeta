import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Secure all medicine routes
router.use(authMiddleware);

// GET /api/medicines - Get all medicines for user (including reminders)
router.get('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const medicines = await prisma.medicine.findMany({
      where: { userId: req.user.id },
      include: {
        reminders: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(medicines);
  } catch (error) {
    console.error('Fetch medicines error:', error);
    return res.status(500).json({ error: 'Failed to retrieve medications' });
  }
});

// POST /api/medicines - Create new medicine with reminders
router.post('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const {
    medicineName,
    dosage,
    frequency,
    startDate,
    endDate,
    instructions,
    stockCount,
    lowStockAlert,
    reminders, // e.g. ["08:00", "20:00"]
  } = req.body;

  if (!medicineName || !dosage || !frequency || !startDate) {
    return res.status(400).json({ error: 'Required fields: name, dosage, frequency, start date' });
  }

  try {
    // Create medicine and reminders transactionally
    const medicine = await prisma.medicine.create({
      data: {
        userId: req.user.id,
        medicineName,
        dosage,
        frequency,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        instructions: instructions || '',
        stockCount: typeof stockCount === 'number' ? stockCount : 0,
        lowStockAlert: typeof lowStockAlert === 'number' ? lowStockAlert : 5,
        reminders: {
          create: reminders ? reminders.map((time: string) => ({
            reminderTime: time,
            isActive: true,
          })) : [],
        },
      },
      include: {
        reminders: true,
      },
    });

    return res.status(201).json(medicine);
  } catch (error) {
    console.error('Create medicine error:', error);
    return res.status(500).json({ error: 'Failed to create medication record' });
  }
});

// PUT /api/medicines/:id - Update medicine and overwrite reminders
router.put('/:id', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const {
    medicineName,
    dosage,
    frequency,
    startDate,
    endDate,
    instructions,
    stockCount,
    lowStockAlert,
    reminders, // e.g. ["08:00", "20:00"]
  } = req.body;

  try {
    // Verify ownership
    const existing = await prisma.medicine.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Medication not found or unauthorized' });
    }

    // Delete existing reminders and insert new ones inside a transaction
    const updated = await prisma.$transaction(async (tx: any) => {
      // Delete old reminders
      await tx.reminder.deleteMany({
        where: { medicineId: id },
      });

      // Update medicine details
      return tx.medicine.update({
        where: { id },
        data: {
          medicineName,
          dosage,
          frequency,
          startDate: startDate ? new Date(startDate) : undefined,
          endDate: endDate ? new Date(endDate) : null,
          instructions,
          stockCount: typeof stockCount === 'number' ? stockCount : undefined,
          lowStockAlert: typeof lowStockAlert === 'number' ? lowStockAlert : undefined,
          reminders: {
            create: reminders ? reminders.map((time: string) => ({
              reminderTime: time,
              isActive: true,
            })) : [],
          },
        },
        include: {
          reminders: true,
        },
      });
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update medicine error:', error);
    return res.status(500).json({ error: 'Failed to update medication' });
  }
});

// DELETE /api/medicines/:id - Delete medication
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;

  try {
    const existing = await prisma.medicine.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Medication not found or unauthorized' });
    }

    await prisma.medicine.delete({
      where: { id },
    });

    return res.json({ message: 'Medication successfully deleted' });
  } catch (error) {
    console.error('Delete medicine error:', error);
    return res.status(500).json({ error: 'Failed to delete medication' });
  }
});

// POST /api/medicines/:id/refill - Top up inventory
router.post('/:id/refill', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const { amount } = req.body;

  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Refill amount must be a positive number' });
  }

  try {
    const existing = await prisma.medicine.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Medication not found or unauthorized' });
    }

    const updated = await prisma.medicine.update({
      where: { id },
      data: {
        stockCount: existing.stockCount + amount,
      },
    });

    return res.json(updated);
  } catch (error) {
    console.error('Refill error:', error);
    return res.status(500).json({ error: 'Failed to record stock refill' });
  }
});

export default router;
