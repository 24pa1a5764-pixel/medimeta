import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  UploadCloud, 
  RefreshCw, 
  FileText, 
  FileCheck2, 
  Plus, 
  Activity,
  Image as ImageIcon
} from 'lucide-react';

interface PrescriptionLog {
  id: string;
  imageUrl: string;
  extractedText: string;
  scannedAt: string;
}

interface SuggestedMedicine {
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
}

export const Prescriptions: React.FC = () => {
  const { token } = useAuth();
  const [logs, setLogs] = useState<PrescriptionLog[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [scanning, setScanning] = useState(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestedMedicine[]>([]);
  
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchHistory = async () => {
    if (!token) return;
    try {
      setLoadingHistory(true);
      const res = await fetch('/api/prescriptions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [token]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async () => {
    if (!imagePreview || !token) return;
    try {
      setScanning(true);
      setExtractedText(null);
      setSuggestions([]);

      const res = await fetch('/api/prescriptions/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ base64Image: imagePreview })
      });
      const data = await res.json();

      if (res.ok) {
        setExtractedText(data.extractedText);
        setSuggestions(data.suggestedMedicines);
        // Refresh history list
        await fetchHistory();
      } else {
        alert(data.error || 'Failed to scan prescription');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to scanning server.');
    } finally {
      setScanning(false);
    }
  };

  const handleAddSuggested = async (med: SuggestedMedicine) => {
    if (!token) return;
    try {
      // Prompt for confirmation or auto-schedule daily at 08:00
      const res = await fetch('/api/medicines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          medicineName: med.name,
          dosage: med.dosage,
          frequency: med.frequency.toLowerCase().includes('weekly') ? 'Weekly' : 'Daily',
          startDate: new Date().toISOString().split('T')[0],
          instructions: med.instructions,
          stockCount: 30,
          lowStockAlert: 5,
          reminders: ['08:00']
        })
      });
      if (res.ok) {
        alert(`${med.name} successfully added to your schedule!`);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to add medicine');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">OCR Prescription Scanner</h1>
        <p className="text-gray-400 mt-1">Upload an image of your prescription. MediMate AI will scan and autocomplete your schedules.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Scanned Uploader */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h2 className="text-xl font-bold text-white border-b border-white/5 pb-3">Upload Prescription</h2>
            
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-brand-500/50 transition-all bg-white/5">
              {imagePreview ? (
                <div className="space-y-4 text-center">
                  <img src={imagePreview} alt="Prescription Preview" className="max-h-[300px] rounded-lg mx-auto shadow-md" />
                  <div className="flex justify-center gap-3">
                    <label className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-lg text-sm transition-all cursor-pointer">
                      Change Image
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                    </label>
                    <button
                      onClick={handleScan}
                      disabled={scanning}
                      className="px-4 py-2 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white font-semibold rounded-lg text-sm shadow-md transition-all flex items-center gap-1.5"
                    >
                      {scanning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileCheck2 className="w-4 h-4" />}
                      {scanning ? 'Scanning text...' : 'Start OCR Scan'}
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center cursor-pointer space-y-3 py-6">
                  <UploadCloud className="w-12 h-12 text-brand-400 animate-pulse" />
                  <div className="text-center">
                    <span className="text-white font-semibold">Click to upload prescription</span>
                    <p className="text-xs text-gray-500 mt-1">Supports PNG, JPG, or JPEG formats</p>
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              )}
            </div>
          </div>

          {/* Extracted Details Container */}
          {(extractedText || scanning) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
              
              {/* Extracted Text */}
              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                  <FileText className="text-brand-400 w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">Extracted Text</h3>
                </div>
                <div className="h-60 overflow-y-auto bg-slate-955 p-4 rounded-xl text-sm font-mono text-gray-300 border border-white/5 bg-slate-900/60 leading-relaxed whitespace-pre-line">
                  {scanning ? (
                    <div className="flex items-center justify-center h-full">
                      <RefreshCw className="animate-spin text-brand-500 w-8 h-8" />
                    </div>
                  ) : (
                    extractedText
                  )}
                </div>
              </div>

              {/* Suggestions parser */}
              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                  <Activity className="text-brand-400 w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">Suggested Schedules</h3>
                </div>
                
                <div className="h-60 overflow-y-auto space-y-3 pr-2">
                  {scanning ? (
                    <div className="flex flex-col gap-3 justify-center items-center h-full text-gray-500">
                      <RefreshCw className="animate-spin text-brand-500 w-8 h-8" />
                      <span className="text-xs">Parsing medications...</span>
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 text-sm">
                      No matching medications parsed.
                    </div>
                  ) : (
                    suggestions.map((med, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all flex flex-col justify-between space-y-3">
                        <div>
                          <h4 className="font-bold text-white text-base">{med.name}</h4>
                          <p className="text-xs text-brand-400 font-semibold mt-0.5">{med.dosage} • {med.frequency}</p>
                          <p className="text-xs text-gray-400 mt-1">{med.instructions}</p>
                        </div>
                        <button
                          onClick={() => handleAddSuggested(med)}
                          className="w-full py-2 bg-brand-500/10 hover:bg-brand-500 hover:text-white text-brand-400 font-semibold rounded-lg text-xs border border-brand-500/20 transition-all flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add to Schedule
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Prescription Logs / History */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 h-fit">
          <h2 className="text-xl font-bold text-white border-b border-white/5 pb-3 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-brand-400" /> Scanning Logs
          </h2>

          {loadingHistory && logs.length === 0 ? (
            <div className="text-center py-6 text-gray-500 text-sm">Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className="text-center py-10 text-gray-500 text-xs leading-normal">
              No prescription scans logged yet. Upload your first file.
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-2 hover:bg-white/10 transition-all">
                  <div className="flex justify-between items-center text-gray-400">
                    <span className="font-semibold text-brand-400">Scanned Record</span>
                    <span>{new Date(log.scannedAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-300 font-mono line-clamp-3 bg-slate-900/50 p-2 rounded leading-relaxed border border-white/5">
                    {log.extractedText}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
