import React, { useState } from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  ZAxis,
  LineChart,
  Line
} from 'recharts';
import { 
  TrendingUp, 
  Sparkles, 
  Activity, 
  Moon, 
  Heart 
} from 'lucide-react';

export const HealthAnalytics: React.FC = () => {
  // Mock analytics data for a premium dashboard feel
  const [adherenceVsSleep] = useState([
    { day: 'Mon', adherence: 100, sleepHours: 8.2, moodScore: 8 },
    { day: 'Tue', adherence: 100, sleepHours: 7.5, moodScore: 7 },
    { day: 'Wed', adherence: 50, sleepHours: 6.0, moodScore: 4 },
    { day: 'Thu', adherence: 100, sleepHours: 7.8, moodScore: 8 },
    { day: 'Fri', adherence: 100, sleepHours: 8.5, moodScore: 9 },
    { day: 'Sat', adherence: 0, sleepHours: 5.5, moodScore: 3 },
    { day: 'Sun', adherence: 100, sleepHours: 8.0, moodScore: 8 },
  ]);

  const [correlationScatter] = useState([
    { x: 100, y: 8.2, z: 80, name: 'High Adherence - Good Sleep' },
    { x: 100, y: 7.8, z: 75, name: 'High Adherence - Fair Sleep' },
    { x: 50, y: 6.0, z: 50, name: 'Partial Adherence - Poor Sleep' },
    { x: 0, y: 5.5, z: 30, name: 'Missed Adherence - Very Poor Sleep' },
    { x: 100, y: 8.5, z: 90, name: 'High Adherence - Excellent Sleep' },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">MediMeta Health Analytics</h1>
        <p className="text-gray-400 mt-1">AI-driven correlation analysis between your medication compliance, sleep cycles, and daily emotional state.</p>
      </div>

      {/* Analytics Summary Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border border-white/5">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider block text-gray-400">Weekly Adherence Rate</span>
            <h3 className="text-3xl font-extrabold text-emerald-400">85.7%</h3>
            <span className="text-[10px] text-emerald-550 font-bold">✓ Optimal compliance range</span>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border border-white/5">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider block text-gray-400">Sleep Quality Factor</span>
            <h3 className="text-3xl font-extrabold text-blue-400">7.3 hrs</h3>
            <span className="text-[10px] text-gray-500 font-semibold">Average rest time this week</span>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
            <Moon className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border border-white/5">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider block text-gray-400">Cardio Vital Avg</span>
            <h3 className="text-3xl font-extrabold text-red-400">74 BPM</h3>
            <span className="text-[10px] text-emerald-550 font-bold">Stable resting pulse</span>
          </div>
          <div className="p-3 bg-red-500/10 rounded-xl text-red-450">
            <Heart className="w-6 h-6 animate-pulse" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Adherence vs Sleep Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-400" /> Compliance vs Rest Correlation
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Analysing if missed doses impact sleep durations.</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={adherenceVsSleep}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.2)" fontSize={11} />
                <YAxis yAxisId="left" stroke="rgba(255,255,255,0.2)" fontSize={11} label={{ value: 'Adherence %', angle: -90, position: 'insideLeft', fill: '#94a3b8', style: {fontSize: 10} }} />
                <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.2)" fontSize={11} label={{ value: 'Sleep (Hrs)', angle: 90, position: 'insideRight', fill: '#94a3b8', style: {fontSize: 10} }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line yAxisId="left" type="monotone" dataKey="adherence" stroke="#10b981" strokeWidth={2} name="Medication Adherence (%)" activeDot={{ r: 6 }} />
                <Line yAxisId="right" type="monotone" dataKey="sleepHours" stroke="#3b82f6" strokeWidth={2} name="Sleep duration (Hrs)" activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scatter Correlation Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" /> Multi-Dimensional Wellness Scatter
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">X: Adherence (%), Y: Sleep (Hrs), Bubble: Mood score.</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" dataKey="x" name="Adherence" unit="%" stroke="rgba(255,255,255,0.2)" fontSize={11} />
                <YAxis type="number" dataKey="y" name="Sleep" unit=" hrs" stroke="rgba(255,255,255,0.2)" fontSize={11} />
                <ZAxis type="number" dataKey="z" range={[60, 400]} name="Mood" unit=" pts" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Scatter name="Wellness Intersect" data={correlationScatter} fill="#8b5cf6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* AI Health Predictor / Recommendations Card */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4 items-start bg-brand-500/5">
        <div className="p-3 bg-brand-500/10 rounded-xl text-brand-400 shrink-0">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
            AI Analytics Predictor Insights
          </h4>
          <p className="text-xs text-gray-300 leading-relaxed font-medium">
            Based on your data from the last 7 days, there is a strong correlation (r = 0.82) between missing your evening medication schedule and reduced deep sleep duration. Doses logged after 10:00 PM correlate with a 12% increase in restlessness. 
            <strong className="text-brand-400 block mt-1.5">Recommendation: Shift your evening alarm reminders to 8:30 PM to optimize metabolism cycles.</strong>
          </p>
        </div>
      </div>

    </div>
  );
};
