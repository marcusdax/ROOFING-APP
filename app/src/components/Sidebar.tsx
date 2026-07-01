import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CloudLightning,
  Map,
  Users,
  BarChart3,
  Settings,
  ChevronLeft,
  Wand2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', route: '/dashboard' },
  { icon: CloudLightning, label: 'Storm Intelligence', route: '/storm-intelligence' },
  { icon: Map, label: 'Property Map', route: '/property-map' },
  { icon: Wand2, label: 'RoofScope AI', route: '/roof-scope' },
  { icon: Users, label: 'Lead Manager', route: '/lead-manager' },
  { icon: BarChart3, label: 'Analytics', route: '/analytics' },
  { icon: Settings, label: 'Settings', route: '/settings' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <motion.aside
      initial={{ x: -260 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className={cn(
        'fixed left-0 top-0 h-full z-50 flex flex-col border-r border-[rgba(148,163,184,0.08)] transition-all duration-300 ease-smooth',
        collapsed ? 'w-[72px]' : 'w-[260px]'
      )}
      style={{ backgroundColor: '#080C18' }}
    >
      {/* Brand Logo */}
      <div className="flex items-center h-16 px-4 border-b border-[rgba(148,163,184,0.08)]">
        <Link to="/dashboard" className="flex items-center gap-3 min-w-0">
          <img src="/logo-icon.svg" alt="VIVELLA ATLAS" className="w-9 h-9 flex-shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <span className="text-sm font-extrabold tracking-wide text-[#F1F5F9]">VIVELLA ATLAS</span>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item, index) => {
          const isActive = location.pathname === item.route;
          const Icon = item.icon;
          return (
            <motion.div
              key={item.route}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.2 + index * 0.05,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
            >
              <Link
                to={item.route}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative',
                  isActive
                    ? 'glass-accent border-l-[3px] border-l-[#2563EB]'
                    : 'hover:bg-[#1E293B] border-l-[3px] border-l-transparent'
                )}
              >
                <Icon
                  size={20}
                  className={cn(
                    'flex-shrink-0 transition-colors',
                    isActive ? 'text-[#3B82F6]' : 'text-[#94A3B8] group-hover:text-[#F1F5F9]'
                  )}
                />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        'text-sm font-medium whitespace-nowrap overflow-hidden transition-colors',
                        isActive ? 'text-[#F1F5F9]' : 'text-[#94A3B8] group-hover:text-[#F1F5F9]'
                      )}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {/* Tooltip for collapsed */}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2.5 py-1.5 rounded-md bg-[#1A2235] border border-[rgba(148,163,184,0.12)] text-xs font-medium text-[#F1F5F9] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[60]">
                    {item.label}
                  </div>
                )}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* Bottom: Collapse Toggle + User */}
      <div className="p-3 border-t border-[rgba(148,163,184,0.08)] space-y-3">
        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full px-3 py-2 rounded-lg hover:bg-[#1E293B] transition-colors"
        >
          <motion.div
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <ChevronLeft size={18} className="text-[#64748B]" />
          </motion.div>
        </button>

        {/* User Avatar */}
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer">
          <img
            src="/user-avatar.png"
            alt="Marcus"
            className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-2 ring-[rgba(37,99,235,0.3)]"
          />
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <p className="text-sm font-medium text-[#F1F5F9]">Marcus R.</p>
                <p className="text-xs text-[#64748B]">Project Manager</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}
