"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// backend/src/routes/employees.ts
const express_1 = require("express");
const client_1 = require("@prisma/client");
const authMiddleware_1 = require("../middleware/authMiddleware");
const roleMiddleware_1 = require("../middleware/roleMiddleware");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Only ADMIN and HR can view all employees
router.get('/', authMiddleware_1.authenticate, (0, roleMiddleware_1.authorize)(['ADMIN', 'HR']), async (req, res) => {
    try {
        const { department } = req.query;
        const where = department ? { department: department } : {};
        const emps = await prisma.employee.findMany({ where });
        res.json(emps);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// GET one
router.get('/:id', async (req, res) => {
    try {
        const emp = await prisma.employee.findUnique({ where: { id: req.params.id } });
        if (!emp)
            return res.status(404).json({ error: 'Employee not found' });
        res.json(emp);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// CREATE (Admin Only)
router.post('/', authMiddleware_1.authenticate, (0, roleMiddleware_1.authorize)(['ADMIN']), async (req, res) => {
    try {
        const emp = await prisma.employee.create({ data: req.body });
        res.status(201).json(emp);
    }
    catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});
// UPDATE (Admin Only)
router.patch('/:id', authMiddleware_1.authenticate, (0, roleMiddleware_1.authorize)(['ADMIN']), async (req, res) => {
    try {
        const emp = await prisma.employee.update({ where: { id: req.params.id }, data: req.body });
        res.json(emp);
    }
    catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});
// DELETE (Admin Only)
router.delete('/:id', authMiddleware_1.authenticate, (0, roleMiddleware_1.authorize)(['ADMIN']), async (req, res) => {
    try {
        await prisma.employee.delete({ where: { id: req.params.id } });
        res.status(204).send();
    }
    catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});
exports.default = router;
