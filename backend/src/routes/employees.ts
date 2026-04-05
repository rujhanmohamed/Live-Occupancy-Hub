// backend/src/routes/employees.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';
import bcrypt from 'bcryptjs';

const router = Router();
const prisma = new PrismaClient();

// Only ADMIN and HR can view all employees
router.get('/', authenticate, authorize(['ADMIN', 'HR']), async (req, res) => {
  try {
    const { department } = req.query;
    const where = department ? { department: department as string } : {};
    const emps = await prisma.employee.findMany({ where });
    res.json(emps);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET one
router.get('/:id', async (req, res) => {
  try {
    const emp = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!emp) return res.status(404).json({ error: 'Employee not found' });
    res.json(emp);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// CREATE (Admin Only)
router.post('/', authenticate, authorize(['ADMIN']), async (req, res) => {
    try {
        const { password, ...data } = req.body;
        const hashedPassword = await bcrypt.hash(password || 'password123', 10);
        
        const emp = await prisma.employee.create({ 
            data: {
                ...data,
                password: hashedPassword
            } 
        });
        res.status(201).json(emp);
    } catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});

// UPDATE (Admin Only)
router.patch('/:id', authenticate, authorize(['ADMIN']), async (req, res) => {
    try {
        const { password, ...data } = req.body;
        const updateData: any = { ...data };
        
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const emp = await prisma.employee.update({ 
            where: { id: req.params.id }, 
            data: updateData 
        });
        res.json(emp);
    } catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});

// DELETE (Admin Only)
router.delete('/:id', authenticate, authorize(['ADMIN']), async (req, res) => {
    try {
        await prisma.employee.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});

export default router;
