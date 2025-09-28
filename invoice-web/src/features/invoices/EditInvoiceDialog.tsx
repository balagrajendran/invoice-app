import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, TextField, IconButton, Typography, MenuItem, Divider, Box } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { Invoice, InvoiceItem } from '../../types';
import { useGetInvoiceQuery, useGetClientsQuery, useUpdateInvoiceMutation } from '../../services/api';

const currencies = ['INR - ₹','USD - $','EUR - €'];

export default function EditInvoiceDialog({ open, id, onClose, onSaved }: { open: boolean; id: string; onClose: () => void; onSaved: (x:any)=>void; }) {
  const { data: invoice } = useGetInvoiceQuery(id, { skip: !open });
  const { data: clients = [] } = useGetClientsQuery(undefined, { skip: !open });
  const [updateInvoice] = useUpdateInvoiceMutation();

  const [clientId, setClientId] = React.useState('');
  const [number, setNumber] = React.useState('');
  const [poNumber, setPoNumber] = React.useState('');
  const [issueDate, setIssueDate] = React.useState<string>('');
  const [dueDate, setDueDate] = React.useState<string>('');
  const [subject, setSubject] = React.useState('');
  const [taxNumber, setTaxNumber] = React.useState('');
  const [currency, setCurrency] = React.useState('INR - ₹');
  const [taxPct, setTaxPct] = React.useState<number>(0);
  const [notes, setNotes] = React.useState<string>('');
  const [items, setItems] = React.useState<InvoiceItem[]>([]);

  React.useEffect(()=>{
    if (invoice){
      setClientId(String(invoice.clientId||''));
      setNumber(invoice.number||'');
      setPoNumber(invoice.poNumber||'');
      setIssueDate(invoice.issueDate||'');
      setDueDate(invoice.dueDate||'');
      setSubject(invoice.subject||'');
      setTaxNumber(invoice.taxNumber||'');
      setCurrency(invoice.currency||'INR - ₹');
      setTaxPct(Number(invoice.taxPct||0));
      setNotes(invoice.notes||'');
      setItems(invoice.items||[]);
    }
  }, [invoice]);

  function addItem(){ setItems(p=>[...p, { type:'Services', description:'', qty:1, rate:0, unit:'pcs' }]); }
  function removeItem(i:number){ setItems(p=>p.filter((_,idx)=>idx!==i)); }
  function updateItem(i:number, patch: Partial<InvoiceItem>){ setItems(p=>p.map((it,idx)=>idx===i?{...it,...patch}:it)); }

  const subtotal = items.reduce((s,it)=>s+(Number(it.qty)||0)*(Number(it.rate)||0),0);
  const tax = Math.round(subtotal*(Number(taxPct)||0)*100)/100;
  const total = subtotal + tax;
  const canSubmit = !!clientId && items.length>0 && items.every(it=>it.description && it.qty>0);

  async function save(){
    const payload: Partial<Invoice> & {id:string} = { id, clientId, number, poNumber, issueDate, dueDate, subject, taxNumber, currency, items, taxPct, notes };
    const updated = await updateInvoice(payload).unwrap();
    onSaved(updated); onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>Edit invoice</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt:1 }}>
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
        <Button variant="contained" onClick={save} disabled={!canSubmit}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}
