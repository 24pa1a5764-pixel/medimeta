import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Clock, 
  Search, 
  Navigation, 
  SlidersHorizontal,
  FlameKindling
} from 'lucide-react';

interface Hospital {
  id: string;
  name: string;
  distance: string;
  specialty: 'Emergency' | 'Cardiology' | 'Pediatrics' | 'General';
  status: 'Available' | 'Busy' | 'Highly Busy';
  waitMinutes: number;
  phone: string;
  address: string;
}

export const HospitalsFinder: React.FC = () => {
  const [filter, setFilter] = useState<'All' | 'Emergency' | 'Cardiology' | 'Pediatrics' | 'General'>('All');
  const [search, setSearch] = useState('');

  const [hospitals] = useState<Hospital[]>([
    {
      id: '1',
      name: 'MediMeta General Hospital',
      distance: '0.8 miles',
      specialty: 'Emergency',
      status: 'Available',
      waitMinutes: 10,
      phone: '+1 (555) 0199',
      address: '742 Evergreen Terrace, Clinic District'
    },
    {
      id: '2',
      name: 'St. Jude Heart & Vascular Center',
      distance: '2.4 miles',
      specialty: 'Cardiology',
      status: 'Busy',
      waitMinutes: 35,
      phone: '+1 (555) 0244',
      address: '104 Medical Plaza, Cardiology Wing'
    },
    {
      id: '3',
      name: 'Kindercare Pediatrics Clinic',
      distance: '3.1 miles',
      specialty: 'Pediatrics',
      status: 'Available',
      waitMinutes: 5,
      phone: '+1 (555) 0351',
      address: '402 Oak Avenue, Pediatric Center'
    },
    {
      id: '4',
      name: 'Mercy Urgent Care Station',
      distance: '1.5 miles',
      specialty: 'Emergency',
      status: 'Highly Busy',
      waitMinutes: 70,
      phone: '+1 (555) 0188',
      address: '88 Expressway Road, Suite A'
    },
    {
      id: '5',
      name: 'Lakeside Family Physicians',
      distance: '4.0 miles',
      specialty: 'General',
      status: 'Available',
      waitMinutes: 15,
      phone: '+1 (555) 0462',
      address: '12 Blue Lake Drive, Wellness Center'
    }
  ]);

  const filteredHospitals = hospitals.filter(h => {
    const matchesFilter = filter === 'All' || h.specialty === filter;
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) || 
                          h.address.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hospitals & Emergency Locator</h1>
        <p className="text-gray-400 mt-1">Locate nearby emergency rooms, heart clinics, and pediatrics with live wait-times and GPS directions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Filter / Search panel */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-white/5 space-y-5 h-fit">
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-brand-400" /> Filter Options
          </h2>

          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search name or address..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3.5 py-2.5 text-xs focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-450 uppercase tracking-wider text-gray-400">Department / Specialty</label>
            <div className="flex flex-col gap-1.5">
              {(['All', 'Emergency', 'Cardiology', 'Pediatrics', 'General'] as const).map(spec => (
                <button
                  key={spec}
                  onClick={() => setFilter(spec)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    filter === spec
                      ? 'bg-brand-500/10 border-brand-500 text-brand-400'
                      : 'bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:text-white'
                  }`}
                >
                  {spec === 'All' ? 'All Departments' : spec}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* List of Hospitals & Mock Map representation */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Mock Interactive SVG Map */}
          <div className="glass-panel p-5 rounded-2xl border border-white/5 overflow-hidden h-48 bg-slate-905 relative flex items-center justify-center bg-slate-900/60">
            {/* Visual aesthetic backdrop grid pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.08),rgba(255,255,255,0))]" />
            <div className="relative text-center space-y-2 z-10">
              <MapPin className="w-8 h-8 text-brand-500 mx-auto animate-bounce" />
              <span className="text-xs font-bold text-white block">Visual Map Overlay Active</span>
              <p className="text-[10px] text-gray-500 max-w-sm">Showing {filteredHospitals.length} pins based on filters. GPS accuracy: ± 5m.</p>
            </div>
            
            {/* Simulated hospital pins scattered around */}
            {filteredHospitals.map((h, i) => (
              <div 
                key={h.id} 
                className="absolute w-2.5 h-2.5 bg-brand-500 rounded-full border border-white pulse-glow"
                style={{
                  top: `${30 + (i * 25) % 50}%`,
                  left: `${20 + (i * 18) % 65}%`
                }}
              />
            ))}
          </div>

          {/* Directory list */}
          <div className="space-y-4">
            {filteredHospitals.length === 0 ? (
              <div className="glass-panel p-8 text-center text-sm text-gray-500 rounded-2xl">
                No clinics or hospitals match your search parameter.
              </div>
            ) : (
              filteredHospitals.map(hospital => (
                <div key={hospital.id} className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:border-white/10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-base">{hospital.name}</h4>
                      <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider ${
                        hospital.specialty === 'Emergency' ? 'bg-red-500/10 text-red-500' :
                        hospital.specialty === 'Cardiology' ? 'bg-purple-500/10 text-purple-400' :
                        hospital.specialty === 'Pediatrics' ? 'bg-blue-500/10 text-blue-400' : 'bg-gray-500/10 text-gray-400'
                      }`}>
                        {hospital.specialty}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{hospital.address} • <strong className="text-gray-300">{hospital.distance}</strong></p>
                    <div className="flex gap-4 pt-1.5 text-[10px] text-gray-500">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-brand-400" /> Wait time: {hospital.waitMinutes} mins</span>
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-brand-400" /> {hospital.phone}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 shrink-0 w-full md:w-auto">
                    <a
                      href={`tel:${hospital.phone}`}
                      className="flex-1 md:flex-none text-center px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 font-bold hover:bg-white/10 transition-colors"
                    >
                      Call Clinic
                    </a>
                    <button
                      onClick={() => alert(`Navigating path to ${hospital.name}...`)}
                      className="flex-1 md:flex-none py-2 px-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Navigation className="w-3.5 h-3.5" /> Navigate
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
