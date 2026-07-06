import express from 'express';
import prisma from '../lib/prisma.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware(), async (req, res) => {
  try {
    const where = req.user.role === 'MECHANIC' ? { mechanicId: req.user.id } : {};

    const issues = await prisma.issueRecord.findMany({
      where,
      include: {
        mechanic: { select: { id: true, name: true, email: true, mobile: true, level: true } },
        tool: { select: { id: true, name: true, category: true, inventoryNumber: true, image: true } },
      },
      orderBy: { issuedAt: 'desc' },
    });

    res.json(issues);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch issue register' });
  }
});

router.post('/issue', authMiddleware(['MECHANIC']), async (req, res) => {
  try {
    const { toolId, quantity } = req.body;
    const qty = parseInt(quantity, 10);

    if (!toolId || isNaN(qty) || qty < 1) {
      return res.status(400).json({ error: 'Valid tool and quantity are required' });
    }

    const tool = await prisma.tool.findUnique({ where: { id: parseInt(toolId, 10) } });
    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }

    if (tool.quantity < qty) {
      return res.status(400).json({ error: 'Insufficient quantity available' });
    }

    const [issue] = await prisma.$transaction([
      prisma.issueRecord.create({
        data: {
          mechanicId: req.user.id,
          toolId: tool.id,
          quantity: qty,
          status: 'ISSUED',
        },
        include: {
          tool: true,
          mechanic: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.tool.update({
        where: { id: tool.id },
        data: { quantity: { decrement: qty } },
      }),
    ]);

    res.status(201).json(issue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to issue tool' });
  }
});

router.post('/return/:id', authMiddleware(['MECHANIC']), async (req, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);

    const issue = await prisma.issueRecord.findUnique({
      where: { id },
      include: { tool: true },
    });

    if (!issue) {
      return res.status(404).json({ error: 'Issue record not found' });
    }

    if (issue.mechanicId !== req.user.id) {
      return res.status(403).json({ error: 'You can only return your own issued tools' });
    }

    if (issue.status === 'RETURNED') {
      return res.status(400).json({ error: 'Tool already returned' });
    }

    const [updated] = await prisma.$transaction([
      prisma.issueRecord.update({
        where: { id },
        data: { status: 'RETURNED', returnedAt: new Date() },
        include: {
          tool: true,
          mechanic: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.tool.update({
        where: { id: issue.toolId },
        data: { quantity: { increment: issue.quantity } },
      }),
    ]);

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to return tool' });
  }
});

export default router;
