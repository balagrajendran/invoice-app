import React from 'react';
import { Box, CssBaseline, Drawer, useMediaQuery, Container } from '@mui/material';
import { AppHeader } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

const drawerWidth = 260;
export function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const isDesktop = useMediaQuery('(min-width:1200px)');
  const toggleDrawer = () => setMobileOpen(!mobileOpen);
  React.useEffect(() => { if (isDesktop) setMobileOpen(false); }, [isDesktop]);
  const drawer = <Sidebar onNavigate={() => setMobileOpen(false)} />;
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f7f7fb' }}>
      <CssBaseline />
      <AppHeader onMenuClick={toggleDrawer} />
      <Box component="nav" sx={{ width: { xl: drawerWidth }, flexShrink: { xl: 0 } }} aria-label="menus">
        <Drawer variant="temporary" open={mobileOpen} onClose={toggleDrawer} ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', xl: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth } }}>{drawer}</Drawer>
        <Drawer variant="permanent" open sx={{ display: { xs: 'none', xl: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' } }}>{drawer}</Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, mt: 8 }}>
        <Container maxWidth="lg">{children}</Container>
        <Footer />
      </Box>
    </Box>
  );
}
