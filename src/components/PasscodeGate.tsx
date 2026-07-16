import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, X, ShieldAlert } from 'lucide-react';

interface PasscodeGateProps {
  show: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  description?: string;
}

export default function PasscodeGate({ 
  show, 
  onClose, 
  onSuccess, 
  title = "Yêu Cầu Xác Thực", 
  description = "Vui lòng nhập mật mã quản lý để tiếp tục" 
}: PasscodeGateProps) {
  const [code, setCode] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (show) {
      setCode('');
      setError(false);
      setIsUnlocked(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [show]);

  const handleVerify = () => {
    setError(false);
    if (code === '5285mwg') {
      setIsUnlocked(true);
      setTimeout(() => {
        onSuccess();
      }, 800);
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setCode('');
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleVerify();
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[200] flex items-center justify-center p-4"
        >
          <motion.div 
            initial={{ scale: 0.95, y: 15 }}
            animate={{ 
              scale: 1, 
              y: 0,
              x: shake ? [-6, 6, -6, 6, 0] : 0
            }}
            exit={{ scale: 0.95, y: 15 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-full max-w-[400px] glass-card rounded-[32px] border border-white/10 p-8 shadow-2xl relative overflow-hidden"
          >
            {/* Upper golden shimmer line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />

            <button 
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={15} />
            </button>

            <div className="flex flex-col items-center text-center mt-2">
              {/* Unlocking animation */}
              <motion.div 
                animate={{ 
                  scale: isUnlocked ? [1, 1.1, 1] : 1,
                  backgroundColor: isUnlocked ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                  borderColor: isUnlocked ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'
                }}
                className={`w-16 h-16 border rounded-2xl flex items-center justify-center mb-5 transition-colors`}
              >
                {isUnlocked ? (
                  <Unlock size={28} className="text-emerald-400" />
                ) : (
                  <Lock size={28} className="text-amber-400" />
                )}
              </motion.div>

              <h3 className="text-xl font-bold font-display text-white tracking-tight">{title}</h3>
              <p className="text-xs text-slate-400 font-medium mt-1.5 max-w-[280px]">
                {description}
              </p>

              {/* Secure Passcode Field */}
              <div className="w-full mt-6 space-y-4">
                <div className="relative">
                  <input 
                    ref={inputRef}
                    type="password" 
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Nhập mã bảo mật"
                    className={`w-full px-5 py-4 bg-white/5 border rounded-2xl outline-none text-center tracking-[0.25em] text-2xl font-bold font-mono transition-all text-white shadow-inner ${
                      error 
                        ? 'border-rose-500/50 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10' 
                        : isUnlocked
                          ? 'border-emerald-500/50 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10'
                          : 'border-white/10 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10'
                    }`}
                  />
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="flex items-center justify-center gap-2 text-rose-400 text-xs font-semibold bg-rose-500/10 border border-rose-500/20 py-2 px-4 rounded-xl"
                  >
                    <ShieldAlert size={14} />
                    <span>Mã bảo mật không chính xác!</span>
                  </motion.div>
                )}

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={onClose}
                    className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 rounded-xl font-semibold text-xs transition-all cursor-pointer active:scale-95"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    type="button" 
                    onClick={handleVerify}
                    className="flex-1 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/10 transition-all cursor-pointer active:scale-95"
                  >
                    Xác Nhận
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
