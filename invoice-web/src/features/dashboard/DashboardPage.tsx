import React from 'react';
import { Paper, Typography } from '@mui/material';
import { useGetInvoicesQuery, useGetClientsQuery } from '../../services/api';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export default function DashboardPage() {
  const { data: invoices = [] } = useGetInvoicesQuery();
  const { data: clients = [] } = useGetClientsQuery();

  const totalInvoices = invoices.length;
  const totalClients = clients.length;

  const statusCounts = ['DRAFT','SENT','PAID'].map(name => ({
    name, value: invoices.filter((i:any)=>i.status===name).length
  }));
  const paymentCounts = [
    { name: 'Paid', value: invoices.filter((i:any)=>i.status==='PAID').length },
    { name: 'Unpaid', value: invoices.filter((i:any)=>i.status!=='PAID').length },
  ];

  return (
    <div className="container-fluid p-0">
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary">Total Invoices</Typography>
            <Typography variant="h4">{totalInvoices}</Typography>
          </Paper>
        </div>
        <div className="col-12 col-md-6">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary">Total Clients</Typography>
            <Typography variant="h4">{totalClients}</Typography>
          </Paper>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-12 col-lg-6">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Invoice Status</Typography>
            <div style={{ width:'100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={statusCounts} dataKey="value" nameKey="name" outerRadius={110} label>
                    {statusCounts.map((_, i)=>(<Cell key={i} />))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Paper>
        </div>
        <div className="col-12 col-lg-6">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Invoice Payments</Typography>
            <div style={{ width:'100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={paymentCounts} dataKey="value" nameKey="name" outerRadius={110} label>
                    {paymentCounts.map((_, i)=>(<Cell key={i} />))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Paper>
        </div>
      </div>
    </div>
  );
}
