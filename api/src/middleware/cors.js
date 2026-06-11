import cors from 'cors';

const trustedDomains = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:8000'
];

export const corsMiddleware = cors({
  origin: trustedDomains,
  credentials: true
});

export const trustedDomainsList = trustedDomains;
