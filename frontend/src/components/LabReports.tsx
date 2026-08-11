import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { EmptyState } from './ui/EmptyState';
import { 
  Sparkles, 
  FolderOpen
} from 'lucide-react';

interface LabReport {
  id: string;
  reportName: string;
  extractedText: string;
  aiExplanation?: string;
  recordedAt: string;
}

export const LabReports: React.FC = () => {
  const { token } = useAuth();
  const [reports, setReports] = useState<LabReport[]>([]);
  const [reportName, setReportName] = useState('Blood Chemistry Panel');
  const [rawText, setRawText] = useState(`Blood Glucose: 118 mg/dL (Reference: 70-99) - High\nAlanine Aminotransferase (ALT): 35 U/L (Reference: 7-56) - Normal\nSerum Creatinine: 0.9 mg/dL (Reference: 0.6-1.2) - Normal\nVitamin D: 28 ng/mL (Reference: 30-100) - Insufficient`);
  
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch('/api/lab-reports', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setReports(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [token]);

  const handleScanReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !reportName || !rawText) return;
    
    try {
      setScanning(true);
      const res = await fetch('/api/lab-reports/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reportName, rawText })
      });
      if (res.ok) {
        setReportName('Blood Chemistry Panel');
        setRawText('');
        await fetchReports();
      } else {
        alert('Failed to parse report details');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">AI Lab Report Explainer</h1>
        <p className="text-gray-400 mt-1">Upload and decipher laboratory test values into patient-friendly medical logs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Input panel */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Analyze Lab Report</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleScanReport} className="space-y-4" autoComplete="off">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Test / Report Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Metabolic Panel"
                  value={reportName}
                  onChange={e => setReportName(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">Raw Report Text Values</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Glucose: 110 mg/dL..."
                  value={rawText}
                  onChange={e => setRawText(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2.5 text-xs focus:border-brand-500 focus:outline-none font-mono leading-relaxed"
                />
              </div>

              <Button
                type="submit"
                loading={scanning}
                fullWidth
              >
                {!scanning && <Sparkles className="w-4 h-4 mr-2" />}
                {scanning ? 'Translating metrics...' : 'Analyze Report with AI'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Scan Log History with AI Explanations */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-brand-400" /> Analysed Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && reports.length === 0 ? (
              <p className="text-center py-6 text-xs text-gray-500">Retrieving health documents...</p>
            ) : reports.length === 0 ? (
              <EmptyState
                icon={FolderOpen}
                title="No Lab Reports Analyzed"
                description="Input your raw lab values on the left panel to translate diagnostic indicators using Gemini."
              />
            ) : (
              <div className="space-y-5 max-h-[500px] overflow-y-auto pr-1">
                {reports.map((report) => (
                  <div key={report.id} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <h4 className="font-bold text-white text-sm">{report.reportName}</h4>
                      <span className="text-gray-400">{new Date(report.recordedAt).toLocaleDateString()}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Raw */}
                      <div className="p-3 bg-black/30 rounded-lg text-[11px] font-mono text-gray-400 border border-white/5 leading-relaxed whitespace-pre-line">
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Raw lab output</span>
                        {report.extractedText}
                      </div>

                      {/* AI explanation */}
                      <div className="p-3 bg-brand-500/5 rounded-lg text-xs text-gray-300 border border-brand-500/10 leading-relaxed whitespace-pre-line">
                        <Badge variant="success" className="mb-2">AI Explanation</Badge>
                        <p className="mt-1">{report.aiExplanation}</p>
                      </div>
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
export default LabReports;
