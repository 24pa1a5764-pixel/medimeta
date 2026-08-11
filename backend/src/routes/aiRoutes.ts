import { Router, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Mock Responses for Medication AI Advisor (Failsafe fallback)
const MOCK_ADVISOR_RESPONSES = [
  {
    keywords: ['interaction', 'mix', 'together', 'aspirin', 'ibuprofen', 'warfarin'],
    answer: "⚠️ **Medication Interaction Warning**: Mixing NSAIDs like Ibuprofen or Aspirin with blood thinners like Warfarin can significantly increase the risk of internal bleeding. Please consult your physician before taking these together. Always log these under 'Instructions' in MediMate.",
  },
  {
    keywords: ['side effect', 'adverse', 'dizzy', 'nausea'],
    answer: "💊 **Common Side Effects**: Many medications cause mild side effects like nausea, dizziness, or drowsiness when starting. Taking them with food (if indicated) can help. However, if you experience breathing difficulties or severe swelling, please trigger the **SOS Button** on your dashboard immediately.",
  },
  {
    keywords: ['miss', 'forgot', 'double'],
    answer: "⏰ **Missed Dose Advice**: If you miss a dose, take it as soon as you remember. However, if it is almost time for your next scheduled dose, skip the missed one. **Do not double the dose** to catch up, as this may lead to toxicity.",
  },
  {
    keywords: ['adherence', 'score', 'track'],
    answer: "📈 **Adherence Optimization**: Your medication adherence score is calculated based on how consistently you mark your daily doses as 'Taken'. Aim to keep it above 85% to ensure treatment efficacy.",
  },
];

// POST /api/ai/chat - Talk to AI Health Assistant
router.post('/chat', async (req: AuthRequest, res: Response) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Fallback check if API key is not provided
  if (!GEMINI_API_KEY) {
    const lowerMessage = message.toLowerCase();
    let reply = "Hello! I am your MediMate AI assistant. I can help with general medication queries, side effects information, interaction checks, or scheduling questions.\n\n*Note: I am currently running in Offline/Local mode. For clinical advice, always consult your physician.*";

    for (const item of MOCK_ADVISOR_RESPONSES) {
      if (item.keywords.some((kw) => lowerMessage.includes(kw))) {
        reply = item.answer;
        break;
      }
    }

    return res.json({ reply });
  }

  try {
    const ai = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemPrompt = `You are MediMate AI, a professional, empathetic, and knowledgeable healthcare assistant.
Your goal is to answer patients' questions about medicine dosages, schedules, adherence, side effects, and drug interactions.
Always include a standard medical disclaimer reminding users to consult a doctor. Keep responses structured and concise.`;

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I will act as MediMate AI and assist users.' }] },
        ...(history || []).map((msg: any) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        })),
      ],
    });

    const result = await chat.sendMessage(message);
    const reply = result.response.text();
    return res.json({ reply });
  } catch (error) {
    console.error('Gemini API Error:', error);
    return res.json({
      reply: "I'm having trouble connecting to my central medical database, but I can tell you that keeping consistent reminder schedules is key. Please consult your physician or try again in a moment.",
    });
  }
});

// POST /api/ai/check-interaction - Check drug-to-drug interactions
router.post('/check-interaction', async (req: AuthRequest, res: Response) => {
  const { drugs } = req.body;

  if (!drugs || !Array.isArray(drugs) || drugs.length < 2) {
    return res.status(400).json({ error: 'At least two drug names are required' });
  }

  const interactions = [
    {
      pair: ['aspirin', 'warfarin'],
      severity: 'HIGH',
      warning: 'High risk of bleeding. Aspirin increases antiplatelet activity while Warfarin thins the blood.',
    },
    {
      pair: ['aspirin', 'ibuprofen'],
      severity: 'MODERATE',
      warning: 'Increased risk of gastrointestinal irritation and ulcers. Take with food if prescribed together.',
    },
    {
      pair: ['acetaminophen', 'alcohol'],
      severity: 'HIGH',
      warning: 'Severe risk of liver toxicity. Avoid alcohol consumption while taking acetaminophen (Paracetamol).',
    },
    {
      pair: ['lisinopril', 'spironolactone'],
      severity: 'MODERATE',
      warning: 'Risk of hyperkalemia (high blood potassium levels). Periodic blood tests are recommended.',
    },
  ];

  const matched: Array<{ drugs: string[]; severity: string; warning: string }> = [];

  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      const d1 = drugs[i].toLowerCase().trim();
      const d2 = drugs[j].toLowerCase().trim();

      const match = interactions.find(
        (inter) =>
          (inter.pair[0] === d1 && inter.pair[1] === d2) ||
          (inter.pair[0] === d2 && inter.pair[1] === d1)
      );

      if (match) {
        matched.push({
          drugs: [drugs[i], drugs[j]],
          severity: match.severity,
          warning: match.warning,
        });
      }
    }
  }

  if (matched.length > 0) {
    return res.json({ hasInteraction: true, interactions: matched });
  }

  if (GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `Analyze potential drug-to-drug interactions between these medications: ${drugs.join(', ')}. 
Return JSON in this format: 
{
  "hasInteraction": boolean,
  "severity": "NONE" | "LOW" | "MODERATE" | "HIGH",
  "warning": "description of interactions and side effects"
}`;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return res.json(parsed);
      }
    } catch (e) {
      console.error('Gemini interaction check failure:', e);
    }
  }

  return res.json({
    hasInteraction: false,
    severity: 'NONE',
    warning: `No known critical interactions detected between ${drugs.join(', ')}. However, always consult with a pharmacist or physician before combining therapies.`,
  });
});

export default router;
