import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  MapPin, 
  Thermometer, 
  Droplets, 
  Wind, 
  Sun, 
  Gauge, 
  CloudRain, 
  Eye, 
  RefreshCw 
} from 'lucide-react';
import { WeatherData } from '../types';

export default function WeatherPanel() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [updateTime, setUpdateTime] = useState<string>('--:--');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchWeather = async (force = false) => {
    try {
      setIsRefreshing(true);
      const WEATHER_CACHE_KEY = 'weather_data';
      const WEATHER_CACHE_TIME = 15 * 60 * 1000; // 15 mins

      if (!force) {
        const cached = localStorage.getItem(WEATHER_CACHE_KEY);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (Date.now() - parsed.timestamp < WEATHER_CACHE_TIME) {
              setWeather(parsed.data);
              setUpdateTime(new Date(parsed.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
              setLoading(false);
              setIsRefreshing(false);
              return;
            }
          } catch (_) {}
        }
      }

      const url = `https://api.open-meteo.com/v1/forecast?latitude=21.0806&longitude=105.8000&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,uv_index,pressure_msl,visibility&hourly=temperature_2m,weather_code&timezone=Asia%2FBangkok&forecast_hours=24`;

      const res = await fetch(url);
      const json = await res.json();

      const getWeatherIconStr = (code: number, isDay = true): string => {
        if (code === 0) return isDay ? '☀️' : '🌙';
        if (code === 1 || code === 2) return isDay ? '🌤️' : '☁️';
        if (code === 3) return '☁️';
        if (code === 45 || code === 48) return '🌫️';
        if (code === 51 || code === 53 || code === 55) return '🌦️';
        if (code === 61 || code === 63 || code === 65) return '🌧️';
        if (code === 71 || code === 73 || code === 75) return '❄️';
        if (code === 80 || code === 81 || code === 82) return '🌧️';
        if (code === 95 || code === 96 || code === 99) return '⛈️';
        return '☀️';
      };

      const getConditionStr = (code: number): string => {
        const map: Record<number, string> = {
          0: 'Trời quang đãng',
          1: 'Ít mây, nắng nhẹ',
          2: 'Mây rải rác',
          3: 'Nhiều mây',
          45: 'Có sương mù',
          48: 'Sương mù dày',
          51: 'Mưa phùn nhẹ',
          53: 'Mưa phùn',
          55: 'Mưa phùn dày',
          61: 'Mưa nhẹ',
          63: 'Mưa vừa',
          65: 'Mưa nặng hạt',
          71: 'Tuyết rơi nhẹ',
          73: 'Tuyết rơi vừa',
          75: 'Tuyết rơi nặng',
          80: 'Mưa rào nhẹ',
          81: 'Mưa rào vừa',
          82: 'Mưa rào nặng',
          95: 'Giông sét',
          96: 'Giông mưa đá nhẹ',
          99: 'Giông bão dữ dội'
        };
        return map[code] || 'Đang cập nhật';
      };

      const current = json.current;
      const hourly = json.hourly;

      const now = new Date();
      const currentHour = now.getHours();
      const hourlyData = [];

      for (let i = 0; i < 24; i++) {
        const idx = (currentHour + i) % 24;
        const hourTime = new Date(now);
        hourTime.setHours((currentHour + i) % 24, 0, 0, 0);
        const timeStr = hourTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        const hCode = hourly.weather_code[idx];
        const temp = Math.round(hourly.temperature_2m[idx]);
        const isDay = (idx >= 6 && idx < 18);
        
        hourlyData.push({
          time: timeStr,
          temp: temp,
          icon: getWeatherIconStr(hCode, isDay),
          code: hCode
        });
      }

      const weatherData: WeatherData = {
        temp: Math.round(current.temperature_2m),
        feels: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        wind: Math.round(current.wind_speed_10m),
        uv: current.uv_index,
        pressure: Math.round(current.pressure_msl),
        rain: current.precipitation_probability || 0,
        visibility: current.visibility ? Math.round(current.visibility / 1000) : '--',
        code: current.weather_code,
        condition: getConditionStr(current.weather_code),
        icon: getWeatherIconStr(current.weather_code, true),
        hourly: hourlyData
      };

      localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({
        timestamp: Date.now(),
        data: weatherData
      }));

      setWeather(weatherData);
      setUpdateTime(now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
      setLoading(false);
    } catch (e) {
      console.error("Lỗi lấy thời tiết:", e);
      // Fallback
      const fallback: WeatherData = {
        temp: 31,
        feels: 34,
        humidity: 68,
        wind: 10,
        uv: 5,
        pressure: 1009,
        rain: 10,
        visibility: 10,
        code: 1,
        condition: 'Ít mây',
        icon: '🌤️',
        hourly: Array.from({ length: 12 }).map((_, i) => {
          const h = (new Date().getHours() + i) % 24;
          return {
            time: `${String(h).padStart(2, '0')}:00`,
            temp: 29 + Math.floor(Math.random() * 4),
            icon: ['☀️', '🌤️', '☁️', '🌧️', '⛈️'][i % 5],
            code: 1
          };
        })
      };
      setWeather(fallback);
      setUpdateTime(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
      setLoading(false);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(() => fetchWeather(), 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getWeatherAnimProps = (code: number) => {
    if (code === 0) {
      return {
        animate: { rotate: 360 },
        transition: { repeat: Infinity, duration: 25, ease: "linear" }
      };
    }
    if (code >= 1 && code <= 3) {
      return {
        animate: { x: [-3, 3, -3] },
        transition: { repeat: Infinity, duration: 6, ease: "easeInOut" }
      };
    }
    if (code >= 51 && code <= 82) {
      return {
        animate: { y: [-2, 4, -2] },
        transition: { repeat: Infinity, duration: 1.5, ease: "easeInOut" }
      };
    }
    return {
      animate: { scale: [1, 1.05, 1] },
      transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
    };
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="w-full relative rounded-3xl overflow-hidden glass-card p-6 md:p-8"
    >
      {/* Background soft glow */}
      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6 relative z-10 border-b border-white/5 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-blue-400">
            <MapPin size={18} />
          </div>
          <div>
            <h4 className="font-display font-semibold text-white text-[15px] tracking-wide">Tây Hồ, Hà Nội</h4>
            <p className="text-[11px] text-slate-400 font-medium">Bản tin khí tượng trực tiếp</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-400 font-mono bg-white/5 border border-white/5 px-2.5 py-1 rounded-md">
            Cập nhật: {updateTime}
          </span>
          <button 
            onClick={() => fetchWeather(true)}
            disabled={isRefreshing}
            className={`p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all ${isRefreshing ? 'opacity-50' : 'cursor-pointer active:scale-95'}`}
          >
            <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-44 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-400 rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-medium">Đang đồng bộ dữ liệu thời tiết...</p>
        </div>
      ) : (
        <div className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Primary Display */}
            <div className="lg:col-span-5 flex items-center gap-6">
              <motion.div 
                {...getWeatherAnimProps(weather?.code || 0)}
                className="text-7xl select-none filter drop-shadow-[0_0_15px_rgba(255,255,255,0.15)]"
              >
                {weather?.icon}
              </motion.div>
              <div>
                <h2 className="text-5xl md:text-6xl font-display font-extrabold text-white tracking-tight leading-none">
                  {weather?.temp}<sup className="text-2xl font-semibold text-slate-400 font-sans ml-1">°C</sup>
                </h2>
                <p className="text-lg font-semibold text-slate-100 font-display mt-2 leading-snug">
                  {weather?.condition}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                  <Thermometer size={13} className="text-slate-500" />
                  <span>Cảm giác như {weather?.feels}°C</span>
                </div>
              </div>
            </div>

            {/* Right Detailed Stats */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 border-t lg:border-t-0 lg:border-l border-white/5 pt-6 lg:pt-0 lg:pl-8">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-blue-300">
                  <Droplets size={16} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Độ ẩm</p>
                  <p className="text-sm font-semibold text-slate-100 font-mono mt-0.5">{weather?.humidity}%</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-teal-300">
                  <Wind size={16} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Sức gió</p>
                  <p className="text-sm font-semibold text-slate-100 font-mono mt-0.5">{weather?.wind} km/h</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-amber-300">
                  <Sun size={16} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Chỉ số UV</p>
                  <p className="text-sm font-semibold text-slate-100 font-mono mt-0.5">{weather?.uv}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-purple-300">
                  <Gauge size={16} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Khí áp</p>
                  <p className="text-sm font-semibold text-slate-100 font-mono mt-0.5">{weather?.pressure} hPa</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-cyan-300">
                  <CloudRain size={16} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Khả năng mưa</p>
                  <p className="text-sm font-semibold text-slate-100 font-mono mt-0.5">{weather?.rain}%</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-emerald-300">
                  <Eye size={16} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Tầm nhìn</p>
                  <p className="text-sm font-semibold text-slate-100 font-mono mt-0.5">{weather?.visibility} km</p>
                </div>
              </div>
            </div>
          </div>

          {/* Hourly Forecast Scroll */}
          <div className="mt-8 pt-6 border-t border-white/5">
            <div className="flex items-center justify-between mb-4">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-display">
                Dự báo chi tiết 24 giờ tiếp theo
              </h5>
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            </div>
            
            <div className="flex gap-4 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth">
              {weather?.hourly.map((h, i) => (
                <div 
                  key={i}
                  className="flex-shrink-0 w-16 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 py-3.5 px-2 flex flex-col items-center justify-between transition-all group"
                >
                  <span className="text-[10px] font-bold text-slate-400 tracking-wide font-mono">
                    {h.time}
                  </span>
                  <span className="text-2xl my-2.5 select-none filter drop-shadow-sm group-hover:scale-110 transition-transform">
                    {h.icon}
                  </span>
                  <span className="text-sm font-bold text-white font-mono">
                    {h.temp}°
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
