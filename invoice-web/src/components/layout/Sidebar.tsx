import React from 'react';
import { NavLink } from 'react-router-dom';
import { Box, Toolbar, Stack, Divider, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Dashboard as DashboardIcon, People as PeopleIcon, ReceiptLong as ReceiptLongIcon, Settings as SettingsIcon } from '@mui/icons-material';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const links = [
    { to: '/', label: 'Dashboard', icon: <DashboardIcon /> },
    { to: '/clients', label: 'Clients', icon: <PeopleIcon /> },
    { to: '/invoices', label: 'Invoices', icon: <ReceiptLongIcon /> },
    { to: '/settings', label: 'Settings', icon: <SettingsIcon /> },
  ];
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ minHeight: 64 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box sx={{ width: 36, height: 36, bgcolor: 'primary.main', borderRadius: 2 }} />
          <span style={{ fontWeight: 700 }}>FedHub Invoice App</span>
        </Stack>
      </Toolbar>
      <Divider />
      <List sx={{ pt: 1 }}>
        {links.map(({ to, label, icon }) => (
          <NavLink key={to} to={to} onClick={onNavigate} style={{ textDecoration: 'none' }} end={to === '/'}>
            {({ isActive }) => (
              <ListItemButton selected={isActive}>
                <ListItemIcon sx={{ minWidth: 40 }}>{icon}</ListItemIcon>
                <ListItemText primary={label} />
              </ListItemButton>
            )}
          </NavLink>
        ))}
      </List>
      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <Box sx={{ p: 2, color: 'text.secondary', fontSize: 12 }}>© {new Date().getFullYear()} FedHub Invoice App</Box>
    </Box>
  );
}
