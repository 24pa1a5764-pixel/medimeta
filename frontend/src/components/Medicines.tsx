import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';
import { 
  Plus, 
  Trash2, 
  Clock, 
  Calendar, 
  Info, 
  Package, 
  Check, 
  X
} from 'lucide-react';

interface Reminder {
  id: string;
  reminderTime: string;
}

interface Medicine {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  instructions?: string;
  stockCount: number;
  lowStockAlert: number;
  reminders: Reminder[];
}

export const Medicines: React.FC = () => {
  const { token } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('1 Pill');
  const [frequency, setFrequency] = useState('Daily');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [stockCount, setStockCount] = useState(30);
  const [lowStockAlert, setLowStockAlert] = useState(5);
  
  // Reminders state
  const [reminderTimes, setReminderTimes] = useState<string[]>(['08:00']);
  const [newTime, setNewTime] = useState('08:00');

  // Refill state
  const [refillMedId, setRefillMedId] = useState<string | null>(null);
  const [refillAmount, setRefillAmount] = useState(30);

  const fetchMedicines = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch('/api/medicines', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setMedicines(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [token]);

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch('/api/medicines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          medicineName: name,
          dosage,
          frequency,
          startDate,
          endDate: endDate || null,
          instructions,
          stockCount,
          lowStockAlert,
          reminders: reminderTimes
        })
      });

      if (res.ok) {
        setName('');
        setInstructions('');
        setReminderTimes(['08:00']);
        setShowAddForm(false);
        await fetchMedicines();
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to add medicine');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token || !confirm('Are you sure you want to delete this medication?')) return;
    try {
      const res = await fetch(`/api/medicines/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchMedicines();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefill = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/medicines/${id}/refill`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount: Number(refillAmount) })
      });
      if (res.ok) {
        setRefillMedId(null);
        await fetchMedicines();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addReminderTime = () => {
    if (newTime && !reminderTimes.includes(newTime)) {
      setReminderTimes([...reminderTimes, newTime].sort());
    }
  };

  const removeReminderTime = (time: string) => {
    setReminderTimes(reminderTimes.filter(t => t !== time));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Your Medications</h1>
          <p className="text-gray-400 mt-1">Configure schedule intervals and manage stock refills.</p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          variant={showAddForm ? 'secondary' : 'primary'}
          className="flex items-center gap-2"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'Cancel' : 'Add Medication'}
        </Button>
      </div>

      {/* Add Medication Form */}
      {showAddForm && (
        <Card className="max-w-2xl border border-brand-500/20 animate-fadeIn">
          <CardHeader>
            <CardTitle>New Medication Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddMedicine} className="space-y-4" autoComplete="off">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Medication Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lisinopril"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Dosage</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1 Pill (10mg)"
                    value={dosage}
                    onChange={e => setDosage(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Frequency</label>
                  <select
                    value={frequency}
                    onChange={e => setFrequency(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-slate-900 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>As Needed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">End Date (Optional)</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Initial Inventory Count</label>
                  <input
                    type="number"
                    min="0"
                    value={stockCount}
                    onChange={e => setStockCount(Number(e.target.value))}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Low Stock Alert Count</label>
                  <input
                    type="number"
                    min="0"
                    value={lowStockAlert}
                    onChange={e => setLowStockAlert(Number(e.target.value))}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Special Instructions</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Take with food, avoid alcohol"
                  value={instructions}
                  onChange={e => setInstructions(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Alarms / Reminder Times</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="time"
                    value={newTime}
                    onChange={e => setNewTime(e.target.value)}
                    className="rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={addReminderTime}
                  >
                    Add Time
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {reminderTimes.map(time => (
                    <span key={time} className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500/10 text-brand-400 border border-brand-500/20 text-xs font-semibold rounded-lg">
                      <Clock className="w-3.5 h-3.5" />
                      {time}
                      <button type="button" onClick={() => removeReminderTime(time)} className="text-brand-400 hover:text-red-400 font-bold ml-1">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  fullWidth
                >
                  Create Medication Schedule
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Medication List */}
      {loading && medicines.length === 0 ? (
        <div className="text-center py-10">
          <div className="animate-spin text-brand-500 rounded-full h-8 w-8 border-b-2 border-brand-500 mx-auto" />
          <p className="text-gray-400 text-xs mt-2">Loading active medications list...</p>
        </div>
      ) : medicines.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No Medications Configured"
          description="Your medical record list is currently empty. Set up schedules and alarm tracks here."
          actionLabel="Create Medication"
          onAction={() => setShowAddForm(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {medicines.map(med => {
            const isLowStock = med.stockCount <= med.lowStockAlert;
            return (
              <Card key={med.id} className="flex flex-col justify-between space-y-4 hover:border-brand-500/30 transition-all">
                
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight">{med.medicineName}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{med.dosage} • {med.frequency}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(med.id)}
                      className="!p-2 text-gray-500 hover:text-red-400 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar className="w-3.5 h-3.5 text-brand-400" />
                    <span>
                      {new Date(med.startDate).toLocaleDateString()}
                      {med.endDate ? ` - ${new Date(med.endDate).toLocaleDateString()}` : ' (Ongoing)'}
                    </span>
                  </div>

                  {med.instructions && (
                    <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex gap-2 items-start text-xs text-gray-300">
                      <Info className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                      <span>{med.instructions}</span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Intake Alarms</span>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {med.reminders.length === 0 ? (
                        <span className="text-xs text-gray-500">No alarms set</span>
                      ) : (
                        med.reminders.map(rem => (
                          <span key={rem.id} className="px-2.5 py-1 bg-white/5 border border-white/5 text-xs text-gray-300 rounded-lg flex items-center gap-1">
                            <Clock className="w-3 h-3 text-brand-400" />
                            {rem.reminderTime}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Package className={`w-5 h-5 ${isLowStock ? 'text-yellow-505 text-yellow-500 animate-pulse' : 'text-brand-400'}`} />
                    <div>
                      <span className="text-[10px] text-gray-400 block font-semibold uppercase">Inventory</span>
                      <span className={`text-xs font-bold ${isLowStock ? 'text-yellow-500' : 'text-white'}`}>
                        {med.stockCount} left
                      </span>
                    </div>
                  </div>

                  {refillMedId === med.id ? (
                    <div className="flex gap-1.5 items-center">
                      <input
                        type="number"
                        min="1"
                        value={refillAmount}
                        onChange={e => setRefillAmount(Number(e.target.value))}
                        className="w-16 rounded bg-white/5 border border-white/10 text-white text-xs px-2 py-1.5 focus:border-brand-500 focus:outline-none"
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleRefill(med.id)}
                        className="!p-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setRefillMedId(null)}
                        className="!p-1.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant={isLowStock ? 'warning' : 'secondary'}
                      size="sm"
                      onClick={() => {
                        setRefillMedId(med.id);
                        setRefillAmount(30);
                      }}
                      className="!px-3 !py-1.5 text-xs"
                    >
                      Refill
                    </Button>
                  )}
                </div>

              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default Medicines;
