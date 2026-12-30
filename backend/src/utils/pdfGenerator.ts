import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

export class PdfGenerator {
  /**
   * Generates a branded Delivery Challan PDF with QR Code
   */
  static async generateDeliveryChallan(challan: any, outputPath: string): Promise<string> {
    return new Promise(async (resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 40 });
        const dir = path.dirname(outputPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        const stream = fs.createWriteStream(outputPath);
        doc.pipe(stream);

        // Header
        doc.fontSize(18).text('DELIVERY CHALLAN', { align: 'center', underline: true });
        doc.fontSize(10).text('(Issued under Rule 55 of CGST Rules, 2017)', { align: 'center' });
        doc.moveDown();

        // Metadata & QR
        const qrDataUrl = await QRCode.toDataURL(
          `CHALLAN:${challan.challanNumber}|VEH:${challan.vehicleNumber}|DATE:${challan.challanDate}`
        );
        const qrBase64 = qrDataUrl.replace(/^data:image\/png;base64,/, '');
        const qrBuffer = Buffer.from(qrBase64, 'base64');

        doc.image(qrBuffer, 460, 80, { width: 90 });

        doc.fontSize(11).text(`Challan No: ${challan.challanNumber}`, 40, 85);
        doc.text(`Date: ${new Date(challan.challanDate).toLocaleDateString()}`);
        doc.text(`Vehicle No: ${challan.vehicleNumber}`);
        doc.text(`Driver Name: ${challan.driverName || 'N/A'}`);
        doc.text(`Reason: ${challan.reasonForTransport}`);
        doc.moveDown(2);

        // Address Section
        doc.rect(40, 160, 240, 90).stroke();
        doc.text('Dispatch From:', 45, 165, { underline: true });
        doc.fontSize(9).text(challan.dispatchAddress, 45, 180, { width: 230 });

        doc.rect(300, 160, 250, 90).stroke();
        doc.fontSize(11).text('Ship To / Consignee:', 305, 165, { underline: true });
        doc.fontSize(9).text(challan.shipToAddress, 305, 180, { width: 240 });

        // Items Table
        const tableTop = 270;
        doc.rect(40, tableTop, 510, 25).fill('#E2E8F0').stroke();
        doc.fillColor('#000').fontSize(10).text('Description of Goods', 50, tableTop + 7);
        doc.text('HSN Code', 260, tableTop + 7);
        doc.text('Qty & Unit', 360, tableTop + 7);
        doc.text('Taxable Value', 460, tableTop + 7);

        doc.rect(40, tableTop + 25, 510, 40).stroke();
        doc.text(challan.goodsDescription || 'Transport Goods', 50, tableTop + 35, { width: 200 });
        doc.text(challan.hsnCode || 'N/A', 260, tableTop + 35);
        doc.text(`${challan.quantity} ${challan.unit}`, 360, tableTop + 35);
        doc.text(`INR ${parseFloat(challan.taxableValue).toFixed(2)}`, 460, tableTop + 35);

        // Footer & Signatures
        doc.fontSize(9).text('Receiver Signature & Stamp', 60, 680);
        doc.text('Authorized Signatory for Transporter', 360, 680);
        doc.moveTo(40, 670).lineTo(200, 670).stroke();
        doc.moveTo(340, 670).lineTo(520, 670).stroke();

        doc.end();
        stream.on('finish', () => resolve(outputPath));
        stream.on('error', (err) => reject(err));
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Generates a GST Tax Invoice PDF
   */
  static async generateInvoice(invoice: any, outputPath: string): Promise<string> {
    return new Promise(async (resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 40 });
        const dir = path.dirname(outputPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        const stream = fs.createWriteStream(outputPath);
        doc.pipe(stream);

        // Title
        doc.fontSize(20).text('TAX INVOICE', { align: 'center', underline: true });
        doc.moveDown();

        doc.fontSize(11).text(`Invoice No: ${invoice.invoiceNumber}`);
        doc.text(`Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}`);
        doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`);
        doc.text(`Customer / Party: ${invoice.party?.name || 'Customer'}`);
        doc.text(`GSTIN: ${invoice.party?.gstin || 'Unregistered'}`);
        doc.moveDown();

        // Line Items Table Header
        let y = doc.y;
        doc.rect(40, y, 510, 22).fill('#E2E8F0').stroke();
        doc.fillColor('#000').fontSize(10);
        doc.text('Item / Service Description', 50, y + 6);
        doc.text('Qty', 300, y + 6);
        doc.text('Rate', 380, y + 6);
        doc.text('Amount (INR)', 450, y + 6);

        y += 22;
        if (invoice.items && invoice.items.length > 0) {
          invoice.items.forEach((item: any) => {
            doc.rect(40, y, 510, 22).stroke();
            doc.text(item.description, 50, y + 6, { width: 240 });
            doc.text(`${item.quantity}`, 300, y + 6);
            doc.text(`${parseFloat(item.unitRate).toFixed(2)}`, 380, y + 6);
            doc.text(`${parseFloat(item.amount).toFixed(2)}`, 450, y + 6);
            y += 22;
          });
        }

        // Summary
        y += 10;
        doc.text(`Sub Total: INR ${parseFloat(invoice.subTotal).toFixed(2)}`, 360, y);
        y += 18;
        doc.text(`GST (${invoice.taxRatePercent}%): INR ${parseFloat(invoice.taxAmount).toFixed(2)}`, 360, y);
        y += 18;
        doc.fontSize(12).text(`Total Amount: INR ${parseFloat(invoice.totalAmount).toFixed(2)}`, 360, y);
        y += 18;
        doc.fontSize(10).text(`Balance Due: INR ${parseFloat(invoice.balanceDue).toFixed(2)}`, 360, y);

        doc.end();
        stream.on('finish', () => resolve(outputPath));
        stream.on('error', (err) => reject(err));
      } catch (err) {
        reject(err);
      }
    });
  }
}
