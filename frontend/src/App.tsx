import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Dashboard } from './components/Dashboard';
import { Medicines } from './components/Medicines';
import { Prescriptions } from './components/Prescriptions';
import { AIAdvisor } from './components/AIAdvisor';
import { Caregivers } from './components/Caregivers';

// Role Dashboards
import { DoctorDashboard } from './components/DoctorDashboard';
import { CaregiverDashboard } from './components/CaregiverDashboard';
import { PharmacistDashboard } from './components/PharmacistDashboard';
import { AdminDashboard } from './components/AdminDashboard';

// Patient Trackers
import { HealthMonitor } from './components/HealthMonitor';
import { LabReports } from './components/LabReports';
import { VaccinationTracker } from './components/VaccinationTracker';
import { TravelMode } from './components/TravelMode';
import { ActivityTrackers } from './components/ActivityTrackers';

// Profile & Settings
import { Profile } from './components/Profile';
import { Settings as SettingsPage } from './components/Settings';

// New Patient Modules
import { HealthAnalytics } from './components/HealthAnalytics';
import { HospitalsFinder } from './components/HospitalsFinder';
import { FoodNutrition } from './components/FoodNutrition';

// Reusable Toast Components
import { ToastContainer } from './components/ui/Toast';
import type { ToastItem } from './components/ui/Toast';

import './App.css';

import { 
  LayoutDashboard, 
  PlusCircle, 
  FileText, 
  Bot, 
  Users, 
  LogOut, 
  Activity, 
  ShieldAlert,
  Moon,
  Sun,
  BarChart2,
  Apple,
  Map,
  Globe,
  Award,
  FolderOpen,
  Settings,
  User,
  Bell,
  Menu,
  X,
  Heart,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  time: string;
  read: boolean;
}

