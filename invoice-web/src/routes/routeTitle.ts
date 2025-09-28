export function routeTitle(pathname: string) {
  switch (pathname) {
    case '/': return 'Dashboard';
    case '/clients': return 'Clients';
    case '/invoices': return 'Invoices';
    case '/settings': return 'Settings';
    default: return 'FedHub Invoice App';
  }
}
