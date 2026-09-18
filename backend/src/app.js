import './tracer.js'; // Datadog APM Tracer must be loaded first
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import apiRouter from './api/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const APP_NAME = process.env.APP_NAME || 'E-Commerce Combo API (Node.js)';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Include API v1 Router
app.use('/api/v1', apiRouter);

// Helper to resolve static files across local and Vercel serverless environments
function findStaticFile(candidates) {
  for (const rel of candidates) {
    const fromCwd = path.resolve(process.cwd(), rel);
    if (fs.existsSync(fromCwd)) return fromCwd;

    const fromDirname = path.resolve(__dirname, rel);
    if (fs.existsSync(fromDirname)) return fromDirname;
  }
  return null;
}

// Serve static demo and postman collection
app.get('/demo.html', (req, res) => {
  const demoPath = findStaticFile([
    '../static/demo.html',
    'static/demo.html',
    'backend/static/demo.html',
    '../../backend/static/demo.html'
  ]);
  if (demoPath) {
    return res.sendFile(demoPath);
  }
  return res.status(404).json({ error: 'demo.html not found' });
});

// Serve Seller Center Portal
const serveSellerCenter = (req, res) => {
  const sellerPath = findStaticFile([
    '../static/seller.html',
    'static/seller.html',
    'backend/static/seller.html',
    '../../backend/static/seller.html',
    '../public/seller.html',
    'public/seller.html'
  ]);
  if (sellerPath) {
    return res.sendFile(sellerPath);
  }
  return res.status(404).json({ error: 'seller.html not found' });
};

app.get('/seller.html', serveSellerCenter);
app.get('/seller', serveSellerCenter);

app.get('/ecommerce_api_collection.json', (req, res) => {
  const postmanPath = findStaticFile([
    '../ecommerce_api_collection.json',
    'ecommerce_api_collection.json',
    'backend/ecommerce_api_collection.json',
    '../../backend/ecommerce_api_collection.json'
  ]);
  if (postmanPath) {
    return res.sendFile(postmanPath);
  }
  return res.status(404).json({ error: 'Postman collection not found' });
});

// Root Information
app.get('/', (req, res) => {
  res.json({
    name: APP_NAME,
    version: '1.0.0',
    runtime: 'Node.js / Express (Vercel Serverless Ready)',
    interactive_demo: '/demo.html',
    seller_center: '/seller.html',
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

export default app;