const AppContent: React.FC = () => {
  const { user, loading, login, register, logout } = useAuth();
  
  // Theme state
  const [darkMode, setDarkMode] = useState(true);

  // Tab state for Patients
  const [patientTab, setPatientTab] = useState<'dashboard' | 'medicines' | 'prescriptions' | 'ai' | 'vitals' | 'activity' | 'labs' | 'vaccine' | 'travel' | 'caregivers' | 'profile' | 'settings' | 'analytics' | 'hospitals' | 'nutrition'>('dashboard');

  // Mobile menu open
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  
  // Notification center state
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: '1',
      title: 'Low Medication Stock Warning',
      message: 'Metformin inventory level is critically low (4 pills left). Please request a refill.',
      type: 'warning',
      time: '10m ago',
      read: false
    },
    {
      id: '2',
      title: 'Clinic Appointment Reminded',
      message: 'Cardio Checkup appointment scheduled with Dr. Emily Carter tomorrow at 10:00 AM.',
      type: 'info',
      time: '1h ago',
      read: false
    },
    {
      id: '3',
      title: 'Lab Analysis Ready',
      message: 'AI successfully deciphered your Blood Chemistry report values.',
      type: 'success',
      time: '3h ago',
      read: false
    },
    {
      id: '4',
      title: 'Medication Intake Alert',
      message: 'Time to log: Lisinopril 10mg morning dose.',
      type: 'alert',
      time: '5h ago',
      read: true
    }
  ]);
  
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  // Auth screen toggle
  const [isLogin, setIsLogin] = useState(true);
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('PATIENT');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Toast Helpers
  const addToast = (message: string, type: 'success' | 'warning' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);

    try {
      if (isLogin) {
        const res = await login(email, password);
        if (!res.success) setAuthError(res.error || 'Invalid credentials');
        else addToast('Signed in successfully!', 'success');
      } else {
        const res = await register(name, email, password, phone, role);
        if (!res.success) setAuthError(res.error || 'Failed to register account');
        else addToast('Account registered successfully!', 'success');
      }
    } catch (err) {
      setAuthError('Connection failure.');
      addToast('Authentication network error.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast('Marked all as read', 'info');
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0b0f19] text-brand-500">
        <Activity className="animate-spin w-12 h-12" />
      </div>
    );
  }

  // Not authenticated screen
  if (!user) {
    return (
      <div className={`flex items-center justify-center min-h-screen px-4 py-12 relative overflow-hidden transition-all ${
        darkMode ? 'bg-[#0b0f19]' : 'bg-gray-50'
      }`}>
        {darkMode && (
          <>
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
          </>
        )}

        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`absolute top-6 right-6 p-3 rounded-xl border transition-all ${
            darkMode 
              ? 'bg-slate-900/50 border-white/10 text-yellow-400 hover:bg-slate-800' 
              : 'bg-white border-gray-200 text-slate-800 hover:bg-gray-100 shadow-sm'
          }`}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className={`max-w-md w-full p-8 rounded-3xl space-y-6 relative border transition-all ${
          darkMode 
            ? 'glass-panel border-white/5 shadow-2xl' 
            : 'bg-white border-gray-200 shadow-xl'
        } animate-scaleIn`}>
          
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-brand-500/10 text-brand-500 rounded-2xl flex items-center justify-center mx-auto pulse-glow">
              <Activity className="w-6 h-6" />
            </div>
            <h2 className={`text-3xl font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>MediMeta AI</h2>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {isLogin ? 'Sign in to access medication reminders' : 'Create an account to start tracking'}
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold rounded-xl flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                  className={`mt-1 block w-full rounded-xl px-4 py-2.5 text-sm focus:ring-0 focus:outline-none transition-all ${
                    darkMode 
                      ? 'bg-white/5 border border-white/10 text-white focus:border-brand-500' 
                      : 'bg-gray-100 border border-gray-200 text-gray-900 focus:border-brand-500'
                  }`}
                />
              </div>
            )}

            <div>
              <label className={`block text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Email Address</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                className={`mt-1 block w-full rounded-xl px-4 py-2.5 text-sm focus:ring-0 focus:outline-none transition-all ${
                  darkMode 
                    ? 'bg-white/5 border border-white/10 text-white focus:border-brand-500' 
                    : 'bg-gray-100 border border-gray-200 text-gray-900 focus:border-brand-500'
                }`}
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"}
                className={`mt-1 block w-full rounded-xl px-4 py-2.5 text-sm focus:ring-0 focus:outline-none transition-all ${
                  darkMode 
                    ? 'bg-white/5 border border-white/10 text-white focus:border-brand-500' 
                    : 'bg-gray-100 border border-gray-200 text-gray-900 focus:border-brand-500'
                }`}
              />
            </div>

            {!isLogin && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Phone (Optional)</label>
                  <input
                    type="tel"
                    placeholder="+1..."
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    autoComplete="tel"
                    className={`mt-1 block w-full rounded-xl px-4 py-2.5 text-sm focus:ring-0 focus:outline-none transition-all ${
                      darkMode 
                        ? 'bg-white/5 border border-white/10 text-white focus:border-brand-500' 
                        : 'bg-gray-100 border border-gray-200 text-gray-900 focus:border-brand-500'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Account Type</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as any)}
                    autoComplete="off"
                    className={`mt-1 block w-full rounded-xl px-4 py-2.5 text-sm focus:ring-0 focus:outline-none transition-all ${
                      darkMode 
                        ? 'bg-[#0f172a] border border-white/10 text-white focus:border-brand-500' 
                        : 'bg-gray-100 border border-gray-200 text-gray-900 focus:border-brand-500'
                    }`}
                  >
                    <option value="PATIENT">Patient</option>
                    <option value="DOCTOR">Doctor</option>
                    <option value="CAREGIVER">Caregiver</option>
                    <option value="PHARMACIST">Pharmacist</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-1.5"
            >
              {submitting && <Activity className="w-4 h-4 animate-spin" />}
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setAuthError(null);
              }}
              className="text-xs text-brand-505 hover:underline font-semibold"
            >
              {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userRole = user.role || 'PATIENT';

  // Navigation render helpers for Active tab checking
  const navItemClass = (tab: typeof patientTab) => {
    const isSelected = patientTab === tab;
    if (isSelected) {
      return `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
        darkMode 
          ? 'bg-brand-500 text-white shadow-md glow-bg-green' 
          : 'bg-brand-100/70 text-emerald-800 border border-brand-500/20'
      }`;
    }
    return `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
      darkMode 
        ? 'text-gray-400 hover:text-brand-500 hover:bg-white/5' 
        : 'text-slate-600 hover:text-emerald-700 hover:bg-brand-50/50'
    }`;
  };

  const patientSidebarNavigation = (
    <div className="space-y-6">
      {/* Category: MAIN */}
      <div className="space-y-1.5">
        <span className="text-[10px] uppercase font-bold text-gray-550 block px-4 tracking-wider text-gray-500">Main</span>
        <div className="space-y-0.5">
          <button onClick={() => { setPatientTab('dashboard'); setMobileMenuOpen(false); }} className={navItemClass('dashboard')}>
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </button>
          <button onClick={() => { setPatientTab('analytics'); setMobileMenuOpen(false); }} className={navItemClass('analytics')}>
            <BarChart2 className="w-4 h-4" /> Analytics
          </button>
          <button onClick={() => { setPatientTab('medicines'); setMobileMenuOpen(false); }} className={navItemClass('medicines')}>
            <PlusCircle className="w-4 h-4" /> Medications
          </button>
          <button onClick={() => { setPatientTab('vitals'); setMobileMenuOpen(false); }} className={navItemClass('vitals')}>
            <Heart className="w-4 h-4" /> Health Monitor
          </button>
          <button onClick={() => { setPatientTab('activity'); setMobileMenuOpen(false); }} className={navItemClass('activity')}>
            <Activity className="w-4 h-4" /> Vitals
          </button>
        </div>
      </div>

      {/* Category: HEALTH RECORDS */}
      <div className="space-y-1.5">
        <span className="text-[10px] uppercase font-bold text-gray-550 block px-4 tracking-wider text-gray-500">Health Records</span>
        <div className="space-y-0.5">
          <button onClick={() => { setPatientTab('prescriptions'); setMobileMenuOpen(false); }} className={navItemClass('prescriptions')}>
            <FileText className="w-4 h-4" /> Prescription Scanner
          </button>
          <button onClick={() => { setPatientTab('labs'); setMobileMenuOpen(false); }} className={navItemClass('labs')}>
            <FolderOpen className="w-4 h-4" /> Lab Reports
          </button>
          <button onClick={() => { setPatientTab('vaccine'); setMobileMenuOpen(false); }} className={navItemClass('vaccine')}>
            <Award className="w-4 h-4" /> Vaccinations
          </button>
        </div>
      </div>

      {/* Category: SERVICES */}
      <div className="space-y-1.5">
        <span className="text-[10px] uppercase font-bold text-gray-550 block px-4 tracking-wider text-gray-500">Services</span>
        <div className="space-y-0.5">
          <button onClick={() => { setPatientTab('ai'); setMobileMenuOpen(false); }} className={navItemClass('ai')}>
            <Bot className="w-4 h-4" /> AI Assistant
          </button>
          <button onClick={() => { setPatientTab('nutrition'); setMobileMenuOpen(false); }} className={navItemClass('nutrition')}>
            <Apple className="w-4 h-4" /> Diet & Nutrition
          </button>
          <button onClick={() => { setPatientTab('hospitals'); setMobileMenuOpen(false); }} className={navItemClass('hospitals')}>
            <Map className="w-4 h-4" /> Hospital Locator
          </button>
          <button onClick={() => { setPatientTab('travel'); setMobileMenuOpen(false); }} className={navItemClass('travel')}>
            <Globe className="w-4 h-4" /> Travel Mode
          </button>
          <button onClick={() => { setPatientTab('caregivers'); setMobileMenuOpen(false); }} className={navItemClass('caregivers')}>
            <Users className="w-4 h-4" /> Caregivers
          </button>
        </div>
      </div>

      {/* Category: ACCOUNT */}
      <div className="space-y-1.5">
        <span className="text-[10px] uppercase font-bold text-gray-550 block px-4 tracking-wider text-gray-500">Account</span>
        <div className="space-y-0.5">
          <button onClick={() => { setPatientTab('profile'); setMobileMenuOpen(false); }} className={navItemClass('profile')}>
            <User className="w-4 h-4" /> Profile
          </button>
          <button onClick={() => { setPatientTab('settings'); setMobileMenuOpen(false); }} className={navItemClass('settings')}>
            <Settings className="w-4 h-4" /> Settings
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col md:flex-row min-h-screen transition-all ${
      darkMode ? 'bg-[#0b0f19] text-white' : 'bg-gray-50 text-gray-900'
    } relative overflow-x-hidden`}>
      
      {/* Toast Overlay Container */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Ambient background glow for dark mode */}
      {darkMode && (
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      )}

      {/* MOBILE HEADER - Top navbar with Menu, Brand and Notification Center */}
      <header className={`md:hidden flex items-center justify-between px-4 py-3 border-b z-30 w-full shrink-0 ${
        darkMode ? 'bg-[#0b0f19]/90 border-white/5' : 'bg-white border-gray-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg hover:bg-white/5"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
          </button>
          <span className="font-extrabold tracking-tight text-white text-lg">MediMeta AI</span>
        </div>

        {/* Notifications and theme controls on mobile */}
        <div className="flex items-center gap-3 relative">
          
          {/* Notification bell triggers */}
          <button
            onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white relative border border-white/5"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[8px] font-bold flex items-center justify-center text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className="p-1.5 rounded-lg text-yellow-400 border border-white/5"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* SIDEBAR NAVIGATION - Collapsible drawer on mobile, static on desktop */}
      <aside className={`fixed inset-y-0 left-0 transform md:relative md:translate-x-0 w-64 border-r flex flex-col justify-between p-6 z-40 transition-transform duration-300 ease-in-out shrink-0 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      } ${
        darkMode ? 'bg-[#0f172a]/95 md:glass-panel border-white/5' : 'bg-white border-gray-200 shadow-sm'
      }`}>
        
        <div className="space-y-6 overflow-y-auto max-h-[85vh] pr-1">
          {/* Logo brand & Desktop Toggle */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-brand-500/10 text-brand-550 rounded-xl flex items-center justify-center pulse-glow shrink-0">
                <Activity className="w-5 h-5 text-brand-500" />
              </div>
              <span className={`text-xl font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>MediMeta AI</span>
            </div>
            
            {/* Theme switcher desktop */}
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className={`hidden md:block p-1.5 rounded-lg border transition-all ${
                darkMode ? 'border-white/10 text-yellow-400 hover:bg-white/5' : 'border-gray-200 text-gray-500 hover:bg-gray-100'
              }`}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Navigation link elements */}
          {userRole === 'PATIENT' ? patientSidebarNavigation : (
            <button className="w-full flex items-center gap-3 px-4 py-3 bg-brand-505 text-white shadow-md rounded-xl text-xs font-bold">
              <LayoutDashboard className="w-4 h-4" /> {userRole} Console
            </button>
          )}
        </div>

        {/* Profile identity info and logout button */}
        <div className="space-y-4 pt-6 border-t border-white/5">
          <div className="px-2 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/5 rounded-full flex items-center justify-center border border-white/10 font-bold text-brand-400 text-sm shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className={`text-xs font-semibold truncate ${darkMode ? 'text-white' : 'text-gray-800'}`}>{user.name}</p>
              <span className="text-[9px] uppercase font-bold text-brand-400 block mt-0.5">{userRole}</span>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              addToast('Log out successful.', 'info');
            }}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>
        </div>

      </aside>

      {/* Backdrop overlay for mobile drawer */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
        />
      )}

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* DESKTOP HEADER - Notification Bell Center and Profile status panel */}
        <header className={`hidden md:flex items-center justify-end px-8 py-4 border-b z-20 shrink-0 ${
          darkMode ? 'bg-[#0b0f19]/40 border-white/5' : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-center gap-4 relative">
            
            {/* Notification Bell Dropdown */}
            <button
              onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 relative border border-white/10 transition-colors"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-[9px] font-bold flex items-center justify-center text-white border border-slate-900">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown menu */}
            {showNotificationsDropdown && (
              <div className="absolute right-0 top-11 w-80 bg-slate-900/95 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-scaleIn">
                <div className="p-3.5 border-b border-white/5 flex items-center justify-between">
                  <span className="text-xs font-bold text-white tracking-tight">Notification Center</span>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllNotificationsRead}
                      className="text-[10px] font-bold text-brand-400 hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                
                <div className="max-h-[300px] overflow-y-auto divide-y divide-white/5">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-gray-500 leading-normal">
                      No notifications or reminders active.
                    </div>
                  ) : (
                    notifications.map(notif => {
                      const icons = {
                        warning: <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />,
                        alert: <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />,
                        info: <Activity className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />,
                        success: <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      };
                      return (
                        <div 
                          key={notif.id} 
                          className={`p-3 flex gap-2.5 hover:bg-white/5 transition-colors relative ${
                            !notif.read ? 'bg-brand-500/5' : ''
                          }`}
                        >
                          {icons[notif.type]}
                          <div className="flex-1 min-w-0 text-xs">
                            <span className="font-bold text-white block truncate">{notif.title}</span>
                            <span className="text-gray-400 leading-relaxed block mt-0.5">{notif.message}</span>
                            <span className="text-[9px] text-gray-500 block mt-1">{notif.time}</span>
                          </div>
                          <button
                            onClick={() => dismissNotification(notif.id)}
                            className="p-1 hover:text-white text-gray-500 absolute top-2 right-2 rounded"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            <div className="h-4.5 w-[1px] bg-white/10" />

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-500/10 text-brand-400 rounded-lg flex items-center justify-center font-bold text-xs uppercase border border-brand-500/20">
                {user.name.charAt(0)}
              </div>
              <span className="text-xs text-gray-300 font-semibold">{user.name}</span>
            </div>

          </div>
        </header>

        {/* Content body viewport */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto max-h-[92vh] z-10">
          <div className="max-w-6xl mx-auto">
            {userRole === 'PATIENT' ? (
              <>
                {patientTab === 'dashboard' && <Dashboard onTabChange={setPatientTab} addToast={addToast} />}
                {patientTab === 'analytics' && <HealthAnalytics />}
                {patientTab === 'medicines' && <Medicines />}
                {patientTab === 'prescriptions' && <Prescriptions />}
                {patientTab === 'ai' && <AIAdvisor />}
                {patientTab === 'vitals' && <HealthMonitor />}
                {patientTab === 'activity' && <ActivityTrackers />}
                {patientTab === 'labs' && <LabReports />}
                {patientTab === 'vaccine' && <VaccinationTracker />}
                {patientTab === 'nutrition' && <FoodNutrition />}
                {patientTab === 'hospitals' && <HospitalsFinder />}
                {patientTab === 'travel' && <TravelMode />}
                {patientTab === 'caregivers' && <Caregivers />}
                {patientTab === 'profile' && <Profile addToast={addToast} />}
                {patientTab === 'settings' && <SettingsPage addToast={addToast} />}
              </>
            ) : (
              <>
                {userRole === 'DOCTOR' && <DoctorDashboard />}
                {userRole === 'CAREGIVER' && <CaregiverDashboard />}
                {userRole === 'PHARMACIST' && <PharmacistDashboard />}
                {userRole === 'ADMIN' && <AdminDashboard />}
              </>
            )}
          </div>
        </main>

      </div>

    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
