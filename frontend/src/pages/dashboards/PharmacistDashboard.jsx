import { useEffect, useState, useMemo } from 'react'
import { Package, ShoppingCart, Search, Plus, Printer } from 'lucide-react'
import { pharmacyAPI } from '@/api/pharmacy'
import { prescriptionAPI } from '@/api/prescription'
import { billingAPI } from '@/api/billing'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Pagination } from '@/components/common/Pagination'
import { PageHeader } from '@/components/common/PageHeader'
import { Modal } from '@/components/common/Modal'
import { BillReceipt } from '@/components/common/BillReceipt'
import toast from 'react-hot-toast'

const TABS = [
  { key: 'inventory', label: 'Inventory', icon: Package },
  { key: 'pos', label: 'Point of Sale', icon: ShoppingCart },
]

export const PharmacistDashboard = () => {
  const [activeTab, setActiveTab] = useState('inventory')

  // ─── Inventory State ───
  const [medicines, setMedicines] = useState([])
  const [medLoading, setMedLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', genericName: '', manufacturer: '', stock: '', price: '', category: '', description: '', prescriptionRequired: true })
  const [addLoading, setAddLoading] = useState(false)

  // ─── POS State ───
  const [posPatientId, setPosPatientId] = useState('')
  const [prescriptions, setPrescriptions] = useState([])
  const [posLoading, setPosLoading] = useState(false)
  const [cart, setCart] = useState([]) // { medicineId, medicineName, price, maxStock, quantity }
  const [dispensing, setDispensing] = useState(false)
  const [generatedBill, setGeneratedBill] = useState(null)

  // ─── Inventory Logic ───
  useEffect(() => {
    const fetchMeds = async () => {
      try {
        setMedLoading(true)
        const res = searchTerm
          ? await pharmacyAPI.search(searchTerm, page, 10)
          : await pharmacyAPI.getAll(page, 10)
        setMedicines(res?.data?.content || [])
        setTotalPages(res?.data?.totalPages || 0)
      } catch (err) {
        console.error(err)
      } finally {
        setMedLoading(false)
      }
    }
    const timer = setTimeout(fetchMeds, 300)
    return () => clearTimeout(timer)
  }, [page, searchTerm])

  const handleAddMedicine = async () => {
    if (!addForm.name || !addForm.stock || !addForm.price) {
      toast.error('Name, stock, and price are required')
      return
    }
    setAddLoading(true)
    try {
      await pharmacyAPI.create({
        ...addForm,
        stock: parseInt(addForm.stock),
        price: parseFloat(addForm.price),
      })
      toast.success('Medicine added successfully')
      setShowAddModal(false)
      setAddForm({ name: '', genericName: '', manufacturer: '', stock: '', price: '', category: '', description: '', prescriptionRequired: true })
      setSearchTerm('')
      setPage(0)
    } catch (err) {
      toast.error(err.message || 'Failed to add medicine')
    } finally {
      setAddLoading(false)
    }
  }

  // ─── POS Logic ───
  const handleLoadPrescription = async () => {
    if (!posPatientId) { toast.error('Enter a Patient ID'); return }
    setPosLoading(true)
    try {
      const res = await prescriptionAPI.getByPatient(posPatientId)
      const rxList = res?.data || []
      setPrescriptions(rxList)

      // Build cart from prescription items
      const cartItems = []
      const seenMeds = new Set()
      for (const rx of rxList) {
        for (const item of (rx.items || [])) {
          const key = item.medicineName
          if (seenMeds.has(key)) continue
          seenMeds.add(key)
          // Try to find medicine in inventory by name
          let medicineId = item.medicineId || null
          let price = 0
          let maxStock = 0
          if (medicineId) {
            try {
              const medRes = await pharmacyAPI.getById(medicineId)
              price = medRes?.data?.price || 0
              maxStock = medRes?.data?.stock || 0
            } catch { /* ignore */ }
          }
          cartItems.push({
            medicineId,
            medicineName: item.medicineName,
            dosage: item.dosage || '',
            price,
            maxStock,
            quantity: 1,
          })
        }
      }
      setCart(cartItems)
      if (rxList.length === 0) toast('No prescriptions found for this patient', { icon: 'ℹ️' })
    } catch (err) {
      if (err.response?.status === 404) {
        toast.error('Patient not found. Please check the patient code.')
      } else {
        toast.error(err.response?.data?.message || err.message || 'Failed to load prescriptions')
      }
    } finally {
      setPosLoading(false)
    }
  }

  const updateCartQty = (idx, qty) => {
    setCart(prev => prev.map((item, i) => i === idx ? { ...item, quantity: Math.max(0, Math.min(qty, item.maxStock || 999)) } : item))
  }

  const removeFromCart = (idx) => {
    setCart(prev => prev.filter((_, i) => i !== idx))
  }

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }, [cart])

  const handleDispenseAndBill = async () => {
    const validItems = cart.filter(c => c.quantity > 0 && c.medicineId)
    if (validItems.length === 0) {
      toast.error('No valid items in cart to dispense')
      return
    }
    setDispensing(true)
    try {
      // 1. Dispense batch (deduct stock)
      await pharmacyAPI.dispenseBatch({
        patientId: parseInt(posPatientId),
        items: validItems.map(c => ({ medicineId: c.medicineId, quantity: c.quantity })),
      })

      // 2. Generate bill
      const billRes = await billingAPI.generate({
        patientId: parseInt(posPatientId),
        medicineCharges: cartTotal,
        description: 'Pharmacy Bill — Prescription Medicines',
      })

      const bill = billRes?.data || null
      setGeneratedBill({
        ...bill,
        items: validItems,
        patientId: posPatientId,
      })

      toast.success('Medicines dispensed and bill generated!')
      setCart([])
      setPrescriptions([])
    } catch (err) {
      toast.error(err.message || 'Failed to dispense')
    } finally {
      setDispensing(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Pharmacy" subtitle="Manage inventory and dispense prescriptions" />

      {/* Tab Switcher */}
      <div className="panel flex w-fit gap-1 bg-slate-50 p-1">
        {TABS.map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                isActive ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* ─── Inventory Tab ─── */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search medicines..."
                className="input-field pl-9"
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setPage(0) }}
              />
            </div>
            <button className="btn-primary flex items-center gap-1.5" onClick={() => setShowAddModal(true)}>
              <Plus size={15} />
              Add Medicine
            </button>
          </div>

          <div className="panel">
            {medLoading ? <div className="py-8"><LoadingSpinner /></div> : (
              <>
                {medicines.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="table">
                        <thead>
                          <tr><th>Name</th><th>Generic Name</th><th>Category</th><th>Stock</th><th>Price (₹)</th><th>Manufacturer</th></tr>
                        </thead>
                        <tbody>
                          {medicines.map(m => (
                            <tr key={m.id}>
                              <td className="font-medium text-slate-900">{m.name}</td>
                              <td className="text-slate-500">{m.genericName || '—'}</td>
                              <td>{m.category || '—'}</td>
                              <td>
                                <span className={`font-medium ${m.stock < 50 ? 'text-red-600' : 'text-emerald-600'}`}>
                                  {m.stock}
                                </span>
                              </td>
                              <td>₹{m.price}</td>
                              <td className="text-slate-500">{m.manufacturer || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
                  </>
                ) : <p className="text-center text-slate-500 py-8 text-sm">No medicines found</p>}
              </>
            )}
          </div>
        </div>
      )}

      {/* ─── POS Tab ─── */}
      {activeTab === 'pos' && (
        <div className="space-y-4">
          {/* Patient Lookup */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Load Patient Prescription</h3>
            <div className="flex items-end gap-3">
              <div className="w-48">
                <label className="block text-xs font-medium text-slate-600 mb-1">Patient ID</label>
                <input
                  type="number"
                  min="1"
                  value={posPatientId}
                  onChange={e => setPosPatientId(e.target.value)}
                  className="input-field"
                  placeholder="Enter ID"
                />
              </div>
              <button className="btn-primary" onClick={handleLoadPrescription} disabled={posLoading}>
                {posLoading ? 'Loading...' : 'Load Prescription'}
              </button>
            </div>
          </div>

          {/* Cart */}
          {cart.length > 0 && (
            <div className="panel">
              <div className="panel-header">
                <h3 className="text-sm font-semibold text-slate-900">Prescription Cart</h3>
                <span className="text-xs text-slate-500">{cart.length} item(s)</span>
              </div>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr><th>Medicine</th><th>Dosage</th><th>Price (₹)</th><th>Stock</th><th>Qty</th><th>Subtotal</th><th></th></tr>
                  </thead>
                  <tbody>
                    {cart.map((item, idx) => (
                      <tr key={idx}>
                        <td className="font-medium text-slate-900">{item.medicineName}</td>
                        <td className="text-slate-500">{item.dosage || '—'}</td>
                        <td>₹{item.price}</td>
                        <td>
                          <span className={item.maxStock < 10 ? 'text-red-600 font-medium' : 'text-slate-600'}>
                            {item.maxStock}
                          </span>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max={item.maxStock || 999}
                            value={item.quantity}
                            onChange={e => updateCartQty(idx, parseInt(e.target.value) || 0)}
                            className="input-field w-20 text-center"
                          />
                        </td>
                        <td className="font-medium text-slate-900">₹{(item.price * item.quantity).toFixed(2)}</td>
                        <td>
                          <button className="text-red-500 hover:text-red-700 text-xs font-medium" onClick={() => removeFromCart(idx)}>Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-200">
                      <td colSpan={5} className="text-right font-semibold text-slate-900">Total</td>
                      <td className="font-bold text-lg text-blue-700">₹{cartTotal.toFixed(2)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="px-5 py-4 border-t border-slate-100 flex justify-end">
                <button
                  className="btn-primary flex items-center gap-1.5"
                  onClick={handleDispenseAndBill}
                  disabled={dispensing || cartTotal <= 0}
                >
                  {dispensing ? 'Processing...' : 'Dispense & Generate Bill'}
                </button>
              </div>
            </div>
          )}

          {/* Prescriptions Info */}
          {prescriptions.length > 0 && (
            <div className="card">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Prescription Details</h3>
              <div className="space-y-3">
                {prescriptions.map(rx => (
                  <div key={rx.id} className="border border-slate-100 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-slate-900">Rx #{rx.id} — Dr. {rx.doctorName}</span>
                      <span className="text-xs text-slate-400">{rx.createdAt ? new Date(rx.createdAt).toLocaleDateString() : ''}</span>
                    </div>
                    <p className="text-xs text-slate-600 mb-1"><strong>Diagnosis:</strong> {rx.diagnosis}</p>
                    {rx.notes && <p className="text-xs text-slate-500"><strong>Notes:</strong> {rx.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bill Receipt */}
          {generatedBill && (
            <BillReceipt
              bill={generatedBill}
              onClose={() => setGeneratedBill(null)}
            />
          )}
        </div>
      )}

      {/* Add Medicine Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Medicine"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setShowAddModal(false)}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleAddMedicine} disabled={addLoading}>
              {addLoading ? 'Adding...' : 'Add Medicine'}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Medicine Name *</label>
            <input type="text" value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} className="input-field" placeholder="e.g. Paracetamol" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Generic Name</label>
            <input type="text" value={addForm.genericName} onChange={e => setAddForm(f => ({ ...f, genericName: e.target.value }))} className="input-field" placeholder="e.g. Acetaminophen" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Manufacturer</label>
            <input type="text" value={addForm.manufacturer} onChange={e => setAddForm(f => ({ ...f, manufacturer: e.target.value }))} className="input-field" placeholder="e.g. Generic Pharma" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Stock *</label>
            <input type="number" min="0" value={addForm.stock} onChange={e => setAddForm(f => ({ ...f, stock: e.target.value }))} className="input-field" placeholder="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Price (₹) *</label>
            <input type="number" min="0" step="0.01" value={addForm.price} onChange={e => setAddForm(f => ({ ...f, price: e.target.value }))} className="input-field" placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <input type="text" value={addForm.category} onChange={e => setAddForm(f => ({ ...f, category: e.target.value }))} className="input-field" placeholder="e.g. Antibiotic" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <input type="text" value={addForm.description} onChange={e => setAddForm(f => ({ ...f, description: e.target.value }))} className="input-field" placeholder="Optional description" />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input type="checkbox" checked={addForm.prescriptionRequired} onChange={e => setAddForm(f => ({ ...f, prescriptionRequired: e.target.checked }))} id="rx-req" className="rounded border-slate-300" />
            <label htmlFor="rx-req" className="text-sm text-slate-700">Prescription Required</label>
          </div>
        </div>
      </Modal>
    </div>
  )
}
