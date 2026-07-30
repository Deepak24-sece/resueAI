// src/components/navigation/TopNav.tsx
import React from "react";
import { motion } from "framer-motion";

const TopNav: React.FC = () => {
  return (
    <motion.header
      className="bg-[#09090B] bg-opacity-80 backdrop-blur-md shadow-md flex items-center px-6 py-3"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="text-2xl font-semibold text-white">AgentVerse</h1>
    </motion.header>
  );
};

export default TopNav;
