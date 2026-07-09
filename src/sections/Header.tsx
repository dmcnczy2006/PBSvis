import { Clock, Database, Wifi } from 'lucide-react';

interface HeaderProps {
  lastUpdated: Date | null;
  isConnected?: boolean;
  connectionInfo?: { host: string; username: string } | null;
}

export default function Header({ lastUpdated, isConnected = false, connectionInfo = null }: HeaderProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  return (
    <header className="h-16 bg-[#0F1117] border-b border-[#272A34] flex items-center justify-between px-6 sticky top-0 z-20">
      <div>
        <h1 className="text-xl font-bold text-[#F8FAFC] tracking-tight">PBS Job Monitor</h1>
        <p className="text-xs text-[#94A3B8]">Real-time cluster workload dashboard</p>
      </div>
      <div className="flex items-center gap-4">
        {/* Connection indicator */}
        <div className="flex items-center gap-1.5 text-xs">
          {isConnected ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-emerald-400">Live</span>
              {connectionInfo && (
                <span className="text-[#94A3B8] ml-1">
                  {connectionInfo.host}
                </span>
              )}
            </>
          ) : (
            <>
              <Database className="w-3.5 h-3.5 text-[#94A3B8]" />
              <span className="text-[#94A3B8]">Demo</span>
            </>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-4 bg-[#272A34]" />

        {/* Last updated */}
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <Clock className="w-3.5 h-3.5" />
          {lastUpdated ? (
            <span>Last updated: <span className="text-[#F8FAFC] font-medium tabular-nums">{formatTime(lastUpdated)}</span></span>
          ) : (
            <span>Loading...</span>
          )}
        </div>
      </div>
    </header>
  );
}
