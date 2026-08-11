import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Settings, 
  Terminal,
  RefreshCw
} from 'lucide-react';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  doctorProfile?: { isVerified: boolean };
  pharmacistProfile?: { isVerified: boolean };
}

interface AdminMetrics {
  users: {
    total: number;
    patients: number;
    doctors: number;
    pharmacists: number;
    admins: number;
  };
  records: {
    medicines: number;
    adherenceLogs: number;
    prescriptions: number;
    appointments: number;
    sosAlerts: number;
  };
}

export const AdminDashboard: React.FC = () => {
  const { token } = useAuth();
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Simulated server logs for futuristic audit log panels
  const [mockLogs] = useState([
    { time: '21:01:45', action: 'API_GET_HEALTH', status: 200, ip: '127.0.0.1' },
    { time: '21:00:12', action: 'AUTH_LOGIN_POST', status: 200, ip: '192.168.1.45' },
    { time: '20:58:30', action: 'PRESCRIPTION_OCR_SCAN', status: 201, ip: '127.0.0.1' },
    { time: '20:55:10', action: 'MEDICINE_ADD_POST', status: 201, ip: '10.0.0.4' },
    { time: '20:54:15', action: 'EMERGENCY_SOS_TRIGGERED', status: 201, ip: '127.0.0.1' },
  ]);

  const fetchAdminData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      // Fetch metrics
      const metRes = await fetch('/api/admin/metrics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const metData = await metRes.json();
      if (metRes.ok) setMetrics(metData);

      // Fetch users list
      const usrRes = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const usrData = await usrRes.json();
      if (usrRes.ok) setUsers(usrData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  const handleVerify = async (userId: string, isVerified: boolean) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isVerified })
      });
      if (res.ok) {
        alert('Credential verification status updated successfully!');
        await fetchAdminData();
      } else {
        alert('Failed to update verification status.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !metrics) {
    return <div className="text-center py-10">Syncing with administration databases...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            <Settings className="text-purple-400 w-8 h-8 animate-spin-slow" />
            MediMeta Administration Console
          </h1>
          <p className="text-gray-400 mt-1">Audit security logs, check microservice health records, and verify doctor credentials.</p>
        </div>
        <button
          onClick={fetchAdminData}
          className="flex items-center gap-1.5 px-4 py-2 text-sm bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 text-gray-300 transition-all"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Metrics widgets */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-panel p-5 rounded-2xl">
            <span className="text-xs font-semibold text-gray-400 uppercase">Doctor Accounts</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{metrics.users.doctors}</h3>
          </div>

          <div className="glass-panel p-5 rounded-2xl">
            <span className="text-xs font-semibold text-gray-400 uppercase">Active Patients</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{metrics.users.patients}</h3>
          </div>

          <div className="glass-panel p-5 rounded-2xl">
            <span className="text-xs font-semibold text-gray-400 uppercase">Emergency events</span>
            <h3 className="text-3xl font-extrabold text-red-500 mt-1">{metrics.records.sosAlerts}</h3>
          </div>

          <div className="glass-panel p-5 rounded-2xl">
            <span className="text-xs font-semibold text-gray-400 uppercase">Adherence Logs</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{metrics.records.adherenceLogs}</h3>
          </div>
        </div>
      )}

      {/* Main grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User verification panel */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <h2 className="text-xl font-bold text-white border-b border-white/5 pb-3">Provider Verification Registry</h2>
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {users.filter(u => u.role === 'DOCTOR' || u.role === 'PHARMACIST').map(usr => {
              const isVerified = usr.role === 'DOCTOR' 
                ? usr.doctorProfile?.isVerified 
                : usr.pharmacistProfile?.isVerified;
              
              return (
                <div key={usr.id} className="p-3.5 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <h4 className="font-bold text-white text-sm">{usr.name}</h4>
                    <p className="text-gray-400 mt-0.5">{usr.email} • <span className="text-purple-400 font-semibold">{usr.role}</span></p>
                  </div>
                  <div className="flex gap-2">
                    {isVerified ? (
                      <button
                        onClick={() => handleVerify(usr.id, false)}
                        className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-lg hover:bg-emerald-500/20 transition-all"
                      >
                        Verified ✓
                      </button>
                    ) : (
                      <button
                        onClick={() => handleVerify(usr.id, true)}
                        className="px-3 py-1.5 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 text-xs font-bold rounded-lg hover:bg-yellow-500/20 transition-all"
                      >
                        Verify Credentials
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Audit/Terminal logger */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 h-fit">
          <h2 className="text-xl font-bold text-white border-b border-white/5 pb-3 flex items-center gap-1.5">
            <Terminal className="w-5 h-5 text-purple-400" /> Security Logs
          </h2>
          <div className="font-mono text-[10px] text-gray-300 space-y-2 bg-black/60 p-4 rounded-xl border border-white/5 h-64 overflow-y-auto leading-relaxed">
            {mockLogs.map((log, idx) => (
              <div key={idx} className="flex gap-2">
                <span className="text-gray-500">[{log.time}]</span>
                <span className="text-purple-400">{log.action}</span>
                <span className={log.status === 200 || log.status === 201 ? 'text-emerald-400' : 'text-red-500'}>
                  {log.status}
                </span>
                <span className="text-gray-600 ml-auto">{log.ip}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
