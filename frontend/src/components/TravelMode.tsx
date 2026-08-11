import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { 
  Globe, 
  MapPin, 
  PhoneCall, 
  CheckSquare, 
  Clock 
} from 'lucide-react';

export const TravelMode: React.FC = () => {
  // Checklist items
  const [checklist, setChecklist] = useState([
    { text: 'Verify medication stock levels for trip duration', done: true },
    { text: 'Copy of doctor prescriptions (OCR digitized records)', done: true },
    { text: 'Travel pill organizer box', done: false },
    { text: 'Double check destination timezone conversion schedules', done: false },
  ]);

  const [timezoneOffset, setTimezoneOffset] = useState('0');

  const toggleCheck = (idx: number) => {
    const updated = [...checklist];
    updated[idx].done = !updated[idx].done;
    setChecklist(updated);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            <Globe className="text-blue-400 w-8 h-8 animate-spin-slow shrink-0" />
            MediMeta Travel Mode
          </h1>
          <p className="text-gray-400 mt-1">Adjust medication reminders based on target destination timezones and access locale emergency contacts.</p>
        </div>
        <Badge variant="info">Travel Sync Mode</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timezone Adjuster & Checklist */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Timezone adjust panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-400" /> Timezone Synchronization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4 items-center">
                <label className="text-xs font-semibold text-gray-300">Target Timezone Offset (Hours):</label>
                <select
                  value={timezoneOffset}
                  onChange={e => setTimezoneOffset(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
                >
                  <option value="-12">-12</option>
                  <option value="-8">-8</option>
                  <option value="-5">-5 (EST)</option>
                  <option value="0">0 (GMT)</option>
                  <option value="+1">+1 (CET)</option>
                  <option value="+5.5">+5.5 (IST)</option>
                  <option value="+8">+8 (SGT)</option>
                  <option value="+10">+10</option>
                </select>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed bg-white/5 p-3.5 rounded-xl border border-white/5">
                💡 **MediMeta Synchronizer**: Activating travel mode shifts your client alarm schedules by **{timezoneOffset} hours** to ensure you ingest medication consistently without sleep disruptions.
              </p>
            </CardContent>
          </Card>

          {/* Checklist */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-brand-400" /> Travel Packing Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {checklist.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => toggleCheck(idx)}
                  className="w-full text-left p-3.5 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all flex items-center gap-3 text-xs text-gray-200"
                >
                  <span className={`w-5 h-5 rounded border flex items-center justify-center font-bold text-xs shrink-0 ${
                    item.done ? 'bg-brand-500 border-brand-500 text-white' : 'border-white/20'
                  }`}>
                    {item.done && '✓'}
                  </span>
                  <span className={item.done ? 'line-through text-gray-500 font-semibold' : 'font-semibold'}>{item.text}</span>
                </button>
              ))}
            </CardContent>
          </Card>

        </div>

        {/* Right column: Emergency contact numbers finder */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-red-500 animate-pulse" /> Emergency Finder
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1">
              <span className="font-bold text-red-500 block">Ambulance Services</span>
              <p className="text-white font-mono font-bold text-sm">911 (or local equivalent)</p>
            </div>

            <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1">
              <span className="font-bold text-yellow-500 block">Travel Assist Hotlines</span>
              <p className="text-white font-mono font-bold text-sm">+1 (800) 555-0199</p>
            </div>

            <div className="p-3.5 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1.5">
              <span className="font-bold text-brand-400 block flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Nearest Care Facility
              </span>
              <p className="text-gray-300">City Central Hospital (0.8 mi away)</p>
              <p className="text-[10px] text-gray-500">Open 24/7 • Specialized Vitals Clinic</p>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
export default TravelMode;
