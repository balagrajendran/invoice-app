import React from 'react';
import { useAuthState } from './AuthContext';
import { Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuthState();
  const navigate = useNavigate();
  React.useEffect(() => { if (ready && !user) navigate('/login'); }, [ready, user, navigate]);
  if (!ready) return <Typography>Loading...</Typography>;
  return <>{children}</>;
}
