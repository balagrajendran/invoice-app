import React from 'react';
import { Paper, Typography, Button } from '@mui/material';
import { useGetInvoicesQuery } from '../../services/api';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function DashboardPage() {
  const { data: invoices = [] } = useGetInvoicesQuery();

  const totalInvoices = invoices.length;
  const totalPayments = invoices.filter((i:any)=>i.status==='PAID').length;
  const totalRevenue = invoices.filter((i:any)=>i.status==='PAID').reduce((s:number,i:any)=>s+(i.total||0),0);

  // weekly revenue (group by weekday name for last 7 days of data)
  const weekly = invoices.slice(0,7).map((i:any, idx:number)=>({ day: i.date || `D${idx+1}`, revenue: i.total||0 }));
  // monthly payment status - 12 bars with paid totals
  const byMonth: {[k:string]:number} = {};
  invoices.forEach((i:any)=>{
    const m = (i.date||'').slice(0,7) || 'Unknown';
    if (i.status==='PAID') byMonth[m]=(byMonth[m]||0)+(i.total||0);
  });
  const monthly = Object.keys(byMonth).slice(-12).map(m=>({ month:m, paid: byMonth[m] }));

  return (
    <div className="container-fluid p-0">
      <div className="row g-3">
        <div className="col-12 col-md-6 col-lg-3">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary">Total invoices</Typography>
            <Typography variant="h4">{totalInvoices}</Typography>
            <Button size="small" sx={{ mt: 1 }} variant="outlined">Create new invoice</Button>
          </Paper>
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary">Total payments</Typography>
            <Typography variant="h4">{totalPayments}</Typography>
            <Button size="small" sx={{ mt: 1 }} variant="outlined">Add new payment</Button>
          </Paper>
        </div>
        <div className="col-12 col-lg-6">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary">Total revenue</Typography>
            <div style={{ width:'100%', height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={weekly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Paper>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-12 col-lg-6">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary">Payment status</Typography>
            <div style={{ width:'100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="paid" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Paper>
        </div>
        <div className="col-12 col-lg-6">
          <Paper className="p-3">
            <Typography variant="subtitle2" color="text.secondary">Invoice categories</Typography>
            <div className="row g-2">
              {['Consulting','Marketing','Operations','Clients'].map((k)=>(
                <div key={k} className="col-6 col-md-3">
                  <Paper className="p-3 text-center">
                    <Typography variant="body2">{k}</Typography>
                  </Paper>
                </div>
              ))}
            </div>
          </Paper>
        </div>
      </div>
    </div>
  );
}
