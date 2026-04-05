"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// backend/src/routes/devices.ts
const express_1 = require("express");
const client_1 = require("@prisma/client");
const authMiddleware_1 = require("../middleware/authMiddleware");
const roleMiddleware_1 = require("../middleware/roleMiddleware");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Authenticated view of all devices
router.get('/', authMiddleware_1.authenticate, (0, roleMiddleware_1.authorize)(['ADMIN', 'HR', 'USER']), async (req, res) => {
    try {
        const devices = await prisma.device.findMany();
        res.json(devices);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// CREATE (Admin Only)
router.post('/', authMiddleware_1.authenticate, (0, roleMiddleware_1.authorize)(['ADMIN']), async (req, res) => {
    try {
        const device = await prisma.device.create({ data: req.body });
        res.status(201).json(device);
    }
    catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});
// DELETE (Admin Only)
router.delete('/:id', authMiddleware_1.authenticate, (0, roleMiddleware_1.authorize)(['ADMIN']), async (req, res) => {
    try {
        await prisma.device.delete({ where: { id: req.params.id } });
        res.status(204).send();
    }
    catch (err) {
        res.status(400).json({ error: 'Bad request' });
    }
});
exports.default = router;
