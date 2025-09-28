import React from 'react';
import { Paper, Stack, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, IconButton, Tooltip } from '@mui/material';
import { MaterialReactTable, MRT_ColumnDef } from 'material-react-table';
import { Client } from '../../types';
import { useGetClientsQuery, useAddClientMutation, useUpdateClientMutation, useDeleteClientMutation } from '../../services/api';
import { Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';

export default function ClientsPage() {
  const { data: rows = [], isFetching, refetch } = useGetClientsQuery();
  const [addClient] = useAddClientMutation();
  const [updateClient] = useUpdateClientMutation();
  const [deleteClient] = useDeleteClientMutation();

  const [open, setOpen] = React.useState(false);
  const empty: Client = { name:'', email:'', phone:'', address1:'', address2:'', city:'', state:'', postalCode:'', country:'', gst:'', pan:'' };
  const [form, setForm] = React.useState<Client>(empty);
  const [editingId, setEditingId] = React.useState<string | null>(null);

  const columns = React.useMemo<MRT_ColumnDef<Client>[]>(() => [
    { accessorKey: 'id', header: 'Client ID' },
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'email', header: 'Email' },
    {
      id: 'actions', header: 'Actions',
      Cell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Tooltip title="Edit"><IconButton size="small" onClick={()=>{ setEditingId(row.original.id!); setForm(row.original); setOpen(true); }}><EditIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Delete"><IconButton size="small" color="error" onClick={()=>handleDelete(row.original.id!)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
        </Stack>
      )
    }
  ], []);

  async function handleDelete(id: string) { await deleteClient(id).unwrap(); refetch(); }

  async function save() {
    if (editingId) await updateClient({ id: editingId, ...form }).unwrap();
    else await addClient(form).unwrap();
    setOpen(false); setForm(empty); setEditingId(null); refetch();
  }

  const F = (p:any) => <TextField fullWidth size="small" {...p} />;

  return (
    <Paper sx={{ p: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6">Clients</Typography>
        <Button variant="contained" onClick={() => { setEditingId(null); setForm(empty); setOpen(true); }}>Add Client</Button>
      </Stack>
      <MaterialReactTable columns={columns} data={rows} state={{ isLoading: isFetching }} enableColumnActions enableColumnFilters enablePagination />
      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingId ? 'Edit Client' : 'New Client'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <F label="Name" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, name:e.target.value})} />
            <div className="row g-2">
              <div className="col-md-6"><F label="Email" value={form.email} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, email:e.target.value})} /></div>
              <div className="col-md-6"><F label="Phone" value={form.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, phone:e.target.value})} /></div>
            </div>
            <F label="Address line 1" value={form.address1} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, address1:e.target.value})} />
            <F label="Address line 2" value={form.address2} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, address2:e.target.value})} />
            <div className="row g-2">
              <div className="col-md-4"><F label="City" value={form.city} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, city:e.target.value})} /></div>
              <div className="col-md-4"><F label="State" value={form.state} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, state:e.target.value})} /></div>
              <div className="col-md-4"><F label="Postal Code" value={form.postalCode} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, postalCode:e.target.value})} /></div>
            </div>
            <div className="row g-2">
              <div className="col-md-6"><F label="Country" value={form.country} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, country:e.target.value})} /></div>
              <div className="col-md-3"><F label="GST" value={form.gst} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, gst:e.target.value})} /></div>
              <div className="col-md-3"><F label="PAN" value={form.pan} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setForm({...form, pan:e.target.value})} /></div>
            </div>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
