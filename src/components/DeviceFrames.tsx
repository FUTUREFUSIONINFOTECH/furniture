import React from 'react';
import { Battery, Lock, RefreshCw, ShieldCheck, Signal, Wifi } from 'lucide-react';

interface AndroidFrameProps {
  title: string;
  children: React.ReactNode;
}

export const AndroidPhoneFrame: React.FC<AndroidFrameProps> = ({ title, children }) => {
  return (
    <div className="flex flex-col items-center shrink-0 max-w-full select-none">
      <div className="text-xs font-medium text-stone-500 mb-2 tracking-tight text-center">
        Android Mobile App · {title}
      </div>

      {/* Physical Android Chassis */}
      <div className="relative max-w-full bg-stone-900 rounded-[44px] p-[11px] shadow-[0_28px_60px_-15px_rgba(24,24,27,0.45)] ring-1 ring-stone-700/80">
        {/* Hardware side buttons */}
        <div className="absolute -right-[4px] top-28 w-[4px] h-14 bg-stone-700 rounded-r-sm hidden sm:block" />
        <div className="absolute -right-[4px] top-48 w-[4px] h-10 bg-stone-700 rounded-r-sm hidden sm:block" />

        {/* Screen Container */}
        <div className="w-[min(366px,calc(100vw-46px))] h-[720px] bg-white rounded-[34px] overflow-hidden flex flex-col relative select-text">
          {/* Android Status Bar with Punch-Hole Camera */}
          <div className="h-9 px-5 bg-white border-b border-stone-100 flex items-center justify-between shrink-0 relative z-20">
            <span className="text-[11px] font-semibold text-stone-900 font-mono">9:41</span>
            {/* Front Punch-Hole Camera */}
            <div className="w-3.5 h-3.5 rounded-full bg-stone-950 ring-2 ring-stone-800 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            </div>
            <div className="flex items-center gap-1.5 text-stone-800">
              <span className="text-[10px] font-semibold">5G</span>
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Mobile App Viewport */}
          <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden bg-stone-50">
            {children}
          </div>

          {/* Android Gesture Navigation Pill */}
          <div className="h-5 bg-white border-t border-stone-100 flex items-center justify-center shrink-0">
            <div className="w-28 h-1 rounded-full bg-stone-300" />
          </div>
        </div>
      </div>
    </div>
  );
};

interface MonitorFrameProps {
  url: string;
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}

export const MonitorDesktopFrame: React.FC<MonitorFrameProps> = ({
  url,
  label,
  children,
  wide = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center w-full min-w-0 flex-1 ${
        wide ? 'max-w-[1320px]' : 'max-w-[940px]'
      }`}
    >
      <div className="text-xs font-medium text-stone-500 mb-2 tracking-tight text-center">
        Desktop Website Monitor · {label}
      </div>

      {/* Monitor Bezel */}
      <div className="w-full min-w-0 bg-stone-900 rounded-[22px] p-3 pb-4 shadow-[0_30px_70px_-20px_rgba(24,24,27,0.45)] ring-1 ring-stone-700 relative">
        {/* Top Webcam Dot */}
        <div className="flex items-center justify-center pb-2">
          <div className="w-2 h-2 rounded-full bg-stone-700 ring-1 ring-stone-600" />
        </div>

        {/* Display Panel */}
        <div className="w-full min-w-0 h-[680px] bg-white rounded-xl overflow-hidden flex flex-col border border-stone-800">
          {/* Browser Chrome */}
          <div className="h-10 bg-stone-100 border-b border-stone-200 px-3 flex items-center gap-3 shrink-0 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
            </div>
            <div className="flex-1 min-w-0 max-w-xl bg-white border border-stone-200 rounded-md px-3 py-1 flex items-center justify-between gap-2 text-xs text-stone-600">
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
                <span className="font-mono text-[11px] truncate">{url}</span>
              </div>
              <RefreshCw className="w-3 h-3 text-stone-400 shrink-0" />
            </div>
            <div className="hidden sm:flex items-center gap-1 text-[11px] text-stone-500 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified</span>
            </div>
          </div>

          {/* Website Content Viewport */}
          <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden device-scroll bg-white relative">
            {children}
          </div>
        </div>

        {/* Monitor Chin Brand */}
        <div className="pt-2 flex items-center justify-center">
          <div className="w-8 h-1 rounded-full bg-stone-700" />
        </div>
      </div>

      {/* Monitor Stand Neck & Base */}
      <div className="w-24 h-8 bg-gradient-to-b from-stone-700 to-stone-500 shadow-inner" />
      <div className="w-56 max-w-full h-2.5 bg-gradient-to-r from-stone-500 via-stone-300 to-stone-500 rounded-full shadow-md border-b border-stone-600" />
    </div>
  );
};
