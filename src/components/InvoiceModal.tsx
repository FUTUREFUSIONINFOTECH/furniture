import React from 'react';
import { Printer, X } from 'lucide-react';
import { Order } from '../types';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  const isWholesale = order.orderType === 'distributor';

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-50">
          <div>
            <h3 className="text-base font-bold text-stone-900">
              {isWholesale ? 'Wholesale Tax Invoice (B2B)' : 'Retail Tax Invoice (B2C)'}
            </h3>
            <p className="text-xs text-stone-500 font-mono">
              {order.orderNumber} · Issued {order.createdAt}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-200 cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-stone-200">
            <div>
              <div className="text-xs font-semibold text-stone-400 mb-1">MANUFACTURER</div>
              <div className="font-bold text-stone-900">TimberCraft Industries Pvt. Ltd.</div>
              <div className="text-xs text-stone-600">Plot 44, SIDCO Industrial Estate, Coimbatore 641021</div>
              <div className="text-xs font-mono text-stone-600 mt-1">GSTIN: 33AAACT9921L1Z4</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-stone-400 mb-1">
                {isWholesale ? 'BILLED TO DISTRIBUTOR' : 'BILLED TO CUSTOMER'}
              </div>
              <div className="font-bold text-stone-900">{order.accountName}</div>
              <div className="text-xs text-stone-600">{order.deliveryAddress}</div>
              {order.gstNumber && (
                <div className="text-xs font-mono text-stone-600 mt-1">
                  GSTIN: {order.gstNumber}
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-xs text-stone-500">
                  <th className="py-2 font-medium">SKU / Item</th>
                  <th className="py-2 font-medium">Finish</th>
                  <th className="py-2 font-medium text-right">Qty</th>
                  <th className="py-2 font-medium text-right">Unit Rate</th>
                  <th className="py-2 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-stone-900">{item.productName}</div>
                      <div className="text-xs font-mono text-stone-500">{item.sku}</div>
                    </td>
                    <td className="py-2.5 text-xs text-stone-600">
                      {item.color} · {item.finish}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">{item.quantity}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      ₹{item.unitPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums font-medium text-stone-900">
                      ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-4 pt-4 border-t border-stone-200">
            <div className="text-xs text-stone-600 space-y-1">
              <div>
                Payment Mode: <span className="font-semibold text-stone-900">{order.paymentMethod}</span>
              </div>
              <div>
                Payment Status: <span className="font-semibold text-stone-900">{order.paymentStatus}</span>
              </div>
              <div>
                Fulfillment Stage: <span className="font-semibold text-stone-900">{order.stage}</span>
              </div>
              {order.trackingNumber && (
                <div className="font-mono">Tracking: {order.trackingNumber}</div>
              )}
            </div>

            <div className="w-full sm:w-64 space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">₹{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Wholesale / Member Discount</span>
                  <span className="font-mono tabular-nums">
                    -₹{order.discountAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>GST (18%)</span>
                <span className="font-mono tabular-nums">₹{order.gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Logistics & Freight</span>
                <span className="font-mono tabular-nums">
                  {order.deliveryCharge === 0 ? 'Free' : `₹${order.deliveryCharge.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t border-stone-200">
                <span>Invoice Total</span>
                <span className="font-mono tabular-nums">₹{order.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-600">
                <span>Paid Amount</span>
                <span className="font-mono tabular-nums">₹{order.paidAmount.toLocaleString('en-IN')}</span>
              </div>
              {order.totalAmount - order.paidAmount > 0 && (
                <div className="flex justify-between text-xs font-semibold text-amber-700">
                  <span>Balance Due</span>
                  <span className="font-mono tabular-nums">
                    ₹{(order.totalAmount - order.paidAmount).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
