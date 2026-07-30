import { Download, TrendingUp, TrendingDown, Activity, Zap, MessageSquare } from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { motion } from 'framer-motion';

const metrics = [
  { label: 'Monthly Emergency Intake', value: '1,420', change: '+14.2%',  up: true,  color: '#F5C542', sub: 'vs previous 30 days' },
  { label: 'AI Triage Accuracy',       value: '99.4%', change: 'Verified',up: true,  color: '#4ADE80', sub: '0 false negatives on STEMI' },
  { label: 'WhatsApp Delivery Rate',   value: '100%',  change: '1.2s avg', up: true, color: '#F5C542', sub: 'Meta API Gateway' },
];

const bars = [
  { level: 'Level 1 — Resuscitation / Critical', count: 184, pct: 13, color: '#E53935' },
  { level: 'Level 2 — Emergency / Urgent',       count: 412, pct: 29, color: '#F5C542' },
  { level: 'Level 3 — Urgent / Moderate',        count: 530, pct: 37, color: '#A0A0A0' },
  { level: 'Level 4 — Less Urgent / Standard',   count: 294, pct: 21, color: '#4ADE80' },
];

export default function Reports() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#FFFFFF', fontFamily: 'Inter, sans-serif' }}>Reports & Clinical Analytics</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#A0A0A0' }}>Audit logs, triage throughput, and system performance metrics</p>
        </div>
        <Button>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Download size={13} /> Export PDF Report
          </span>
        </Button>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {metrics.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.09 }}
            whileHover={{ y: -4 }}
            style={{
              padding: '22px 24px', borderRadius: 18,
              background: '#181818',
              border: `1px solid #2A2A2A`,
              boxShadow: `0 4px 20px rgba(0,0,0,0.4)`,
              transition: 'box-shadow 0.25s, border-color 0.25s',
              cursor: 'default',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = m.color)}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
          >
            <div style={{ fontSize: 12, color: '#A0A0A0', fontWeight: 500, marginBottom: 12 }}>{m.label}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: m.color, fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>{m.value}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: m.up ? '#4ADE80' : '#E53935' }}>
                {m.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                <span style={{ fontWeight: 600 }}>{m.change}</span>
              </div>
              <span style={{ fontSize: 11, color: '#A0A0A0' }}>{m.sub}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Triage Distribution */}
      <Card style={{ background: '#181818', border: '1px solid #2A2A2A', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid #2A2A2A' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} color="#F5C542" />
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#FFFFFF' }}>Triage Severity Distribution</h2>
          </div>
          <span style={{ fontSize: 11, color: '#A0A0A0', fontFamily: 'JetBrains Mono, monospace' }}>Past 30 Days</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {bars.map((b, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12 }}>
                <span style={{ color: '#FFFFFF', fontWeight: 500 }}>{b.level}</span>
                <span style={{ color: b.color, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{b.count} cases ({b.pct}%)</span>
              </div>
              <div style={{ height: 8, borderRadius: 20, background: '#111111', border: '1px solid #2A2A2A', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }} animate={{ width: `${b.pct}%` }} transition={{ delay: 0.3 + i * 0.08, duration: 0.7, ease: 'easeOut' }}
                  style={{ height: '100%', borderRadius: 20, background: b.color, boxShadow: `0 0 8px ${b.color}80` }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Quick Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {[
          { icon: Zap, label: 'Avg AI Response Time', value: '420ms', color: '#F5C542' },
          { icon: MessageSquare, label: 'WhatsApp Alerts Sent', value: '1,284', color: '#4ADE80' },
          { icon: Activity, label: 'ECG Analyses Run', value: '3,912', color: '#F5C542' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.07 }}
              style={{ padding: '18px 20px', borderRadius: 16, background: 'rgba(14,15,26,0.75)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color, fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
