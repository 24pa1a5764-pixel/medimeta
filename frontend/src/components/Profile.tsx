import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { User, Phone, Mail, ShieldAlert, UserCheck } from 'lucide-react';

interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
  email: string;
}

export const Profile: React.FC<{ addToast: (msg: string, type: 'success' | 'error') => void }> = ({ addToast }) => {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [allergies, setAllergies] = useState('');
  const [chronicDiseases, setChronicDiseases] = useState('');

  // Emergency Contacts state
  const [contacts, setContacts] = useState<EmergencyContact[]>([
    { name: '', relation: '', phone: '', email: '' }
  ]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const res = await fetch('/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setName(data.name || '');
          setPhone(data.phone || '');
          if (data.patientProfile) {
            setBloodGroup(data.patientProfile.bloodGroup || 'O+');
            setAge(data.patientProfile.age ? String(data.patientProfile.age) : '');
            setGender(data.patientProfile.gender || 'Male');
            setHeightCm(data.patientProfile.heightCm ? String(data.patientProfile.heightCm) : '');
            setWeightKg(data.patientProfile.weightKg ? String(data.patientProfile.weightKg) : '');
            setAllergies(data.patientProfile.allergies || '');
            setChronicDiseases(data.patientProfile.chronicDiseases || '');
          }
          if (data.emergencyContacts && data.emergencyContacts.length > 0) {
            setContacts(data.emergencyContacts);
          }
        }
      } catch (err) {
        console.error(err);
        addToast('Failed to load profile details.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleAddContact = () => {
    setContacts([...contacts, { name: '', relation: '', phone: '', email: '' }]);
  };

  const handleRemoveContact = (index: number) => {
    setContacts(contacts.filter((_, idx) => idx !== index));
  };

  const handleContactChange = (index: number, field: keyof EmergencyContact, val: string) => {
    const updated = [...contacts];
    updated[index][field] = val;
    setContacts(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      setSaving(true);
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          phone,
          bloodGroup,
          age: age ? Number(age) : null,
          gender,
          heightCm: heightCm ? Number(heightCm) : null,
          weightKg: weightKg ? Number(weightKg) : null,
          allergies,
          chronicDiseases,
          emergencyContacts: contacts.filter(c => c.name && c.phone)
        })
      });

      if (res.ok) {
        addToast('Profile changes saved successfully!', 'success');
      } else {
        const err = await res.json();
        addToast(err.error || 'Failed to save profile changes.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Connection failure. Try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin text-brand-500 rounded-full h-8 w-8 border-b-2 border-brand-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <UserCheck className="text-brand-400 w-8 h-8" /> User Health Profile
          </h1>
          <p className="text-gray-400 mt-1">Configure emergency contacts, allergies, and core biological vitals identifiers.</p>
        </div>
        <Badge variant="success">Patient Profile Active</Badge>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: General Profile Vitals */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-brand-400" /> Personal & Medical Vitals Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Phone Contact</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Age (Years)</label>
                  <input
                    type="number"
                    value={age}
                    onChange={e => setAge(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Gender</label>
                  <select
                    value={gender}
                    onChange={e => setGender(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-[#0f172a] border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Height (cm)</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={e => setHeightCm(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Weight (kg)</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={e => setWeightKg(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Blood Group Type</label>
                  <select
                    value={bloodGroup}
                    onChange={e => setBloodGroup(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-[#0f172a] border border-white/10 text-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  >
                    <option>O+</option>
                    <option>O-</option>
                    <option>A+</option>
                    <option>A-</option>
                    <option>B+</option>
                    <option>B-</option>
                    <option>AB+</option>
                    <option>AB-</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Allergies (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Penicillin, Peanuts"
                    value={allergies}
                    onChange={e => setAllergies(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Chronic Conditions / Diseases</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Hypertension, Type 2 Diabetes"
                  value={chronicDiseases}
                  onChange={e => setChronicDiseases(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-0 leading-relaxed"
                />
              </div>
            </CardContent>
          </Card>

          {/* Emergency contacts card */}
          <Card>
            <CardHeader className="flex justify-between items-center flex-row">
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-400" /> Emergency Dispatch Contacts
              </CardTitle>
              <Button type="button" variant="secondary" size="sm" onClick={handleAddContact}>
                + Add Contact
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {contacts.map((contact, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3 relative">
                  {contacts.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleRemoveContact(idx)} 
                      className="absolute top-2 right-2 !p-1 text-gray-500 hover:text-red-400"
                    >
                      Delete
                    </Button>
                  )}
                  <span className="text-[10px] uppercase font-bold text-gray-400">Emergency Contact #{idx + 1}</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Contact Name</label>
                      <input
                        type="text"
                        required
                        value={contact.name}
                        onChange={e => handleContactChange(idx, 'name', e.target.value)}
                        className="mt-1 block w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none focus:ring-0"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Relationship</label>
                      <input
                        type="text"
                        placeholder="e.g. Spouse, Doctor"
                        value={contact.relation}
                        onChange={e => handleContactChange(idx, 'relation', e.target.value)}
                        className="mt-1 block w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none focus:ring-0"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Phone</label>
                      <input
                        type="tel"
                        required
                        value={contact.phone}
                        onChange={e => handleContactChange(idx, 'phone', e.target.value)}
                        className="mt-1 block w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none focus:ring-0"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Email (Optional)</label>
                      <input
                        type="email"
                        value={contact.email}
                        onChange={e => handleContactChange(idx, 'email', e.target.value)}
                        className="mt-1 block w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none focus:ring-0"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Quick Health Status Summary Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Health Card Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Avatar Card */}
              <div className="text-center space-y-3">
                <div className="w-20 h-20 bg-brand-500/10 text-brand-500 border border-brand-500/20 rounded-full flex items-center justify-center mx-auto text-3xl font-extrabold shadow-lg">
                  {name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white tracking-tight">{name || 'John Doe'}</h4>
                  <p className="text-xs text-gray-400 flex items-center justify-center gap-1.5 mt-1">
                    <Mail className="w-3.5 h-3.5 text-brand-500" /> {user?.email}
                  </p>
                  {phone && (
                    <p className="text-xs text-gray-400 flex items-center justify-center gap-1.5 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-brand-500" /> {phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Bio Stats badge panel */}
              <div className="bg-white/5 border border-white/5 p-4 rounded-2xl grid grid-cols-2 gap-4">
                <div className="text-center p-2 rounded-lg bg-slate-900/50">
                  <span className="text-[10px] text-gray-400 font-semibold block uppercase">Blood Type</span>
                  <span className="text-lg font-bold text-red-400 mt-1 block">{bloodGroup}</span>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-900/50">
                  <span className="text-[10px] text-gray-400 font-semibold block uppercase">Age</span>
                  <span className="text-lg font-bold text-white mt-1 block">{age ? `${age} yrs` : '--'}</span>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-900/50">
                  <span className="text-[10px] text-gray-400 font-semibold block uppercase">Height</span>
                  <span className="text-sm font-bold text-white mt-1 block">{heightCm ? `${heightCm} cm` : '--'}</span>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-900/50">
                  <span className="text-[10px] text-gray-400 font-semibold block uppercase">Weight</span>
                  <span className="text-sm font-bold text-white mt-1 block">{weightKg ? `${weightKg} kg` : '--'}</span>
                </div>
              </div>

              {/* Alerts Warning */}
              {(allergies || chronicDiseases) && (
                <div className="p-4 rounded-2xl bg-yellow-500/5 border border-yellow-500/10 space-y-3">
                  <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider block flex items-center gap-1">
                    <ShieldAlert className="w-4 h-4 text-yellow-500 shrink-0" /> Safety Alert Medical Context
                  </span>
                  {allergies && (
                    <div className="text-xs">
                      <strong className="text-white block font-semibold">Active Allergies:</strong>
                      <span className="text-gray-300 leading-relaxed mt-0.5 block">{allergies}</span>
                    </div>
                  )}
                  {chronicDiseases && (
                    <div className="text-xs border-t border-white/5 pt-2">
                      <strong className="text-white block font-semibold">Chronic Conditions:</strong>
                      <span className="text-gray-300 leading-relaxed mt-0.5 block">{chronicDiseases}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Save Button */}
              <Button
                type="submit"
                loading={saving}
                fullWidth
                size="lg"
              >
                Save Profile Vitals
              </Button>

            </CardContent>
          </Card>
        </div>

      </form>
    </div>
  );
};
