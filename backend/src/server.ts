import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import Routes
import authRoutes from './routes/authRoutes';
import medicineRoutes from './routes/medicineRoutes';
import historyRoutes from './routes/historyRoutes';
import prescriptionRoutes from './routes/prescriptionRoutes';
import aiRoutes from './routes/aiRoutes';
import caregiverRoutes from './routes/caregiverRoutes';
import healthRoutes from './routes/healthRoutes';
import labReportRoutes from './routes/labReportRoutes';
import trackerRoutes from './routes/trackerRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import pharmacyRoutes from './routes/pharmacyRoutes';
import adminRoutes from './routes/adminRoutes';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend web application
app.use(cors({
  origin: '*', // In production, replace with specific frontend domain
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Configure body-parsing middleware with size limits to support base64 prescription images
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Basic Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    service: 'MediMate AI Backend Services',
  });
});

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/caregivers', caregiverRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/lab-reports', labReportRoutes);
app.use('/api/trackers', trackerRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Start listening for traffic
app.listen(PORT, () => {
  console.log(`🚀 MediMate Express Server started successfully on port ${PORT}`);
});
