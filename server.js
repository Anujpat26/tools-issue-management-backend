import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import prisma from './src/lib/prisma.js';
import indexRoutes from './src/routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, uploadDir)));

app.use('/api', indexRoutes);

async function seedAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@tools.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    const hashed = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        name: 'Admin',
        email: adminEmail,
        mobile: '0000000000',
        password: hashed,
        role: 'ADMIN',
      },
    });
    console.log(`Admin user created: ${adminEmail}`);
  }
}

app.listen(PORT, async () => {
  try {
    await seedAdmin();
    console.log(`Server running on http://localhost:${PORT}`);
  } catch (err) {
    console.error('Failed to seed admin:', err);
  }
});
