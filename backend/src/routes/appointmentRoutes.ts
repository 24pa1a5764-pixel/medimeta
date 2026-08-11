import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/appointments - Get appointments for current user
router.get('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const isDoc = req.user.role === 'DOCTOR';
    const appointments = await prisma.appointment.findMany({
      where: isDoc ? { doctorId: req.user.id } : { patientId: req.user.id },
      include: {
        patient: {
          select: { name: true, email: true, phone: true }
        },
        doctor: {
          select: { name: true, email: true }
        }
      },
      orderBy: { scheduledAt: 'asc' }
    });

    return res.json(appointments);
  } catch (error) {
    console.error('Fetch appointments error:', error);
    return res.status(500).json({ error: 'Failed to retrieve appointments list' });
  }
});

// POST /api/appointments - Book a new appointment
router.post('/', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { doctorId, scheduledAt, reason } = req.body;

  if (!doctorId || !scheduledAt) {
    return res.status(400).json({ error: 'Doctor ID and schedule timestamp are required' });
  }

  try {
    const appointment = await prisma.appointment.create({
      data: {
        patientId: req.user.id,
        doctorId,
        scheduledAt: new Date(scheduledAt),
        reason
      }
    });

    return res.status(201).json(appointment);
  } catch (error) {
    console.error('Book appointment error:', error);
    return res.status(500).json({ error: 'Failed to schedule doctor appointment' });
  }
});

// PUT /api/appointments/:id - Reschedule or cancel appointment
router.put('/:id', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const { status, scheduledAt, notes } = req.body;

  try {
    const existing = await prisma.appointment.findUnique({
      where: { id }
    });

    if (!existing || (existing.patientId !== req.user.id && existing.doctorId !== req.user.id)) {
      return res.status(404).json({ error: 'Appointment not found or access denied' });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: status || undefined,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
        notes: notes || undefined
      }
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update appointment error:', error);
    return res.status(500).json({ error: 'Failed to update appointment record' });
  }
});

export default router;
