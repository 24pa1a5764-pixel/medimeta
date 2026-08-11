import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { EmptyState } from './ui/EmptyState';
import { 
  Heart, 
  Activity, 
  Droplet, 
  Scale,
  CalendarCheck
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface VitalsRecord {
  id: string;
  heartRate?: number;
  bloodPressure?: string;
  bloodSugar?: number;
  weightKg?: number;
  bmi?: number;
  calories?: number;
  recordedAt: string;
}

export const HealthMonitor: React.FC = () => {
  const { token } = useAuth();
  const [records, setRecords] = useState<VitalsRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [heartRate, setHeartRate] = useState('');
  const [bloodPressure, setBloodPressure] = useState('120/80');
  const [bloodSugar, setBloodSugar] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('175');
  const [calories, setCalories] = useState('');

  const fetchVitals = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch('/api/health/records', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVitals();
  }, [token]);

  const handleLogVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      const res = await fetch('/api/health/records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          heartRate: heartRate ? Number(heartRate) : undefined,
          bloodPressure: bloodPressure || undefined,
          bloodSugar: bloodSugar ? Number(bloodSugar) : undefined,
          weightKg: weight ? Number(weight) : undefined,
          heightCm: height ? Number(height) : undefined,
          calories: calories ? Number(calories) : undefined
        })
      });

      if (res.ok) {
        setHeartRate('');
        setBloodSugar('');
        setWeight('');
        setCalories('');
        await fetchVitals();
      } else {
        alert('Failed to log vitals');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Vitals stats summaries
  const latest = records[0] || {};
  
  // Predict risk levels
  let riskLevel = 'LOW';
  let riskColor: 'success' | 'warning' | 'danger' = 'success';
  let riskReason = 'Vitals fall within normal clinical limits. Maintain regular intake schedules.';

  if (latest.heartRate && (latest.heartRate > 100 || latest.heartRate < 60)) {
    riskLevel = 'MODERATE';
    riskColor = 'warning';
    riskReason = 'Heart rate is slightly elevated or too low. Check hydration levels.';
  }
  if (latest.bloodSugar && (latest.bloodSugar > 140 || latest.bloodSugar < 70)) {
    riskLevel = 'HIGH';
    riskColor = 'danger';
    riskReason = 'Blood glucose readings show elevated values. Avoid sugar intake and schedule a doctor consult.';
  }

  // Reverse records for charts
  const chartData = [...records].reverse().map(r => ({
    time: new Date(r.recordedAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    heartRate: r.heartRate || 75,
    bloodSugar: r.bloodSugar || 100,
    weight: r.weightKg || 70
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Health Vitals Monitor</h1>
        <p className="text-gray-400 mt-1">Track key health indicators and generate AI-driven cardiovascular risk predictions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Logger form */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Log Today's Vitals</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogVitals} className="space-y-4" autoComplete="off">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Heart Rate (BPM)</label>
                  <input
                    type="number"
                    placeholder="e.g. 72"
                    value={heartRate}
                    onChange={e => setHeartRate(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Blood Pressure</label>
                  <input
                    type="text"
                    placeholder="120/80"
                    value={bloodPressure}
                    onChange={e => setBloodPressure(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Blood Sugar (mg/dL)</label>
                  <input
                    type="number"
                    placeholder="e.g. 95"
                    value={bloodSugar}
                    onChange={e => setBloodSugar(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Calories Burned</label>
                  <input
                    type="number"
                    placeholder="e.g. 350"
                    value={calories}
                    onChange={e => setCalories(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Weight (Kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 72.5"
                    value={weight}
                    onChange={e => setWeight(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Height (Cm)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={e => setHeight(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <Button
                type="submit"
                fullWidth
              >
                Log Health Session
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Vitals Summary & Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="!p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Heart Rate</span>
                <h4 className="text-xl font-bold text-white mt-1">{latest.heartRate || '--'} <span className="text-xs text-gray-500">BPM</span></h4>
              </div>
              <Heart className="w-5 h-5 text-red-500 animate-pulse shrink-0" />
            </Card>

            <Card className="!p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Blood Sugar</span>
                <h4 className="text-xl font-bold text-white mt-1">{latest.bloodSugar || '--'} <span className="text-xs text-gray-500">mg/dL</span></h4>
              </div>
              <Droplet className="w-5 h-5 text-blue-400 shrink-0" />
            </Card>

            <Card className="!p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">BMI (Calculated)</span>
                <h4 className="text-xl font-bold text-white mt-1">{latest.bmi || '--'}</h4>
              </div>
              <Scale className="w-5 h-5 text-purple-400 shrink-0" />
            </Card>
          </div>

          {/* Predict risk card */}
          <Card className="!p-5 border-l-4 border-l-brand-500 bg-slate-900/40">
            <div className="flex gap-4 items-start">
              <div className="p-2.5 bg-white/5 rounded-xl text-brand-400 shrink-0">
                <Activity className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">AI Clinical Risk Prediction Check</span>
                  <Badge variant={riskColor}>{riskLevel} RISK</Badge>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed font-semibold">
                  {riskReason}
                </p>
              </div>
            </div>
          </Card>

          {/* Area charts */}
          {loading && records.length === 0 ? (
            <div className="text-center py-6 text-gray-500">Loading charts...</div>
          ) : records.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No Vitals Recorded"
              description="Record your heart rate or blood sugar to plot diagnostic compliance history curves."
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-xs uppercase font-bold text-gray-400">Heart Rate & Glucose Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-56 w-full">
                  {(() => {
                    const isDarkTheme = document.documentElement.classList.contains('dark');
                    return (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorHR" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorSugar" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDarkTheme ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"} />
                          <XAxis dataKey="time" stroke={isDarkTheme ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.45)"} fontSize={10} tickLine={false} />
                          <YAxis stroke={isDarkTheme ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.45)"} fontSize={10} tickLine={false} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: isDarkTheme ? '#0f172a' : '#ffffff', 
                              borderColor: isDarkTheme ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)', 
                              borderRadius: '12px',
                              boxShadow: isDarkTheme ? 'none' : '0 4px 12px rgba(0,0,0,0.05)',
                              color: isDarkTheme ? '#fff' : '#0f172a'
                            }}
                            labelStyle={{ color: isDarkTheme ? '#fff' : '#0f172a', fontSize: '11px', fontWeight: 'bold' }}
                          />
                          <Area type="monotone" dataKey="heartRate" stroke="#ef4444" fillOpacity={1} fill="url(#colorHR)" name="Heart Rate (BPM)" />
                          <Area type="monotone" dataKey="bloodSugar" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSugar)" name="Glucose (mg/dL)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
};
export default HealthMonitor;
