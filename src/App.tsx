import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Coins, 
  Users, 
  Award, 
  Leaf, 
  Box, 
  Activity, 
  CheckSquare, 
  Sparkles, 
  Printer, 
  Smartphone, 
  FileSpreadsheet, 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Calendar, 
  Wifi, 
  UserCheck, 
  Compass, 
  Loader2 
} from 'lucide-react';

import { User, AppGroup, AppTool } from './types';
import WeatherPanel from './components/WeatherPanel';
import AuthCard from './components/AuthCard';
import PasscodeGate from './components/PasscodeGate';
import BottomDock from './components/BottomDock';

// Map icon strings to Lucide icon components
const IconMap: Record<string, React.ComponentType<any>> = {
  Heart,
  Coins,
  Users,
  Award,
  Leaf,
  Box,
  Activity,
  CheckSquare,
  Sparkles,
  Printer,
  Smartphone,
  FileSpreadsheet,
  BookOpen
};

// Application tools registry
const APP_GROUPS: AppGroup[] = [
  {
    id: 'group-phantich',
    title: 'Phân Tích Dữ Liệu',
    icon: 'Activity',
    colorClass: 'text-blue-400',
    bgClass: 'bg-blue-500/10 border-blue-500/20',
    tools: [
      {
        id: 'tool1',
        title: 'Sức khoẻ ST',
        description: 'Đánh giá sức khỏe và hiệu suất vận hành siêu thị',
        url: 'https://script.google.com/macros/s/AKfycbyKZNzT7vmzwvTcTLnprOFlO9ZVZrW2tXNR-Pzlk5Qy-agsWUhVJ6p_XvLAhmb2tXIU/exec',
        icon: 'Heart',
        colorClass: 'text-emerald-400',
        bgClass: 'bg-emerald-500/10 border-emerald-500/20'
      },
      {
        id: 'tool2',
        title: 'Doanh thu Realtime',
        description: 'Theo dõi trực tiếp biểu đồ doanh thu theo thời gian thực',
        url: 'https://script.google.com/macros/s/AKfycbxLnH6mRqAXk4VnYbdXIyycjI8nvYO6ct9AUFa8dbLyQwumuvqj1hc8xWB1Z194h7tZ/exec',
        icon: 'Coins',
        colorClass: 'text-blue-400',
        bgClass: 'bg-blue-500/10 border-blue-500/20'
      },
      {
        id: 'tool3',
        title: 'Data Nhân viên',
        description: 'Tổng hợp và phân tích hiệu năng của nhân sự trong cụm',
        url: 'https://script.google.com/macros/s/AKfycbwiP0NCMni5hMa_Uyn3TSGrjWtVG_3xiPY9ULr7tUNTsO9mjHqZb5Vw5vs5Xj52gk40-g/exec',
        icon: 'Users',
        colorClass: 'text-purple-400',
        bgClass: 'bg-purple-500/10 border-purple-500/20'
      }
    ]
  },
  {
    id: 'group-vanhanh',
    title: 'Vận Hành & Quản Lý',
    icon: 'Compass',
    colorClass: 'text-amber-400',
    bgClass: 'bg-amber-500/10 border-amber-500/20',
    tools: [
      {
        id: 'tool4',
        title: 'Điểm thi đua',
        description: 'Cập nhật bảng xếp hạng thi đua và thưởng phạt cụm',
        url: 'https://script.google.com/macros/s/AKfycbwsXiKt8zwlyJ5a6RbTUk7t8Yc48NUI2pmAxgCZhXTb2BUKEyrRuO6SSQaoYU-i-E2_ow/exec',
        icon: 'Award',
        colorClass: 'text-amber-400',
        bgClass: 'bg-amber-500/10 border-amber-500/20'
      },
      {
        id: 'tool10',
        title: 'Môi trường làm việc',
        description: 'Đánh giá chỉ số vệ sinh và 5S không gian cửa hàng',
        url: 'https://script.google.com/macros/s/AKfycbw23YAl3vpDjboNzBGYFy2BNIkfS6lhHuczZARDUJryNcRlYqJGjovM1ZVsL2lOyBSU/exec',
        icon: 'Leaf',
        colorClass: 'text-pink-400',
        bgClass: 'bg-pink-500/10 border-pink-500/20'
      },
      {
        id: 'kiemke',
        title: 'Kiểm hàng siêu nhanh',
        description: 'Tối ưu tốc độ kiểm kê và rà soát chênh lệch tồn kho',
        url: 'https://script.google.com/macros/s/AKfycbyeAIunYedF4F0joEkaNuVBXadUPkOKaVJsUG3QEsOrM9ND7eTotJUqcazSEm0VYLD8/exec',
        icon: 'Box',
        colorClass: 'text-slate-300',
        bgClass: 'bg-white/5 border-white/10'
      },
      {
        id: 'tonkho',
        title: 'Check tồn kho',
        description: 'Tra cứu nhanh mã tồn kho còn khả dụng trong cụm',
        url: 'https://script.google.com/macros/s/AKfycbzVEQPuMCiae15S5-ARXN_RkbXFoi-4PFqKj_qAP7Z3F3JdhAkHGH4ASP7dnJGX3uMqTg/exec',
        icon: 'Activity',
        colorClass: 'text-rose-400',
        bgClass: 'bg-rose-500/10 border-rose-500/20'
      },
      {
        id: 'checklist',
        title: 'Checklist QL/TC',
        description: 'Biểu mẫu checklist định kỳ của Quản lý và Trưởng ca',
        url: 'https://script.google.com/macros/s/AKfycbxAFrvKZau8BFrai-6CcJD_n7VkvnmOmH0LIpeo5rkagkH8TEG_cGPjaYpbmA0bE7NK_A/exec',
        icon: 'CheckSquare',
        colorClass: 'text-teal-400',
        bgClass: 'bg-teal-500/10 border-teal-500/20',
        requiresGate: true
      },
      {
        id: 'stram',
        title: 'RAM & Mentor',
        description: 'Cổng thông tin đào tạo & hỗ trợ quản trị viên',
        url: '#',
        icon: 'Sparkles',
        colorClass: 'text-indigo-400',
        bgClass: 'bg-indigo-500/10 border-indigo-500/20',
        requiresGate: true
      }
    ]
  },
  {
    id: 'group-inan',
    title: 'Công Cụ In Ấn',
    icon: 'Printer',
    colorClass: 'text-sky-400',
    bgClass: 'bg-sky-500/10 border-sky-500/20',
    tools: [
      {
        id: 'inan_maylocnuoc',
        title: 'In Máy Lọc Nước',
        description: 'Thiết kế nhãn và in giá máy lọc nước trực tiếp',
        url: 'https://script.google.com/macros/s/AKfycbxq8qhvWSFZ-9FwyAXZjVS4fLUm2fhu_RyRQif53Utl6JXPp2LWKcrTsUIRFES0ASxd/exec',
        icon: 'Printer',
        colorClass: 'text-sky-400',
        bgClass: 'bg-sky-500/10 border-sky-500/20'
      },
      {
        id: 'inan_giadung',
        title: 'In Điện Gia Dụng',
        description: 'In bảng giá gia dụng kèm gói bảo hiểm ưu đãi',
        url: 'https://script.google.com/macros/s/AKfycbxb_474e6tbO_nDUPq28vRCMG_h_UqaXd9J-vnGcWOQK1Lr0ImiNZ2NWmE4C2kNhyB3/exec',
        icon: 'Printer',
        colorClass: 'text-cyan-400',
        bgClass: 'bg-cyan-500/10 border-cyan-500/20'
      },
      {
        id: 'inan_dienthoai',
        title: 'In Giá Điện Thoại',
        description: 'Xuất tờ rơi bảng giá smartphone và phụ kiện bảo hành',
        url: 'https://script.google.com/macros/s/AKfycbwlE0BqLL_t62I7pEzBGR_yb7jRfpr0Dx2b25m7sMPTv8vFGiZcciQIiq_5w3JYLFF-/exec',
        icon: 'Smartphone',
        colorClass: 'text-indigo-400',
        bgClass: 'bg-indigo-500/10 border-indigo-500/20'
      },
      {
        id: 'inan_event',
        title: 'In Giá Event Tồn kho',
        description: 'Đồng bộ chương trình khuyến mãi theo sản phẩm tồn dư',
        url: 'https://script.google.com/macros/s/AKfycbyy9zGzb-8tBO8KB4OyJmlWugpkWFO_f3atyDACTvm9BYiFoESCNGg_ro47t4aIfxiBMA/exec',
        icon: 'Printer',
        colorClass: 'text-amber-400',
        bgClass: 'bg-amber-500/10 border-amber-500/20'
      }
    ]
  },
  {
    id: 'group-report',
    title: 'Công Cụ Report',
    icon: 'FileSpreadsheet',
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10 border-emerald-500/20',
    tools: [
      {
        id: 'report_thongke',
        title: 'Đơn đặc biệt',
        description: 'Lập báo cáo và phân loại danh sách các đơn hàng đặc biệt',
        url: 'https://script.google.com/macros/s/AKfycbyitd2QjnY-QurWv0jx7OpdTuzBLHlyII3-ojFISSfEK4reKGiSWL-tbB44p75Mn0Rjgg/exec',
        icon: 'FileSpreadsheet',
        colorClass: 'text-green-400',
        bgClass: 'bg-green-500/10 border-green-500/20'
      },
      {
        id: 'report_sothuchi',
        title: 'Sổ thu chi ST',
        description: 'Báo cáo luồng tiền mặt quỹ nội bộ siêu thị hàng tuần',
        url: 'https://script.google.com/macros/s/AKfycbyVVu5XujFKKw2glNuBup8s9GcXWr1CgCgXVwH274FT6NguoQ03raHOEVFMm5WQ2Z8E/exec',
        icon: 'BookOpen',
        colorClass: 'text-orange-400',
        bgClass: 'bg-orange-500/10 border-orange-500/20'
      },
      {
        id: 'tantam',
        title: 'Đơn Tận Tâm',
        description: 'Danh sách và kiểm duyệt trạng thái lắp đặt từ Tận Tâm',
        url: 'https://script.google.com/macros/s/AKfycbwi3P69zHy9_b_Qc46SFikcsYgw_RiwlaxuU8-swluoq6x1Asyy5w1wzmgNoEHlqlp_/exec',
        icon: 'Heart',
        colorClass: 'text-rose-400',
        bgClass: 'bg-rose-500/10 border-rose-500/20'
      }
    ]
  }
];

