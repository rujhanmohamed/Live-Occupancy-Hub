// backend/src/routes/devices.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';

const router = Router();
const prisma = new PrismaClient();

// Authenticated view of all devices
router.get('/', authenticate, authorize(['ADMIN', 'HR', 'USER']), async (req, res) => {
  try {
    const devices = await prisma.device.findMany();
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// CREATE (Admin Only)
router.post('/', authenticate, authorize(['ADMIN']), async (req, res) => {
    try {
        const device = await prisma.device.create({ data: req.body });
        res.status(201).json(device);
    } catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});

// DELETE (Admin Only)
router.delete('/:id', authenticate, authorize(['ADMIN']), async (req, res) => {
    try {
        await prisma.device.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});

export default router;
