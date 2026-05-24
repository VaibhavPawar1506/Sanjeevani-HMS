import React, { useEffect, useState } from 'react';
import { AlertOctagon, X, Stethoscope, ChevronRight } from 'lucide-react';
import { connectRealtime } from '@/api/realtime';
import { useAuthStore } from '@/store/authStore';

export const EmergencyAlertBanner = () => {
  const [alerts, setAlerts] = useState([]);
  const { user, token } = useAuthStore();

  useEffect(() => {
    if (!user?.id || !token) return;

    const disconnect = connectRealtime({
      token,
      userId: user.id,
      onMessage: (msg, dest) => {
        if (dest === '/topic/emergency') {
          const newAlert = {
            id: Date.now(),
            ...msg,
          };
          setAlerts((prev) => [newAlert, ...prev]);
          
          // Auto-dismiss after 30 seconds
          setTimeout(() => {
            setAlerts((prev) => prev.filter(a => a.id !== newAlert.id));
          }, 30000);
        }
      }
    });

    return () => disconnect();
  }, [user?.id, token]);

  const dismissAlert = (id) => {
    setAlerts((prev) => prev.filter(a => a.id !== id));
  };

  if (alerts.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-full max-w-3xl flex flex-col gap-3 px-4">
      {alerts.map((alert) => (
        <div 
          key={alert.id}
          className="relative overflow-hidden bg-red-600/95 backdrop-blur-xl border border-red-400 rounded-2xl shadow-[0_20px_50px_-12px_rgba(220,38,38,0.5)] p-4 flex items-center justify-between animate-in slide-in-from-top-10 fade-in duration-300"
        >
          {/* Pulsing background effect */}
          <div className="absolute inset-0 bg-red-500 opacity-20 animate-pulse mix-blend-overlay"></div>
          
          <div className="relative z-10 flex items-center gap-4">
            <div className="h-12 w-12 bg-white/20 rounded-full flex items-center justify-center shrink-0">
              <AlertOctagon className="w-7 h-7 text-white animate-bounce" />
            </div>
            
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-red-900/50 rounded text-[10px] font-black text-white tracking-widest uppercase border border-red-500/30">
                  {alert.urgencyLevel?.replace('_', ' ') || 'CODE RED'}
                </span>
                <span className="text-white/80 text-xs font-semibold uppercase tracking-wider">
                  Incoming {alert.careType?.replace('_', ' ') || 'EMERGENCY'}
                </span>
              </div>
              <h4 className="text-lg font-bold text-white mt-0.5 drop-shadow-sm">
                Patient {alert.patient?.id || 'ID Unknown'} en route. Prepare immediately.
              </h4>
              <p className="text-red-100 text-sm font-medium line-clamp-1">
                <Stethoscope className="w-4 h-4 inline mr-1 opacity-70" />
                Notes: {alert.clinicalNotes || 'No additional notes provided'}
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <button 
              className="px-4 py-2 bg-white text-red-600 font-bold text-sm rounded-xl hover:bg-red-50 transition-colors shadow-sm flex items-center gap-1"
              onClick={() => dismissAlert(alert.id)}
            >
              Acknowledge
              <ChevronRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => dismissAlert(alert.id)}
              className="text-white/50 hover:text-white p-1 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
