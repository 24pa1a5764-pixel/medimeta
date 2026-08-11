import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Activity, 
  Calendar, 
  FileText, 
  CheckCircle, 
  Plus, 
  Heart,
  Droplet
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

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
    instructions?: string;
  }>;
}

interface Appointment {
  id: string;
  patientId: string;
  scheduledAt: string;
  reason: string;
  status: string;
  patient: {
    name: string;
  };
}

export const DoctorDashboard: React.FC = () => {
  const { token } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Vitals simulation data
  const [mockVitalsData] = useState([
    { name: 'Mon', heartRate: 72, bloodSugar: 98 },
    { name: 'Tue', heartRate: 75, bloodSugar: 104 },
    { name: 'Wed', heartRate: 68, bloodSugar: 95 },
    { name: 'Thu', heartRate: 82, bloodSugar: 110 },
    { name: 'Fri', heartRate: 70, bloodSugar: 99 },
    { name: 'Sat', heartRate: 74, bloodSugar: 101 },
    { name: 'Sun', heartRate: 71, bloodSugar: 96 },
  ]);

  // Form states for prescribing
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('1 Tablet');
  const [frequency, setFrequency] = useState('Daily');
  const [instructions, setInstructions] = useState('');
  const [stockCount, setStockCount] = useState(30);

  const fetchDoctorData = async () => {
    if (!token) return;
    try {
      // Fetch doctor's linked patients (caregivers routes list)
      const patRes = await fetch('/api/caregivers/patients', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const patData = await patRes.json();
      if (patRes.ok) setPatients(patData);

      // Fetch appointments
      const apptRes = await fetch('/api/appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const apptData = await apptRes.json();
      if (apptRes.ok) setAppointments(apptData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDoctorData();
  }, [token]);

  const handleWritePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !token || !medName) return;

    try {
      const res = await fetch('/api/medicines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: selectedPatient.id, // Doctor creates medicine schedule directly on patient profile
          medicineName: medName,
          dosage,
          frequency,
          startDate: new Date().toISOString().split('T')[0],
          instructions,
          stockCount: Number(stockCount),
          lowStockAlert: 5,
          reminders: ['08:00']
        })
      });

      if (res.ok) {
        alert('Prescription successfully dispatched to patient profile.');
        setMedName('');
        setInstructions('');
        await fetchDoctorData();
        // Refresh selected patient
        const updated = patients.find(p => p.id === selectedPatient.id);
        if (updated) setSelectedPatient(updated);
      } else {
        alert('Failed to save prescription schedule');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
          <Activity className="text-emerald-400 w-8 h-8 pulse-glow" />
          MediMeta AI Doctor Console
        </h1>
        <p className="text-gray-400 mt-1">Manage patient medical records, analyze compliance trends, and dispatch prescriptions.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Monitored Patients</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{patients.length}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Verifications</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">Verified</h3>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Today's Appointments</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">
              {appointments.filter(a => a.status === 'SCHEDULED').length}
            </h3>
          </div>
          <div className="p-3 bg-brand-500/10 rounded-xl text-brand-500">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Clinic Details</span>
            <h3 className="text-sm font-bold text-white mt-2 truncate">MediMeta General Hospital</h3>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <FileText className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Patients registry list */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 h-fit">
          <h2 className="text-lg font-bold text-white border-b border-white/5 pb-2">Active Patients</h2>
          {patients.length === 0 ? (
            <p className="text-xs text-gray-500 py-4">No active patients registered to your general console.</p>
          ) : (
            <div className="space-y-3">
              {patients.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPatient(p)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                    selectedPatient?.id === p.id 
                      ? 'bg-brand-500/10 border-brand-500 text-white' 
                      : 'bg-white/5 border-white/5 text-gray-300 hover:border-white/10'
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-sm text-white">{p.name}</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">{p.email}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] uppercase font-semibold text-gray-400 tracking-wider block">Adherence</span>
                    <span className={`text-xs font-bold ${
                      p.adherenceScore >= 90 ? 'text-emerald-400' : p.adherenceScore >= 70 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {p.adherenceScore}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center / Right column - Selected patient detailed file */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPatient ? (
            <div className="space-y-6">
              
              {/* Detailed Summary Card */}
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-start border-b border-white/5 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/10 text-brand-400 font-bold text-lg">
                      {selectedPatient.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{selectedPatient.name}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{selectedPatient.phone || 'No phone'} • {selectedPatient.email}</p>
                    </div>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 text-xs font-semibold">
                    Adherence Compliance: {selectedPatient.adherenceScore}%
                  </div>
                </div>

                {/* Vitals Charts */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Patient Vitals Trends</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="flex items-center gap-1 text-xs text-gray-400 font-semibold mb-2">
                        <Heart className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Heart Rate Avg
                      </div>
                      <div className="h-32 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={mockVitalsData}>
                            <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                            <YAxis domain={[60, 100]} stroke="rgba(255,255,255,0.2)" fontSize={10} />
                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Line type="monotone" dataKey="heartRate" stroke="#ef4444" strokeWidth={1.5} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="flex items-center gap-1 text-xs text-gray-400 font-semibold mb-2">
                        <Droplet className="w-3.5 h-3.5 text-blue-400" /> Blood Sugar Avg
                      </div>
                      <div className="h-32 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={mockVitalsData}>
                            <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                            <YAxis domain={[80, 120]} stroke="rgba(255,255,255,0.2)" fontSize={10} />
                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Line type="monotone" dataKey="bloodSugar" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Prescription Manager Form */}
                <div className="border-t border-white/5 pt-4 space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Dispatch New Prescription Schedule
                  </h4>
                  <form onSubmit={handleWritePrescription} className="grid grid-cols-1 md:grid-cols-2 gap-4" autoComplete="off">
                    <input
                      type="text"
                      required
                      placeholder="Medication name (e.g. Metformin)"
                      value={medName}
                      onChange={e => setMedName(e.target.value)}
                      autoComplete="off"
                      className="rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Dosage (e.g. 500mg)"
                      value={dosage}
                      onChange={e => setDosage(e.target.value)}
                      autoComplete="off"
                      className="rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                    />
                    <select
                      value={frequency}
                      onChange={e => setFrequency(e.target.value)}
                      autoComplete="off"
                      className="rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                    >
                      <option>Daily</option>
                      <option>Weekly</option>
                      <option>As Needed</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Stock quantity (e.g. 30)"
                      value={stockCount}
                      onChange={e => setStockCount(Number(e.target.value))}
                      autoComplete="off"
                      className="rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Special instructions"
                      value={instructions}
                      onChange={e => setInstructions(e.target.value)}
                      autoComplete="off"
                      className="md:col-span-2 rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="md:col-span-2 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs shadow-md transition-colors"
                    >
                      Issue Prescription & Sync Reminder
                    </button>
                  </form>
                </div>
              </div>

            </div>
          ) : (
            <div className="glass-panel p-8 text-center rounded-2xl text-gray-400">
              Select a patient from the registry to view clinical charts, log files, or issue prescriptions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
