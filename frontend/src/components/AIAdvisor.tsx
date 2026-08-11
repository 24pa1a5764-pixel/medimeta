import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { 
  Send, 
  Plus, 
  ShieldAlert,
  Sparkles,
  Bot
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

interface InteractionCheckResult {
  hasInteraction: boolean;
  severity?: 'NONE' | 'LOW' | 'MODERATE' | 'HIGH';
  warning?: string;
  interactions?: Array<{
    drugs: string[];
    severity: string;
    warning: string;
  }>;
}

export const AIAdvisor: React.FC = () => {
  const { token } = useAuth();
  
  // Chat States
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: 'Hello! I am your MediMate AI advisor. Ask me anything about your medications, schedules, common side effects, or drug safety.' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Interaction Check States
  const [drugList, setDrugList] = useState<string[]>(['Aspirin', 'Warfarin']);
  const [newDrug, setNewDrug] = useState('');
  const [checkingInteractions, setCheckingInteractions] = useState(false);
  const [interactionResult, setInteractionResult] = useState<InteractionCheckResult | null>(null);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !token) return;

    const userMsg = inputMessage;
    setInputMessage('');
    
    const updatedMessages = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(updatedMessages);
    setSendingChat(true);

    try {
      // Map messages for Gemini history payload
      const historyPayload = messages.slice(1).map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        content: msg.content
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMsg,
          history: historyPayload
        })
      });
      const data = await res.json();

      if (res.ok) {
        setMessages([...updatedMessages, { role: 'model', content: data.reply }]);
      } else {
        setMessages([...updatedMessages, { role: 'model', content: 'Apologies, I encountered an issue checking the pharmaceutical database.' }]);
      }
    } catch (err) {
      console.error(err);
      setMessages([...updatedMessages, { role: 'model', content: 'Connection error. Please try again.' }]);
    } finally {
      setSendingChat(false);
    }
  };

  const handleAddDrug = () => {
    if (newDrug.trim() && !drugList.includes(newDrug.trim())) {
      setDrugList([...drugList, newDrug.trim()]);
      setNewDrug('');
    }
  };

  const handleRemoveDrug = (name: string) => {
    setDrugList(drugList.filter(d => d !== name));
  };

  const handleCheckInteractions = async () => {
    if (drugList.length < 2 || !token) return;
    try {
      setCheckingInteractions(true);
      setInteractionResult(null);

      const res = await fetch('/api/ai/check-interaction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ drugs: drugList })
      });
      const data = await res.json();
      if (res.ok) {
        setInteractionResult(data);
      } else {
        alert(data.error || 'Failed to check interactions');
      }
    } catch (err) {
      console.error(err);
      alert('Error querying interaction records.');
    } finally {
      setCheckingInteractions(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="text-brand-400 w-8 h-8 animate-pulse shrink-0" />
          AI Healthcare Advisor
        </h1>
        <p className="text-gray-400 mt-1">Talk to Gemini AI for medication instruction support and side-effect checking.</p>
      </div>

      {/* Safety Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/15 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
        <div className="text-xs text-yellow-200/90 leading-relaxed font-semibold">
          AI-generated information is for assistance only and does not replace professional medical advice. Always seek confirmation from a qualified doctor before altering medication regimes.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chat window */}
        <Card className="lg:col-span-2 flex flex-col justify-between h-[520px] !p-0 overflow-hidden">
          {/* Chat log header */}
          <div className="p-4 border-b border-white/5 flex items-center gap-2">
            <Bot className="text-brand-400 w-5 h-5" />
            <span className="font-bold text-white">MediMate AI Chatbot</span>
            <Badge variant="info">Interactive</Badge>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div 
                key={idx}
                className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                  msg.role === 'user' 
                    ? 'bg-brand-500 text-white rounded-tr-none' 
                    : 'bg-white/5 border border-white/5 text-gray-200 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {sendingChat && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="p-3 bg-white/5 border border-white/5 rounded-2xl rounded-tl-none text-xs text-gray-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Chat input */}
          <form onSubmit={handleSendChat} className="p-4 border-t border-white/5 flex gap-2" autoComplete="off">
            <input
              type="text"
              placeholder="Ask a question about Lisinopril side effects..."
              value={inputMessage}
              onChange={e => setInputMessage(e.target.value)}
              className="flex-1 rounded-xl bg-white/5 border border-white/10 text-white px-4 py-3 focus:border-brand-500 focus:outline-none text-xs"
            />
            <Button
              type="submit"
              disabled={sendingChat || !inputMessage.trim()}
              className="!p-3 rounded-xl shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>

        </Card>

        {/* Drug-to-Drug Interaction Panel */}
        <Card className="flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white border-b border-white/5 pb-3 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-yellow-500" /> Interaction Checker
            </h2>

            {/* Input list */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Configure Drug Combo</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Ibuprofen"
                  value={newDrug}
                  onChange={e => setNewDrug(e.target.value)}
                  className="flex-1 rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleAddDrug}
                  className="!p-2"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Tag layout */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {drugList.map(drug => (
                  <span key={drug} className="flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/5 rounded-lg text-xs text-gray-300">
                    {drug}
                    <button type="button" onClick={() => handleRemoveDrug(drug)} className="text-red-400 font-bold ml-1 hover:text-red-300">×</button>
                  </span>
                ))}
              </div>
            </div>

            <Button
              onClick={handleCheckInteractions}
              disabled={drugList.length < 2 || checkingInteractions}
              fullWidth
            >
              {checkingInteractions ? 'Checking Safety...' : 'Run Interaction Check'}
            </Button>
          </div>

          {/* Results Output */}
          <div className="flex-1 flex flex-col justify-end">
            {interactionResult && (
              <div className="mt-4 p-4 rounded-xl border border-white/5 animate-fadeIn space-y-2 bg-white/5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-xs font-bold text-gray-400">Safety Status</span>
                  {interactionResult.hasInteraction ? (
                    <Badge variant={interactionResult.severity === 'HIGH' ? 'danger' : 'warning'}>
                      {interactionResult.severity} INTERACTION
                    </Badge>
                  ) : (
                    <Badge variant="success">NO CONFLICTS</Badge>
                  )}
                </div>

                {interactionResult.hasInteraction ? (
                  <div className="space-y-2 text-xs leading-relaxed text-gray-300">
                    {interactionResult.interactions ? (
                      interactionResult.interactions.map((inter, i) => (
                        <div key={i} className="space-y-1">
                          <p className="font-semibold text-white">Conflict: {inter.drugs.join(' + ')}</p>
                          <p className="text-gray-300">{inter.warning}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-300">{interactionResult.warning}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {interactionResult.warning}
                  </p>
                )}
              </div>
            )}
          </div>

        </Card>

      </div>
    </div>
  );
};
export default AIAdvisor;
