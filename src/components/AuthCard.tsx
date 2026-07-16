import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
  Lock, 
  KeyRound, 
  UserPlus, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Loader2, 
  X, 
  Minus, 
  Maximize2 
} from 'lucide-react';
import { User } from '../types';

interface AuthCardProps {
  onLoginSuccess: (user: User) => void;
}

type AuthTab = 'login' | 'register' | 'changepw';

export default function AuthCard({ onLoginSuccess }: AuthCardProps) {
  const [tab, setTab] = useState<AuthTab>('login');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>('Đang đồng bộ...');
  
  // Input states
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [regFullname, setRegFullname] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regError, setRegError] = useState('');

  const [cpwUser, setCpwUser] = useState('');
  const [cpwOldPass, setCpwOldPass] = useState('');
  const [cpwNewPass, setCpwNewPass] = useState('');
  const [cpwError, setCpwError] = useState('');

  // Dialog state
  const [dialog, setDialog] = useState<{
    show: boolean;
    title: string;
    desc: string;
    type: 'success' | 'pending' | 'blocked';
    showReloadBtn?: boolean;
  } | null>(null);

  // Google SSO simulated popup
  const [showGooglePopup, setShowGooglePopup] = useState(false);

  // Vibration triggers for error feedback
  const [shakeLogin, setShakeLogin] = useState(false);
  const [shakeReg, setShakeReg] = useState(false);
  const [shakeCpw, setShakeCpw] = useState(false);

  // Trigger brief shake effect
  const triggerShake = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
    setter(true);
    setTimeout(() => setter(false), 500);
  };

  // Google Apps Script simulation
  const simulateGASCall = <T,>(successData: T, delay = 1200): Promise<T> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(successData), delay);
    });
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError('');

    const u = loginUser.trim();
    const p = loginPass.trim();

    if (!u || !p) {
      setLoginError('Vui lòng nhập đầy đủ tài khoản và mật khẩu!');
      triggerShake(setShakeLogin);
      return;
    }

    setIsLoading(true);
    setLoadingText('Đang kiểm tra thông tin...');

    try {
      // Check if inside Google Apps Script iframe
      // @ts-ignore
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        // @ts-ignore
        google.script.run
          .withSuccessHandler((response: any) => {
            setIsLoading(false);
            processAuthResponse(response);
          })
          .withFailureHandler((err: any) => {
            setIsLoading(false);
            setDialog({
              show: true,
              title: 'Lỗi Kết Nối',
              desc: err.message || 'Lỗi không xác định khi kết nối máy chủ.',
              type: 'blocked'
            });
          })
          .loginUser(u, p);
      } else {
        // AI Studio Browser simulation using LocalStorage
        const usersKey = 'local_gas_users';
        const usersStr = localStorage.getItem(usersKey);
        const users: any[] = usersStr ? JSON.parse(usersStr) : [
          // Default admin
          { username: 'admin', fullname: 'Nguyễn Tấn Admin', password: 'admin', status: 'Đã duyệt', role: 'Quản trị viên' }
        ];

        const found = users.find(x => x.username.toLowerCase() === u.toLowerCase());
        await simulateGASCall(null, 1000);
        setIsLoading(false);

        if (!found) {
          setLoginError('Tài khoản không tồn tại trên hệ thống!');
          triggerShake(setShakeLogin);
        } else if (found.password !== p) {
          setLoginError('Mật khẩu đăng nhập không chính xác!');
          triggerShake(setShakeLogin);
        } else if (found.status === 'Chờ duyệt') {
          setDialog({
            show: true,
            title: 'Chờ Phê Duyệt',
            desc: `Tài khoản <b>${found.fullname}</b> đang chờ quản lý phê duyệt. Vui lòng thử lại sau.`,
            type: 'pending'
          });
        } else if (found.status === 'Bị khóa') {
          setDialog({
            show: true,
            title: 'Tài Khoản Bị Khóa',
            desc: 'Tài khoản của bạn tạm thời đã bị vô hiệu hóa trên hệ thống Cụm 5285.',
            type: 'blocked'
          });
        } else {
          // Success
          processAuthResponse({
            status: 'Đã duyệt',
            name: found.fullname,
            role: found.role || 'Nhân viên'
          });
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      setLoginError(err.message || 'Lỗi đăng nhập cục bộ');
      triggerShake(setShakeLogin);
    }
  };

  const handleRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setRegError('');

    const fn = regFullname.trim();
    const u = regUser.trim();
    const p = regPass.trim();

    if (!fn || !u || !p) {
      setRegError('Vui lòng điền đầy đủ tất cả thông tin đăng ký!');
      triggerShake(setShakeReg);
      return;
    }

    setIsLoading(true);
    setLoadingText('Đang gửi yêu cầu đăng ký...');

    try {
      // @ts-ignore
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        // @ts-ignore
        google.script.run
          .withSuccessHandler((response: any) => {
            setIsLoading(false);
            if (response.success) {
              setDialog({
                show: true,
                title: 'Gửi Đăng Ký Thành Công',
                desc: response.message || 'Yêu cầu tạo tài khoản đã được chuyển đến cấp Quản lý.',
                type: 'success'
              });
              // Reset register fields
              setRegFullname('');
              setRegUser('');
              setRegPass('');
            } else {
              setRegError(response.message || 'Đăng ký không thành công.');
              triggerShake(setShakeReg);
            }
          })
          .withFailureHandler((err: any) => {
            setIsLoading(false);
            setDialog({
              show: true,
              title: 'Lỗi Đăng Ký',
              desc: err.message || 'Không thể liên lạc với máy chủ GAS.',
              type: 'blocked'
            });
          })
          .registerUser(fn, u, p);
      } else {
        // Simulate Register
        await simulateGASCall(null, 1000);
        setIsLoading(false);

        const usersKey = 'local_gas_users';
        const usersStr = localStorage.getItem(usersKey);
        const users: any[] = usersStr ? JSON.parse(usersStr) : [
          { username: 'admin', fullname: 'Nguyễn Tấn Admin', password: 'admin', status: 'Đã duyệt', role: 'Quản trị viên' }
        ];

        const exists = users.some(x => x.username.toLowerCase() === u.toLowerCase());
        if (exists) {
          setRegError('Mã nhân viên đã tồn tại trên hệ thống!');
          triggerShake(setShakeReg);
        } else {
          // Add new user pending approval
          const newUser = {
            username: u,
            fullname: fn,
            password: p,
            status: 'Chờ duyệt', // Pending
            role: 'Nhân viên'
          };
          users.push(newUser);
          localStorage.setItem(usersKey, JSON.stringify(users));

          setDialog({
            show: true,
            title: 'Đăng Ký Thành Công',
            desc: `Yêu cầu khởi tạo tài khoản của <b>${fn}</b> (Mã NV: ${u}) đã được ghi nhận. Vui lòng liên hệ Quản lý Cụm 5285 để phê duyệt duyệt đăng nhập.`,
            type: 'success'
          });

          // Reset fields
          setRegFullname('');
          setRegUser('');
          setRegPass('');
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      setRegError(err.message || 'Lỗi đăng ký cục bộ');
      triggerShake(setShakeReg);
    }
  };

  const handleChangePassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCpwError('');

    const u = cpwUser.trim();
    const o = cpwOldPass.trim();
    const n = cpwNewPass.trim();

    if (!u || !o || !n) {
      setCpwError('Vui lòng điền đầy đủ các trường thông tin!');
      triggerShake(setShakeCpw);
      return;
    }

    if (o === n) {
      setCpwError('Mật khẩu mới không được trùng mật khẩu cũ!');
      triggerShake(setShakeCpw);
      return;
    }

    setIsLoading(true);
    setLoadingText('Đang thực hiện đổi mật khẩu...');

    try {
      // @ts-ignore
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        // @ts-ignore
        google.script.run
          .withSuccessHandler((response: any) => {
            setIsLoading(false);
            if (response.success) {
              setDialog({
                show: true,
                title: 'Đổi Mật Khẩu Thành Công',
                desc: response.message || 'Mật khẩu đã được cập nhật thành công.',
                type: 'success'
              });
              setCpwUser('');
              setCpwOldPass('');
              setCpwNewPass('');
            } else {
              setCpwError(response.message || 'Đổi mật khẩu thất bại.');
              triggerShake(setShakeCpw);
            }
          })
          .withFailureHandler((err: any) => {
            setIsLoading(false);
            setDialog({
              show: true,
              title: 'Lỗi Đổi Mật Khẩu',
              desc: err.message || 'Lỗi không thể kết nối hệ thống.',
              type: 'blocked'
            });
          })
          .changeUserPassword(u, o, n);
      } else {
        // Simulated local
        await simulateGASCall(null, 1000);
        setIsLoading(false);

        const usersKey = 'local_gas_users';
        const usersStr = localStorage.getItem(usersKey);
        const users: any[] = usersStr ? JSON.parse(usersStr) : [
          { username: 'admin', fullname: 'Nguyễn Tấn Admin', password: 'admin', status: 'Đã duyệt', role: 'Quản trị viên' }
        ];

        const idx = users.findIndex(x => x.username.toLowerCase() === u.toLowerCase());
        if (idx === -1) {
          setCpwError('Mã nhân viên không tồn tại!');
          triggerShake(setShakeCpw);
        } else if (users[idx].password !== o) {
          setCpwError('Mật khẩu hiện tại không chính xác!');
          triggerShake(setShakeCpw);
        } else {
          users[idx].password = n;
          localStorage.setItem(usersKey, JSON.stringify(users));

          setDialog({
            show: true,
            title: 'Cập Nhật Thành Công',
            desc: `Đã thay đổi mật khẩu tài khoản <b>${users[idx].fullname}</b> thành công. Bạn có thể sử dụng mật khẩu mới này để đăng nhập ngay lập tức.`,
            type: 'success'
          });

          // Reset
          setCpwUser('');
          setCpwOldPass('');
          setCpwNewPass('');
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      setCpwError(err.message || 'Lỗi đổi mật khẩu cục bộ');
      triggerShake(setShakeCpw);
    }
  };

  const handleGoogleSSO = () => {
    setShowGooglePopup(true);

    setTimeout(() => {
      // @ts-ignore
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        // @ts-ignore
        google.script.run
          .withSuccessHandler((response: any) => {
            setShowGooglePopup(false);
            if (response.status === "Lỗi_Google") {
              setDialog({
                show: true,
                title: 'Yêu Cầu Xác Thực',
                desc: "Vui lòng đăng nhập tài khoản Google của bạn trước khi tiếp tục.<br><a href='https://accounts.google.com/AccountChooser' target='_blank' class='inline-block mt-4 px-6 py-2 bg-blue-500 text-white rounded-full font-bold shadow-md hover:bg-blue-600 transition-all text-xs'>Đăng nhập Google</a>",
                type: 'pending',
                showReloadBtn: true
              });
            } else if (response.status === "Mới_Đăng_Ký") {
              setDialog({
                show: true,
                title: 'Ghi Nhận Tài Khoản Google',
                desc: `Tài khoản Google liên kết <b>${response.email}</b> đã được đăng ký thành công trên hệ thống. Vui lòng liên hệ quản lý phê duyệt mã nhân viên để chính thức kích hoạt.`,
                type: 'success'
              });
            } else {
              processAuthResponse(response);
            }
          })
          .withFailureHandler((err: any) => {
            setShowGooglePopup(false);
            setDialog({
              show: true,
              title: 'Lỗi Google SSO',
              desc: err.message || 'Không thể liên lạc với API Google Auth.',
              type: 'blocked'
            });
          })
          .authWithGoogle();
      } else {
        // Local simulation
        setTimeout(() => {
          setShowGooglePopup(false);
          // Auto-login with dummy active dev account
          processAuthResponse({
            status: 'Đã duyệt',
            name: 'Nguyễn Tinh Anh (Google Dev)',
            role: 'Quản lý Cụm'
          });
        }, 1500);
      }
    }, 1500);
  };

  const processAuthResponse = (response: any) => {
    if (response.status === 'Đã duyệt') {
      const userObj: User = {
        name: response.name,
        role: response.role || 'Nhân viên',
        username: loginUser || 'google_user'
      };
      onLoginSuccess(userObj);
    } else if (response.status === 'Sai_Pass') {
      setLoginError('Mật khẩu đăng nhập không chính xác!');
      triggerShake(setShakeLogin);
    } else if (response.status === 'Khong_Ton_Tai') {
      setLoginError('Tài khoản nhân viên không tồn tại!');
      triggerShake(setShakeLogin);
    } else if (response.status === 'Chờ duyệt') {
      setDialog({
        show: true,
        title: 'Chờ Phê Duyệt',
        desc: 'Tài khoản nhân sự của bạn đang trong trạng thái chờ phê duyệt. Vui lòng báo quản lý cụm.',
        type: 'pending'
      });
    } else if (response.status === 'Bị khóa') {
      setDialog({
        show: true,
        title: 'Tài Khoản Bị Khóa',
        desc: 'Tài khoản này đã bị tạm khóa do vi phạm nội quy vận hành.',
        type: 'blocked'
      });
    } else {
      setDialog({
        show: true,
        title: 'Lỗi Phản Hồi',
        desc: response.message || 'Dữ liệu phản hồi từ máy chủ không hợp lệ.',
        type: 'blocked'
      });
    }
  };

  const closeDialog = () => {
    setDialog(null);
    setTab('login');
  };

  const handleKeyPress = (e: React.KeyboardEvent, target: 'login' | 'register' | 'cpw') => {
    if (e.key === 'Enter') {
      if (target === 'login') handleLogin();
      if (target === 'register') handleRegister();
      if (target === 'cpw') handleChangePassword();
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Decorative luxury radial background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Main Glass Authentication Card */}
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
          height: isCollapsed ? '130px' : 'auto'
        }}
        transition={{ type: "spring", stiffness: 220, damping: 25 }}
        className="w-full max-w-[460px] glass-card rounded-[32px] shadow-2xl border border-white/10 p-8 md:p-10 relative overflow-hidden z-20 flex flex-col justify-between"
        style={{ minHeight: isCollapsed ? '130px' : '550px' }}
      >
        {/* Shimmer line on top */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

        {/* Collapsed state indicator */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-6 right-6 p-2 rounded-full bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer active:scale-95"
        >
          {isCollapsed ? <Maximize2 size={16} /> : <Minus size={16} />}
        </button>

        {/* Header / Brand Branding */}
        <div className="text-center mt-2">
          <motion.div 
            layout="position"
            className="w-16 h-16 mx-auto bg-white rounded-2xl shadow-xl flex items-center justify-center mb-4 border border-white/20 overflow-hidden"
          >
            <img 
              src="https://haitrieu.com/wp-content/uploads/2021/11/Logo-The-Gioi-Di-Dong-MWG.png" 
              alt="MWG" 
              className="h-8 object-contain"
            />
          </motion.div>
          <motion.h1 layout="position" className="text-2xl md:text-3xl font-display font-extrabold text-white tracking-tight">
            Cụm 5285
          </motion.h1>
          <motion.p layout="position" className="text-xs text-slate-400 font-medium tracking-wide uppercase mt-1">
            Hệ thống điều hành và tác vụ
          </motion.p>
        </div>

        {/* Interactive Workspace Panel */}
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="mt-8 flex-1 flex flex-col justify-between"
            >
              {/* LOGIN TAB */}
              {tab === 'login' && (
                <motion.form 
                  key="login"
                  onSubmit={handleLogin} 
                  className={`space-y-4 flex-1 flex flex-col justify-between ${shakeLogin ? 'animate-bounce' : ''}`}
                >
                  <div className="space-y-3">
                    <div className="relative group">
                      <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="text" 
                        value={loginUser}
                        onChange={(e) => setLoginUser(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'login')}
                        placeholder="Mã nhân viên"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    <div className="relative group">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="password" 
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'login')}
                        placeholder="Mật khẩu"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    {loginError && (
                      <motion.div 
                        initial={{ opacity: 0, y: -5 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="flex items-center gap-2 text-rose-400 text-xs font-semibold bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl"
                      >
                        <AlertCircle size={14} className="flex-shrink-0" />
                        <span>{loginError}</span>
                      </motion.div>
                    )}
                  </div>

                  <div className="space-y-3 mt-6">
                    <button 
                      type="submit"
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-[15px] hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all active:scale-[0.98] cursor-pointer"
                    >
                      Đăng Nhập Hệ Thống
                    </button>

                    <button 
                      type="button"
                      onClick={handleGoogleSSO}
                      className="w-full py-4 rounded-2xl bg-white text-slate-900 hover:bg-slate-50 border border-slate-200 font-bold text-[14px] flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-sm cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span>Tiếp tục với Google SSO</span>
                    </button>
                  </div>

                  {/* Footers */}
                  <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5 px-1">
                    <button 
                      type="button" 
                      onClick={() => setTab('register')} 
                      className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <UserPlus size={13} />
                      Đăng ký tài khoản
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setTab('changepw')} 
                      className="text-xs font-semibold text-slate-400 hover:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound size={13} />
                      Đổi mật khẩu
                    </button>
                  </div>
                </motion.form>
              )}

              {/* REGISTER TAB */}
              {tab === 'register' && (
                <motion.form 
                  key="register"
                  onSubmit={handleRegister} 
                  className={`space-y-4 flex-1 flex flex-col justify-between ${shakeReg ? 'animate-bounce' : ''}`}
                >
                  <div className="space-y-3">
                    <div className="relative group">
                      <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="text" 
                        value={regFullname}
                        onChange={(e) => setRegFullname(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'register')}
                        placeholder="Họ và tên nhân viên"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    <div className="relative group">
                      <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="text" 
                        value={regUser}
                        onChange={(e) => setRegUser(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'register')}
                        placeholder="Mã nhân viên (Username)"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    <div className="relative group">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="password" 
                        value={regPass}
                        onChange={(e) => setRegPass(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'register')}
                        placeholder="Thiết lập mật khẩu"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    {regError && (
                      <motion.div 
                        initial={{ opacity: 0, y: -5 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="flex items-center gap-2 text-rose-400 text-xs font-semibold bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl"
                      >
                        <AlertCircle size={14} className="flex-shrink-0" />
                        <span>{regError}</span>
                      </motion.div>
                    )}
                  </div>

                  <div className="space-y-3 mt-6">
                    <button 
                      type="submit"
                      className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[15px] shadow-lg shadow-blue-500/15 transition-all active:scale-[0.98] cursor-pointer"
                    >
                      Gửi Yêu Cầu Tạo Tài Khoản
                    </button>
                    <button 
                      type="button"
                      onClick={() => setTab('login')}
                      className="w-full py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 font-semibold text-[14px] transition-all active:scale-[0.98] cursor-pointer"
                    >
                      Quay Lại Đăng Nhập
                    </button>
                  </div>
                </motion.form>
              )}

              {/* CHANGE PASSWORD TAB */}
              {tab === 'changepw' && (
                <motion.form 
                  key="changepw"
                  onSubmit={handleChangePassword} 
                  className={`space-y-4 flex-1 flex flex-col justify-between ${shakeCpw ? 'animate-bounce' : ''}`}
                >
                  <div className="space-y-3">
                    <div className="relative group">
                      <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="text" 
                        value={cpwUser}
                        onChange={(e) => setCpwUser(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'cpw')}
                        placeholder="Nhập mã nhân viên"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    <div className="relative group">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="password" 
                        value={cpwOldPass}
                        onChange={(e) => setCpwOldPass(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'cpw')}
                        placeholder="Mật khẩu hiện tại"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    <div className="relative group">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input 
                        type="password" 
                        value={cpwNewPass}
                        onChange={(e) => setCpwNewPass(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, 'cpw')}
                        placeholder="Mật khẩu mới thay thế"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/10 transition-all text-[15px]"
                      />
                    </div>

                    {cpwError && (
                      <motion.div 
                        initial={{ opacity: 0, y: -5 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="flex items-center gap-2 text-rose-400 text-xs font-semibold bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl"
                      >
                        <AlertCircle size={14} className="flex-shrink-0" />
                        <span>{cpwError}</span>
                      </motion.div>
                    )}
                  </div>

                  <div className="space-y-3 mt-6">
                    <button 
                      type="submit"
                      className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[15px] shadow-lg shadow-blue-500/15 transition-all active:scale-[0.98] cursor-pointer"
                    >
                      Đổi Mật Khẩu Mới
                    </button>
                    <button 
                      type="button"
                      onClick={() => setTab('login')}
                      className="w-full py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 font-semibold text-[14px] transition-all active:scale-[0.98] cursor-pointer"
                    >
                      Quay Lại Đăng Nhập
                    </button>
                  </div>
                </motion.form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* OVERLAY LOADING */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex flex-col items-center justify-center gap-4"
          >
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 border-4 border-blue-500/15 border-t-blue-500 rounded-full animate-spin" />
              <Loader2 className="absolute text-blue-400 animate-pulse" size={24} />
            </div>
            <p className="text-sm font-bold text-slate-300 uppercase tracking-widest font-mono">
              {loadingText}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SIMULATED GOOGLE POPUP WINDOW */}
      <AnimatePresence>
        {showGooglePopup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[32px] p-8 w-full max-w-[380px] shadow-2xl text-center border border-slate-100 flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-blue-500 animate-spin mb-5" />
              <h3 className="text-lg font-bold text-slate-900 font-display">Google Single Sign-On</h3>
              <p className="text-xs text-slate-500 mt-1.5 font-medium leading-relaxed max-w-[280px]">
                Đang thiết lập cổng liên kết tài khoản vận hành qua email Google...
              </p>
              <button 
                onClick={() => setShowGooglePopup(false)}
                className="mt-6 px-5 py-2.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold text-xs transition-colors cursor-pointer"
              >
                Hủy liên kết
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STATUS NOTIFICATION DIALOG */}
      <AnimatePresence>
        {dialog && dialog.show && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[120] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-white/10 rounded-[32px] p-8 md:p-10 w-full max-w-[420px] shadow-2xl text-center relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
              
              {/* Icon selection based on type */}
              <div className="mx-auto mb-6 flex justify-center">
                {dialog.type === 'success' && (
                  <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-400">
                    <CheckCircle size={40} className="animate-pulse" />
                  </div>
                )}
                {dialog.type === 'pending' && (
                  <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/20 rounded-3xl flex items-center justify-center text-amber-400">
                    <Clock size={40} className="animate-pulse" />
                  </div>
                )}
                {dialog.type === 'blocked' && (
                  <div className="w-20 h-20 bg-rose-500/10 border border-rose-500/20 rounded-3xl flex items-center justify-center text-rose-400">
                    <AlertCircle size={40} className="animate-pulse" />
                  </div>
                )}
              </div>

              <h3 className={`text-xl font-bold font-display ${
                dialog.type === 'success' ? 'text-emerald-400' :
                dialog.type === 'pending' ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {dialog.title}
              </h3>
              
              <p 
                className="text-sm text-slate-300 mt-3 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: dialog.desc }}
              />

              <div className="mt-8 space-y-3">
                {dialog.showReloadBtn ? (
                  <button 
                    onClick={() => window.location.reload()}
                    className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[15px] shadow-md transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Tải Lại Trang
                  </button>
                ) : (
                  <button 
                    onClick={closeDialog}
                    className="w-full py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/5 text-white font-bold text-[15px] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Đóng cửa sổ
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
