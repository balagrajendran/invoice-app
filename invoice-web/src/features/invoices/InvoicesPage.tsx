import React from 'react';
import { Paper, Stack, Typography, Button, IconButton, Tooltip } from '@mui/material';
import { MaterialReactTable, MRT_ColumnDef } from 'material-react-table';
import { Invoice } from '../../types';
import { useGetInvoicesQuery, useDeleteInvoiceMutation, useGetClientsQuery } from '../../services/api';
import NewInvoiceDialog from './NewInvoiceDialog';
import EditInvoiceDialog from './EditInvoiceDialog';
import { Delete as DeleteIcon, Download as DownloadIcon, Edit as EditIcon } from '@mui/icons-material';
import { auth } from '../../firebase';

type Row = Required<Pick<Invoice, 'id'|'clientId'|'total'>> & { date?: string; status?: 'DRAFT'|'SENT'|'PAID'; number?: string; subject?: string };

export default function InvoicesPage() {
  const { data: rows = [], isFetching, refetch } = useGetInvoicesQuery();
  const { data: clients = [] } = useGetClientsQuery();
  const [deleteInvoice] = useDeleteInvoiceMutation();
  const [openNew, setOpenNew] = React.useState(false);
  const [editId, setEditId] = React.useState<string | null>(null);

  const columns = React.useMemo<MRT_ColumnDef<Row>[]>(() => [
    { accessorKey: 'number', header: 'Invoice #' },
    { accessorKey: 'clientId', header: 'Client', Cell: ({ cell }) => clients.find(c=>String(c.id)===String(cell.getValue()))?.name || cell.getValue<string>() },
    { accessorKey: 'date', header: 'Issue date' },
    { accessorKey: 'total', header: 'Total (₹)' },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'subject', header: 'Subject' },
    { id: 'actions', header: 'Actions', Cell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Tooltip title="Edit"><IconButton size="small" onClick={()=>setEditId(row.original.id!)}><EditIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Download PDF"><IconButton size="small" onClick={()=>downloadPdf(row.original.id!)}><DownloadIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Delete"><IconButton size="small" color="error" onClick={()=>handleDelete(row.original.id!)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
        </Stack>
      )
    }
  ], [clients]);

  async function handleDelete(id: string) { await deleteInvoice(id).unwrap(); refetch(); }

  async function downloadPdf(id: string) {
    const token = await auth.currentUser?.getIdToken();
    const base = import.meta.env.VITE_API_BASE;
    const res = await fetch(`${base}/invoices/${id}/pdf`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) { alert('Failed'); return; }
    const blob = await res.blob(); const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `invoice-${id}.pdf`; a.click(); window.URL.revokeObjectURL(url);
  }

  return (
    <Paper sx={{ p:2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb:2 }}>
        <Typography variant="h6">Invoices</Typography>
        <Button variant="contained" onClick={()=>setOpenNew(true)}>New Invoice</Button>
      </Stack>
      <MaterialReactTable columns={columns} data={rows as any} state={{ isLoading: isFetching }} />
      <NewInvoiceDialog open={openNew} onClose={()=>setOpenNew(false)} onCreated={()=>{ setOpenNew(false); refetch(); }} />
      {editId && <EditInvoiceDialog open={!!editId} id={editId} onClose={()=>setEditId(null)} onSaved={()=>{ setEditId(null); refetch(); }} />}
    </Paper>
  );
}
