import { Router, Response } from 'express';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/pharmacies - Get all registered pharmacies and catalogs
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const list = await prisma.pharmacy.findMany({
      include: {
        medicines: true
      }
    });
    return res.json(list);
  } catch (error) {
    console.error('Fetch pharmacies error:', error);
    return res.status(500).json({ error: 'Failed to retrieve pharmacies' });
  }
});

// GET /api/pharmacies/orders - Retrieve orders
router.get('/orders', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const isPharmacist = req.user.role === 'PHARMACIST';
    
    // For pharmacists, find orders linked to their pharmacyName
    if (isPharmacist) {
      const pharmacistProfile = await prisma.pharmacistProfile.findUnique({
        where: { userId: req.user.id }
      });
      const pharmacy = await prisma.pharmacy.findFirst({
        where: { name: pharmacistProfile?.pharmacyName || '' }
      });

      const orders = await prisma.pharmacyOrder.findMany({
        where: { pharmacyId: pharmacy?.id || '' },
        include: {
          patient: { select: { name: true, email: true, phone: true } },
          items: true
        },
        orderBy: { createdAt: 'desc' }
      });
      return res.json(orders);
    } else {
      // Patient orders
      const orders = await prisma.pharmacyOrder.findMany({
        where: { patientId: req.user.id },
        include: {
          pharmacy: true,
          items: true
        },
        orderBy: { createdAt: 'desc' }
      });
      return res.json(orders);
    }
  } catch (error) {
    console.error('Fetch orders error:', error);
    return res.status(500).json({ error: 'Failed to retrieve orders list' });
  }
});

// POST /api/pharmacies/orders - Patient places a new order
router.post('/orders', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { pharmacyId, deliveryAddress, items } = req.body; 
  // items format: Array<{ medicineName: string, quantity: number, unitPrice: number }>

  if (!pharmacyId || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Pharmacy target and order items list are required' });
  }

  try {
    const totalPrice = items.reduce((sum, it) => sum + (it.unitPrice * it.quantity), 0);

    const order = await prisma.pharmacyOrder.create({
      data: {
        patientId: req.user.id,
        pharmacyId,
        deliveryAddress,
        totalPrice,
        items: {
          create: items.map(item => ({
            medicineName: item.medicineName,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice)
          }))
        }
      },
      include: {
        items: true
      }
    });

    return res.status(201).json(order);
  } catch (error) {
    console.error('Place order error:', error);
    return res.status(500).json({ error: 'Failed to place order' });
  }
});

// PUT /api/pharmacies/orders/:id - Pharmacist updates order status
router.put('/orders/:id', async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const { status, deliveryStatus } = req.body;

  try {
    const updated = await prisma.pharmacyOrder.update({
      where: { id },
      data: {
        status: status || undefined,
        deliveryStatus: deliveryStatus || undefined
      }
    });
    return res.json(updated);
  } catch (error) {
    console.error('Update order error:', error);
    return res.status(500).json({ error: 'Failed to update order status' });
  }
});

export default router;
