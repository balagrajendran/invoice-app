import { Router } from 'express';
import { db } from './firestore';
const r = Router();

r.get('/', async (req, res) => {
  const snap = await db.collection('companies').doc((req as any).uid).collection('invoices').orderBy('createdAt','desc').get();
  res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
});

r.get('/:id', async (req, res) => {
  const { id } = req.params;
  const doc = await db.collection('companies').doc((req as any).uid).collection('invoices').doc(id).get();
  if (!doc.exists) return res.status(404).json({ error: 'Not found' });
  res.json({ id, ...doc.data() });
});

r.post('/', async (req, res) => {
  const { items = [], taxPct = 0 } = req.body || {};
  const subtotal = items.reduce((s: number, it: any) => s + (Number(it.qty)||0) * (Number(it.rate)||0), 0);
  const tax = Math.round((subtotal * (taxPct || 0)) * 100) / 100;
  const total = subtotal + tax;
  const payload = {
    ...req.body,
    subtotal, tax, total,
    status: req.body?.status || 'DRAFT',
    createdAt: Date.now(),
    date: req.body?.issueDate || new Date().toISOString().slice(0,10),
  };
  const ref = await db.collection('companies').doc((req as any).uid).collection('invoices').add(payload);
  const doc = await ref.get(); res.json({ id: ref.id, ...doc.data() });
});

r.put('/:id', async (req, res) => {
  const { id } = req.params;
  const patch = req.body || {};
  if (patch.items || (patch.taxPct !== undefined)) {
    const items = patch.items || [];
    const taxPct = patch.taxPct ?? 0;
    const subtotal = items.reduce((s: number, it: any) => s + (Number(it.qty)||0) * (Number(it.rate)||0), 0);
    const tax = Math.round((subtotal * (taxPct || 0)) * 100) / 100;
    const total = subtotal + tax;
    patch.subtotal = subtotal; patch.tax = tax; patch.total = total;
  }
  await db.collection('companies').doc((req as any).uid).collection('invoices').doc(id).set(patch, { merge: true });
  const doc = await db.collection('companies').doc((req as any).uid).collection('invoices').doc(id).get();
  res.json({ id, ...doc.data() });
});

r.delete('/:id', async (req, res) => {
  const { id } = req.params;
  await db.collection('companies').doc((req as any).uid).collection('invoices').doc(id).delete();
  res.json({ success: true, id });
});

export default r;
