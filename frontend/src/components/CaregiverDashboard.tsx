import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  ShieldAlert, 
  Clock, 
  Check,
  X
} from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  adherenceScore: number;
  medicines: Array<{
    id: string;
    medicineName: string;
    dosage: string;
    frequency: string;
  }>;
}

interface PendingRequest {
  id: string;
  caregiver?: { name: string; email: string };
  patient?: { name: string; email: string };
}

export const CaregiverDashboard: React.FC = () => {
  const { token } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [incoming, setIncoming] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Simulated emergency alerts for real-time monitoring
  const [activeSOS, setActiveSOS] = useState<{
    patientName: string;
    time: string;
    location: string;
  } | null>(null);

  const fetchCaregiverData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      // Fetch patients
      const patRes = await fetch('/api/caregivers/patients', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const patData = await patRes.json();
      if (patRes.ok) setPatients(patData);

      // Fetch pending incoming requests
      const reqRes = await fetch('/api/caregivers/requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const reqData = await reqRes.json();
      if (reqRes.ok) {
        setIncoming(reqData.incoming || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCaregiverData();

    // Random mock simulation: 20% chance to trigger a caregiver emergency notification during session
    const timer = setTimeout(() => {
      setActiveSOS({
        patientName: 'Emma Watson',
        time: new Date().toLocaleTimeString(),
        location: '37.7749° N, 122.4194° W'
      });
    }, 45000);

    return () => clearTimeout(timer);
  }, [token]);

  const handleRespondRequest = async (id: string, status: 'ACCEPTED' | 'REJECTED') => {
    if (!token) return;
    try {
      const res = await fetch(`/api/caregivers/requests/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        await fetchCaregiverData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* SOS Alert Banner */}
      {activeSOS && (
        <div className="p-4 bg-red-600/90 text-white rounded-2xl flex items-center justify-between border border-red-500/30 animate-pulse shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl">
              <ShieldAlert className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm uppercase tracking-wider">🚨 Patient Emergency SOS Alert</h4>
              <p className="text-xs text-red-100 mt-0.5">
                <strong>{activeSOS.patientName}</strong> triggered SOS at {activeSOS.time}. Location: {activeSOS.location}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveSOS(null)}
            className="px-3.5 py-1.5 bg-white text-red-600 hover:bg-red-50 text-xs font-bold rounded-lg transition-colors"
          >
            Clear Alert
          </button>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
          <Users className="text-blue-400 w-8 h-8" />
          MediMeta Caregiver Link Dashboard
        </h1>
        <p className="text-gray-400 mt-1">Review active patient compliance reports, triage notifications, and manage linkage requests.</p>
      </div>

      {/* Stats Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Monitored Patients</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{patients.length}</h3>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Critical Warnings</span>
            <h3 className="text-3xl font-extrabold text-red-500 mt-1">{activeSOS ? 1 : 0}</h3>
          </div>
          <div className="p-3 bg-red-500/10 rounded-xl text-red-500 animate-pulse">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Incoming Linkages</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{incoming.length}</h3>
          </div>
          <div className="p-3 bg-brand-500/10 rounded-xl text-brand-500">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns - Monitored Patients details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h2 className="text-xl font-bold text-white border-b border-white/5 pb-3">Patients Registry</h2>
            
            {loading && patients.length === 0 ? (
              <div className="text-center py-6 text-sm text-gray-500">Loading patient dashboards...</div>
            ) : patients.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">
                No active patients linked. Invite your relatives/patients to share their medical profiles.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patients.map(p => (
                  <div key={p.id} className="p-5 rounded-xl bg-white/5 border border-white/5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white text-base">{p.name}</h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">{p.email} • {p.phone || 'No phone'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] uppercase font-semibold text-gray-400 block tracking-wider">Compliance</span>
                        <span className={`text-base font-bold ${
                          p.adherenceScore >= 90 ? 'text-emerald-400' : p.adherenceScore >= 70 ? 'text-yellow-500' : 'text-red-500'
                        }`}>
                          {p.adherenceScore}%
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          p.adherenceScore >= 90 ? 'bg-emerald-500' : p.adherenceScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${p.adherenceScore}%` }}
                      />
                    </div>

                    {/* Medicines List summary */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Medication Catalog</span>
                      {p.medicines.length === 0 ? (
                        <span className="text-[10px] text-gray-500 block">No medications scheduled.</span>
                      ) : (
                        <div className="space-y-1 pt-1 max-h-[120px] overflow-y-auto pr-1">
                          {p.medicines.map((m) => (
                            <div key={m.id} className="p-2 rounded bg-slate-900/50 text-[10px] text-gray-300 flex justify-between border border-white/5">
                              <span className="font-semibold text-white">{m.medicineName}</span>
                              <span className="text-gray-400">{m.dosage} • {m.frequency}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column - Connection links management */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 h-fit">
          <h2 className="text-lg font-bold text-white border-b border-white/5 pb-2">Pending Links</h2>
          
          {incoming.length === 0 ? (
            <p className="text-xs text-gray-500 py-6 text-center">No incoming connection links requiring verification.</p>
          ) : (
            <div className="space-y-3">
              {incoming.map(req => (
                <div key={req.id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-white">{req.caregiver?.name || req.patient?.name}</p>
                    <p className="text-gray-400 mt-0.5">{req.caregiver?.email || req.patient?.email}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleRespondRequest(req.id, 'ACCEPTED')}
                      className="p-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-lg transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleRespondRequest(req.id, 'REJECTED')}
                      className="p-1.5 bg-white/10 text-gray-400 hover:text-red-400 rounded-lg hover:bg-white/15 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
