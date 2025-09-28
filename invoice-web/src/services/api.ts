import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { auth } from '../firebase';
import type { Client, Invoice } from '../types';

const raw = fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_BASE });
const baseQuery: BaseQueryFn<string|FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  const token = await auth.currentUser?.getIdToken();
  let req: FetchArgs = typeof args === 'string' ? { url: args } : { ...args };
  const h = new Headers(req.headers as any || {});
  h.set('Content-Type','application/json');
  if (token) h.set('Authorization', `Bearer ${token}`);
  req.headers = h;
  return raw(req, api, extra);
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Clients','Invoices','Settings'],
  endpoints: (b) => ({
    // clients
    getClients: b.query<Client[], void>({
      query: () => ({ url: '/clients' }),
      providesTags: (r) => r ? [...r.map(x=>({type:'Clients' as const, id: x.id})), {type:'Clients' as const, id:'LIST'}] : [{type:'Clients' as const, id:'LIST'}]
    }),
    addClient: b.mutation<Client, Partial<Client>>({ query: body => ({ url:'/clients', method:'POST', body }), invalidatesTags:[{type:'Clients', id:'LIST'}] }),
    updateClient: b.mutation<Client, Partial<Client>&{id:string}>({
      query: ({id, ...patch}) => ({ url:`/clients/${id}`, method:'PUT', body: patch }),
      invalidatesTags: (_,_e,{id}) => [{type:'Clients', id}]
    }),
    deleteClient: b.mutation<{success:boolean;id:string}, string>({
      query: id => ({ url:`/clients/${id}`, method:'DELETE' }),
      invalidatesTags: (_,_e,id) => [{type:'Clients', id},{type:'Clients', id:'LIST'}]
    }),

    // invoices
    getInvoices: b.query<Invoice[], void>({
      query: () => ({ url:'/invoices' }),
      providesTags: (r) => r ? [...r.map(x=>({type:'Invoices' as const, id: x.id})), {type:'Invoices' as const, id:'LIST'}] : [{type:'Invoices' as const, id:'LIST'}]
    }),
    getInvoice: b.query<Invoice, string>({
      query: id => ({ url:`/invoices/${id}` }),
      providesTags: (_r,_e,id) => [{type:'Invoices', id}]
    }),
    addInvoice: b.mutation<Invoice, Partial<Invoice>>({ query: body => ({ url:'/invoices', method:'POST', body }), invalidatesTags:[{type:'Invoices', id:'LIST'}] }),
    updateInvoice: b.mutation<Invoice, Partial<Invoice>&{id:string}>({
      query: ({id, ...patch}) => ({ url:`/invoices/${id}`, method:'PUT', body: patch }),
      invalidatesTags: (_,_e,{id}) => [{type:'Invoices', id},{type:'Invoices', id:'LIST'}]
    }),
    deleteInvoice: b.mutation<{success:boolean;id:string}, string>({
      query: id => ({ url:`/invoices/${id}`, method:'DELETE' }),
      invalidatesTags: (_,_e,id) => [{type:'Invoices', id},{type:'Invoices', id:'LIST'}]
    }),

    // settings
    getSettings: b.query<any, void>({ query: () => ({ url:'/settings' }), providesTags:[{type:'Settings', id:'S'}] }),
    updateSettings: b.mutation<any, any>({ query: body => ({ url:'/settings', method:'PUT', body }), invalidatesTags:[{type:'Settings', id:'S'}] }),
  })
});

export const {
  useGetClientsQuery, useAddClientMutation, useUpdateClientMutation, useDeleteClientMutation,
  useGetInvoicesQuery, useGetInvoiceQuery, useAddInvoiceMutation, useUpdateInvoiceMutation, useDeleteInvoiceMutation,
  useGetSettingsQuery, useUpdateSettingsMutation,
} = api;
