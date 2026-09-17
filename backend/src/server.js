import os from 'os';
import dotenv from 'dotenv';
import app from './app.js';
import { seedDatabase } from '../prisma/seed.js';

dotenv.config();

const PORT = process.env.PORT || 8000;
const HOST = process.env.HOST || '0.0.0.0';
const APP_NAME = process.env.APP_NAME || 'E-Commerce Combo API (Node.js)';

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
