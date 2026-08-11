import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { EmptyState } from './ui/EmptyState';
import { 
  Calendar, 
  Award
} from 'lucide-react';

interface VaccineRecord {
  name: string;
  status: 'COMPLETED' | 'SCHEDULED';
  date?: string;
  notes?: string;
}

export const VaccinationTracker: React.FC = () => {
  const [records, setRecords] = useState<VaccineRecord[]>([
    { name: 'COVID-19 (Pfizer Booster)', status: 'COMPLETED', date: '2025-11-12', notes: 'Dose 3 completed at general clinic' },
    { name: 'Influenza (Seasonal Flu Shot)', status: 'COMPLETED', date: '2025-10-05', notes: 'Annual seasonal flu vaccine' },
    { name: 'Tetanus, Diphtheria, Pertussis (Tdap)', status: 'SCHEDULED', date: '2026-09-18', notes: 'Booster scheduled every 10 years' },
  ]);

  // Form states
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'COMPLETED' | 'SCHEDULED'>('COMPLETED');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  const handleAddVaccine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setRecords([...records, { name, status, date, notes }]);
    setName('');
    setDate('');
    setNotes('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Vaccination Tracker</h1>
        <p className="text-gray-400 mt-1">Log immunization timelines and manage certificates.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Logger form */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Log Immunization</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddVaccine} className="space-y-4" autoComplete="off">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Vaccine / Shot Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hepatitis B"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Status</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as any)}
                    className="mt-1.5 block w-full rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  >
                    <option value="COMPLETED">Completed</option>
                    <option value="SCHEDULED">Scheduled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Clinic center location details"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                fullWidth
              >
                Add Vaccine Record
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* History registry */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-400" /> Immunization Registry
            </CardTitle>
          </CardHeader>
          <CardContent>
            {records.length === 0 ? (
              <EmptyState
                icon={Award}
                title="No Vaccinations Logged"
                description="List certificates and immunization schedules here."
              />
            ) : (
              <div className="space-y-3">
                {records.map((rec, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 flex justify-between items-center text-xs gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <h4 className="font-bold text-white text-sm truncate">{rec.name}</h4>
                      {rec.notes && <p className="text-gray-400 text-xs leading-normal">{rec.notes}</p>}
                      {rec.date && (
                        <p className="text-[10px] text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-brand-400" /> {new Date(rec.date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0">
                      {rec.status === 'COMPLETED' ? (
                        <Badge variant="success">Completed</Badge>
                      ) : (
                        <Badge variant="warning">Scheduled</Badge>
                      )}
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
export default VaccinationTracker;
