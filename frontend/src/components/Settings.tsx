import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Settings as SettingsIcon, Bell, Globe, Shield, Download, Trash2 } from 'lucide-react';

export const Settings: React.FC<{ addToast: (msg: string, type: 'success' | 'error') => void }> = ({ addToast }) => {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushReminders, setPushReminders] = useState(true);
  const [stockAlerts, setStockAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  const [language, setLanguage] = useState('English');
  const [timezone, setTimezone] = useState('GMT +05:30');
  
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      addToast('System and notification preferences updated.', 'success');
    } catch (err) {
      addToast('Failed to save settings preferences.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDataExport = () => {
    // Generate a simple JSON download
    const exportData = {
      exporter: 'MediMeta AI Client',
      exportedAt: new Date().toISOString(),
      disclaimer: 'This is sample diagnostic telemetry. Consult your medical clinic for signed records.'
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medimeta-health-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    addToast('Patient data compilation ready for download.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <SettingsIcon className="text-brand-400 w-8 h-8" /> System Settings
          </h1>
          <p className="text-gray-400 mt-1">Configure reminder notification alerts channels, privacy settings, and export patient archives.</p>
        </div>
        <Badge variant="neutral">System Config</Badge>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side Settings fields */}
        <div className="lg:col-span-2 space-y-6">
          {/* Notifications Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-brand-400" /> Intake Notification Channels
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/5 rounded-xl text-sm">
                <div>
                  <span className="font-semibold text-white block">Email Reminders</span>
                  <p className="text-xs text-gray-400 mt-0.5">Send intake summaries and schedule reminders to registered address.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEmailAlerts(!emailAlerts)}
                  className={`w-11 h-6 rounded-full transition-all relative ${
                    emailAlerts ? 'bg-brand-500' : 'bg-white/10'
                  }`}
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all ${
                    emailAlerts ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/5 rounded-xl text-sm">
                <div>
                  <span className="font-semibold text-white block">Push/Browser Reminders</span>
                  <p className="text-xs text-gray-400 mt-0.5">Display push notification reminders at scheduled alarm intake hours.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPushReminders(!pushReminders)}
                  className={`w-11 h-6 rounded-full transition-all relative ${
                    pushReminders ? 'bg-brand-500' : 'bg-white/10'
                  }`}
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all ${
                    pushReminders ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/5 rounded-xl text-sm">
                <div>
                  <span className="font-semibold text-white block">Low Inventory Warnings</span>
                  <p className="text-xs text-gray-400 mt-0.5">Notify when active medicine stock count drops below critical thresholds.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStockAlerts(!stockAlerts)}
                  className={`w-11 h-6 rounded-full transition-all relative ${
                    stockAlerts ? 'bg-brand-500' : 'bg-white/10'
                  }`}
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all ${
                    stockAlerts ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/5 rounded-xl text-sm">
                <div>
                  <span className="font-semibold text-white block">Weekly Health Digest</span>
                  <p className="text-xs text-gray-400 mt-0.5">Receive weekly compliance analytics, vitals average logs, and summaries.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setWeeklyDigest(!weeklyDigest)}
                  className={`w-11 h-6 rounded-full transition-all relative ${
                    weeklyDigest ? 'bg-brand-500' : 'bg-white/10'
                  }`}
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all ${
                    weeklyDigest ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Regional Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-brand-400" /> Locale & Regional Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Interface Language</label>
                <select
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  className="mt-2 block w-full rounded-xl bg-[#0f172a] border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                >
                  <option>English</option>
                  <option>Spanish (Español)</option>
                  <option>French (Français)</option>
                  <option>German (Deutsch)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">System Timezone</label>
                <select
                  value={timezone}
                  onChange={e => setTimezone(e.target.value)}
                  className="mt-2 block w-full rounded-xl bg-[#0f172a] border border-white/10 text-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-0"
                >
                  <option>GMT -08:00 (PST)</option>
                  <option>GMT -05:00 (EST)</option>
                  <option>GMT +00:00 (UTC)</option>
                  <option>GMT +01:00 (CET)</option>
                  <option>GMT +05:30 (IST)</option>
                  <option>GMT +08:00 (SGT)</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column settings: Data export, privacy disclaimer and save controls */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-brand-400" /> Security & Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-xs leading-normal">
                <span className="text-white font-bold block">Caregiver Authorization Context</span>
                <p className="text-gray-400">
                  Caregivers linked to your profile in the Network tab can view your real-time medication schedule logs and compliance reports.
                </p>
                <p className="text-gray-400">
                  You can revoke permissions at any time under the **Caregivers** menu option.
                </p>
              </div>

              <div className="border-t border-white/5 pt-4 space-y-3">
                <span className="text-xs text-white font-bold block">Backup & Control</span>
                
                <Button 
                  type="button" 
                  variant="secondary" 
                  size="sm" 
                  fullWidth 
                  onClick={handleDataExport}
                  className="flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-brand-400" /> Export Medical Logs
                </Button>

                <Button 
                  type="button" 
                  variant="danger" 
                  size="sm" 
                  fullWidth
                  className="flex items-center justify-center gap-2"
                  onClick={() => {
                    if (confirm("Permanently wipe local browser cache files? This doesn't delete database tables.")) {
                      localStorage.clear();
                      addToast("Cache cleared. Refresh page.", "success");
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 text-red-500" /> Wipe Client Cache
                </Button>
              </div>

              <div className="border-t border-white/5 pt-4">
                <Button
                  type="submit"
                  loading={saving}
                  fullWidth
                  size="lg"
                >
                  Save Settings
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>

      </form>
    </div>
  );
};
export default Settings;
