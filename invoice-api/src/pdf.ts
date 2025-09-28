import PDFDocument from 'pdfkit';
import { db } from './firestore.js';

function inr(n:number){ 
  try { return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR', maximumFractionDigits:2}).format(n); }
  catch { return `₹ ${Number(n||0).toFixed(2)}`; }
}
function amountInWords(num:number){
  const a = ['', 'One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['', '', 'Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const toWords = (n:number):string => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n/10)] + (n%10? ' ' + a[n%10] : '');
    if (n < 1000) return a[Math.floor(n/100)] + ' Hundred' + (n%100? ' ' + toWords(n%100) : '');
    if (n < 100000) return toWords(Math.floor(n/1000)) + ' Thousand' + (n%1000? ' ' + toWords(n%1000) : '');
    if (n < 10000000) return toWords(Math.floor(n/100000)) + ' Lakh' + (n%100000? ' ' + toWords(n%100000) : '');
    return toWords(Math.floor(n/10000000)) + ' Crore' + (n%10000000? ' ' + toWords(n%10000000) : '');
  };
  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees)*100);
  let s = `Rupees ${toWords(rupees)} Only`;
  if (paise) s = `Rupees ${toWords(rupees)} and ${toWords(paise)} Paise Only`;
  return s;
}

export async function generateInvoicePdf(uid:string, id:string, res:any){
  const invSnap = await db.collection('companies').doc(uid).collection('invoices').doc(id).get();
  if(!invSnap.exists){ res.status(404).send('Not found'); return; }
  const inv:any = { id, ...invSnap.data() };
  const clientSnap = await db.collection('companies').doc(uid).collection('clients').doc(String(inv.clientId)).get();
  const client:any = clientSnap.exists ? { id: clientSnap.id, ...clientSnap.data() } : {};
  const settingsSnap = await db.collection('companies').doc(uid).collection('meta').doc('settings').get();
  const settings:any = settingsSnap.exists ? settingsSnap.data() : {};

  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Disposition',`attachment; filename=invoice-${inv.id}.pdf`);
  const doc = new PDFDocument({ size: 'A4', margin: 25 });
  doc.pipe(res);

  const pageWidth = doc.page.width - 50; // margins
  const left = 25;

  // Title bar
  doc.rect(left, 20, pageWidth, 24).stroke();
  doc.fontSize(16).font('Helvetica-Bold').text('Invoice', left, 26, {align:'center'});

  // Company heading
  doc.moveDown(1.2);
  doc.fontSize(18).font('Helvetica-Bold').text(settings.companyName || '', {align:'center'});
  doc.fontSize(10).font('Helvetica').text(settings.address || '', {align:'center'});
  const gstLine = [ settings.gst?`GST: ${settings.gst}`:'', settings.msme?`MSME: ${settings.msme}`:'' ].filter(Boolean).join(', ');
  if (gstLine) doc.text(gstLine, {align:'center'});
  const contactLine = [ settings.mobile?`Mobile: ${settings.mobile}`:'', settings.email?`Email: ${settings.email}`:'' ].filter(Boolean).join('    ');
  if (contactLine) doc.text(contactLine, {align:'center'});

  // Two small info boxes
  const boxY = doc.y + 6, boxH = 70, colW = (pageWidth-5)/2, rightX = left + colW + 5;
  doc.rect(left, boxY, colW, boxH).stroke();
  doc.font('Helvetica-Bold').text('Invoice Number:', left+8, boxY+8); doc.font('Helvetica').text(inv.number || inv.id, left+120, boxY+8);
  doc.font('Helvetica-Bold').text('Date:', left+8, boxY+24);           doc.font('Helvetica').text(inv.issueDate || inv.date || '', left+120, boxY+24);
  doc.font('Helvetica-Bold').text('Due Date:', left+8, boxY+40);       doc.font('Helvetica').text(inv.dueDate || '', left+120, boxY+40);

  doc.rect(rightX, boxY, colW, boxH).stroke();
  doc.font('Helvetica-Bold').text('P.O. No.:', rightX+8, boxY+8);     doc.font('Helvetica').text(inv.poNumber || '', rightX+90, boxY+8);
  doc.font('Helvetica-Bold').text('Vendor Code:', rightX+8, boxY+24); doc.font('Helvetica').text(inv.vendorCode || '', rightX+90, boxY+24);

  // Bill To / Our details
  const y2 = boxY + boxH + 8, billH = 120;
  doc.rect(left, y2, colW, billH).stroke();
  doc.rect(rightX, y2, colW, billH).stroke();
  doc.font('Helvetica-Bold').text('Bill To,', left+8, y2+6);
  const billToLines = [
    client.name,
    client.address1,
    client.address2,
    [client.city, client.state, client.postalCode].filter(Boolean).join(', '),
    client.country,
    client.gst ? `GST TIN : ${client.gst}` : '',
    client.pan ? `PAN No: ${client.pan}` : '',
  ].filter(Boolean);
  doc.font('Helvetica').text(billToLines.join('\n'), left+8, y2+22, { width: colW-16 });

  doc.font('Helvetica-Bold').text(settings.companyName || '', rightX+8, y2+6);
  const rightLines = [
    settings.address || '',
    settings.gst ? `GST        ${settings.gst}` : '',
    settings.bankName ? `Bank      ${settings.bankName}` : '',
    settings.branch ? `Branch    ${settings.branch}` : '',
    settings.accountNo ? `A/C No    ${settings.accountNo}` : '',
    settings.ifsc ? `IFSC      ${settings.ifsc}` : '',
  ].filter(Boolean);
  doc.font('Helvetica').text(rightLines.join('\n'), rightX+8, y2+22, { width: colW-16 });

  // Items table
  const tableY = y2 + billH + 12, rowH = 20;
  const cols = [
    {label:'S.No', width: 40},
    {label:'Items', width: pageWidth - (40 + 70 + 90 + 110) },
    {label:'Qty', width: 70},
    {label:'Unit Price', width: 90},
    {label:'Total Price', width: 110},
  ];
  // header
  doc.save().rect(left, tableY, pageWidth, rowH).fill('#f3d37e').restore();
  doc.rect(left, tableY, pageWidth, rowH).stroke();
  let x = left; doc.font('Helvetica-Bold').fontSize(10);
  for (const c of cols){ doc.text(c.label, x+4, tableY+6, { width: c.width-8, align: c.label==='S.No'?'center':'left' }); x+=c.width; doc.moveTo(x, tableY).lineTo(x, tableY+rowH).stroke(); }

  // rows
  doc.font('Helvetica').fontSize(10);
  let y = tableY + rowH;
  const items = (inv.items||[]).map((it:any)=>({desc:String(it.description||it.item||''), qty:Number(it.qty)||0, rate:Number(it.rate||it.unitPrice||0)}));
  for (let i=0;i<items.length;i++){
    const it = items[i];
    x = left;
    doc.rect(left, y, pageWidth, rowH).stroke();
    doc.text(String(i+1), x+4, y+6, { width: cols[0].width-8, align:'center' }); x+=cols[0].width;
    doc.text(it.desc, x+4, y+6, { width: cols[1].width-8 }); x+=cols[1].width;
    doc.text(String(it.qty), x+4, y+6, { width: cols[2].width-8 }); x+=cols[2].width;
    doc.text(inr(it.rate), x+4, y+6, { width: cols[3].width-8 }); x+=cols[3].width;
    doc.text(inr(it.qty*it.rate), x+4, y+6, { width: cols[4].width-8 }); x+=cols[4].width;
    y += rowH;
  }

  const subtotal = items.reduce((s:any,it:any)=>s+it.qty*it.rate,0);
  const gstPct = Number(inv.taxPct || inv.gstPct || 0);
  const gst = Math.round(subtotal*gstPct*100)/100;
  const grand = subtotal + gst;

  // Gross
  doc.rect(left, y, pageWidth - 110, rowH).stroke();
  doc.rect(left + pageWidth - 110, y, 110, rowH).stroke();
  doc.font('Helvetica-Bold').text('Gross Price', left + pageWidth - 110 - 100, y+6, { width: 90, align:'right' });
  doc.font('Helvetica').text(inr(subtotal), left + pageWidth - 110 + 4, y+6, { width: 110-8 }); y += rowH;
  // GST
  doc.rect(left, y, pageWidth - 110, rowH).stroke();
  doc.rect(left + pageWidth - 110, y, 110, rowH).stroke();
  doc.font('Helvetica-Bold').text('GST %', left + pageWidth - 110 - 100, y+6, { width: 90, align:'right' });
  doc.font('Helvetica').text(inr(gst), left + pageWidth - 110 + 4, y+6, { width: 110-8 }); y += rowH;
  // Overall
  doc.save().rect(left, y, pageWidth, rowH).fill('#d6e8c0').restore();
  doc.rect(left, y, pageWidth - 110, rowH).stroke();
  doc.rect(left + pageWidth - 110, y, 110, rowH).stroke();
  doc.font('Helvetica-Bold').text('Overall Price', left + pageWidth - 110 - 100, y+6, { width: 90, align:'right' });
  doc.font('Helvetica-Bold').text(inr(grand), left + pageWidth - 110 + 4, y+6, { width: 110-8 });

  // amount in words
  doc.rect(left, y + rowH + 8, pageWidth, 24).stroke();
  doc.font('Helvetica').fontSize(9).text(amountInWords(grand), left+6, y + rowH + 14, { width: pageWidth - 12 });

  doc.end();
}
