import { useLocation } from 'react-router';
import { motion } from 'framer-motion';
import { Search, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

const routeNames: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/storm-intelligence': 'Storm Intelligence',
  '/property-map': 'Property Map',
  '/lead-manager': 'Lead Manager',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

export default function TopBar() {
  const location = useLocation();
  const pageName = routeNames[location.pathname] || 'Dashboard';

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className={cn(
        'glass-heavy h-16 border-b border-[rgba(148,163,184,0.08)] flex items-center justify-between px-6'
      )}
    >
      {/* Left: Page Title + Breadcrumb */}
      <div className="flex flex-col justify-center">
        <h1 className="text-lg font-semibold text-[#F1F5F9] tracking-tight">{pageName}</h1>
        <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
          <span>Home</span>
          <span>/</span>
          <span className="text-[#94A3B8]">{pageName}</span>
        </div>
      </div>

      {/* Center: Global Search */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <div className="glass-light flex items-center gap-2.5 w-full px-3.5 py-2 rounded-lg border border-[rgba(148,163,184,0.08)]">
          <Search size={16} className="text-[#64748B]" />
          <input
            type="text"
            placeholder="Search properties, leads, addresses..."
            className="bg-transparent border-none outline-none text-sm text-[#F1F5F9] placeholder:text-[#64748B] w-full"
          />
        </div>
      </div>

      {/* Right: Notifications + System Status + User */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <button className="relative p-2 rounded-lg hover:bg-[#1E293B] transition-colors">
          <Bell size={18} className="text-[#94A3B8]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E94560] animate-badge-pulse" />
        </button>

        {/* System Status */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(16,185,129,0.1)]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
          </span>
          <span className="text-xs font-medium text-[#10B981]">System Online</span>
        </div>

        {/* User Avatar Dropdown */}
        <button className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-[#1E293B] transition-colors">
          <img
            src="/user-avatar.png"
            alt="Marcus"
            className="w-7 h-7 rounded-full object-cover ring-1 ring-[rgba(37,99,235,0.3)]"
          />
          <span className="hidden lg:block text-sm font-medium text-[#F1F5F9]">Marcus</span>
        </button>
      </div>
    </motion.header>
  );
}
