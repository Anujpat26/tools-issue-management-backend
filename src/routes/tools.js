import express from 'express';
import prisma from '../lib/prisma.js';
import authMiddleware from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import { validateTool } from '../utils/validation.js';

const router = express.Router();

router.get('/', authMiddleware(), async (_req, res) => {
  try {
    const tools = await prisma.tool.findMany({ orderBy: { name: 'asc' } });
    res.json(tools);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tools' });
  }
});

router.post('/', authMiddleware(['ADMIN']), upload.single('image'), async (req, res) => {
  try {
    const { name, category, inventoryNumber, quantity } = req.body;
    const errors = validateTool({ name, category, inventoryNumber, quantity });
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const existing = await prisma.tool.findUnique({
      where: { inventoryNumber: inventoryNumber.trim() },
    });
    if (existing) {
      return res.status(400).json({ errors: ['Inventory number already exists'] });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const tool = await prisma.tool.create({
      data: {
        name: name.trim(),
        category: category.trim(),
        inventoryNumber: inventoryNumber.trim(),
        quantity: parseInt(quantity, 10) || 0,
        image,
      },
    });

    res.status(201).json(tool);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add tool' });
  }
});

router.put('/:id', authMiddleware(['ADMIN']), upload.single('image'), async (req, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    const { name, category, inventoryNumber, quantity } = req.body;

    const tool = await prisma.tool.findUnique({ where: { id } });
    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }

    const data = {};
    if (name) data.name = name.trim();
    if (category) data.category = category.trim();
    if (inventoryNumber) data.inventoryNumber = inventoryNumber.trim();
    if (quantity !== undefined) data.quantity = parseInt(quantity, 10);
    if (req.file) data.image = `/uploads/${req.file.filename}`;

    const updated = await prisma.tool.update({ where: { id }, data });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update tool' });
  }
});

export default router;
