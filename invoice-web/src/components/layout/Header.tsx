import React from 'react';
import { AppBar, Toolbar, IconButton, Typography, Stack, Chip, Button } from '@mui/material';
import { Menu as MenuIcon, Logout as LogoutIcon, Login as LoginIcon } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { routeTitle } from '../../routes/routeTitle';
import { useAuthState } from '../../features/auth/AuthContext';
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';

export function AppHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const location = useLocation();
  const title = routeTitle(location.pathname);
  const navigate = useNavigate();
  const { user } = useAuthState();
  return (
    <AppBar position="fixed" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e5e7eb' }}>
      <Toolbar sx={{ minHeight: 64, px: { xs: 1, md: 3 } }}>
        <IconButton edge="start" onClick={onMenuClick} sx={{ display: { xl: 'none' }, mr: 1 }} aria-label="menu">
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 600 }}>{title}</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip label="v1.0" variant="outlined" size="small" />
          {user ? <Button startIcon={<LogoutIcon />} color="inherit" onClick={async()=>{await signOut(auth); navigate('/login');}}>Logout</Button>
                : <Button startIcon={<LoginIcon />} color="inherit" onClick={()=>navigate('/login')}>Login</Button>}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