const OPERATIONAL_QUOTES = [
  "Hôm nay sẽ là một ngày thật nhẹ nhàng và hiệu quả.",
  "Chúc bạn có một ngày làm việc vui vẻ và nhiều năng lượng.",
  "Mỗi khoảnh khắc đều là cơ hội để tỏa sáng và nâng cao chất lượng vận hành.",
  "Hãy bắt đầu ngày mới với nụ cười tự tin và tinh thần sẵn sàng phục vụ.",
  "Chúc bạn đạt được những mục tiêu nhỏ, tích lũy thành tựu lớn trong ca làm việc.",
  "Sự bình tĩnh và tinh tế luôn giúp bạn giải quyết tốt mọi tình huống.",
  "Trân trọng từng chi tiết nhỏ sẽ tạo nên văn hóa làm việc tuyệt vời.",
  "Một ngày mới, một cơ hội mới để bứt phá doanh số cho Cụm 5285.",
  "Mỗi nỗ lực hôm nay của bạn chính là bệ phóng cho tập thể ngày mai.",
  "Chúc bạn luôn giữ được năng lượng tích cực và nhiệt huyết phục vụ khách hàng.",
  "Thành công luôn mỉm cười với những người kiên trì và tận tâm nhất.",
  "Hãy giữ sự tập trung cao độ, làm việc an toàn và hiệu quả nhé.",
  "Tinh thần đồng đội gắn kết chính là vũ khí mạnh nhất của chúng ta.",
  "Chúc cả nhà ngày mới làm việc vui tươi, thuận lợi và đầy cảm hứng."
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [activeUrl, setActiveUrl] = useState<string>('');
  const [activeTitle, setActiveTitle] = useState<string>('Bảng điều khiển');
  const [greeting, setGreeting] = useState<string>('');
  const [quote, setQuote] = useState<string>('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'group-phantich': true,
    'group-vanhanh': true,
    'group-inan': true,
    'group-report': true
  });
  
  // Gate authentication
  const [showGate, setShowGate] = useState<boolean>(false);
  const [pendingTool, setPendingTool] = useState<AppTool | null>(null);

  // Iframe state
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [timestamp, setTimestamp] = useState<number>(Date.now());

  useEffect(() => {
    // Read cached login status
    const savedName = localStorage.getItem('user_name');
    if (savedName) {
      setUser({
        name: savedName,
        role: 'Quản trị viên',
        username: 'admin'
      });
    }

    // Set greeting and random quote
    const hour = new Date().getHours();
    let greetStr = 'Chào buổi tối';
    if (hour >= 5 && hour < 12) greetStr = 'Chào buổi sáng';
    else if (hour >= 12 && hour < 17) greetStr = 'Chào buổi chiều';
    setGreeting(greetStr);

    const randomQuote = OPERATIONAL_QUOTES[Math.floor(Math.random() * OPERATIONAL_QUOTES.length)];
    setQuote(randomQuote);
  }, []);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('user_name', loggedInUser.name);
    // Refresh weather or random quote on login success
    const randomQuote = OPERATIONAL_QUOTES[Math.floor(Math.random() * OPERATIONAL_QUOTES.length)];
    setQuote(randomQuote);
  };

  const handleLogout = () => {
    localStorage.removeItem('user_name');
    setUser(null);
    setCurrentTab('dashboard');
    setActiveUrl('');
    setIframeLoaded(false);
  };

  const toggleGroup = (groupId: string) => {
    setOpenGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const handleToolClick = (tool: AppTool) => {
    if (tool.requiresGate) {
      setPendingTool(tool);
      setShowGate(true);
    } else {
      launchTool(tool);
    }
  };

  const launchTool = (tool: AppTool) => {
    setIframeLoaded(false);
    setTimestamp(Date.now());
    setCurrentTab(tool.id);
    setActiveUrl(tool.url);
    setActiveTitle(tool.title);
    setShowGate(false);
    setPendingTool(null);
  };

  const reloadIframe = () => {
    setIframeLoaded(false);
    setTimestamp(Date.now());
  };

  const scrollToApps = () => {
    setCurrentTab('dashboard');
    setTimeout(() => {
      const el = document.getElementById('apps-catalog-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  // If not logged in, render the AuthCard
  if (!user) {
    return <AuthCard onLoginSuccess={handleLoginSuccess} />;
  }

  // Active URL formatting with cache buster
  const formatIframeUrl = () => {
    if (!activeUrl || activeUrl === '#') return '';
    const separator = activeUrl.includes('?') ? '&' : '?';
    return `${activeUrl}${separator}_t=${timestamp}`;
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 relative overflow-x-hidden font-sans space-grid pb-[160px]">
      
      {/* Absolute compatibility variables for GAS runtime */}
      <div style={{ display: 'none' }}>
        <span id="sidebar-user-name">{user.name}</span>
        <span id="sidebar-user-role">{user.role}</span>
        <div id="sidebar"></div>
        <div id="mobile-overlay"></div>
        <div id="menu-inan"></div>
        <div id="chevron-inan"></div>
        <div id="menu-report"></div>
        <div id="chevron-report"></div>
      </div>

      {/* Floating elegant lighting patterns */}
      <div className="absolute top-0 right-[15%] w-[45%] h-[45%] rounded-full bg-blue-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] left-[5%] w-[35%] h-[35%] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />

      {/* Primary Dashboard Container */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-8 relative z-10">
        
        {/* Top Header Layout */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8 border-b border-white/5 pb-6"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xl">👋</span>
              <h2 className="text-xl md:text-2xl font-display font-extrabold text-white tracking-tight">
                {greeting}, <span className="text-blue-400">{user.name}</span>
              </h2>
            </div>
            <p className="text-xs md:text-sm text-slate-400 font-medium italic mt-1.5 max-w-[550px] leading-relaxed">
              &ldquo;{quote}&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto bg-white/5 border border-white/10 rounded-full px-4.5 py-2.5 shadow-lg shadow-black/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <div className="text-left">
              <h5 className="text-[11px] font-bold text-white leading-none">Hệ thống an toàn</h5>
              <p className="text-[9px] text-slate-400 font-medium tracking-wider font-mono mt-0.5 uppercase">Cụm 5285 Online</p>
            </div>
          </div>
        </motion.div>

        {/* Dashboard Active View */}
        <AnimatePresence mode="wait">
          {currentTab === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              {/* Weather Panel */}
              <WeatherPanel />

              {/* Statistics Panel */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="rounded-2xl p-5 bg-white/5 border border-white/5 hover:border-blue-500/30 shadow-xl transition-all relative overflow-hidden group cursor-pointer"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition-colors" />
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4 text-base font-semibold">
                    📊
                  </div>
                  <h3 className="text-2xl font-extrabold text-white font-mono leading-none">12</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">Ứng dụng Phân tích</p>
                </motion.div>

                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="rounded-2xl p-5 bg-white/5 border border-white/5 hover:border-teal-500/30 shadow-xl transition-all relative overflow-hidden group cursor-pointer"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-teal-500/5 rounded-full blur-xl group-hover:bg-teal-500/10 transition-colors" />
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-4 text-base font-semibold">
                    🖨️
                  </div>
                  <h3 className="text-2xl font-extrabold text-white font-mono leading-none">8</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">Công cụ In ấn</p>
                </motion.div>

                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="rounded-2xl p-5 bg-white/5 border border-white/5 hover:border-amber-500/30 shadow-xl transition-all relative overflow-hidden group cursor-pointer"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-colors" />
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4 text-base font-semibold">
                    📋
                  </div>
                  <h3 className="text-2xl font-extrabold text-white font-mono leading-none">15</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">Danh mục Report</p>
                </motion.div>

                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="rounded-2xl p-5 bg-white/5 border border-white/5 hover:border-purple-500/30 shadow-xl transition-all relative overflow-hidden group cursor-pointer"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-colors" />
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4 text-base font-semibold">
                    ⚙️
                  </div>
                  <h3 className="text-2xl font-extrabold text-white font-mono leading-none">6</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">Vận hành quản lý</p>
                </motion.div>
              </div>

              {/* Applications Catalog Section */}
              <div id="apps-catalog-section" className="pt-4">
                <h3 className="text-xl font-display font-extrabold text-white tracking-tight mb-5 flex items-center gap-2">
                  <Compass size={18} className="text-blue-400" />
                  Kho Ứng Dụng Nghiệp Vụ
                </h3>

                <div className="space-y-4">
                  {APP_GROUPS.map((group) => {
                    const GroupHeaderIcon = IconMap[group.icon] || Compass;
                    const isOpen = !!openGroups[group.id];
                    return (
                      <div key={group.id} className="overflow-hidden rounded-2xl border border-white/5 bg-white/2">
                        {/* Accordion Group Header */}
                        <button 
                          onClick={() => toggleGroup(group.id)}
                          className="w-full px-6 py-4.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors relative cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className={`p-2 rounded-xl ${group.bgClass} text-sm`}>
                              <GroupHeaderIcon size={18} />
                            </div>
                            <span className="font-display font-bold text-slate-200 text-[15px]">{group.title}</span>
                          </div>
                          <motion.div
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="text-slate-400"
                          >
                            <ChevronDown size={18} />
                          </motion.div>
                        </button>

                        {/* Accordion List Content */}
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 pt-1 grid grid-cols-1 md:grid-cols-2 gap-3 bg-black/20 border-t border-white/5">
                                {group.tools.map((tool) => {
                                  const ToolIcon = IconMap[tool.icon] || Compass;
                                  return (
                                    <motion.button 
                                      key={tool.id}
                                      onClick={() => handleToolClick(tool)}
                                      whileHover={{ scale: 1.015, y: -2 }}
                                      className="flex items-center gap-4 p-4 rounded-xl bg-white/3 hover:bg-white/5 border border-white/5 hover:border-white/10 text-left transition-all relative group cursor-pointer"
                                    >
                                      <div className={`p-3 rounded-2xl ${tool.bgClass} flex-shrink-0 group-hover:scale-105 transition-all`}>
                                        <ToolIcon size={20} className={tool.colorClass} />
                                      </div>
                                      <div className="flex-1 min-w-0 pr-4">
                                        <h5 className="font-display font-bold text-sm text-slate-200 group-hover:text-blue-400 transition-colors tracking-wide">
                                          {tool.title}
                                        </h5>
                                        <p className="text-slate-400 text-xs mt-1 truncate leading-relaxed">
                                          {tool.description}
                                        </p>
                                      </div>
                                      <div className="text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all">
                                        <ChevronDown size={14} className="-rotate-90" />
                                      </div>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            /* Active IFrame Space view */
            <motion.div 
              key="iframe-space"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.4 }}
              className="fixed inset-0 z-40 bg-[#070b13] flex flex-col pt-4"
            >
              {/* Top floating mini nav bar of tool iframe */}
              <div className="w-full max-w-5xl mx-auto px-4 md:px-6 flex items-center justify-between pb-3 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setCurrentTab('dashboard')}
                    className="text-xs font-bold text-slate-400 hover:text-white px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer"
                  >
                    ← Trang chủ
                  </button>
                  <div className="w-[1px] h-4 bg-white/10" />
                  <h4 className="text-sm font-display font-bold text-white tracking-wide">
                    {activeTitle}
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] text-slate-400 font-mono tracking-wide">CACHED_SECURE_FRAME</span>
                </div>
              </div>

              {/* Embed Screen Iframe wrapper */}
              <div className="flex-1 w-full bg-white relative">
                
                {/* Preloader spinner overlay for iframe */}
                {!iframeLoaded && (
                  <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center gap-4 z-50">
                    <div className="relative flex items-center justify-center">
                      <div className="w-14 h-14 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
                      <Loader2 size={20} className="absolute text-blue-400 animate-pulse-subtle" />
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                      Đang đồng bộ hóa workspace...
                    </p>
                  </div>
                )}

                {/* Secure iframe rendering */}
                {activeUrl !== '#' && (
                  <iframe 
                    src={formatIframeUrl()}
                    className="w-full h-full border-0"
                    title={activeTitle}
                    onLoad={() => setIframeLoaded(true)}
                  />
                )}
                
                {/* Simulated workspace if url is # */}
                {activeUrl === '#' && (
                  <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-20 h-20 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-5 text-4xl">
                      🧠
                    </div>
                    <h3 className="text-2xl font-bold text-white font-display">Workspace RAM & Mentor</h3>
                    <p className="text-sm text-slate-400 max-w-sm mt-2 leading-relaxed">
                      Cổng tích hợp hệ thống hỗ trợ vận hành và đào tạo nâng cao năng lực cho Quản lý Cụm 5285 đang được thiết lập.
                    </p>
                    <button 
                      onClick={() => setCurrentTab('dashboard')}
                      className="mt-6 px-6 py-2.5 rounded-full bg-white text-slate-900 font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                      Quay Về Trang Chủ
                    </button>
                    {/* Instantly set iframe loaded to false since we bypass iframe onload */}
                    {(() => { if (!iframeLoaded) setIframeLoaded(true); return null; })()}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Security Passcode Gate */}
      <PasscodeGate 
        show={showGate}
        onClose={() => {
          setShowGate(false);
          setPendingTool(null);
        }}
        onSuccess={() => {
          if (pendingTool) {
            launchTool(pendingTool);
          }
        }}
        title={pendingTool ? `Truy cập ${pendingTool.title}` : "Yêu Cầu Xác Thực"}
        description={pendingTool?.id === 'checklist' 
          ? "Đây là tác vụ dành cho Quản lý / Trưởng ca. Vui lòng nhập mã bảo mật!" 
          : "Yêu cầu nhập mã vận hành nâng cao!"
        }
      />

      {/* Floating macOS Dock */}
      <BottomDock 
        currentTab={currentTab}
        onHomeClick={() => {
          setCurrentTab('dashboard');
          setActiveUrl('');
        }}
        onAppsClick={scrollToApps}
        onReloadClick={reloadIframe}
        onLogoutClick={handleLogout}
        hasActiveIframe={currentTab !== 'dashboard'}
      />
    </div>
  );
}
