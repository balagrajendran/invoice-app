import React from 'react';
import { Paper, Typography, Stack, TextField, Button } from '@mui/material';
import { useGetSettingsQuery, useUpdateSettingsMutation } from '../../services/api';

export default function SettingsPage() {
  const { data } = useGetSettingsQuery();
  const [updateSettings, { isLoading }] = useUpdateSettingsMutation();
  const [form, setForm] = React.useState<any>({
    companyName:'',
    address:'',
    email:'',
    mobile:'',
    gst:'',
    msme:'',
    pan:'',
    bankName:'',
    branch:'',
    accountNo:'',
    ifsc:'',
  });

  React.useEffect(()=>{ if (data) setForm((p:any)=>({ ...p, ...data })); }, [data]);
  const on = (k:string) => (e: any) => setForm((p:any)=>({ ...p, [k]: e.target.value }));
  async function save(){ await updateSettings(form).unwrap(); alert('Settings saved'); }

  return (
    <Paper sx={{ p:2 }}>
      <Typography variant="h6" sx={{ mb:2 }}>Company Details</Typography>
      <div className="row g-2">
        <div className="col-md-6"><TextField label="Company Name" fullWidth value={form.companyName} onChange={on('companyName')} /></div>
        <div className="col-md-6"><TextField label="Email" fullWidth value={form.email} onChange={on('email')} /></div>
        <div className="col-12"><TextField label="Address" fullWidth multiline minRows={2} value={form.address} onChange={on('address')} /></div>
        <div className="col-md-4"><TextField label="Mobile" fullWidth value={form.mobile} onChange={on('mobile')} /></div>
        <div className="col-md-4"><TextField label="GST" fullWidth value={form.gst} onChange={on('gst')} /></div>
        <div className="col-md-4"><TextField label="MSME" fullWidth value={form.msme} onChange={on('msme')} /></div>
        <div className="col-md-4"><TextField label="PAN" fullWidth value={form.pan} onChange={on('pan')} /></div>
      </div>

      <Typography variant="h6" sx={{ my:2 }}>Banking Details</Typography>
      <div className="row g-2">
        <div className="col-md-6"><TextField label="Bank Name" fullWidth value={form.bankName} onChange={on('bankName')} /></div>
        <div className="col-md-6"><TextField label="Branch" fullWidth value={form.branch} onChange={on('branch')} /></div>
        <div className="col-md-6"><TextField label="Account Number" fullWidth value={form.accountNo} onChange={on('accountNo')} /></div>
        <div className="col-md-6"><TextField label="IFSC" fullWidth value={form.ifsc} onChange={on('ifsc')} /></div>
      </div>

      <Stack direction="row" justifyContent="flex-end" sx={{ mt:2 }}>
        <Button variant="contained" onClick={save} disabled={isLoading}>Save</Button>
      </Stack>
    </Paper>
  );
}
