// src/components/navigation/Sidebar.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, User, Stethoscope, Cpu, FileText, Settings as SettingsIcon, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { name: "Home", path: "/", icon: Home },
  { name: "Patient Registration", path: "/register", icon: User },
  { name: "Doctor Dashboard", path: "/dashboard", icon: Stethoscope },
  { name: "AI Agent", path: "/agent", icon: Cpu },
  { name: "Reports", path: "/reports", icon: FileText },
  { name: "Settings", path: "/settings", icon: SettingsIcon },
];

const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const toggle = () => setCollapsed(!collapsed);

  const sidebarVariants = {
    expanded: { width: 240 },
    collapsed: { width: 80 },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  return (
    <motion.nav
      className="bg-[#09090B] text-white h-full shadow-lg flex flex-col"
      initial="expanded"
      animate={collapsed ? "collapsed" : "expanded"}
      variants={sidebarVariants}
    >
      <button
        onClick={toggle}
        className="p-2 focus:outline-none"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <Menu size={24} />
      </button>
      <ul className="flex-1 mt-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <li key={item.name}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 p-2 rounded-md hover:bg-white/10 transition-colors ${{
                  "bg-white/10": isActive
                }}`}
              >
                <Icon size={20} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="font-medium"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
};

export default Sidebar;
