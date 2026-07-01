import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { LucideProps } from 'lucide-react';
import {
  User, Bell, Plug, Key, Users, CreditCard,
  Camera, Check, Copy, Trash2, Eye, EyeOff,
  Plus, UserPlus, Pencil, Download, Mail,
  MessageSquare, Monitor, AlertTriangle,
  RefreshCw, BarChart3, Cpu, Loader2, Settings,
  CloudLightning,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ── shadcn/ui imports ── */
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

/* ═════════════════════════════════════════════════════════════════
   Types
   ═════════════════════════════════════════════════════════════════ */

type TabId = 'account' | 'notifications' | 'integrations' | 'api-keys' | 'team' | 'billing';

interface TabItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

interface NotificationChannel {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  enabled: boolean;
  description: string;
}

interface NotificationType {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<LucideProps>;
  iconColor: string;
  email: boolean;
  sms: boolean;
  push: boolean;
}

interface Integration {
  id: string;
  name: string;
  description: string;
  logo: string;
  connected: boolean;
  connectedSince?: string;
  lastSync?: string;
}

interface ApiKey {
  id: string;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
  status: 'Active' | 'Revoked';
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Manager' | 'Viewer';
  status: 'Active' | 'Invited';
  avatar: string;
  lastActive?: string;
}

interface Invoice {
  id: string;
  date: string;
  number: string;
  amount: string;
  status: 'Paid' | 'Pending';
}

/* ═════════════════════════════════════════════════════════════════
   Constants
   ═════════════════════════════════════════════════════════════════ */

const TABS: TabItem[] = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'api-keys', label: 'API Keys', icon: Key },
  { id: 'team', label: 'Team Members', icon: Users },
  { id: 'billing', label: 'Billing', icon: CreditCard },
];

const EASE_EXPO_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

/* ═════════════════════════════════════════════════════════════════
   Utility helpers
   ═════════════════════════════════════════════════════════════════ */

function getPasswordStrength(pw: string): { label: string; color: string; segments: number } {
  if (!pw) return { label: '', color: '#64748B', segments: 0 };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { label: 'Weak', color: '#E94560', segments: 1 },
    { label: 'Fair', color: '#F59E0B', segments: 2 },
    { label: 'Good', color: '#2563EB', segments: 3 },
    { label: 'Strong', color: '#10B981', segments: 4 },
  ];
  return map[Math.min(score, 4) - 1] || map[0];
}

function roleBadgeColor(role: string): string {
  switch (role) {
    case 'Owner': return 'bg-[rgba(37,99,235,0.15)] text-[#3B82F6]';
    case 'Admin': return 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B]';
    case 'Manager': return 'bg-[rgba(16,185,129,0.15)] text-[#10B981]';
    case 'Viewer': return 'bg-[rgba(107,114,128,0.15)] text-[#64748B]';
    default: return 'bg-[rgba(107,114,128,0.15)] text-[#64748B]';
  }
}

/* ═════════════════════════════════════════════════════════════════
   Account Tab
   ═════════════════════════════════════════════════════════════════ */

