import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, TextField, IconButton, Typography, MenuItem, Divider, Box, Select } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { Client, InvoiceItem } from '../../types';
import { useGetClientsQuery, useAddInvoiceMutation } from '../../services/api';

const currencies = ['INR - ₹','USD - $','EUR - €'];

export default function NewInvoiceDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (x:any)=>void; }) {
  const { data: clients = [] } = useGetClientsQuery(undefined, { skip: !open });
  const [addInvoice] = useAddInvoiceMutation();

  const [clientId, setClientId] = React.useState('');
  const [number, setNumber] = React.useState('');
  const [poNumber, setPoNumber] = React.useState('');
  const [issueDate, setIssueDate] = React.useState<string>(new Date().toISOString().slice(0,10));
  const [dueDate, setDueDate] = React.useState<string>('14 days');
  const [subject, setSubject] = React.useState('');
  const [taxNumber, setTaxNumber] = React.useState('');
  const [currency, setCurrency] = React.useState('INR - ₹');
  const [taxPct, setTaxPct] = React.useState<number>(0);
  const [notes, setNotes] = React.useState<string>('');
  const [items, setItems] = React.useState<InvoiceItem[]>([{ type:'Services', description:'', qty:1, rate:0, unit:'pcs' }]);

  const [saving, setSaving] = React.useState(false);
  const [err, setErr] = React.useState<string| null>(null);

  function addItem(){ setItems(p=>[...p, { type:'Services', description:'', qty:1, rate:0, unit:'pcs' }]); }
  function removeItem(i:number){ setItems(p=>p.filter((_,idx)=>idx!==i)); }
  function updateItem(i:number, patch: Partial<InvoiceItem>){ setItems(p=>p.map((it,idx)=>idx===i?{...it,...patch}:it)); }

  const subtotal = items.reduce((s,it)=>s+(Number(it.qty)||0)*(Number(it.rate)||0),0);
  const tax = Math.round(subtotal*(Number(taxPct)||0)*100)/100;
  const total = subtotal + tax;
  const canSubmit = !!clientId && items.length>0 && items.every(it=>it.description && it.qty>0);

  async function submit(){
    setErr(null); setSaving(true);
    try{
      const payload = { clientId, number, poNumber, issueDate, dueDate, subject, taxNumber, currency, items, taxPct, notes };
      const created = await addInvoice(payload).unwrap();
      onCreated(created);
      onClose();
    }catch(e:any){ setErr(e.message||'Failed'); } finally { setSaving(false); }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>New invoice</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt:1 }}>
          {err && <Typography color="error" variant="body2">{err}</Typography>}
          <div className="row g-2">
            <div className="col-md-6"><TextField label="Invoice number" fullWidth value={number} onChange={e=>setNumber(e.target.value)} /></div>
            <div className="col-md-6"><TextField select label="Client" fullWidth value={clientId} onChange={e=>setClientId(e.target.value)}>
              {clients.map(c => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
            </TextField></div>

            <div className="col-md-6"><TextField label="PO number" fullWidth value={poNumber} onChange={e=>setPoNumber(e.target.value)} /></div>
            <div className="col-md-6"><TextField label="Tax number" fullWidth value={taxNumber} onChange={e=>setTaxNumber(e.target.value)} /></div>

            <div className="col-md-6"><TextField label="Issue date" type="date" InputLabelProps={{shrink:true}} fullWidth value={issueDate} onChange={e=>setIssueDate(e.target.value)} /></div>
            <div className="col-md-6"><TextField label="Currency" select fullWidth value={currency} onChange={e=>setCurrency(e.target.value)}>{currencies.map(c=><MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField></div>

            <div className="col-md-6"><TextField label="Due date" fullWidth value={dueDate} onChange={e=>setDueDate(e.target.value)} /></div>
            <div className="col-md-6"><TextField label="Tax (%)" type="number" fullWidth value={taxPct} onChange={e=>setTaxPct(Number(e.target.value))} /></div>

            <div className="col-12"><TextField label="Subject" fullWidth value={subject} onChange={e=>setSubject(e.target.value)} /></div>
          </div>

          <Divider />

          <Stack spacing={1}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="subtitle1">Items</Typography>
              <Button startIcon={<AddIcon />} onClick={addItem}>Add item</Button>
            </div>

            {items.map((it, idx) => (
              <Box key={idx} className="row g-2 align-items-center">
                <div className="col-md-2">
                  <TextField select label="Type" fullWidth value={it.type||'Services'} onChange={e=>updateItem(idx,{ type: e.target.value })}>
                    {['Services','Deposit','Items'].map(t=> <MenuItem key={t} value={t}>{t}</MenuItem>)}
                  </TextField>
                </div>
                <div className="col-md-4"><TextField label="Description" fullWidth value={it.description} onChange={e=>updateItem(idx,{ description:e.target.value })} /></div>
                <div className="col-md-1"><TextField label="Qty." type="number" fullWidth value={it.qty} onChange={e=>updateItem(idx,{ qty:Number(e.target.value) })} /></div>
                <div className="col-md-1"><TextField label="Unit" fullWidth value={it.unit||''} onChange={e=>updateItem(idx,{ unit:e.target.value })} /></div>
                <div className="col-md-2"><TextField label="Unit Price" type="number" fullWidth value={it.rate} onChange={e=>updateItem(idx,{ rate:Number(e.target.value) })} /></div>
                <div className="col-md-1"><Typography>₹ {(it.qty||0)*(it.rate||0)}</Typography></div>
                <div className="col-md-1"><IconButton onClick={()=>removeItem(idx)} disabled={items.length===1}><DeleteIcon/></IconButton></div>
              </Box>
            ))}
          </Stack>

          <Divider />

          <TextField label="Notes" multiline minRows={2} value={notes} onChange={e=>setNotes(e.target.value)} />
          <Stack direction="row" justifyContent="flex-end" spacing={3}>
            <Typography variant="subtitle2">Subtotal: ₹ {subtotal.toFixed(2)}</Typography>
            <Typography variant="subtitle2">Tax: ₹ {tax.toFixed(2)}</Typography>
            <Typography variant="h6">Total: ₹ {total.toFixed(2)}</Typography>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={!canSubmit || saving}>Create Invoice</Button>
      </DialogActions>
    </Dialog>
  );
}
