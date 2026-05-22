require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-dev-token';
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('./middleware/auth');

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// --- AUTHENTICATION ENDPOINTS ---
app.post('/api/auth/signup', async (req, res) => {
  const { email, password, name, role } = req.body;
  try {
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Missing name, email, or password.' });
    }
    if (role && !['ADMIN', 'MEMBER'].includes(role)) {
      return res.status(400).json({ error: 'Role must be ADMIN or MEMBER.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role: role || 'MEMBER' }
    });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    if (err?.code === 'P2002' && err?.meta?.target?.includes('email')) {
      return res.status(409).json({ error: 'That email is already registered. Please sign in or use a different email.' });
    }
    console.error('Signup error:', err);
    res.status(400).json({ error: 'Signup failed. Please verify your information and try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  console.log('Login request body:', req.body);
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    console.log('Login user lookup:', user ? 'found' : 'not found');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    console.error('Login error:', err.stack || err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { email, newPassword } = req.body;
  console.log('Reset-password request body:', req.body);
  try {
    if (!email || !newPassword) {
      return res.status(400).json({ error: 'Email and new password are required.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'No account was found for that email address.' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { email }, data: { password: hashedPassword } });
    res.json({ message: 'Password updated successfully. Please sign in with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err.stack || err);
    res.status(500).json({ error: 'Unable to reset password. Please try again later.', details: err.message });
  }
});

// --- PROJECT MANAGEMENT ENDPOINTS ---
app.post('/api/projects', authenticate, authorize(['ADMIN']), async (req, res) => {
  const { name, description } = req.body;
  try {
    const project = await prisma.project.create({
      data: { name, description, ownerId: req.user.id }
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create project' });
  }
});

app.get('/api/projects', authenticate, async (req, res) => {
  const projects = await prisma.project.findMany({ include: { tasks: true } });
  res.json(projects);
});

app.get('/api/users', authenticate, authorize(['ADMIN']), async (req, res) => {
  try {
    const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true } });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch users' });
  }
});

// --- TASK MANAGEMENT ENDPOINTS ---
app.post('/api/tasks', authenticate, authorize(['ADMIN']), async (req, res) => {
  const { title, description, dueDate, projectId, assignedToId } = req.body;
  try {
    const task = await prisma.task.create({
      data: { title, description, dueDate: new Date(dueDate), projectId, assignedToId }
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create task' });
  }
});

app.patch('/api/tasks/:id/status', authenticate, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const task = await prisma.task.findUnique({ where: { id } });
    if (req.user.role !== 'ADMIN' && task.assignedToId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized assignment tracking' });
    }
    const updatedTask = await prisma.task.update({
      where: { id },
      data: { status }
    });
    res.json(updatedTask);
  } catch (err) {
    res.status(400).json({ error: 'Update failed' });
  }
});

// --- METRICS / DASHBOARD ENDPOINT ---
app.get('/api/dashboard/metrics', authenticate, async (req, res) => {
  try {
    const totalTasks = await prisma.task.count();
    const todoTasks = await prisma.task.count({ where: { status: 'TODO' } });
    const inProgressTasks = await prisma.task.count({ where: { status: 'IN_PROGRESS' } });
    const completedTasks = await prisma.task.count({ where: { status: 'DONE' } });
    const overdueTasks = await prisma.task.count({
      where: {
        status: { not: 'DONE' },
        dueDate: { lt: new Date() }
      }
    });

    res.json({ totalTasks, todoTasks, inProgressTasks, completedTasks, overdueTasks });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate metrics' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend server active on port ${PORT}`));