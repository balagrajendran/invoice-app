import React from 'react';
import { Paper, Typography } from '@mui/material';
export default function SettingsPage() {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Settings</Typography>
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label className="form-label">Company Name</label>
          <input className="form-control" placeholder="Your company" />
        </div>
        <div className="col-12 col-md-6">
          <label className="form-label">GSTIN / Tax ID</label>
          <input className="form-control" placeholder="22AAAAA0000A1Z5" />
        </div>
      </div>
    </Paper>
  );
}
