import express from 'express';
import cors from 'cors';
import { requireAuth } from './auth.js';
import clients from './clients.js';
import invoices from './invoices.js';
import settingsRouter from './settings.js';
import { generateInvoicePdf } from './pdf.js';

const app = express();
app.use(cors()); app.use(express.json());
app.get('/health', (_,res)=>res.send('ok'));
app.use('/clients', requireAuth, clients);
app.use('/settings', requireAuth, settingsRouter);
app.get('/invoices/:id/pdf', requireAuth, (req,res)=>generateInvoicePdf((req as any).uid, req.params.id, res));
app.use('/invoices', requireAuth, invoices);
const port = process.env.PORT || 8080;
app.listen(port, () => console.log('API listening on', port));
