export type Client = {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  gst?: string;
  pan?: string;
}

export type InvoiceItem = {
  type?: 'Services'|'Deposit'|'Items'|string;
  description: string;
  qty: number;
  unit?: string; // Unit price name (e.g., 'hrs', 'pcs')
  rate: number;
}

export type Invoice = {
  id?: string;
  clientId: string;
  items: InvoiceItem[];
  taxPct: number;
  subtotal?: number;
  tax?: number;
  total?: number;
  notes?: string;
  status?: 'DRAFT'|'SENT'|'PAID';

  // New form fields
  number?: string;
  poNumber?: string;
  issueDate?: string; // yyyy-mm-dd
  dueDate?: string;   // yyyy-mm-dd or '14 days'
  subject?: string;
  taxNumber?: string;
  currency?: string;
}
