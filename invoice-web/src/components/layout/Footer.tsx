import React from 'react';
import { Box, Divider, Typography } from '@mui/material';
export function Footer() {
  return (
    <Box component="footer" sx={{ mt: 3 }}>
      <Divider sx={{ mb: 2 }} />
      <Box className="container">
        <div className="row align-items-center g-2">
          <div className="col-12 col-md-6">
            <Typography variant="body2" color="text.secondary">Standard Footer • React + MUI + MRT + Bootstrap</Typography>
          </div>
          <div className="col-12 col-md-6 text-md-end">
            <Typography variant="body2" color="text.secondary">Mumbai Region • asia-south1</Typography>
          </div>
        </div>
      </Box>
    </Box>
  );
}
