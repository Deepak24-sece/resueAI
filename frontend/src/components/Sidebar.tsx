import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home, UserPlus, Stethoscope, Bot, BarChart2, Settings,
  ChevronLeft, ChevronRight, Activity, Shield
} from 'lucide-react';
import { useUIStore } from '../store/uiStore';
import { motion, AnimatePresence } from 'framer-motion';

const sections = [
  { to: '/',        label: 'Dashboard',        icon: Home },
  { to: '/patient', label: 'Patient Triage',   icon: UserPlus },
  { to: '/doctor',  label: 'Doctor Workspace', icon: Stethoscope },
  { to: '/agent',   label: 'AI Copilot',       icon: Bot },
  { to: '/reports', label: 'Analytics',        icon: BarChart2 },
  { to: '/settings',label: 'Settings',         icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { isSidebarCollapsed, toggleSidebar } = useUIStore();
  const w = isSidebarCollapsed ? 72 : 256;

  return (
    <motion.aside
      animate={{ width: w }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      style={{
        width: w,
        minWidth: w,
        background: '#111111',
        borderRight: '1px solid #2A2A2A',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        backdropFilter: 'blur(24px)',
        zIndex: 40,
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div style={{
        height: 64,
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #2A2A2A',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, overflow: 'hidden' }}>
          {/* Logo icon with gold glow */}
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg, #F5C542, #D4A017)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(245, 197, 66, 0.4)',
          }}>
            <Activity size={18} color="#0A0A0A" />
          </div>
          <AnimatePresence>
            {!isSidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
                style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.3px', fontFamily: 'Inter, sans-serif' }}>
                  Rescue<span style={{ color: '#F5C542' }}>AI</span>
                  <span style={{
                    marginLeft: 6, fontSize: 9, fontFamily: 'JetBrains Mono, monospace',
                    background: 'rgba(245, 197, 66, 0.15)', color: '#F5C542',
                    border: '1px solid rgba(245, 197, 66, 0.3)',
                    padding: '1px 5px', borderRadius: 4, verticalAlign: 'middle', letterSpacing: 1
                  }}>PRO</span>
                </div>
                <div style={{ fontSize: 10, color: '#A0A0A0', marginTop: 2 }}>Emergency Intelligence</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={toggleSidebar}
          style={{
            width: 28, height: 28, borderRadius: 8, border: '1px solid #2A2A2A',
            background: '#181818', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer', color: '#A0A0A0', flexShrink: 0,
            transition: 'all 0.15s',
          }}
          className="hover:!bg-[#2A2A2A] hover:!text-white hidden md:flex"
        >
          {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Nav */}
      <nav style={{ padding: '12px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <NavLink key={sec.to} to={sec.to} end={sec.to === '/'}>
              {({ isActive }) => (
                <motion.div
                  whileHover={{ x: 2 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: isSidebarCollapsed ? '10px 0' : '10px 12px',
                    borderRadius: 10,
                    justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                    background: isActive ? 'rgba(245, 197, 66, 0.12)' : 'transparent',
                    border: isActive ? '1px solid rgba(245, 197, 66, 0.3)' : '1px solid transparent',
                    boxShadow: isActive ? '0 0 12px rgba(245, 197, 66, 0.1)' : 'none',
                    transition: 'all 0.15s',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                  title={isSidebarCollapsed ? sec.label : undefined}
                >
                  <Icon
                    size={18}
                    color={isActive ? '#F5C542' : '#A0A0A0'}
                    style={{ flexShrink: 0, transition: 'color 0.15s' }}
                  />
                  <AnimatePresence>
                    {!isSidebarCollapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                          fontSize: 13, fontWeight: isActive ? 600 : 500,
                          color: isActive ? '#FFFFFF' : '#A0A0A0',
                          whiteSpace: 'nowrap', fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        {sec.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && (
                    <div style={{
                      position: 'absolute', left: 0, top: '20%', bottom: '20%',
                      width: 3, borderRadius: 2, background: '#F5C542',
                      boxShadow: '0 0 8px rgba(245, 197, 66, 0.8)',
                    }} />
                  )}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid #2A2A2A', flexShrink: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: isSidebarCollapsed ? '10px 0' : '10px 12px',
          justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
          borderRadius: 10,
          background: 'rgba(229, 57, 53, 0.15)',
          border: '1px solid rgba(229, 57, 53, 0.3)',
        }}>
          <Shield size={15} color="#E53935" style={{ flexShrink: 0 }} />
          <AnimatePresence>
            {!isSidebarCollapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#E53935' }}>Emergency Ready</div>
                <div style={{ fontSize: 10, color: '#A0A0A0', fontFamily: 'JetBrains Mono, monospace' }}>Rescue AI v3.0</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
