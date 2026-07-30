import React, { useState } from 'react';
import { Search, Bell, Command, Wifi } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePatientStore } from '../store/patientStore';

export const TopNav: React.FC = () => {
  const { doctorName } = usePatientStore();
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header style={{
      height: 64,
      borderBottom: '1px solid #2A2A2A',
      background: 'rgba(17, 17, 17, 0.9)',
      backdropFilter: 'blur(20px)',
      position: 'sticky',
      top: 0,
      zIndex: 30,
      padding: '0 28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
    }}>
      {/* Search */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: searchFocused ? 'rgba(245, 197, 66, 0.08)' : '#181818',
        border: searchFocused ? '1px solid #F5C542' : '1px solid #2A2A2A',
        borderRadius: 12,
        padding: '8px 14px',
        width: 320,
        boxShadow: searchFocused ? '0 0 16px rgba(245, 197, 66, 0.15)' : 'none',
        transition: 'all 0.2s',
        cursor: 'text',
      }}>
        <Search size={15} color={searchFocused ? '#F5C542' : '#A0A0A0'} style={{ flexShrink: 0 }} />
        <input
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          placeholder="Search patient, triage, command..."
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            fontSize: 13, color: '#FFFFFF',
            fontFamily: 'Inter, sans-serif',
          }}
        />
        <div style={{
          display: 'flex', alignItems: 'center', gap: 2,
          background: '#2A2A2A',
          border: '1px solid #3A3A3A',
          borderRadius: 5,
          padding: '2px 6px',
          fontSize: 10, color: '#A0A0A0',
          fontFamily: 'JetBrains Mono, monospace',
        }}>
          <Command size={10} />
          <span>K</span>
        </div>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Live status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(245, 197, 66, 0.1)',
          border: '1px solid rgba(245, 197, 66, 0.3)',
          borderRadius: 20,
          padding: '5px 12px',
        }}>
          <span style={{ position: 'relative', width: 8, height: 8, display: 'flex' }}>
            <span style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              background: '#F5C542', opacity: 0.75,
              animation: 'ping 1.2s cubic-bezier(0,0,0.2,1) infinite',
            }} />
            <span style={{
              position: 'relative', width: 8, height: 8,
              borderRadius: '50%', background: '#F5C542', display: 'block',
            }} />
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#F5C542', letterSpacing: 0.3 }}>
            AI Triage Live
          </span>
          <Wifi size={12} color="#F5C542" />
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: '#2A2A2A' }} />

        {/* Notifications with red badge */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          style={{
            position: 'relative', width: 36, height: 36, borderRadius: 10,
            background: '#181818',
            border: '1px solid #2A2A2A',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#A0A0A0',
          }}
        >
          <Bell size={16} />
          <span style={{
            position: 'absolute', top: 7, right: 7, width: 7, height: 7,
            borderRadius: '50%', background: '#E53935',
            boxShadow: '0 0 6px rgba(229, 57, 53, 0.8)',
            border: '1.5px solid #111111',
          }} />
        </motion.button>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: '#2A2A2A' }} />

        {/* User */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, #F5C542, #D4A017)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: '#0A0A0A', letterSpacing: 0.5,
            boxShadow: '0 0 12px rgba(245, 197, 66, 0.4)',
          }}>
            DR
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#FFFFFF', lineHeight: 1 }}>
              {doctorName}
            </div>
            <div style={{ fontSize: 10, color: '#A0A0A0', marginTop: 3, lineHeight: 1 }}>
              Chief Emergency Physician
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
    </header>
  );
};

export default TopNav;
