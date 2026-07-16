export interface User {
  name: string;
  role: string;
  username: string;
}

export interface WeatherData {
  temp: number;
  feels: number;
  humidity: number;
  wind: number;
  uv: number;
  pressure: number;
  rain: number;
  visibility: number | string;
  code: number;
  condition: string;
  icon: string;
  hourly: Array<{
    time: string;
    temp: number;
    icon: string;
    code: number;
  }>;
}

export interface AppTool {
  id: string;
  title: string;
  description: string;
  url: string;
  icon: string;
  colorClass: string;
  bgClass: string;
  requiresGate?: boolean;
}

export interface AppGroup {
  id: string;
  title: string;
  icon: string;
  colorClass: string;
  bgClass: string;
  tools: AppTool[];
}
