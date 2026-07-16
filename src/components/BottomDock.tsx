import React from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, Grid, RefreshCw, LogOut } from 'lucide-react';

interface BottomDockProps {
  currentTab: string;
  onHomeClick: () => void;
  onAppsClick: () => void;
  onReloadClick: () => void;
  onLogoutClick: () => void;
  hasActiveIframe: boolean;
}

export default function BottomDock({
  currentTab,
  onHomeClick,
  onAppsClick,
  onReloadClick,
  onLogoutClick,
  hasActiveIframe
}: BottomDockProps) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] px-4 w-full max-w-[420px] sm:max-w-[460px]">
      <motion.div 
        initial={{ y: 50, opacity: 0, x: '-50%' }}
        animate={{ y: 0, opacity: 1, x: '-50%' }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
        className="glass-dock rounded-[28px] py-3 px-6 flex items-center justify-between gap-1 relative overflow-hidden"
        style={{ left: '50%' }}
      >
        {/* Dock Item: Dashboard */}
        <button 
          onClick={onHomeClick}
          className="flex flex-col items-center justify-center w-16 h-16 rounded-2xl text-slate-400 hover:text-white hover:bg-white/5 transition-all relative group cursor-pointer"
        >
          <LayoutDashboard size={20} className={currentTab === 'dashboard' ? 'text-blue-400 scale-110' : 'group-hover:scale-105 transition-transform'} />
          <span className={`text-[10px] font-bold mt-1 tracking-wider ${currentTab === 'dashboard' ? 'text-blue-400 font-extrabold' : 'text-slate-400'}`}>
            Trang chủ
          </span>
          {currentTab === 'dashboard' && (
            <motion.span 
              layoutId="activeDot"
              className="absolute bottom-1 w-1 h-1 bg-blue-400 rounded-full"
            />
          )}
        </button>

        {/* Dock Item: Apps Catalog Scroll */}
        <button 
          onClick={onAppsClick}
          className="flex flex-col items-center justify-center w-16 h-16 rounded-2xl text-slate-400 hover:text-white hover:bg-white/5 transition-all relative group cursor-pointer"
        >
          <Grid size={20} className="group-hover:scale-105 transition-transform" />
          <span className="text-[10px] font-bold mt-1 tracking-wider">
            Ứng dụng
          </span>
        </button>

        {/* Dock Item: Live Active Reload (Only shown when iframe is open) */}
        {hasActiveIframe && (
          <motion.button 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={onReloadClick}
            className="flex flex-col items-center justify-center w-16 h-16 rounded-2xl text-slate-400 hover:text-white hover:bg-white/5 transition-all relative group cursor-pointer"
          >
            <RefreshCw size={19} className="group-hover:rotate-180 duration-500 transition-transform text-teal-400" />
            <span className="text-[10px] font-bold mt-1 tracking-wider text-teal-400">
              Tải lại
            </span>
            {currentTab !== 'dashboard' && (
              <motion.span 
                layoutId="activeDot"
                className="absolute bottom-1 w-1 h-1 bg-teal-400 rounded-full"
              />
            )}
          </motion.button>
        )}

        {/* Divider separator */}
        <div className="w-[1px] h-8 bg-white/10 rounded-full mx-2" />

        {/* Dock Item: Safe Logout */}
        <button 
          onClick={onLogoutClick}
          className="flex flex-col items-center justify-center w-16 h-16 rounded-2xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all group cursor-pointer"
        >
          <LogOut size={20} className="group-hover:scale-105 group-hover:translate-x-0.5 transition-all text-rose-500/80 group-hover:text-rose-400" />
          <span className="text-[10px] font-bold mt-1 tracking-wider text-rose-500/80 group-hover:text-rose-400">
            Đăng xuất
          </span>
        </button>
      </motion.div>
    </div>
  );
}
