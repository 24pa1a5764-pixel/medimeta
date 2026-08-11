import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { EmptyState } from './ui/EmptyState';
import { 
  UserPlus, 
  ShieldAlert, 
  Users, 
  Check, 
  X, 
  MapPin,
  PhoneCall,
  Activity
} from 'lucide-react';

interface RequestUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

interface PendingRequest {
  id: string;
  status: string;
  caregiver?: RequestUser;
  patient?: RequestUser;
}

interface PatientData {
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

export const Caregivers: React.FC = () => {
  const { token } = useAuth();
  
  // Connection states
  const [inviteEmail, setInviteEmail] = useState('');
  const [incomingRequests, setIncomingRequests] = useState<PendingRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<PendingRequest[]>([]);
  const [patients, setPatients] = useState<PatientData[]>([]);
  const [loading, setLoading] = useState(true);

  // SOS state
  const [sosStatus, setSosStatus] = useState<{
    active: boolean;
    message?: string;
    notified?: Array<{ name: string; phone?: string; email: string }>;
    gps?: { latitude: number; longitude: number; accuracy: string };
  } | null>(null);

  const fetchConnections = async () => {
    if (!token) return;
    try {
      setLoading(true);

      // Fetch pending requests
      const reqRes = await fetch('/api/caregivers/requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const reqData = await reqRes.json();
      if (reqRes.ok) {
        setIncomingRequests(reqData.incoming || []);
        setOutgoingRequests(reqData.outgoing || []);
      }

      // Fetch patient dashboards (if user acts as a caregiver)
      const patRes = await fetch('/api/caregivers/patients', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const patData = await patRes.json();
      if (patRes.ok) {
        setPatients(patData || []);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, [token]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !token) return;
    try {
      const res = await fetch('/api/caregivers/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email: inviteEmail })
      });
      const data = await res.json();
      if (res.ok) {
        alert('Invitation sent successfully!');
        setInviteEmail('');
        await fetchConnections();
      } else {
        alert(data.error || 'Failed to send invitation');
      }
    } catch (err) {
      console.error(err);
    }
  };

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
        await fetchConnections();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerSOS = async () => {
    if (!token) return;
    if (!confirm('🚨 EMERGENCY WARNING 🚨\n\nThis will trigger an SOS alert to all your accepted caregivers. Proceed?')) return;
    try {
      const res = await fetch('/api/caregivers/sos', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setSosStatus({
          active: true,
          message: data.message,
          notified: data.notifiedCaregivers,
          gps: data.gpsCoordinates
        });
      } else {
        alert('Failed to dispatch SOS alert.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 relative animate-fadeIn">
      
      {/* SOS Alert Modal Backdrop */}
      {sosStatus && sosStatus.active && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-red-500/35 p-8 rounded-2xl max-w-lg w-full text-center space-y-6 animate-scaleIn shadow-2xl">
            <div className="w-20 h-20 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full flex items-center justify-center mx-auto pulse-glow shrink-0">
              <ShieldAlert className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Emergency Dispatch Active</h2>
              <p className="text-sm text-red-400 font-semibold">{sosStatus.message}</p>
            </div>

            {/* Notified contacts */}
            <div className="bg-white/5 border border-white/5 p-4 rounded-xl space-y-2 text-left">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Notified Caregivers</span>
              {sosStatus.notified && sosStatus.notified.length > 0 ? (
                sosStatus.notified.map((c, i) => (
                  <div key={i} className="flex justify-between text-sm text-gray-200">
                    <span className="font-semibold">{c.name}</span>
                    <span className="text-gray-400">{c.phone || c.email}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500">No active caregivers linked yet to receive notifications.</p>
              )}
            </div>

            {/* GPS coordinates mock */}
            {sosStatus.gps && (
              <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
                <MapPin className="w-4 h-4 text-red-500 animate-pulse" />
                <span>GPS Location: Lat {sosStatus.gps.latitude}, Lng {sosStatus.gps.longitude} (Acc. {sosStatus.gps.accuracy})</span>
              </div>
            )}

            <Button
              variant="danger"
              fullWidth
              size="lg"
              onClick={() => setSosStatus(null)}
            >
              Acknowledge & Close
            </Button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Caregiver Network</h1>
          <p className="text-gray-400 mt-1">Connect with doctors or family members to monitor schedules.</p>
        </div>
        <Button
          onClick={handleTriggerSOS}
          variant="danger"
          className="flex items-center gap-2 px-6 py-3 font-bold border border-red-500/20 pulse-glow shrink-0 animate-bounce"
        >
          <ShieldAlert className="w-5 h-5 animate-pulse" />
          Trigger SOS Alert
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Invitation and pending requests */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Invite form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-400" /> Connect Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInvite} className="space-y-3" autoComplete="off">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">User Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="caregiver@example.com"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  className="w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-xs focus:border-brand-500 focus:outline-none"
                />
                <Button type="submit" fullWidth>
                  Send Request
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Pending Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-brand-400" /> Pending Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading && incomingRequests.length === 0 && outgoingRequests.length === 0 ? (
                <div className="text-center py-4 text-xs text-gray-500">Loading requests...</div>
              ) : incomingRequests.length === 0 && outgoingRequests.length === 0 ? (
                <div className="text-center py-4 text-xs text-gray-500">No pending connection requests.</div>
              ) : (
                <div className="space-y-4">
                  {/* Incoming Requests */}
                  {incomingRequests.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Incoming (Action Required)</span>
                      {incomingRequests.map((req) => (
                        <div key={req.id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center gap-2">
                          <div className="text-xs min-w-0">
                            <p className="font-semibold text-white truncate">{req.caregiver?.name}</p>
                            <p className="text-gray-400 mt-0.5 truncate">{req.caregiver?.email}</p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleRespondRequest(req.id, 'ACCEPTED')}
                              className="!p-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleRespondRequest(req.id, 'REJECTED')}
                              className="!p-1.5 hover:text-red-400"
                            >
                              <X className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Outgoing Requests */}
                  {outgoingRequests.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Outgoing (Waiting)</span>
                      {outgoingRequests.map((req) => (
                        <div key={req.id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center text-xs gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-300 truncate">{req.patient?.name}</p>
                            <p className="text-gray-500 mt-0.5 truncate">{req.patient?.email}</p>
                          </div>
                          <Badge variant="warning">Pending</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Patients dashboard (for Caregivers) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-400" /> Monitored Patients (Caregiver view)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && patients.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-xs">Loading patient connections...</div>
            ) : patients.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No Patient Connections"
                description="You are not currently monitoring any patient dashboards. Invite patients to share their reminders and compliance scorecard."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patients.map((pat) => (
                  <div key={pat.id} className="p-5 rounded-xl bg-white/5 border border-white/5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="font-bold text-white text-lg">{pat.name}</h4>
                          {pat.phone && (
                            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                              <PhoneCall className="w-3 h-3 text-brand-400" /> {pat.phone}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Adherence</span>
                          <span className="text-lg font-bold text-brand-400 glow-text-green">{pat.adherenceScore}%</span>
                        </div>
                      </div>

                      {/* Patients medication list */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Active Medications</span>
                        <div className="space-y-1.5 pt-1">
                          {pat.medicines.length === 0 ? (
                            <span className="text-xs text-gray-500 block">No medications scheduled.</span>
                          ) : (
                            pat.medicines.map((m) => (
                              <div key={m.id} className="p-2 rounded bg-slate-900/50 text-xs text-gray-300 flex justify-between items-center border border-white/5 gap-2">
                                <span className="font-semibold text-white truncate">{m.medicineName}</span>
                                <span className="text-gray-400 shrink-0">{m.dosage} • {m.frequency}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
export default Caregivers;
