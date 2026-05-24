import React, { useState } from 'react';
import { AlertTriangle, X, Activity, HeartPulse } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/axios';

export const CriticalActionModal = ({ isOpen, onClose, patientId, doctorId }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    careType: 'SURGERY',
    urgencyLevel: 'CODE_RED',
    clinicalNotes: ''
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post('/api/v1/critical-care/recommend', {
        patientId: patientId || 1, // Fallback for demo
        requestingDoctorId: doctorId || 2, // Fallback for demo
        ...formData
      });
      toast.success('Emergency alert broadcasted successfully!');
      onClose();
    } catch (error) {
      toast.error('Failed to trigger emergency protocol');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white/95 backdrop-blur-xl border border-red-100 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header - Code Red styling */}
        <div className={`p-6 border-b ${formData.urgencyLevel === 'CODE_RED' ? 'bg-gradient-to-r from-red-600 to-rose-500' : 'bg-gradient-to-r from-amber-500 to-orange-400'}`}>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md">
                <AlertTriangle className="w-6 h-6 text-white drop-shadow-md" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white tracking-tight">Critical Care Routing</h3>
                <p className="text-white/80 text-sm font-medium">Bypass standard queues immediately</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="text-white/60 hover:text-white transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            
            {/* Care Type Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Required Action</label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`cursor-pointer flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${formData.careType === 'SURGERY' ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 hover:border-blue-200'}`}>
                  <input type="radio" name="careType" value="SURGERY" checked={formData.careType === 'SURGERY'} onChange={(e) => setFormData({...formData, careType: e.target.value})} className="hidden" />
                  <Activity className={`w-6 h-6 ${formData.careType === 'SURGERY' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span className={`text-sm font-bold ${formData.careType === 'SURGERY' ? 'text-blue-700' : 'text-slate-600'}`}>Surgery (OT)</span>
                </label>
                
                <label className={`cursor-pointer flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${formData.careType === 'ICU_ADMISSION' ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 hover:border-blue-200'}`}>
                  <input type="radio" name="careType" value="ICU_ADMISSION" checked={formData.careType === 'ICU_ADMISSION'} onChange={(e) => setFormData({...formData, careType: e.target.value})} className="hidden" />
                  <HeartPulse className={`w-6 h-6 ${formData.careType === 'ICU_ADMISSION' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span className={`text-sm font-bold ${formData.careType === 'ICU_ADMISSION' ? 'text-blue-700' : 'text-slate-600'}`}>ICU Admission</span>
                </label>
              </div>
            </div>

            {/* Urgency Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Urgency Level</label>
              <select 
                className="input-premium w-full bg-slate-50 text-slate-700 font-semibold"
                value={formData.urgencyLevel}
                onChange={(e) => setFormData({...formData, urgencyLevel: e.target.value})}
              >
                <option value="CODE_RED">🚨 CODE RED (Immediate/Life-Threatening)</option>
                <option value="URGENT">⚠️ URGENT (Within 1-2 Hours)</option>
                <option value="ROUTINE">📅 ROUTINE (Elective/Standard)</option>
              </select>
            </div>

            {/* Clinical Notes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Clinical Notes & Primary Diagnosis</label>
              <textarea 
                className="input-premium w-full bg-slate-50 min-h-[100px] resize-none"
                placeholder="Briefly describe the emergency reason for OT/ICU preparation..."
                value={formData.clinicalNotes}
                onChange={(e) => setFormData({...formData, clinicalNotes: e.target.value})}
                required
              />
            </div>
            
          </div>

          <div className="pt-4 border-t border-slate-100 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isLoading}
              className={`flex-1 px-4 py-3 text-white font-bold rounded-xl transition-all shadow-lg ${formData.urgencyLevel === 'CODE_RED' ? 'bg-red-600 hover:bg-red-700 shadow-red-500/30' : 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/30'}`}
            >
              {isLoading ? 'Broadcasting...' : 'Trigger Emergency Routing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
