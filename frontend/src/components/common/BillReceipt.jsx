import { Printer, X } from 'lucide-react'

export const BillReceipt = ({ bill, onClose }) => {
  if (!bill) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <>
      <div className="card border-2 border-blue-100" id="bill-receipt">
        <div className="flex items-center justify-between mb-4 no-print">
          <h3 className="text-sm font-semibold text-slate-900">Bill Receipt</h3>
          <div className="flex gap-2">
            <button className="btn-primary flex items-center gap-1.5 text-xs py-1.5" onClick={handlePrint}>
              <Printer size={14} />
              Print
            </button>
            <button className="btn-secondary text-xs py-1.5 px-2" onClick={onClose}>
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Receipt Content */}
        <div className="print-content">
          {/* Header */}
          <div className="text-center border-b border-slate-200 pb-4 mb-4">
            <h1 className="text-lg font-bold text-slate-900">Sanjeevani Hospital</h1>
            <p className="text-xs text-slate-500">Enterprise Hospital Management System</p>
            <p className="text-xs text-slate-400 mt-1">Tax Invoice / Bill Receipt</p>
          </div>

          {/* Bill Info */}
          <div className="grid grid-cols-2 gap-3 text-xs mb-4">
            <div>
              <span className="text-slate-500">Bill #:</span>
              <span className="ml-1 font-medium text-slate-900">{bill.id || '—'}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500">Date:</span>
              <span className="ml-1 font-medium text-slate-900">{bill.createdAt ? new Date(bill.createdAt).toLocaleString() : new Date().toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-500">Patient ID:</span>
              <span className="ml-1 font-medium text-slate-900">{bill.patientId}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500">Patient:</span>
              <span className="ml-1 font-medium text-slate-900">{bill.patientName || '—'}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500">Description:</span>
              <span className="ml-1 font-medium text-slate-900">{bill.description || 'Pharmacy Bill'}</span>
            </div>
          </div>

          {/* Items Table */}
          {bill.items && bill.items.length > 0 && (
            <div className="border border-slate-200 rounded-lg overflow-hidden mb-4">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">#</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">Medicine</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-700">Price</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-700">Qty</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-700">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {bill.items.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2 font-medium text-slate-900">{item.medicineName}</td>
                      <td className="px-3 py-2 text-right text-slate-600">₹{item.price?.toFixed(2)}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{item.quantity}</td>
                      <td className="px-3 py-2 text-right font-medium text-slate-900">₹{(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Totals */}
          <div className="border-t-2 border-slate-300 pt-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-900">Total Amount</span>
              <span className="text-lg font-bold text-blue-700">
                ₹{bill.totalAmount?.toFixed?.(2) || bill.medicineCharges?.toFixed?.(2) || '0.00'}
              </span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-xs text-slate-500">Status</span>
              <span className={`text-xs font-medium ${bill.status === 'PAID' ? 'text-emerald-600' : 'text-amber-600'}`}>
                {bill.status || 'PENDING'}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 pt-4 border-t border-slate-100">
            <p className="text-[10px] text-slate-400">This is a computer-generated receipt and does not require a signature.</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Sanjeevani Hospital Management System</p>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #bill-receipt, #bill-receipt * { visibility: visible; }
          #bill-receipt { position: absolute; top: 0; left: 0; width: 100%; border: none !important; box-shadow: none !important; }
          .no-print { display: none !important; }
        }
      `}</style>
    </>
  )
}
