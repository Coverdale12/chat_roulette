import express from 'express';
import http from 'http';
import cookieParser from 'cookie-parser';
import { corsMiddleware } from './middleware/cors.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// Middleware
app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());

// Routes
app.use(userRoutes);

const server = http.createServer(app);

export { app, server };