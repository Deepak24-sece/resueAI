import React, { useState, useRef, useEffect } from 'react';
import { Bot, Mic, User, Zap, Cpu, Send } from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { usePatientStore } from '../../store/patientStore';
import { api } from '../../services/api';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  badge?: string;
}

export default function AIAgent() {
  const { doctorName } = usePatientStore();

  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'ai', text: `Hello ${doctorName}. I am your Rescue AI Clinical Assistant. Ask me about any patient by name or ID, blood groups, allergies, chronic conditions, or say "list all patients" to get started.`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), badge: 'Clinical Assistant' },
  ]);
  
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text: input, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(p => [...p, userMsg]);
    const query = input;
    setInput('');
    setTyping(true);
    try {
      const res = await api.post('/api/ai/chat', { message: query });
      const { reply, badge } = res.data;
      setMessages(p => [...p, {
        id: (Date.now() + 1).toString(), sender: 'ai',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        badge,
      }]);
    } catch {
      setMessages(p => [...p, {
        id: (Date.now() + 1).toString(), sender: 'ai',
        text: 'Unable to reach the clinical backend. Please check the server.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        badge: 'Connection Error',
      }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 48, maxWidth: 900 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Bot size={15} color="#F5C542" />
            <span style={{ fontSize: 11, fontWeight: 600, color: '#F5C542', letterSpacing: 1.5, textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}>Autonomous Emergency Assistant</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#FFFFFF', fontFamily: 'Inter, sans-serif' }}>Rescue AI Triage Copilot</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#A0A0A0' }}>Real-time medical reasoning, automated diagnosis & clinical triage</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 12, background: 'rgba(245, 197, 66, 0.1)', border: '1px solid rgba(245, 197, 66, 0.3)', fontSize: 12, color: '#F5C542', fontFamily: 'JetBrains Mono, monospace' }}>
          <Zap size={13} />
          <span>Med-PaLM 2 / Gemini 1.5 Pro</span>
        </div>
      </div>

      {/* Chat */}
      <Card className="!p-0" style={{ display: 'flex', flexDirection: 'column', height: 580, overflow: 'hidden', background: '#181818', border: '1px solid #2A2A2A' }}>
        {/* Chat header bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #2A2A2A', display: 'flex', alignItems: 'center', gap: 10, background: '#111111' }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #F5C542, #D4A017)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 14px rgba(245, 197, 66, 0.4)' }}>
            <Cpu size={16} color="#0A0A0A" />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>Rescue AI Copilot</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#F5C542', boxShadow: '0 0 6px #F5C542', display: 'inline-block', animation: 'pulse 1.2s infinite' }} />
              <span style={{ fontSize: 10, color: '#F5C542', fontFamily: 'JetBrains Mono, monospace' }}>Online · Processing live clinical data</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <AnimatePresence initial={false}>
            {messages.map(m => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
                style={{ display: 'flex', gap: 12, maxWidth: '82%', flexDirection: m.sender === 'user' ? 'row-reverse' : 'row', marginLeft: m.sender === 'user' ? 'auto' : 0, marginRight: m.sender === 'user' ? 0 : 'auto' }}
              >
                {/* Avatar */}
                <div style={{ width: 32, height: 32, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: m.sender === 'ai' ? 'linear-gradient(135deg,#F5C542,#D4A017)' : '#2A2A2A', border: '1px solid #3A3A3A' }}>
                  {m.sender === 'ai' ? <Bot size={15} color="#0A0A0A" /> : <User size={15} color="#FFFFFF" />}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                  {m.badge && (
                    <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: 'rgba(245, 197, 66, 0.15)', color: '#F5C542', border: '1px solid rgba(245, 197, 66, 0.3)' }}>
                      ⚡ {m.badge}
                    </span>
                  )}
                  <div style={{
                    padding: '12px 16px', borderRadius: m.sender === 'ai' ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                    fontSize: 13, lineHeight: 1.65, fontFamily: 'Inter, sans-serif',
                    background: m.sender === 'ai' ? '#111111' : '#F5C542',
                    border: m.sender === 'ai' ? '1px solid #2A2A2A' : 'none',
                    color: m.sender === 'ai' ? '#FFFFFF' : '#0A0A0A',
                    fontWeight: m.sender === 'user' ? '600' : '400',
                  }}>
                    {m.text}
                  </div>
                  <span style={{ fontSize: 10, color: '#A0A0A0', fontFamily: 'JetBrains Mono, monospace' }}>{m.timestamp}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#F5C542,#D4A017)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={15} color="#0A0A0A" />
                </div>
                <div style={{ padding: '12px 16px', borderRadius: '4px 16px 16px 16px', background: '#111111', border: '1px solid #2A2A2A', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {[0, 0.2, 0.4].map((d, i) => (
                    <motion.span key={i} animate={{ y: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 0.8, delay: d }} style={{ width: 6, height: 6, borderRadius: '50%', background: '#F5C542', display: 'inline-block' }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} style={{ padding: '14px 20px', borderTop: '1px solid #2A2A2A', display: 'flex', alignItems: 'center', gap: 10, background: '#111111' }}>
          <button type="button" style={{ width: 38, height: 38, borderRadius: 10, background: '#181818', border: '1px solid #2A2A2A', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#A0A0A0', flexShrink: 0 }}>
            <Mic size={15} />
          </button>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask AI Copilot for clinical guidance, drug dosage, triage assessment..."
            style={{ flex: 1, background: '#181818', border: '1px solid #2A2A2A', borderRadius: 12, padding: '10px 16px', fontSize: 13, color: '#FFFFFF', outline: 'none', fontFamily: 'Inter, sans-serif', transition: 'border-color 0.15s' }}
            onFocus={e => (e.target.style.borderColor = '#F5C542')}
            onBlur={e => (e.target.style.borderColor = '#2A2A2A')}
          />
          <Button type="submit">
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              Send <Send size={13} />
            </span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
