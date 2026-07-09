import { LayoutDashboard, Server, ListOrdered, RefreshCw, Activity, Link2, Link2Off } from 'lucide-react';
import type { TabType } from '@/types/pbs';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onRefresh: () => void;
  refreshing: boolean;
  isConnected?: boolean;
  connectionInfo?: { host: string; username: string } | null;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

const navItems: { id: TabType; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'nodes', label: 'Nodes', icon: Server },
  { id: 'queues', label: 'Queues', icon: ListOrdered },
];

export default function Sidebar({
  activeTab,
  onTabChange,
  onRefresh,
  refreshing,
  isConnected = false,
  connectionInfo = null,
  onConnect,
  onDisconnect,
}: SidebarProps) {
  return (
    <aside className="w-64 h-screen bg-[#0F1117] border-r border-[#272A34] flex flex-col fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[#272A34]">
        <Activity className="w-6 h-6 text-[#8B5CF6] mr-3" />
        <span className="text-lg font-bold text-[#F8FAFC] tracking-tight">HPC Monitor</span>
      </div>

      {/* Connection Status */}
      <div className="px-6 py-3 border-b border-[#272A34]">
        <div className="flex items-center gap-2 mb-1">
          {isConnected ? (
            <>
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping opacity-75" />
              </div>
              <span className="text-xs text-emerald-400 font-medium">Connected</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full bg-[#94A3B8]" />
              <span className="text-xs text-[#94A3B8]">Demo Mode</span>
            </>
          )}
        </div>
        {isConnected && connectionInfo ? (
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-sm text-[#F8FAFC] font-medium truncate">{connectionInfo.username}@{connectionInfo.host}</p>
            </div>
            <button
              onClick={onDisconnect}
              className="ml-2 p-1.5 rounded-md hover:bg-red-500/10 text-[#94A3B8] hover:text-red-400 transition-colors"
              title="Disconnect"
            >
              <Link2Off className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onConnect}
            className="mt-1 flex items-center gap-1.5 text-xs text-[#8B5CF6] hover:text-[#A78BFA] transition-colors font-medium"
          >
            <Link2 className="w-3.5 h-3.5" />
            Connect to real server
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-[#8B5CF6]/10 text-[#8B5CF6]'
                  : 'text-[#94A3B8] hover:bg-[#181A21] hover:text-[#F8FAFC]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Refresh Button */}
      <div className="px-3 pb-4">
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium bg-[#181A21] text-[#94A3B8] hover:bg-[#272A34] hover:text-[#F8FAFC] transition-all duration-200 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-[#272A34]">
        <p className="text-xs text-[#94A3B8]">PBS Monitor v2.0</p>
      </div>
    </aside>
  );
}
