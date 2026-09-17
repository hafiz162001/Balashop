import './tracer.js'; // Datadog APM Tracer must be loaded first
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import os from 'os';
import dotenv from 'dotenv';
import apiRouter from './api/index.js';
import { seedDatabase } from '../prisma/seed.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;
const HOST = process.env.HOST || '0.0.0.0';
const APP_NAME = process.env.APP_NAME || 'E-Commerce Combo API (Node.js)';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Include API v1 Router
app.use('/api/v1', apiRouter);

// Serve static demo and postman collection
const staticDir = path.resolve(__dirname, '../static');
const demoHtmlPath = path.join(staticDir, 'demo.html');
const postmanPath = path.resolve(__dirname, '../ecommerce_api_collection.json');

app.get('/demo.html', (req, res) => {
  if (fs.existsSync(demoHtmlPath)) {
    return res.sendFile(demoHtmlPath);
  }
  return res.status(404).json({ error: 'demo.html not found' });
});

app.get('/ecommerce_api_collection.json', (req, res) => {
  if (fs.existsSync(postmanPath)) {
    return res.sendFile(postmanPath);
  }
  return res.status(404).json({ error: 'Postman collection not found' });
});

// Root Information
app.get('/', (req, res) => {
  res.json({
    name: APP_NAME,
    version: '1.0.0',
    runtime: 'Node.js / Express',
    interactive_demo: '/demo.html',
    api_v1: '/api/v1',
    datadog_apm: Boolean(process.env.DD_API_KEY),
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Error]', err.stack || err.message);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
});

// Start Server and Seed Database
async function bootstrap() {
  try {
    await seedDatabase();
  } catch (err) {
    console.warn('[Bootstrap] Database seed skipped or already seeded:', err.message);
  }

  app.listen(PORT, HOST, () => {
    const interfaces = os.networkInterfaces();
    const networkIps = [];
    for (const name of Object.keys(interfaces)) {
      for (const net of interfaces[name]) {
        if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254')) {
          networkIps.push({ name, address: net.address });
        }
      }
    }

    console.log(`\n======================================================`);
    console.log(`🚀 ${APP_NAME}`);
    console.log(`🏠 Local             : http://localhost:${PORT}`);
    networkIps.forEach(ip => {
      console.log(`🌐 Network (${ip.name}) : http://${ip.address}:${PORT}`);
      console.log(`   🎯 Demo UI         : http://${ip.address}:${PORT}/demo.html`);
      console.log(`   📡 API V1 Base     : http://${ip.address}:${PORT}/api/v1`);
    });
    console.log(`======================================================\n`);
  });
}

bootstrap();
