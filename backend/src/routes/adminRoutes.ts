import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// Helper middleware to assert ADMIN role
const adminAssert = (req: AuthRequest, res: Response, next: any) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied: administrator role required' });
  }
  next();
};

router.use(adminAssert);

// GET /api/admin/metrics - Global stats
router.get('/metrics', async (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    const patientCount = await prisma.user.count({ where: { role: 'PATIENT' } });
    const doctorCount = await prisma.user.count({ where: { role: 'DOCTOR' } });
    const pharmacistCount = await prisma.user.count({ where: { role: 'PHARMACIST' } });
    const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
    
    const medicineCount = await prisma.medicine.count();
    const historyCount = await prisma.medicationHistory.count();
    const prescriptionCount = await prisma.prescription.count();
    const appointmentCount = await prisma.appointment.count();
    const sosCount = await prisma.emergencyEvent.count();

    return res.json({
      users: {
        total: totalUsers,
        patients: patientCount,
        doctors: doctorCount,
        pharmacists: pharmacistCount,
        admins: adminCount
      },
      records: {
        medicines: medicineCount,
        adherenceLogs: historyCount,
        prescriptions: prescriptionCount,
        appointments: appointmentCount,
        sosAlerts: sosCount
      }
    });
  } catch (error) {
    console.error('Fetch admin metrics error:', error);
    return res.status(500).json({ error: 'Failed to retrieve metrics' });
  }
});

// GET /api/admin/users - List all users
router.get('/users', async (req: AuthRequest, res: Response) => {
  try {
    const list = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        doctorProfile: true,
        pharmacistProfile: true
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(list);
  } catch (error) {
    console.error('Fetch admin users error:', error);
    return res.status(500).json({ error: 'Failed to retrieve user registry' });
  }
});

// PUT /api/admin/users/:id/verify - Verify doctor or pharmacist
router.put('/users/:id/verify', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { isVerified } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { doctorProfile: true, pharmacistProfile: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User target not found' });
    }

    if (user.role === 'DOCTOR') {
      const profile = await prisma.doctorProfile.update({
        where: { userId: id },
        data: { isVerified: Boolean(isVerified) }
      });
      return res.json({ message: 'Doctor profile verification status updated', profile });
    } else if (user.role === 'PHARMACIST') {
      const profile = await prisma.pharmacistProfile.update({
        where: { userId: id },
        data: { isVerified: Boolean(isVerified) }
      });
      return res.json({ message: 'Pharmacist profile verification status updated', profile });
    }

    return res.status(400).json({ error: 'User does not hold a verifier profile role' });
  } catch (error) {
    console.error('Verify user error:', error);
    return res.status(500).json({ error: 'Failed to update verification status' });
  }
});

export default router;
