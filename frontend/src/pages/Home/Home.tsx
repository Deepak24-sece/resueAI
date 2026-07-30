import { Activity, AlertTriangle, Clock, Zap, ArrowUpRight, ShieldCheck, HeartPulse, ChevronRight, TrendingUp } from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const stats = [
  { label: 'Active Triage Cases',    value: '24',   change: '+12%',   icon: Activity,       color: '#F5C542', glow: 'rgba(245,197,66,0.35)',  bg: 'rgba(245,197,66,0.12)' },
  { label: 'Critical Emergencies',   value: '03',   change: 'URGENT', icon: AlertTriangle,  color: '#E53935', glow: 'rgba(229,57,53,0.35)',   bg: 'rgba(229,57,53,0.15)'  },
  { label: 'Avg Triage Response',    value: '1.4m', change: '-18s',   icon: Clock,          color: '#F5C542', glow: 'rgba(245,197,66,0.35)',  bg: 'rgba(245,197,66,0.12)' },
  { label: 'AI Diagnostic Accuracy', value: '99.4%',change: 'Live',   icon: Zap,            color: '#F5C542', glow: 'rgba(245,197,66,0.35)',  bg: 'rgba(245,197,66,0.12)' },
];

const recentCases = [
  { id: 'PAT-8842', name: 'Eleanor Vance',  age: 48, triage: 'Critical', status: 'In Surgery',          time: '4m ago',  room: 'ER-02'     },
  { id: 'PAT-8841', name: 'Marcus Chen',    age: 34, triage: 'Urgent',   status: 'Assigned to Dr. Vance',time: '12m ago', room: 'Triage-A'  },
  { id: 'PAT-8840', name: 'Sophia Miller',  age: 62, triage: 'Moderate', status: 'Awaiting Diagnostics', time: '25m ago', room: 'Waiting-3' },
  { id: 'PAT-8839', name: 'James Wilson',   age: 29, triage: 'Routine',  status: 'Discharged',          time: '1h ago',  room: 'Outpatient'},
];

const triageColor: Record<string, string> = {
  Critical: '#E53935', Urgent: '#F5C542', Moderate: '#A0A0A0', Routine: '#4ADE80',
};
const triageBg: Record<string, string> = {
  Critical: 'rgba(229,57,53,0.15)', Urgent: 'rgba(245,197,66,0.15)', Moderate: 'rgba(160,160,160,0.12)', Routine: 'rgba(74,222,128,0.12)',
};

