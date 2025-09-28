import { Router } from 'express';
import { db } from './firestore';
const r = Router();

r.get('/', async (req, res) => {
  const snap = await db.collection('companies').doc((req as any).uid).collection('clients').orderBy('createdAt','desc').get();
  res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
});

r.post('/', async (req, res) => {
  const ref = await db.collection('companies').doc((req as any).uid).collection('clients').add({ ...(req.body||{}), createdAt: Date.now() });
  const doc = await ref.get(); res.json({ id: ref.id, ...doc.data() });
});

r.put('/:id', async (req, res) => {
  const { id } = req.params;
  await db.collection('companies').doc((req as any).uid).collection('clients').doc(id).set({ ...(req.body||{}) }, { merge: true });
  const doc = await db.collection('companies').doc((req as any).uid).collection('clients').doc(id).get();
  res.json({ id, ...doc.data() });
});

r.delete('/:id', async (req, res) => {
  const { id } = req.params;
  await db.collection('companies').doc((req as any).uid).collection('clients').doc(id).delete();
  res.json({ success: true, id });
});

export default r;
