import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import metricsRoutes from './routes/metrics.js';
import dockerRoutes from './routes/docker.js';
import servicesRoutes from './routes/services.js';
import processesRoutes from './routes/processes.js';
import securityRoutes from './routes/security.js';
import { verifyToken } from './middleware/auth.js';
import { startCollector } from './collector.js';

const app = express();
const PORT = process.env.PORT || 3847;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Public
app.use('/api/auth', authRoutes);

// Protected
app.use('/api/metrics', verifyToken, metricsRoutes);
app.use('/api/docker', verifyToken, dockerRoutes);
app.use('/api/services', verifyToken, servicesRoutes);
app.use('/api/processes', verifyToken, processesRoutes);
app.use('/api/security', verifyToken, securityRoutes);

startCollector();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Dashboard backend listening on 127.0.0.1:${PORT}`);
});
