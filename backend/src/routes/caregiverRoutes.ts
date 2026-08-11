import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// POST /api/caregivers/request - Invite a user to connect (as caregiver or patient)
router.post('/request', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email of user is required' });
  }

  try {
    const targetUser = await prisma.user.findUnique({ where: { email } });
    if (!targetUser) {
      return res.status(404).json({ error: 'User with this email not found' });
    }

    if (targetUser.id === req.user.id) {
      return res.status(400).json({ error: 'You cannot invite yourself' });
    }

    const existing = await prisma.caregiver.findFirst({
      where: {
        patientId: targetUser.id,
        caregiverId: req.user.id,
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Connection or request already exists' });
    }

    const request = await prisma.caregiver.create({
      data: {
        patientId: targetUser.id,
        caregiverId: req.user.id,
        status: 'PENDING',
      },
      include: {
        patient: {
          select: { name: true, email: true },
        },
      },
    });

    return res.status(201).json(request);
  } catch (error) {
    console.error('Caregiver request error:', error);
    return res.status(500).json({ error: 'Failed to send connection request' });
  }
});

// GET /api/caregivers/requests - Get all pending requests (incoming and outgoing)
router.get('/requests', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const incoming = await prisma.caregiver.findMany({
      where: {
        patientId: req.user.id,
        status: 'PENDING',
      },
      include: {
        caregiver: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    const outgoing = await prisma.caregiver.findMany({
      where: {
        caregiverId: req.user.id,
        status: 'PENDING',
      },
      include: {
        patient: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    return res.json({ incoming, outgoing });
  } catch (error) {
    console.error('Fetch requests error:', error);
    return res.status(500).json({ error: 'Failed to retrieve requests' });
  }
});

// PUT /api/caregivers/requests/:id - Accept or Reject incoming request
router.put('/requests/:id', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const { status } = req.body;

  if (!['ACCEPTED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ error: 'Status must be ACCEPTED or REJECTED' });
  }

  try {
    const request = await prisma.caregiver.findUnique({
      where: { id },
    });

    if (!request || request.patientId !== req.user.id) {
      return res.status(404).json({ error: 'Request not found or unauthorized' });
    }

    if (status === 'REJECTED') {
      await prisma.caregiver.delete({ where: { id } });
      return res.json({ message: 'Request rejected and removed' });
    }

    const updated = await prisma.caregiver.update({
      where: { id },
      data: { status: 'ACCEPTED' },
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update request error:', error);
    return res.status(500).json({ error: 'Failed to respond to request' });
  }
});

// GET /api/caregivers/patients - Monitor patients (for caregivers)
router.get('/patients', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const connections = await prisma.caregiver.findMany({
      where: {
        caregiverId: req.user.id,
        status: 'ACCEPTED',
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            medicines: {
              include: {
                reminders: true,
                history: {
                  take: 10,
                  orderBy: { takenTime: 'desc' },
                },
              },
            },
          },
        },
      },
    });

    const patients = connections.map((conn: any) => {
      const patient = conn.patient;
      let totalLogs = 0;
      let takenLogs = 0;

      patient.medicines.forEach((med: any) => {
        totalLogs += med.history.length;
        takenLogs += med.history.filter((h: any) => h.status === 'TAKEN').length;
      });

      const adherenceScore = totalLogs > 0 ? Math.round((takenLogs / totalLogs) * 100) : 100;

      return {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        adherenceScore,
        medicines: patient.medicines,
      };
    });

    return res.json(patients);
  } catch (error) {
    console.error('Fetch patients error:', error);
    return res.status(500).json({ error: 'Failed to retrieve patient dashboards' });
  }
});

// POST /api/caregivers/sos - Trigger mock SOS Emergency notification
router.post('/sos', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const caregivers = await prisma.caregiver.findMany({
      where: {
        patientId: req.user.id,
        status: 'ACCEPTED',
      },
      include: {
        caregiver: {
          select: { name: true, phone: true, email: true },
        },
      },
    });

    const contactList = caregivers.map((c: any) => c.caregiver);

    console.log(`🚨 SOS BUTTON TRIGGERED BY ${req.user.name.toUpperCase()} (ID: ${req.user.id}) 🚨`);
    console.log(`Notifying caregivers:`, contactList);

    return res.json({
      message: 'SOS Emergency Alert dispatched successfully!',
      notifiedCaregivers: contactList,
      gpsCoordinates: {
        latitude: 37.7749,
        longitude: -122.4194,
        accuracy: '5 meters',
      },
    });
  } catch (error) {
    console.error('SOS Trigger error:', error);
    return res.status(500).json({ error: 'Failed to dispatch SOS emergency alert' });
  }
});

export default router;
