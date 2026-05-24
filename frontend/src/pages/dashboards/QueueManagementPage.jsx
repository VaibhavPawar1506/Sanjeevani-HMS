import { useState, useEffect, useMemo } from 'react'
import { Calendar, Users, ArrowRightCircle, AlertCircle, RefreshCw, PlusCircle, CheckCircle, Loader, Activity } from 'lucide-react'
import { queueAPI } from '@/api/queue'
import { doctorAPI } from '@/api/doctor'
import { useAuthStore } from '@/store/authStore'
import { connectRealtime } from '@/api/realtime'
import { patientAPI } from '@/api/patient'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Modal } from '@/components/common/Modal'
import toast from 'react-hot-toast'

const unwrapApiData = (response) => response?.data ?? response

export const QueueManagementPage = () => {
  const { user, token } = useAuthStore()
  const [doctors, setDoctors] = useState([])
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  
  const [session, setSession] = useState(null)
  const [tokens, setTokens] = useState([])
  const [loading, setLoading] = useState(false)
  
  const [patients, setPatients] = useState([])
  const [issueModalOpen, setIssueModalOpen] = useState(false)
  const [isQuickAdd, setIsQuickAdd] = useState(false)
  const [issueForm, setIssueForm] = useState({ patientId: '', type: 'WALK_IN', fullName: '', gender: 'MALE', age: '' })
  const [issueLoading, setIssueLoading] = useState(false)

  // Fetch patients
  const fetchPatients = async () => {
    try {
      const res = await patientAPI.getAll(0, 100)
      setPatients(res?.data?.content || [])
    } catch (err) {
      console.error("Failed to load patients", err)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [])
  
  // Fetch doctors for the dropdown
  useEffect(() => {
    doctorAPI.getAll(0, 100).then(res => {
      setDoctors(res?.data?.content || [])
    }).catch(err => console.error("Failed to load doctors", err))
  }, [])

  // Fetch session and tokens when doctor or date changes
  const fetchQueueData = async () => {
    if (!selectedDoctor || !selectedDate) return
    
    setLoading(true)
    try {
      const sessionRes = await queueAPI.getSession(selectedDoctor, selectedDate)
      const sessionData = unwrapApiData(sessionRes)
      setSession(sessionData)
      
      if (sessionData?.id) {
        const tokensRes = await queueAPI.getSessionTokens(sessionData.id)
        const tokenData = unwrapApiData(tokensRes)
        setTokens(Array.isArray(tokenData) ? tokenData : [])
      } else {
        setTokens([])
      }
      return sessionData // Return session data for immediate use
    } catch (err) {
      console.error(err)
      // Session probably doesn't exist yet for this date, which is fine
      setSession(null)
      setTokens([])
      return null
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQueueData()
  }, [selectedDoctor, selectedDate])

  // WebSocket Subscription for Real-time updates
  useEffect(() => {
    if (!session?.id || !user?.id) return

    const disconnect = connectRealtime({
      token,
      userId: user.id,
      extraSubscriptions: [`/topic/queue.${session.id}`],
      onMessage: (msg, dest) => {
        if (dest === `/topic/queue.${session.id}`) {
          // If we receive an update signal, refetch the queue tokens
          fetchQueueData()
        }
      }
    })

    return () => disconnect()
  }, [session?.id, user?.id])

  const handleCreateSession = async () => {
    if (!selectedDoctor || !selectedDate) return
    const doc = doctors.find(d => d.id.toString() === selectedDoctor.toString())
    if (!doc) return
    
    try {
      const deptId = doc.departmentId
      if (!deptId) {
        toast.error("This doctor is not assigned to any department. Cannot create session.")
        return
      }
      await queueAPI.createSession(selectedDoctor, deptId, selectedDate, 20, 10)
      toast.success("Session created successfully")
      fetchQueueData()
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create session")
    }
  }

  const handleIssueToken = async () => {
    if (!isQuickAdd && !issueForm.patientId) {
      toast.error('Please select a patient')
      return
    }
    if (isQuickAdd && !issueForm.fullName) {
      toast.error('Please enter patient name')
      return
    }

    setIssueLoading(true)
    try {
      let currentSession = session;
      
      // Auto-create session if it doesn't exist
      if (!currentSession?.id) {
        if (!selectedDoctor || !selectedDate) {
          toast.error('Please select a doctor and date first')
          setIssueLoading(false)
          return
        }
        
        const doc = doctors.find(d => d.id.toString() === selectedDoctor.toString())
        if (!doc || !doc.departmentId) {
          toast.error('Doctor information incomplete. Cannot create session.')
          setIssueLoading(false)
          return
        }
        
        const loadingToast = toast.loading('Creating queue session...')
        try {
          await queueAPI.createSession(selectedDoctor, doc.departmentId, selectedDate, 20, 10)
          currentSession = await fetchQueueData() // Refresh to get the new session
          toast.dismiss(loadingToast)
          
          if (!currentSession?.id) {
            toast.error('Failed to create queue session')
            setIssueLoading(false)
            return
          }
          
          toast.success('Queue session created')
        } catch (err) {
          toast.dismiss(loadingToast)
          toast.error(err?.response?.data?.message || 'Failed to create session')
          setIssueLoading(false)
          return
        }
      }

      let patientId = issueForm.patientId;

      // Handle Quick Registration if needed
      if (isQuickAdd) {
        const regRes = await patientAPI.quickRegister({
          fullName: issueForm.fullName,
          gender: issueForm.gender,
          age: issueForm.age ? parseInt(issueForm.age) : null
        });
        const registeredPatient = unwrapApiData(regRes)
        patientId = registeredPatient?.id
      }

      if (!patientId) {
        toast.error('Could not identify the patient for this queue token')
        return
      }

      await queueAPI.issueToken({
        sessionId: currentSession.id,
        patientId: patientId,
        type: issueForm.type
      })
      toast.success('Patient added to queue')
      setIssueModalOpen(false)
      setIsQuickAdd(false)
      setIssueForm({ patientId: '', type: 'WALK_IN', fullName: '', gender: 'MALE', age: '' })
      fetchQueueData()
      fetchPatients() // Refresh patient list for next time
    } catch (err) {
      toast.error(err.message || 'Failed to add to queue')
    } finally {
      setIssueLoading(false)
    }
  }

  const handleCheckIn = async (tokenId) => {
    try {
      await queueAPI.checkIn(tokenId)
      toast.success("Patient checked in")
    } catch (err) { toast.error("Check-in failed") }
  }

  const handlePromote = async (tokenId) => {
    try {
      await queueAPI.promoteWalkIn(session.id, tokenId)
      toast.success("Walk-in promoted successfully")
    } catch (err) { toast.error(err?.response?.data?.message || "Promotion failed") }
  }

  const handleNoShow = async (tokenId) => {
    try {
      await queueAPI.markNoShow(tokenId)
      toast.success("Marked as No-Show")
    } catch (err) { toast.error("Action failed") }
  }

  const handleGracePeriod = async (tokenId) => {
    try {
      await queueAPI.grantGracePeriod(tokenId)
      toast.success("15 min grace period granted")
    } catch (err) { toast.error("Action failed") }
  }

  const handleBump = async (tokenId) => {
    try {
      await queueAPI.bumpToEndOfQueue(tokenId)
      toast.success("Patient bumped to end of queue")
    } catch (err) { toast.error("Action failed") }
  }

  // Derive Dual-Lane Queues
  const onlineQueue = useMemo(() => tokens.filter(t => t.type === 'ONLINE'), [tokens])
  const walkinQueue = useMemo(() => tokens.filter(t => t.type === 'WALK_IN'), [tokens])
  
  const currentToken = useMemo(() => tokens.find(t => t.status === 'IN_PROGRESS'), [tokens])

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Live Hospital Queue" 
        subtitle="Monitor and manage patient flow across dual-lane digital queues."
      />

      {/* Modern Control Panel */}
      <div className="glass-card p-6 shadow-xl shadow-blue-500/5 flex flex-col md:flex-row items-end gap-4 border border-white/40">
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-tighter">Attending Doctor</label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select 
              className="input-field pl-10 h-11 bg-white/50 border-slate-200 focus:ring-4 focus:ring-blue-500/10"
              value={selectedDoctor}
              onChange={e => setSelectedDoctor(e.target.value)}
            >
              <option value="">-- Choose Doctor to View Queue --</option>
              {doctors.map(d => (
                <option key={d.id} value={d.id}>Dr. {d.user?.fullName} ({d.specialization})</option>
              ))}
            </select>
          </div>
        </div>
        <div className="w-full md:w-48">
          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-tighter">Schedule Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="date" 
              className="input-field pl-10 h-11 bg-white/50 border-slate-200"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
            />
          </div>
        </div>
        <button 
          className="btn-secondary h-11 px-4 border-slate-200 hover:bg-white shadow-sm" 
          onClick={fetchQueueData} 
          disabled={loading}
        >
          {loading ? <Loader className="w-5 h-5 animate-spin text-blue-600" /> : <RefreshCw className="w-5 h-5 text-slate-600" />}
        </button>
      </div>

      {!selectedDoctor ? (
        <div className="glass-card p-16 text-center border-dashed border-2 border-slate-200 bg-white/30 backdrop-blur-sm">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-8 ring-blue-50/50">
            <Users className="w-10 h-10 text-blue-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Select a Doctor to Begin</h3>
          <p className="text-slate-500 max-w-sm mx-auto">Choose a doctor from the panel above to monitor their live patient queue and manage active tokens.</p>
        </div>
      ) : (
        <>
          {/* Status Header - Bento Style */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-1 glass-card bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 flex flex-col justify-center items-center text-center shadow-xl shadow-blue-500/20 border-0">
              <span className="text-blue-100 font-bold text-[10px] uppercase tracking-widest mb-2">Currently Calling</span>
              <div className="text-6xl font-black tracking-tighter drop-shadow-md">
                {currentToken ? `#${currentToken.tokenNumber}` : '—'}
              </div>
              {currentToken && (
                <div className="mt-3 flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md">
                  <Activity className="w-3 h-3" />
                  {currentToken.type} Lane
                </div>
              )}
            </div>
            
            <div className="md:col-span-3 glass-card p-6 flex items-center justify-between border-slate-200/60 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 p-3">
                 <div className="flex items-center gap-1.5 bg-green-500/10 px-2 py-1 rounded-md">
                   <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                   <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Live Sync</span>
                 </div>
               </div>
               <div className="space-y-1">
                 <div className="flex items-center gap-2">
                   <h3 className="text-xl font-bold text-slate-800">Queue Overview</h3>
                 </div>
                 <p className="text-sm font-medium text-slate-500">Dr. {doctors.find(d => d.id.toString() === selectedDoctor)?.user?.fullName}</p>
                 
                 <div className="flex gap-6 mt-4">
                   <div className="flex flex-col">
                     <span className="text-2xl font-black text-blue-600">{onlineQueue.length}</span>
                     <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Online Tokens</span>
                   </div>
                   <div className="w-px h-10 bg-slate-100" />
                   <div className="flex flex-col">
                     <span className="text-2xl font-black text-amber-600">{walkinQueue.length}</span>
                     <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Walk-in Tokens</span>
                   </div>
                   <div className="w-px h-10 bg-slate-100" />
                   <div className="flex flex-col">
                     <span className="text-2xl font-black text-slate-800">{tokens.filter(t => t.status === 'COMPLETED').length}</span>
                     <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Completed</span>
                   </div>
                 </div>
               </div>
               
               <div className="flex flex-col gap-2">
                 <button 
                    className="btn-primary h-12 px-6 shadow-lg shadow-blue-500/20 flex items-center gap-2 group" 
                    onClick={() => setIssueModalOpen(true)}
                   >
                     <PlusCircle className="w-5 h-5" /> 
                     Add Patient to Queue
                   </button>
               </div>
            </div>
          </div>

          {/* Dual-Lane UI */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* ONLINE LANE */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-black text-blue-600 flex items-center gap-2 uppercase tracking-widest text-xs">
                  <Calendar className="w-4 h-4" /> Online Priority Lane
                </h3>
              </div>
              <div className="space-y-3">
                {onlineQueue.length === 0 ? (
                  <div className="glass-card p-8 text-center border-dashed border-2 border-slate-200">
                    <p className="text-sm text-slate-400 font-medium italic">No active online tokens.</p>
                  </div>
                ) : null}
                {onlineQueue.map(token => (
                  <div key={token.id} className={`glass-card p-4 ${token.status === 'IN_PROGRESS' ? 'ring-2 ring-blue-500 bg-blue-50/50 border-blue-200' : 'border-slate-200/60'}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl shadow-inner ${token.status === 'IN_PROGRESS' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700'}`}>
                          {token.tokenNumber}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{token.patient?.user?.fullName || 'Walk-in Patient'}</span>
                            <StatusBadge status={token.status} size="xs" />
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mt-0.5 uppercase">
                            ETA: {token.estimatedWaitMinutes}m • Online ID: {token.id}
                            {token.hasGracePeriod && <span className="text-amber-600 ml-1 bg-amber-50 px-1.5 rounded">Grace Applied</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {token.status === 'WAITING' && (
                      <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                        <button className="btn-primary py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider" onClick={() => handleCheckIn(token.id)}>
                          Check-in
                        </button>
                        {!token.hasGracePeriod && (
                          <button className="btn-secondary py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider border-amber-200 text-amber-700 hover:bg-amber-50" onClick={() => handleGracePeriod(token.id)}>
                            +15m Grace
                          </button>
                        )}
                        <button className="btn-secondary py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider border-slate-200" onClick={() => handleBump(token.id)}>
                          Bump End
                        </button>
                        <button className="btn-danger py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider" onClick={() => handleNoShow(token.id)}>
                          No-Show
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* WALK-IN LANE */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-black text-amber-600 flex items-center gap-2 uppercase tracking-widest text-xs">
                  <Users className="w-4 h-4" /> Walk-In Lane
                </h3>
              </div>
              <div className="space-y-3">
                {walkinQueue.length === 0 ? (
                  <div className="glass-card p-8 text-center border-dashed border-2 border-slate-200">
                    <p className="text-sm text-slate-400 font-medium italic">No active walk-in tokens.</p>
                  </div>
                ) : null}
                {walkinQueue.map(token => (
                  <div key={token.id} className={`glass-card p-4 ${token.status === 'IN_PROGRESS' ? 'ring-2 ring-amber-500 bg-amber-50/50 border-amber-200' : 'border-slate-200/60'}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl shadow-inner ${token.status === 'IN_PROGRESS' ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-700'}`}>
                          {token.tokenNumber}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{token.patient?.user?.fullName || 'Walk-in Patient'}</span>
                            <StatusBadge status={token.status} size="xs" />
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mt-0.5 uppercase">
                            ETA: {token.estimatedWaitMinutes}m • Walk-in ID: {token.id}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {token.status === 'WAITING' && (
                      <div className="mt-4 flex gap-2 pt-3 border-t border-slate-100">
                        <button className="btn-primary py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider bg-amber-600 hover:bg-amber-700" onClick={() => handlePromote(token.id)}>
                          Call Patient
                        </button>
                        <button className="btn-danger py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider" onClick={() => handleNoShow(token.id)}>
                          No-Show
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <Modal 
        isOpen={issueModalOpen} 
        onClose={() => setIssueModalOpen(false)}
        title="Add Patient to Queue"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setIssueModalOpen(false)}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleIssueToken} disabled={issueLoading}>
              {issueLoading ? 'Adding...' : 'Add to Queue'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${!isQuickAdd ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
              onClick={() => setIsQuickAdd(false)}
            >
              Registered Patient
            </button>
            <button 
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${isQuickAdd ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
              onClick={() => setIsQuickAdd(true)}
            >
              New Patient (Quick Add)
            </button>
          </div>

          {!isQuickAdd ? (
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-tighter">Search Patient</label>
              <select 
                className="input-field"
                value={issueForm.patientId}
                onChange={e => setIssueForm({...issueForm, patientId: e.target.value})}
              >
                <option value="">-- Choose Patient --</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.fullName} ({p.patientCode || p.id})</option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-tighter">Full Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. John Doe"
                  value={issueForm.fullName}
                  onChange={e => setIssueForm({...issueForm, fullName: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-tighter">Gender</label>
                  <select 
                    className="input-field"
                    value={issueForm.gender}
                    onChange={e => setIssueForm({...issueForm, gender: e.target.value})}
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-tighter">Age (Approx)</label>
                  <input 
                    type="number" 
                    className="input-field" 
                    placeholder="e.g. 65"
                    value={issueForm.age}
                    onChange={e => setIssueForm({...issueForm, age: e.target.value})}
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-tighter">Queue Lane</label>
            <select 
              className="input-field"
              value={issueForm.type}
              onChange={e => setIssueForm({...issueForm, type: e.target.value})}
            >
              <option value="WALK_IN">Offline / Walk-In</option>
              <option value="ONLINE">Online</option>
            </select>
          </div>
        </div>
      </Modal>

    </div>
  )
}
