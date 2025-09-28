import { Router } from 'express';
import { db } from './firestore';
const r = Router();

r.get('/', async (req, res) => {
  const doc = await db.collection('companies').doc((req as any).uid).collection('meta').doc('settings').get();
  res.json(doc.exists ? doc.data() : {});
});

r.put('/', async (req, res) => {
  await db.collection('companies').doc((req as any).uid).collection('meta').doc('settings').set(req.body || {}, { merge: true });
  const doc = await db.collection('companies').doc((req as any).uid).collection('meta').doc('settings').get();
  res.json(doc.data());
});

export default r;
