import { useEffect, useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { Plus, Trash2 } from 'lucide-react'
import { consultationAPI } from '@/api/consultation'
import { pharmacyAPI } from '@/api/pharmacy'
import { labAPI } from '@/api/lab'
import toast from 'react-hot-toast'

const emptyForm = (appointment) => ({
  symptomsObserved: appointment?.symptoms || '',
  diagnosis: '',
  doctorObservations: appointment?.notes || '',
  healthConditionNotes: '',
  followUpRecommendations: '',
  labTestRecommended: false,
  labName: '',
  labTestType: '',
  labTestReason: '',
  labTestPreference: 'INTERNAL',
  admissionRecommendation: 'OPD',
  severity: 'GOOD',
  followUpDate: '',
  followUpNotes: '',
})

const blankMedicine = () => ({
  id: Date.now() + Math.random(),
  medicineId: '',
  medicineName: '',
  dosage: '',
  frequency: '2 times/day',
  duration: '',
  instructions: '',
})

export const ConsultationModal = ({ isOpen, onClose, appointment, onComplete }) => {
  const [loading, setLoading] = useState(false)
  const [draftLoading, setDraftLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(false)
  const [medicines, setMedicines] = useState([])
  const [labCatalog, setLabCatalog] = useState([])
  const [form, setForm] = useState(emptyForm(appointment))
  const [prescriptionItems, setPrescriptionItems] = useState([])

  useEffect(() => {
    if (!isOpen || !appointment) return

    setForm(emptyForm(appointment))
    setPrescriptionItems([])
    setInitialLoading(true)

    Promise.allSettled([
      pharmacyAPI.getAll(0, 100),
      labAPI.getCatalog(),
      consultationAPI.getByAppointment(appointment.id),
    ]).then(([medicineResult, labCatalogResult, consultationResult]) => {
      if (medicineResult.status === 'fulfilled') {
        setMedicines(medicineResult.value.data?.content || [])
      }
      if (labCatalogResult.status === 'fulfilled') {
        const labs = labCatalogResult.value.data || []
        setLabCatalog(labs)
        setForm((prev) => ({ ...prev, labName: prev.labName || labs[0]?.labName || '' }))
      }
      if (consultationResult.status === 'fulfilled' && consultationResult.value?.data) {
        const draft = consultationResult.value.data
        setForm({
          symptomsObserved: draft.symptomsObserved || appointment.symptoms || '',
          diagnosis: draft.diagnosis || '',
          doctorObservations: draft.doctorObservations || appointment.notes || '',
          healthConditionNotes: draft.healthConditionNotes || '',
          followUpRecommendations: draft.followUpRecommendations || '',
          labTestRecommended: Boolean(draft.labTestRecommended),
          labName: draft.labName || '',
          labTestType: draft.labTestType || '',
          labTestReason: draft.labTestReason || '',
          labTestPreference: draft.labTestPreference || 'INTERNAL',
          admissionRecommendation: draft.admissionRecommendation || 'OPD',
          severity: draft.severity || 'GOOD',
          followUpDate: draft.followUpDate || '',
          followUpNotes: draft.followUpNotes || '',
        })
        setPrescriptionItems((draft.prescriptionItems || []).map((item) => ({
          id: item.id || Date.now() + Math.random(),
          medicineId: item.medicineId || '',
          medicineName: item.medicineName || '',
          dosage: item.dosage || '',
          frequency: item.frequency || '2 times/day',
          duration: item.duration || '',
          instructions: item.instructions || '',
        })))
      }
    }).finally(() => setInitialLoading(false))
  }, [isOpen, appointment])

  const updateField = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const updateMedicine = (id, field, value) => {
    setPrescriptionItems((prev) => prev.map((item) => {
      if (item.id !== id) return item
      const next = { ...item, [field]: value }
      if (field === 'medicineName') {
        const selected = medicines.find((medicine) => medicine.name === value)
        next.medicineId = selected?.id || ''
      }
      return next
    }))
  }

  const buildPayload = (complete) => ({
    appointmentId: appointment.id,
    complete,
    symptomsObserved: form.symptomsObserved,
    diagnosis: form.diagnosis,
    doctorObservations: form.doctorObservations,
    healthConditionNotes: form.healthConditionNotes,
    followUpRecommendations: form.followUpRecommendations,
    prescriptionItems: prescriptionItems.map((item) => ({
      medicineId: item.medicineId ? Number(item.medicineId) : null,
      medicineName: item.medicineName,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
      instructions: item.instructions,
    })),
    labTestRecommended: form.labTestRecommended,
    labName: form.labName,
    labTestType: form.labTestType,
    labTestReason: form.labTestReason,
    labTestPreference: form.labTestPreference,
    admissionRecommendation: form.admissionRecommendation,
    severity: form.severity,
    followUpDate: form.followUpDate || null,
    followUpNotes: form.followUpNotes,
  })

  const validateCompletion = () => {
    if (!form.diagnosis.trim()) {
      toast.error('Diagnosis is required')
      return false
    }
    if (form.labTestRecommended && (!form.labTestType.trim() || !form.labTestReason.trim())) {
      toast.error('Test type and reason are required for lab recommendations')
      return false
    }
    if (prescriptionItems.some((item) => !item.medicineName.trim() || !item.dosage.trim() || !item.frequency.trim() || !item.duration.trim())) {
      toast.error('Each medicine needs name, dosage, frequency, and duration')
      return false
    }
    return true
  }

  const selectedLab = labCatalog.find((lab) => lab.labName === form.labName) || labCatalog[0]
  const selectedLabTests = form.labTestType
    ? form.labTestType.split(',').map((test) => test.trim()).filter(Boolean)
    : []

  const updateSelectedLabTests = (event) => {
    const selected = Array.from(event.target.selectedOptions).map((option) => option.value)
    setForm((prev) => ({ ...prev, labTestType: selected.join(', ') }))
  }

  const saveDraft = async () => {
    setDraftLoading(true)
    try {
      await consultationAPI.create(buildPayload(false))
      toast.success('Consultation draft saved')
    } catch (err) {
      toast.error(err.message || 'Failed to save draft')
    } finally {
      setDraftLoading(false)
    }
  }

  const completeConsultation = async () => {
    if (!validateCompletion()) return
    setLoading(true)
    try {
      await consultationAPI.create(buildPayload(true))
      toast.success('Consultation completed successfully')
      onComplete()
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to complete consultation')
    } finally {
      setLoading(false)
    }
  }

  if (!appointment) return null

  const detailRows = [
    ['Name', appointment.patientName],
    ['Hospital ID', appointment.patientCode],
    ['Age', appointment.patientAge],
    ['Gender', appointment.patientGender],
    ['Blood Group', appointment.patientBloodGroup],
    ['Appointment Time', appointment.appointmentDateTime ? new Date(appointment.appointmentDateTime).toLocaleString() : null],
    ['Allergies', appointment.patientAllergies || 'None recorded'],
    ['Existing Diseases', appointment.patientExistingDiseases || 'None recorded'],
  ]

  const vitals = [
    ['BP', appointment.bloodPressure],
    ['Height', appointment.height ? `${appointment.height} cm` : null],
    ['Weight', appointment.weight ? `${appointment.weight} kg` : null],
    ['O2 Level', appointment.oxygenLevel ? `${appointment.oxygenLevel}%` : null],
    ['Pulse Rate', appointment.pulseRate ? `${appointment.pulseRate}/min` : null],
    ['Temperature', appointment.temperature ? `${appointment.temperature} F` : null],
  ]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Doctor Consultation"
      size="4xl"
      footer={
        <div className="flex flex-wrap justify-end gap-3 w-full">
          <button className="btn-secondary" onClick={onClose} disabled={loading || draftLoading}>Cancel</button>
          <button className="btn-secondary" onClick={saveDraft} disabled={loading || draftLoading}>
            {draftLoading ? 'Saving...' : 'Save Draft'}
          </button>
          <button className="btn-primary" onClick={completeConsultation} disabled={loading || draftLoading}>
            {loading ? 'Completing...' : 'Complete Consultation'}
          </button>
        </div>
      }
    >
      <div className="space-y-7 max-h-[72vh] overflow-y-auto pr-2">
        {initialLoading && (
          <div className="rounded-md border border-blue-100 bg-blue-50 px-3 py-2 text-sm text-blue-700">
            Loading saved consultation details...
          </div>
        )}

        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-200 pb-2">Patient Details</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {detailRows.map(([label, value]) => (
              <div key={label}>
                <span className="block text-xs text-slate-500">{label}</span>
                <span className="font-medium text-slate-900">{value || 'N/A'}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 text-sm">
            <span className="block text-xs text-slate-500">Previous Medical History</span>
            <p className="font-medium text-slate-900">{appointment.patientPreviousMedicalHistory || 'No previous history recorded'}</p>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-200 pb-2">Nurse-Recorded Vitals</h3>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm">
            {vitals.map(([label, value]) => (
              <div key={label}>
                <span className="block text-xs text-slate-500">{label}</span>
                <span className="font-medium text-slate-900">{value || 'Not recorded'}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-200 pb-2">Doctor Consultation Notes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ['symptomsObserved', 'Symptoms Observed', "Patient's symptoms..."],
              ['diagnosis', 'Diagnosis *', 'Final diagnosis...'],
              ['doctorObservations', 'Doctor Observations', 'Clinical observations...'],
              ['healthConditionNotes', 'Health Condition Notes', 'Current condition notes...'],
            ].map(([name, label, placeholder]) => (
              <div key={name}>
                <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
                <textarea name={name} value={form[name]} onChange={updateField} rows={3} className="input-field text-sm" placeholder={placeholder} />
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Follow-up Recommendations</label>
              <textarea
                name="followUpRecommendations"
                value={form.followUpRecommendations}
                onChange={updateField}
                rows={3}
                className="input-field text-sm"
                placeholder="Lifestyle advice, warning signs, monitoring instructions..."
              />
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
            <h3 className="text-sm font-bold text-slate-800">Prescription</h3>
            <button className="text-xs flex items-center gap-1 text-primary-600 hover:text-primary-700 font-medium" onClick={() => setPrescriptionItems((prev) => [...prev, blankMedicine()])}>
              <Plus size={14} /> Add Medicine
            </button>
          </div>

          {prescriptionItems.length === 0 ? (
            <div className="text-center py-6 bg-slate-50 border border-dashed border-slate-300 rounded-lg text-slate-500 text-sm">
              No medicines added to prescription.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th><th></th></tr>
                </thead>
                <tbody>
                  {prescriptionItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <input list="medicines-list" value={item.medicineName} onChange={(e) => updateMedicine(item.id, 'medicineName', e.target.value)} className="input-field text-sm py-1.5" placeholder="Paracetamol" />
                      </td>
                      <td><input value={item.dosage} onChange={(e) => updateMedicine(item.id, 'dosage', e.target.value)} className="input-field text-sm py-1.5" placeholder="500mg" /></td>
                      <td>
                        <select value={item.frequency} onChange={(e) => updateMedicine(item.id, 'frequency', e.target.value)} className="input-field text-sm py-1.5">
                          <option>1 time/day</option>
                          <option>2 times/day</option>
                          <option>3 times/day</option>
                          <option>Every 4 hours</option>
                          <option>As needed</option>
                        </select>
                      </td>
                      <td><input value={item.duration} onChange={(e) => updateMedicine(item.id, 'duration', e.target.value)} className="input-field text-sm py-1.5" placeholder="5 days" /></td>
                      <td><input value={item.instructions} onChange={(e) => updateMedicine(item.id, 'instructions', e.target.value)} className="input-field text-sm py-1.5" placeholder="After meals" /></td>
                      <td>
                        <button onClick={() => setPrescriptionItems((prev) => prev.filter((medicine) => medicine.id !== item.id))} className="text-slate-400 hover:text-red-500" aria-label="Remove medicine">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <datalist id="medicines-list">
                {medicines.map((medicine) => <option key={medicine.id} value={medicine.name} />)}
              </datalist>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <input type="checkbox" name="labTestRecommended" checked={form.labTestRecommended} onChange={updateField} className="w-4 h-4 text-primary-600 rounded" />
              Recommend Lab Test
            </h3>
            {form.labTestRecommended && (
              <div className="space-y-3">
                <select
                  name="labName"
                  value={form.labName || selectedLab?.labName || ''}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, labName: event.target.value, labTestType: '' }))
                  }}
                  className="input-field text-sm"
                >
                  {labCatalog.map((lab) => (
                    <option key={lab.labName} value={lab.labName}>{lab.labName}</option>
                  ))}
                </select>
                <select
                  multiple
                  value={selectedLabTests}
                  onChange={updateSelectedLabTests}
                  className="input-field text-sm min-h-32"
                >
                  {(selectedLab?.tests || []).map((test) => (
                    <option key={test} value={test}>{test}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500">Hold Ctrl/Command to select multiple lab tests.</p>
                <input name="labTestReason" value={form.labTestReason} onChange={updateField} className="input-field text-sm" placeholder="Reason for test" />
                <select name="labTestPreference" value={form.labTestPreference} onChange={updateField} className="input-field text-sm">
                  <option value="INTERNAL">Internal Lab</option>
                  <option value="EXTERNAL">External Lab</option>
                </select>
              </div>
            )}
          </section>

          <div className="space-y-6">
            <section>
              <h3 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-200 pb-2">Admission / Day Care</h3>
              <div className="grid grid-cols-2 gap-4">
                <select name="admissionRecommendation" value={form.admissionRecommendation} onChange={updateField} className="input-field text-sm">
                  <option value="OPD">OPD Only</option>
                  <option value="DAY_CARE">Day Care</option>
                  <option value="ADMISSION">Admission</option>
                </select>
                <select name="severity" value={form.severity} onChange={updateField} className="input-field text-sm">
                  <option value="EXCELLENT">Excellent</option>
                  <option value="GOOD">Good</option>
                  <option value="AVERAGE">Average</option>
                  <option value="POOR">Poor</option>
                  <option value="SEVERE">Severe</option>
                </select>
              </div>
            </section>

            <section>
              <h3 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-200 pb-2">Follow-up</h3>
              <div className="grid grid-cols-2 gap-4">
                <input type="date" name="followUpDate" value={form.followUpDate} onChange={updateField} min={new Date().toISOString().split('T')[0]} className="input-field text-sm" />
                <input name="followUpNotes" value={form.followUpNotes} onChange={updateField} className="input-field text-sm" placeholder="Follow-up notes" />
              </div>
            </section>
          </div>
        </div>
      </div>
    </Modal>
  )
}
