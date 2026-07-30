// src/layouts/MainLayout.tsx
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { TopNav } from '../components/TopNav';
import { motion } from 'framer-motion';

export const MainLayout = () => {
  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ background: '#0A0A0A' }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopNav />
        <motion.main
          className="flex-1 overflow-y-auto"
          style={{ padding: '28px 32px' }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <Outlet />
          </div>
        </motion.main>
      </div>
    </div>
  );
};