export default function Home() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, paddingBottom: 48 }}>

      {/* ─── HERO BANNER ─── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        style={{
          display: 'flex', flexWrap: 'wrap', gap: 20,
          alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(135deg, rgba(245,197,66,0.12) 0%, rgba(17,17,17,0.9) 60%, #181818 100%)',
          border: '1px solid #2A2A2A',
          borderRadius: 20, padding: '28px 32px',
          boxShadow: '0 0 30px rgba(0,0,0,0.6), inset 0 1px 0 rgba(245,197,66,0.2)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <HeartPulse size={15} color="#F5C542" style={{ animation: 'pulse 1.5s infinite' }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: '#F5C542', letterSpacing: 1.5, fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase' }}>
              Emergency Operations Center
            </span>
          </div>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.5px', lineHeight: 1.1, fontFamily: 'Inter, sans-serif' }}>
            Rescue<span style={{ color: '#F5C542' }}>AI</span> Command Dashboard
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: 14, color: '#A0A0A0' }}>
            Autonomous AI Triage, Patient Intake & Clinical Decision Support System
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/patient" style={{ textDecoration: 'none' }}>
            <Button>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Register Patient <ChevronRight size={14} />
              </span>
            </Button>
          </Link>
          <Link to="/agent" style={{ textDecoration: 'none' }}>
            <Button variant="ghost">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Zap size={14} color="#F5C542" /> Launch AI Agent
              </span>
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* ─── STATS GRID ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.35 }}
              whileHover={{ y: -3 }}
              style={{
                background: '#181818', borderRadius: 18, padding: '20px 22px',
                border: '1px solid #2A2A2A',
                boxShadow: `0 4px 20px rgba(0,0,0,0.4)`,
                transition: 'box-shadow 0.25s, border-color 0.25s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = s.color)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 12, color: '#A0A0A0', fontWeight: 500 }}>{s.label}</span>
                <div style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={16} color={s.color} />
                </div>
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: '#FFFFFF', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>
                {s.value}
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8,
                background: s.bg, borderRadius: 20, padding: '3px 8px',
              }}>
                <TrendingUp size={10} color={s.color} />
                <span style={{ fontSize: 11, fontWeight: 600, color: s.color }}>{s.change}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ─── MAIN CONTENT ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>

        {/* Live Triage Table */}
        <Card className="!p-0" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #2A2A2A', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#FFFFFF' }}>Live Patient Triage Stream</h2>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: '#A0A0A0' }}>Real-time emergency intake & AI risk scoring</p>
            </div>
            <Link to="/doctor" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#F5C542', fontWeight: 500 }}>
              View All <ArrowUpRight size={13} />
            </Link>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                  {['Patient', 'Triage Level', 'Status', 'Room', 'Time'].map(h => (
                    <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', letterSpacing: 0.8, fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentCases.map((c, i) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'default' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 600, color: '#f3f4f6' }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: '#6b7280', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>{c.id} · Age {c.age}</div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                        color: triageColor[c.triage], background: triageBg[c.triage],
                        border: `1px solid ${triageColor[c.triage]}35`,
                      }}>
                        {c.triage === 'Critical' && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 6px #ef4444', display: 'inline-block', animation: 'pulse 1s infinite' }} />}
                        {c.triage}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: 12, color: '#d1d5db' }}>{c.status}</td>
                    <td style={{ padding: '14px 20px', fontSize: 11, color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>{c.room}</td>
                    <td style={{ padding: '14px 20px', fontSize: 11, color: '#6b7280', fontFamily: 'JetBrains Mono, monospace' }}>{c.time}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* AI Sidebar Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#f3f4f6' }}>AI Agent Intelligence</div>

          {/* STEMI alert */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
            style={{
              borderRadius: 16, padding: '16px 18px',
              background: 'rgba(147,51,234,0.1)',
              border: '1px solid rgba(168,85,247,0.3)',
              boxShadow: '0 0 20px rgba(147,51,234,0.12)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Zap size={14} color="#c084fc" />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#c084fc', textTransform: 'uppercase', letterSpacing: 0.8 }}>Diagnostic Alert</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: '#d1d5db', lineHeight: 1.6 }}>
              Patient <strong style={{ color: '#fff' }}>PAT-8842</strong> shows acute chest pressure & ST elevation. High probability of <strong style={{ color: '#f87171' }}>STEMI</strong>. Cardiology alert triggered via WhatsApp.
            </p>
          </motion.div>

          {/* Face ID */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
            style={{
              borderRadius: 16, padding: '16px 18px',
              background: 'rgba(16,185,129,0.08)',
              border: '1px solid rgba(16,185,129,0.3)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <ShieldCheck size={14} color="#10b981" />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: 0.8 }}>Facial ID Ready</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: '#d1d5db', lineHeight: 1.6 }}>
              Face matching engine at optimal latency <strong style={{ color: '#34d399' }}>42ms</strong>. Instant EHR lookup active for incoming ambulances.
            </p>
          </motion.div>

          {/* WhatsApp gateway */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
            style={{
              borderRadius: 16, padding: '14px 18px',
              background: 'rgba(14,15,26,0.7)',
              border: '1px solid rgba(255,255,255,0.07)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 12, color: '#9ca3af' }}>WhatsApp Gateway</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%', background: '#10b981',
                boxShadow: '0 0 8px #10b981', display: 'inline-block',
              }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#34d399', fontFamily: 'JetBrains Mono, monospace' }}>Connected</span>
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
      `}</style>
    </div>
  );
}
