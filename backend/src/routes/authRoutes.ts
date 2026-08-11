import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'medimate_super_secret_key_12345';

// Helper to sign JWT
const signToken = (user: { id: string; email: string; name: string; role?: string }) => {
  return jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, {
    expiresIn: '7d',
  });
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone,
        role: role || 'PATIENT'
      },
    });

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role });

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Failed to register user' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password, isGoogleAuth, googleToken } = req.body;

  try {
    if (isGoogleAuth && googleToken) {
      // Simulate Google Sign-In verification
      const mockName = email.split('@')[0];
      let user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        // Auto-register google user
        user = await prisma.user.create({
          data: {
            name: mockName.charAt(0).toUpperCase() + mockName.slice(1),
            email,
            passwordHash: null,
          },
        });
      }

      const token = 'google-oauth-token-' + email;
      return res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      });
    }

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error during login' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      // In case of simulated Google auth where DB user might not exist yet
      if (req.user.id.startsWith('google-user-id-')) {
        const newUser = await prisma.user.create({
          data: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email,
          },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        });
        return res.json({ user: newUser });
      }
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    console.error('Auth check error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/profile - Fetch complete user profile data
router.get('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

  try {
    const profile = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        patientProfile: true,
        emergencyContacts: true,
      }
    });

    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    return res.json(profile);
  } catch (err) {
    console.error('Fetch profile error:', err);
    return res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// PUT /api/auth/profile - Update user profile data
router.put('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

  const {
    name,
    phone,
    bloodGroup,
    age,
    gender,
    heightCm,
    weightKg,
    allergies,
    chronicDiseases,
    emergencyContacts
  } = req.body;

  try {
    // 1. Update basic user data
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: name || undefined,
        phone: phone || undefined,
      }
    });

    // 2. Upsert Patient Profile
    await prisma.patientProfile.upsert({
      where: { userId: req.user.id },
      update: {
        bloodGroup: bloodGroup || null,
        age: age ? Number(age) : null,
        gender: gender || null,
        heightCm: heightCm ? Number(heightCm) : null,
        weightKg: weightKg ? Number(weightKg) : null,
        allergies: allergies || null,
        chronicDiseases: chronicDiseases || null,
      },
      create: {
        userId: req.user.id,
        bloodGroup: bloodGroup || null,
        age: age ? Number(age) : null,
        gender: gender || null,
        heightCm: heightCm ? Number(heightCm) : null,
        weightKg: weightKg ? Number(weightKg) : null,
        allergies: allergies || null,
        chronicDiseases: chronicDiseases || null,
      }
    });

    // 3. Update Emergency Contacts (Delete existing and recreate if provided)
    if (emergencyContacts && Array.isArray(emergencyContacts)) {
      await prisma.emergencyContact.deleteMany({
        where: { patientId: req.user.id }
      });

      for (const contact of emergencyContacts) {
        if (contact.name && contact.phone) {
          await prisma.emergencyContact.create({
            data: {
              patientId: req.user.id,
              name: contact.name,
              relation: contact.relation || null,
              phone: contact.phone,
              email: contact.email || null,
            }
          });
        }
      }
    }

    // Return the fresh updated profile
    const updatedProfile = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        patientProfile: true,
        emergencyContacts: true,
      }
    });

    return res.json(updatedProfile);
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Failed to update profile data' });
  }
});

export default router;
