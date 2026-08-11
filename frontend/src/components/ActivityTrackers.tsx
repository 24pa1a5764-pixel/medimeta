import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';
import { 
  Droplet, 
  Moon, 
  Flame, 
  Smile, 
  Sparkles
} from 'lucide-react';

interface WaterLog {
  id: string;
  amountMl: number;
  recordedAt: string;
}

interface SleepLog {
  id: string;
  durationHours: number;
  quality: string;
  recordedAt: string;
}

interface ExerciseLog {
  id: string;
  activityType: string;
  durationMinutes: number;
  caloriesBurned?: number;
  steps?: number;
  recordedAt: string;
}

interface MoodLog {
  id: string;
  value: string;
  aiAnalysis?: string;
  recordedAt: string;
}

export const ActivityTrackers: React.FC = () => {
  const { token } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'water' | 'sleep' | 'exercise' | 'mood'>('water');

  // Logs states
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [totalWater, setTotalWater] = useState(0);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [loading, setLoading] = useState(false);

  // Form Inputs
  const [waterAmt, setWaterAmt] = useState('250');
  const [sleepHrs, setSleepHrs] = useState('');
  const [sleepQual, setSleepQual] = useState('GOOD');
  const [workoutType, setWorkoutType] = useState('Walking');
  const [workoutDuration, setWorkoutDuration] = useState('');
  const [stepsCount, setStepsCount] = useState('');

  const fetchData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      if (activeSubTab === 'water') {
        const res = await fetch('/api/trackers/water', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setWaterLogs(data.logs || []);
          setTotalWater(data.totalMl || 0);
        }
      } else if (activeSubTab === 'sleep') {
        const res = await fetch('/api/trackers/sleep', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setSleepLogs(data);
      } else if (activeSubTab === 'exercise') {
        const res = await fetch('/api/trackers/exercise', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setExerciseLogs(data);
      } else if (activeSubTab === 'mood') {
        const res = await fetch('/api/trackers/mood', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setMoodLogs(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token, activeSubTab]);

  const handleLogWater = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch('/api/trackers/water', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amountMl: Number(waterAmt) })
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogSleep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !sleepHrs) return;
    try {
      const res = await fetch('/api/trackers/sleep', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ durationHours: Number(sleepHrs), quality: sleepQual })
      });
      if (res.ok) {
        setSleepHrs('');
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !workoutDuration) return;
    
    const cal = Number(workoutDuration) * 6; // Simple mock calculation (6 cal/min)

    try {
      const res = await fetch('/api/trackers/exercise', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          activityType: workoutType,
          durationMinutes: Number(workoutDuration),
          caloriesBurned: cal,
          steps: stepsCount ? Number(stepsCount) : undefined
        })
      });
      if (res.ok) {
        setWorkoutDuration('');
        setStepsCount('');
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogMood = async (val: string) => {
    if (!token) return;
    try {
      const res = await fetch('/api/trackers/mood', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ value: val })
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const tabMeta = {
    water: { label: 'Hydration', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: Droplet },
    sleep: { label: 'Sleep Tracker', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20', icon: Moon },
    exercise: { label: 'Fitness Log', color: 'bg-red-500/10 text-red-400 border-red-500/20', icon: Flame },
    mood: { label: 'Mood Insights', color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', icon: Smile },
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Activity & Wellness Logs</h1>
        <p className="text-gray-400 mt-1">Track daily calorie burn, water volume intake, sleep quality patterns, and emotional mood levels.</p>
      </div>

      {/* Wellness Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/5 pb-2.5">
        {(['water', 'sleep', 'exercise', 'mood'] as const).map(tab => {
          const Meta = tabMeta[tab];
          const isSelected = activeSubTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl transition-all ${
                isSelected ? Meta.color + ' border' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Meta.icon className="w-4 h-4" /> {Meta.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Logger Forms */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="capitalize">Log {activeSubTab}</CardTitle>
          </CardHeader>
          <CardContent>
            {activeSubTab === 'water' && (
              <form onSubmit={handleLogWater} className="space-y-4" autoComplete="off">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Intake Amount</label>
                  <select
                    value={waterAmt}
                    onChange={e => setWaterAmt(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option value="250">Glass (250 ml)</option>
                    <option value="500">Bottle (500 ml)</option>
                    <option value="750">Thermos (750 ml)</option>
                    <option value="1000">Carafe (1000 ml)</option>
                  </select>
                </div>
                <Button type="submit" fullWidth>
                  Log Intake
                </Button>
              </form>
            )}

            {activeSubTab === 'sleep' && (
              <form onSubmit={handleLogSleep} className="space-y-4" autoComplete="off">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Hours Slept</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    placeholder="e.g. 7.5"
                    value={sleepHrs}
                    onChange={e => setSleepHrs(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Sleep Quality Rating</label>
                  <select
                    value={sleepQual}
                    onChange={e => setSleepQual(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option value="GOOD">Good Rest</option>
                    <option value="FAIR">Fair Rest</option>
                    <option value="POOR">Restless Sleep</option>
                  </select>
                </div>
                <Button type="submit" fullWidth>
                  Log Sleep Record
                </Button>
              </form>
            )}

            {activeSubTab === 'exercise' && (
              <form onSubmit={handleLogExercise} className="space-y-4" autoComplete="off">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Workout Type</label>
                  <select
                    value={workoutType}
                    onChange={e => setWorkoutType(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option>Walking</option>
                    <option>Running</option>
                    <option>Yoga</option>
                    <option>Gym Workout</option>
                    <option>Cycling</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Duration (Minutes)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 30"
                    value={workoutDuration}
                    onChange={e => setWorkoutDuration(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Steps Count (Optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={stepsCount}
                    onChange={e => setStepsCount(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <Button type="submit" fullWidth>
                  Log Workout
                </Button>
              </form>
            )}

            {activeSubTab === 'mood' && (
              <div className="space-y-4">
                <span className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">How do you feel today?</span>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { val: 'HAPPY', label: '😊' },
                    { val: 'CALM', label: '😌' },
                    { val: 'TIRED', label: '🥱' },
                    { val: 'ANXIOUS', label: '🥺' },
                    { val: 'SAD', label: '😢' },
                  ].map(mood => (
                    <button
                      key={mood.val}
                      onClick={() => handleLogMood(mood.val)}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 hover:border-brand-500/20 text-xl transition-all"
                    >
                      {mood.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Side: Visualizations and History */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Wellness Log Registry</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-6 text-xs text-gray-500">Loading wellness registry...</div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                
                {/* Hydration Visual Goal */}
                {activeSubTab === 'water' && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 flex justify-between items-center">
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Today's Hydration Target</span>
                        <h4 className="text-2xl font-bold text-blue-400">{totalWater} ml <span className="text-xs text-gray-500">/ 3000 ml target</span></h4>
                      </div>
                      <Droplet className="w-8 h-8 text-blue-500 animate-pulse" />
                    </div>
                    
                    {waterLogs.length === 0 ? (
                      <EmptyState icon={Droplet} title="No Hydration Logged" description="Pint glasses or bottles logged will display here." />
                    ) : (
                      waterLogs.map(log => (
                        <div key={log.id} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs flex justify-between">
                          <span className="font-semibold text-white">Consumed {log.amountMl} ml</span>
                          <span className="text-gray-500">{new Date(log.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Sleep logs list */}
                {activeSubTab === 'sleep' && (
                  sleepLogs.length === 0 ? (
                    <EmptyState icon={Moon} title="No Sleep Logs" description="Record your nightly rest quality factors." />
                  ) : (
                    sleepLogs.map(log => (
                      <div key={log.id} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-white">Slept {log.durationHours} Hours</span>
                          <p className="text-[10px] text-gray-500 mt-0.5">Rating: {log.quality}</p>
                        </div>
                        <span className="text-gray-500">{new Date(log.recordedAt).toLocaleDateString()}</span>
                      </div>
                    ))
                  )
                )}

                {/* Exercise logs */}
                {activeSubTab === 'exercise' && (
                  exerciseLogs.length === 0 ? (
                    <EmptyState icon={Flame} title="No Fitness Logs" description="Record fitness, steps, and activity timers." />
                  ) : (
                    exerciseLogs.map(log => (
                      <div key={log.id} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-white">{log.activityType} ({log.durationMinutes} Mins)</span>
                          <p className="text-[10px] text-gray-400 mt-0.5">Calories burned: {log.caloriesBurned} kcal {log.steps ? `• ${log.steps} steps` : ''}</p>
                        </div>
                        <span className="text-gray-500">{new Date(log.recordedAt).toLocaleDateString()}</span>
                      </div>
                    ))
                  )
                )}

                {/* Mood analyzer panels */}
                {activeSubTab === 'mood' && (
                  moodLogs.length === 0 ? (
                    <EmptyState icon={Smile} title="No Mood History" description="Record daily emotional wellness values." />
                  ) : (
                    moodLogs.map(log => (
                      <div key={log.id} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            Mood status: {
                              log.value === 'HAPPY' ? '😊 Happy' :
                              log.value === 'CALM' ? '😌 Calm' :
                              log.value === 'TIRED' ? '🥱 Tired' :
                              log.value === 'ANXIOUS' ? '🥺 Anxious' : '😢 Sad'
                            }
                          </span>
                          <span className="text-gray-500">{new Date(log.recordedAt).toLocaleDateString()}</span>
                        </div>
                        {log.aiAnalysis && (
                          <div className="p-2.5 rounded bg-brand-500/5 border border-brand-500/10 text-xs text-brand-400 flex gap-2 items-start leading-relaxed font-semibold">
                            <Sparkles className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                            <span>{log.aiAnalysis}</span>
                          </div>
                        )}
                      </div>
                    ))
                  )
                )}

              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
export default ActivityTrackers;