function AccountTab() {
  const [form, setForm] = useState({
    firstName: 'Marcus',
    lastName: 'Rodriguez',
    email: 'marcus@vivella-atlas.com',
    phone: '(214) 555-0198',
    jobTitle: 'Senior Project Manager',
    companyName: 'Apex Roofing Solutions',
    license: 'TX-RRC-28471',
    address: '4500 Commerce St, Suite 200, Dallas, TX 75201',
  });

  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const update = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSave = () => {
    setSaveState('saving');
    setTimeout(() => {
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2000);
    }, 800);
  };

  const strength = getPasswordStrength(passwords.new);
  const passwordsMatch = passwords.new && passwords.confirm && passwords.new === passwords.confirm;

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: EASE_EXPO_OUT }}
      className="space-y-6"
    >
      {/* Profile */}
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-6">Profile</h3>

        {/* Avatar */}
        <div className="flex items-center gap-6 mb-6">
          <div className="relative group cursor-pointer">
            <img
              src="/user-avatar.png"
              alt="Avatar"
              className="w-20 h-20 rounded-full object-cover border-2 border-[rgba(148,163,184,0.2)]"
            />
            <div className="absolute inset-0 rounded-full bg-[rgba(10,15,28,0.6)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              <Camera size={24} className="text-white" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-[#F1F5F9]">Profile Photo</p>
            <p className="text-xs text-[#64748B] mt-0.5">JPG or PNG, max 5MB</p>
          </div>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: 'First Name', field: 'firstName', type: 'text' },
            { label: 'Last Name', field: 'lastName', type: 'text' },
            { label: 'Email', field: 'email', type: 'email' },
            { label: 'Phone', field: 'phone', type: 'tel' },
            { label: 'Job Title', field: 'jobTitle', type: 'text' },
            { label: 'Company Name', field: 'companyName', type: 'text' },
          ].map(({ label, field, type }) => (
            <div key={field} className="space-y-1.5">
              <Label className="text-xs font-medium text-[#94A3B8]">{label}</Label>
              <Input
                type={type}
                value={form[field as keyof typeof form]}
                onChange={(e) => update(field, e.target.value)}
                className="glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] placeholder:text-[#64748B] focus-visible:ring-[#2563EB]/30 h-10"
              />
            </div>
          ))}
          <div className="sm:col-span-2 space-y-1.5">
            <Label className="text-xs font-medium text-[#94A3B8]">Address</Label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              className="glass-light w-full rounded-md border border-[rgba(148,163,184,0.08)] px-3 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Password */}
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-6">Change Password</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs font-medium text-[#94A3B8]">Current Password</Label>
            <Input
              type="password"
              placeholder="Enter current password"
              value={passwords.current}
              onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
              className="glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] placeholder:text-[#64748B] focus-visible:ring-[#2563EB]/30 h-10"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#94A3B8]">New Password</Label>
            <Input
              type="password"
              placeholder="Min 8 characters"
              value={passwords.new}
              onChange={(e) => setPasswords((p) => ({ ...p, new: e.target.value }))}
              className="glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] placeholder:text-[#64748B] focus-visible:ring-[#2563EB]/30 h-10"
            />
            {/* Strength */}
            {passwords.new && (
              <div className="pt-1">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-1 flex-1 rounded-full transition-colors duration-200"
                      style={{
                        backgroundColor: i <= strength.segments ? strength.color : 'rgba(148,163,184,0.15)',
                      }}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-[#64748B]">
                  Password strength: <span style={{ color: strength.color }}>{strength.label}</span>
                </p>
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#94A3B8]">Confirm Password</Label>
            <Input
              type="password"
              placeholder="Confirm new password"
              value={passwords.confirm}
              onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
              className={cn(
                'glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] placeholder:text-[#64748B] focus-visible:ring-[#2563EB]/30 h-10',
                passwords.confirm && (passwordsMatch ? 'border-[#10B981]/50' : 'border-[#E94560]/50')
              )}
            />
            {passwordsMatch && (
              <p className="text-[11px] text-[#10B981] flex items-center gap-1 pt-0.5">
                <Check size={12} /> Passwords match
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-[rgba(220,38,38,0.2)] p-5" style={{ background: 'rgba(220,38,38,0.03)' }}>
        <h3 className="text-lg font-semibold text-[#E94560] mb-2">Danger Zone</h3>
        <p className="text-sm text-[#94A3B8] mb-4">
          Once you delete your account, there is no going back. This action is permanent.
        </p>
        <Button
          variant="outline"
          className="border-[#E94560]/30 text-[#E94560] hover:bg-[#E94560]/10 hover:text-[#E94560]"
          onClick={() => setShowDeleteDialog(true)}
        >
          <Trash2 size={16} />
          Delete Account
        </Button>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSave}
          disabled={saveState !== 'idle'}
          className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-6"
        >
          {saveState === 'saving' && <Loader2 size={16} className="animate-spin" />}
          {saveState === 'saved' && <Check size={16} />}
          {saveState === 'idle' && 'Save Changes'}
          {saveState === 'saving' && 'Saving...'}
          {saveState === 'saved' && 'Saved!'}
        </Button>
      </div>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="glass-heavy border-[rgba(220,38,38,0.2)] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#E94560]">Delete Account</DialogTitle>
            <DialogDescription className="text-[#94A3B8]">
              This action cannot be undone. Type DELETE to confirm.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="Type 'DELETE' to confirm"
            className="glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] placeholder:text-[#64748B]"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowDeleteDialog(false)} className="text-[#94A3B8]">
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteConfirm !== 'DELETE'}
              onClick={() => setShowDeleteDialog(false)}
              className="bg-[#E94560] hover:bg-[#DC2626]"
            >
              Delete Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   Notifications Tab
   ═════════════════════════════════════════════════════════════════ */

function NotificationsTab() {
  const [channels, setChannels] = useState<NotificationChannel[]>([
    { id: 'email', label: 'Email Notifications', icon: Mail, enabled: true, description: 'Receive alerts via email at marcus@vivella-atlas.com' },
    { id: 'sms', label: 'SMS Notifications', icon: MessageSquare, enabled: true, description: 'Text alerts to (214) 555-0198' },
    { id: 'push', label: 'Push Notifications', icon: Monitor, enabled: false, description: 'Browser push notifications' },
  ]);

  const [types, setTypes] = useState<NotificationType[]>([
    { id: 'critical', title: 'Critical Alerts', description: 'High DPS scores, severe storm warnings', icon: AlertTriangle, iconColor: '#E94560', email: true, sms: true, push: false },
    { id: 'leads', title: 'New Leads', description: 'When AI identifies new high-value leads', icon: UserPlus, iconColor: '#10B981', email: true, sms: false, push: false },
    { id: 'storms', title: 'Storm Events', description: 'New storm detections and damage alerts', icon: CloudLightning, iconColor: '#F59E0B', email: true, sms: true, push: false },
    { id: 'lead-updates', title: 'Lead Status Changes', description: 'When leads change status or are updated', icon: RefreshCw, iconColor: '#3B82F6', email: true, sms: false, push: false },
    { id: 'weekly', title: 'Weekly Reports', description: 'Weekly summary of activity and metrics', icon: BarChart3, iconColor: '#A78BFA', email: true, sms: false, push: false },
    { id: 'system', title: 'System Updates', description: 'Platform updates and maintenance notices', icon: Cpu, iconColor: '#64748B', email: false, sms: false, push: false },
  ]);

  const toggleChannel = (id: string) => {
    setChannels((cs) => cs.map((c) => c.id === id ? { ...c, enabled: !c.enabled } : c));
  };

  const toggleType = (typeId: string, channel: 'email' | 'sms' | 'push') => {
    setTypes((ts) => ts.map((t) => t.id === typeId ? { ...t, [channel]: !t[channel] } : t));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: EASE_EXPO_OUT }}
      className="space-y-6"
    >
      {/* Channels */}
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-1">Notification Channels</h3>
        <p className="text-sm text-[#64748B] mb-4">Choose how you want to be notified</p>

        <div className="space-y-1">
          {channels.map((ch) => {
            const Icon = ch.icon;
            return (
              <div
                key={ch.id}
                className="flex items-center justify-between py-3 px-3 rounded-lg border-b border-[rgba(148,163,184,0.06)] last:border-0"
              >
                <div className="flex items-center gap-3">
                  <Icon size={20} className="text-[#3B82F6]" />
                  <div>
                    <p className="text-sm font-medium text-[#F1F5F9]">{ch.label}</p>
                    <p className="text-xs text-[#64748B]">{ch.description}</p>
                  </div>
                </div>
                <Switch checked={ch.enabled} onCheckedChange={() => toggleChannel(ch.id)} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Types */}
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">Notification Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {types.map((nt, i) => {
            const Icon = nt.icon;
            return (
              <motion.div
                key={nt.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.08, ease: EASE_EXPO_OUT }}
                className="glass-light rounded-lg border border-[rgba(148,163,184,0.08)] p-4"
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <Icon size={20} style={{ color: nt.iconColor }} />
                  <span className="text-sm font-semibold text-[#F1F5F9]">{nt.title}</span>
                </div>
                <p className="text-xs text-[#64748B] mb-3">{nt.description}</p>
                <div className="flex items-center gap-4">
                  {(['email', 'sms', 'push'] as const).map((ch) => (
                    <label key={ch} className="flex items-center gap-1.5 cursor-pointer">
                      <Switch
                        checked={nt[ch]}
                        onCheckedChange={() => toggleType(nt.id, ch)}
                        className="scale-75 origin-left"
                      />
                      <span className="text-[11px] text-[#64748B] capitalize">{ch}</span>
                    </label>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   Integrations Tab
   ═════════════════════════════════════════════════════════════════ */

function IntegrationsTab() {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'jobnimbus', name: 'JobNimbus', description: 'Roofing CRM and project management',
      logo: '/crm-jobnimbus.png', connected: true, connectedSince: 'March 15, 2025', lastSync: '2 minutes ago',
    },
    {
      id: 'acculynx', name: 'AccuLynx', description: 'Roofing business management software',
      logo: '/crm-acculynx.png', connected: true, connectedSince: 'April 2, 2025', lastSync: '15 minutes ago',
    },
    {
      id: 'salesforce', name: 'Salesforce', description: 'Enterprise CRM platform',
      logo: '/crm-salesforce.png', connected: false,
    },
  ]);

  const [syncFreq, setSyncFreq] = useState<Record<string, string>>({
    jobnimbus: 'Real-time',
    acculynx: 'Real-time',
  });

  const toggleConnection = (id: string) => {
    setIntegrations((ints) => ints.map((int) => int.id === id ? { ...int, connected: !int.connected } : int));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: EASE_EXPO_OUT }}
      className="space-y-6"
    >
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-lg font-semibold text-[#F1F5F9]">CRM Integrations</h3>
          <Badge className="bg-[rgba(16,185,129,0.15)] text-[#10B981] border-0 text-xs">
            {integrations.filter((i) => i.connected).length} of {integrations.length} connected
          </Badge>
        </div>
        <p className="text-sm text-[#64748B] mb-5">Connect your existing tools to automatically sync leads and jobs</p>

        <div className="space-y-4">
          {integrations.map((int, i) => (
            <motion.div
              key={int.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1, ease: EASE_EXPO_OUT }}
              className={cn(
                'glass-light rounded-xl border p-5 flex flex-col md:flex-row md:items-center gap-4',
                int.connected
                  ? 'border-l-[3px] border-l-[#10B981] border-[rgba(148,163,184,0.08)]'
                  : 'border-l-[3px] border-l-[#64748B] border-[rgba(148,163,184,0.08)]'
              )}
            >
              {/* Left: Logo + Info */}
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <img src={int.logo} alt={int.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                <div className="min-w-0">
                  <h4 className="text-base font-semibold text-[#F1F5F9]">{int.name}</h4>
                  <p className="text-sm text-[#64748B] truncate">{int.description}</p>
                </div>
              </div>

              {/* Center: Status */}
              <div className="flex flex-col gap-1 md:min-w-[180px]">
                {int.connected ? (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
                      </span>
                      <span className="text-xs font-medium text-[#10B981]">Connected</span>
                    </div>
                    <p className="text-[11px] text-[#64748B]">Since {int.connectedSince}</p>
                    <p className="text-[11px] text-[#10B981]">Last sync: {int.lastSync}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] text-[#94A3B8]">Sync:</span>
                      <Select
                        value={syncFreq[int.id] || 'Real-time'}
                        onValueChange={(v) => setSyncFreq((f) => ({ ...f, [int.id]: v }))}
                      >
                        <SelectTrigger className="h-7 text-xs glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] w-[130px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-heavy border-[rgba(148,163,184,0.12)]">
                          {['Real-time', 'Hourly', 'Daily'].map((opt) => (
                            <SelectItem key={opt} value={opt} className="text-xs text-[#F1F5F9] focus:bg-[#1E293B]">
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#64748B]" />
                    <span className="text-xs text-[#64748B]">Not Connected</span>
                  </div>
                )}
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2">
                {int.connected ? (
                  <>
                    <Button variant="secondary" size="sm" className="bg-[#1E293B] text-[#F1F5F9] hover:bg-[#2D3A4F] text-xs">
                      Configure
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleConnection(int.id)}
                      className="text-[#64748B] hover:text-[#E94560] text-xs"
                    >
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => toggleConnection(int.id)}
                    className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs"
                  >
                    <Plug size={14} />
                    Connect
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   API Keys Tab
   ═════════════════════════════════════════════════════════════════ */

function ApiKeysTab() {
  const [keys, setKeys] = useState<ApiKey[]>([
    { id: '1', name: 'Production Key', key: 'va_live_xxxxxxxxxxxxxxxxxxxxx7k9', created: '2024-01-15', lastUsed: '2 hours ago', status: 'Active' },
    { id: '2', name: 'Test Key', key: 'va_test_xxxxxxxxxxxxxxxxxxxxxm3p2', created: '2024-02-01', lastUsed: '3 days ago', status: 'Active' },
    { id: '3', name: 'Webhook Key', key: 'va_live_xxxxxxxxxxxxxxxxxxxxxq5n8', created: '2024-03-10', lastUsed: '1 week ago', status: 'Active' },
  ]);

  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const maskKey = (k: string) => k.slice(0, 8) + '••••••••' + k.slice(-4);

  const copyKey = (key: ApiKey) => {
    navigator.clipboard.writeText(key.key).catch(() => {});
    setCopiedId(key.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const revokeKey = (id: string) => {
    setKeys((ks) => ks.map((k) => k.id === id ? { ...k, status: 'Revoked' as const } : k));
  };

  const addKey = () => {
    const newKey: ApiKey = {
      id: Date.now().toString(),
      name: 'New Key',
      key: `va_live_xxxxxxxxxxxxxxxxx${Math.random().toString(36).slice(-4)}`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: 'Never',
      status: 'Active',
    };
    setKeys((ks) => [newKey, ...ks]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: EASE_EXPO_OUT }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-semibold text-[#F1F5F9]">API Keys</h3>
            <p className="text-sm text-[#64748B]">Manage API keys for programmatic access to VIVELLA ATLAS data</p>
          </div>
          <Button onClick={addKey} className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm">
            <Plus size={16} />
            Generate New Key
          </Button>
        </div>

        {/* Keys Table */}
        <div className="rounded-lg border border-[rgba(148,163,184,0.08)] overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#1A2235] hover:bg-[#1A2235] border-b border-[rgba(148,163,184,0.08)]">
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Name</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Key</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Created</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Last Used</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Status</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keys.map((k, i) => (
                <motion.tr
                  key={k.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.06, ease: EASE_EXPO_OUT }}
                  className={cn(
                    'border-b border-[rgba(148,163,184,0.06)] hover:bg-[#1E293B]/50 transition-colors',
                    k.status === 'Revoked' && 'opacity-50'
                  )}
                >
                  <TableCell className="text-sm text-[#F1F5F9] font-medium">{k.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <code className="text-sm text-[#94A3B8] data-numeral">
                        {revealed[k.id] ? k.key : maskKey(k.key)}
                      </code>
                      <button
                        onClick={() => setRevealed((r) => ({ ...r, [k.id]: !r[k.id] }))}
                        className="text-[#64748B] hover:text-[#F1F5F9] transition-colors"
                      >
                        {revealed[k.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-[#94A3B8]">{k.created}</TableCell>
                  <TableCell className="text-sm text-[#94A3B8]">{k.lastUsed}</TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        'border-0 text-xs',
                        k.status === 'Active'
                          ? 'bg-[rgba(16,185,129,0.15)] text-[#10B981]'
                          : 'bg-[rgba(107,114,128,0.15)] text-[#64748B]'
                      )}
                    >
                      {k.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => copyKey(k)}
                        className={cn(
                          'p-1.5 rounded-md transition-colors',
                          copiedId === k.id ? 'text-[#10B981]' : 'text-[#64748B] hover:text-[#F1F5F9] hover:bg-[#1E293B]'
                        )}
                        title="Copy"
                      >
                        {copiedId === k.id ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                      {k.status === 'Active' && (
                        <button
                          onClick={() => revokeKey(k.id)}
                          className="p-1.5 rounded-md text-[#64748B] hover:text-[#E94560] hover:bg-[rgba(233,69,96,0.1)] transition-colors"
                          title="Revoke"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Usage Stats */}
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-[#F1F5F9] mb-3">API Usage Stats</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Requests This Month', value: '24,847', color: '#3B82F6' },
              { label: 'Rate Limit', value: '100K/hour', color: '#F59E0B' },
              { label: 'API Uptime', value: '99.97%', color: '#10B981' },
            ].map((stat) => (
              <div key={stat.label} className="glass-light rounded-lg border border-[rgba(148,163,184,0.08)] p-4 text-center">
                <p className="data-numeral text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs text-[#64748B] mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   Team Members Tab
   ═════════════════════════════════════════════════════════════════ */

function TeamTab() {
  const [members, setMembers] = useState<TeamMember[]>([
    { id: '1', name: 'Marcus Rodriguez', email: 'marcus@vivella-atlas.com', role: 'Owner', status: 'Active', avatar: '/user-avatar.png', lastActive: 'Now' },
    { id: '2', name: 'Sarah Johnson', email: 'sarah@apexroofing.com', role: 'Admin', status: 'Active', avatar: '/user-avatar.png', lastActive: '2 hours ago' },
    { id: '3', name: 'David Chen', email: 'david@apexroofing.com', role: 'Manager', status: 'Active', avatar: '/user-avatar.png', lastActive: '1 day ago' },
    { id: '4', name: 'Emily Williams', email: 'emily@apexroofing.com', role: 'Viewer', status: 'Invited', avatar: '/user-avatar.png', lastActive: undefined },
  ]);

  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Admin' | 'Manager' | 'Viewer'>('Viewer');
  const [editingId, setEditingId] = useState<string | null>(null);

  const updateRole = (id: string, role: TeamMember['role']) => {
    setMembers((ms) => ms.map((m) => m.id === id ? { ...m, role } : m));
    setEditingId(null);
  };

  const removeMember = (id: string) => {
    setMembers((ms) => ms.filter((m) => m.id !== id));
  };

  const inviteMember = () => {
    if (!inviteEmail) return;
    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: inviteEmail.split('@')[0],
      email: inviteEmail,
      role: inviteRole,
      status: 'Invited',
      avatar: '/user-avatar.png',
      lastActive: undefined,
    };
    setMembers((ms) => [...ms, newMember]);
    setInviteEmail('');
    setShowInvite(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: EASE_EXPO_OUT }}
      className="space-y-6"
    >
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-semibold text-[#F1F5F9]">Team Members</h3>
            <p className="text-sm text-[#64748B]">Manage who has access to your VIVELLA ATLAS workspace</p>
          </div>
          <Button onClick={() => setShowInvite(true)} className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm">
            <UserPlus size={16} />
            Invite Member
          </Button>
        </div>

        {/* Members List */}
        <div className="space-y-2">
          {members.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.08, ease: EASE_EXPO_OUT }}
              className="flex items-center justify-between py-3 px-4 rounded-lg glass-light border border-[rgba(148,163,184,0.08)] hover:border-[rgba(148,163,184,0.15)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F1F5F9] truncate">{m.name} {m.role === 'Owner' && <span className="text-[#64748B]">(You)</span>}</p>
                  <p className="text-xs text-[#64748B] truncate">{m.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 ml-4">
                {/* Role */}
                <div className="relative">
                  {editingId === m.id ? (
                    <Select
                      value={m.role}
                      onValueChange={(v) => updateRole(m.id, v as TeamMember['role'])}
                      open
                    >
                      <SelectTrigger className="h-7 text-xs glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-heavy border-[rgba(148,163,184,0.12)]">
                        {['Owner', 'Admin', 'Manager', 'Viewer'].map((r) => (
                          <SelectItem key={r} value={r} className="text-xs text-[#F1F5F9] focus:bg-[#1E293B]">
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <button
                      onClick={() => setEditingId(m.id)}
                      className={cn('px-2.5 py-0.5 rounded-full text-[11px] font-medium', roleBadgeColor(m.role))}
                    >
                      {m.role}
                    </button>
                  )}
                </div>

                {/* Status */}
                <div className="flex items-center gap-1.5 min-w-[60px]">
                  <span className={cn('w-1.5 h-1.5 rounded-full', m.status === 'Active' ? 'bg-[#10B981]' : 'bg-[#F59E0B]')} />
                  <span className="text-xs text-[#94A3B8]">{m.status}</span>
                </div>

                {/* Last Active */}
                {m.lastActive && (
                  <span className="text-xs text-[#64748B] hidden md:block w-20 text-right">{m.lastActive}</span>
                )}

                {/* Actions */}
                {m.role !== 'Owner' && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingId(m.id)}
                      className="p-1.5 rounded-md text-[#64748B] hover:text-[#3B82F6] hover:bg-[rgba(59,130,246,0.1)] transition-colors"
                      title="Edit Role"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => removeMember(m.id)}
                      className="p-1.5 rounded-md text-[#64748B] hover:text-[#E94560] hover:bg-[rgba(233,69,96,0.1)] transition-colors"
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Invite Dialog */}
      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent className="glass-heavy border-[rgba(148,163,184,0.12)] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#F1F5F9]">Invite Team Member</DialogTitle>
            <DialogDescription className="text-[#94A3B8]">
              Send an invitation to join your workspace.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-[#94A3B8]">Email Address</Label>
              <Input
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9] placeholder:text-[#64748B]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-[#94A3B8]">Role</Label>
              <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as typeof inviteRole)}>
                <SelectTrigger className="glass-light border-[rgba(148,163,184,0.08)] text-[#F1F5F9]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-heavy border-[rgba(148,163,184,0.12)]">
                  {['Admin', 'Manager', 'Viewer'].map((r) => (
                    <SelectItem key={r} value={r} className="text-[#F1F5F9] focus:bg-[#1E293B]">
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowInvite(false)} className="text-[#94A3B8]">
              Cancel
            </Button>
            <Button onClick={inviteMember} className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white">
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   Billing Tab
   ═════════════════════════════════════════════════════════════════ */

function BillingTab() {
  const invoices: Invoice[] = [
    { id: '1', date: 'Jun 1, 2025', number: 'INV-2025-006', amount: '$499.00', status: 'Paid' },
    { id: '2', date: 'May 1, 2025', number: 'INV-2025-005', amount: '$499.00', status: 'Paid' },
    { id: '3', date: 'Apr 1, 2025', number: 'INV-2025-004', amount: '$499.00', status: 'Paid' },
    { id: '4', date: 'Mar 1, 2025', number: 'INV-2025-003', amount: '$499.00', status: 'Paid' },
    { id: '5', date: 'Feb 1, 2025', number: 'INV-2025-002', amount: '$499.00', status: 'Paid' },
    { id: '6', date: 'Jan 1, 2025', number: 'INV-2025-001', amount: '$499.00', status: 'Paid' },
  ];

  const usageItems = [
    { label: 'Properties Scanned', used: 18432, total: 25000, color: '#3B82F6' },
    { label: 'Leads Exported', used: 892, total: 1000, color: '#10B981' },
    { label: 'API Calls', used: 45000, total: 100000, color: '#3B82F6' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: EASE_EXPO_OUT }}
      className="space-y-6"
    >
      {/* Current Plan */}
      <div className="glass-accent rounded-xl border border-[rgba(37,99,235,0.2)] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="overline mb-2">Current Plan</p>
            <h3 className="text-2xl font-bold text-[#3B82F6] mb-1">Professional Plan</h3>
            <p className="data-numeral text-xl font-semibold text-[#F1F5F9]">$499 / month</p>
            <p className="text-sm text-[#10B981] mt-1">Active &middot; Renews July 15, 2025</p>
            <ul className="mt-3 space-y-1">
              {[
                '25,000 property scans/month',
                '1,000 leads exported',
                '100K API calls',
                'All CRM integrations',
                'Priority support',
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm text-[#94A3B8]">
                  <Check size={14} className="text-[#10B981]" /> {feat}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <Button className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white">Upgrade Plan</Button>
            <Button variant="ghost" className="text-[#64748B] hover:text-[#F1F5F9]">Downgrade</Button>
          </div>
        </div>
      </div>

      {/* Usage */}
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">Usage This Period</h3>
        <div className="space-y-4">
          {usageItems.map((u) => {
            const pct = Math.round((u.used / u.total) * 100);
            return (
              <div key={u.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-[#94A3B8]">{u.label}</span>
                  <span className="text-sm data-numeral text-[#F1F5F9]">
                    {u.used.toLocaleString()} / {u.total.toLocaleString()} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[rgba(148,163,184,0.1)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: EASE_EXPO_OUT }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: u.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invoice History */}
      <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6">
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">Invoice History</h3>
        <div className="rounded-lg border border-[rgba(148,163,184,0.08)] overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#1A2235] hover:bg-[#1A2235] border-b border-[rgba(148,163,184,0.08)]">
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Date</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Invoice #</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Amount</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Status</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv, i) => (
                <motion.tr
                  key={inv.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.06, ease: EASE_EXPO_OUT }}
                  className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#1E293B]/50 transition-colors"
                >
                  <TableCell className="text-sm text-[#94A3B8]">{inv.date}</TableCell>
                  <TableCell className="text-sm data-numeral text-[#F1F5F9]">{inv.number}</TableCell>
                  <TableCell className="text-sm data-numeral text-[#F1F5F9]">{inv.amount}</TableCell>
                  <TableCell>
                    <Badge className="bg-[rgba(16,185,129,0.15)] text-[#10B981] border-0 text-xs">
                      {inv.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-[#64748B] hover:text-[#F1F5F9] text-xs h-7">
                      <Download size={14} />
                      PDF
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </motion.div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   Main Settings Page
   ═════════════════════════════════════════════════════════════════ */

const TAB_CONTENT: Record<TabId, React.ComponentType> = {
  account: AccountTab,
  notifications: NotificationsTab,
  integrations: IntegrationsTab,
  'api-keys': ApiKeysTab,
  team: TeamTab,
  billing: BillingTab,
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('account');

  const ActiveComponent = TAB_CONTENT[activeTab];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE_EXPO_OUT }}
      className="max-w-[1000px]"
    >
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_EXPO_OUT }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg glass-accent flex items-center justify-center">
            <Settings size={20} className="text-[#64748B]" />
          </div>
          <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">Settings</h1>
        </div>
        <p className="text-sm text-[#94A3B8] ml-[52px]">
          Manage your account, integrations, and preferences
        </p>
      </motion.div>

      {/* Tab Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Vertical Tab Navigation */}
        <nav className="lg:w-[220px] flex-shrink-0">
          <div className="flex lg:flex-col gap-1 p-1.5 rounded-xl glass-light border border-[rgba(148,163,184,0.08)] overflow-x-auto lg:overflow-visible">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 whitespace-nowrap flex-shrink-0 lg:flex-shrink',
                    isActive
                      ? 'glass-accent text-[#F1F5F9] border-l-[3px] border-l-[#2563EB]'
                      : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F1F5F9] border-l-[3px] border-l-transparent'
                  )}
                >
                  <Icon size={18} className={isActive ? 'text-[#3B82F6]' : 'text-[#64748B]'} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Tab Content */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
            >
              <ActiveComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

