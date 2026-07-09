import { Play, Clock, Pause, Server, Cpu } from 'lucide-react';
import type { PBSStats } from '@/hooks/usePBSData';

interface StatsCardsProps {
  stats: PBSStats;
}

const cards: { key: 'totalJobs' | 'runningJobs' | 'queuedJobs' | 'heldJobs'; label: string; icon: typeof Server; color: string }[] = [
  {
    key: 'totalJobs',
    label: 'Total Jobs',
    icon: Server,
    color: '#3B82F6',
  },
  {
    key: 'runningJobs',
    label: 'Running',
    icon: Play,
    color: '#10B981',
  },
  {
    key: 'queuedJobs',
    label: 'Queued',
    icon: Clock,
    color: '#F59E0B',
  },
  {
    key: 'heldJobs',
    label: 'Held',
    icon: Pause,
    color: '#EF4444',
  },
];

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = stats[card.key];
        return (
          <div
            key={card.key}
            className="bg-[#181A21] rounded-xl border border-[#272A34] p-5 hover:border-[#3f4452] transition-colors duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#94A3B8] uppercase tracking-wider font-medium">
                {card.label}
              </span>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${card.color}15` }}
              >
                <Icon className="w-4 h-4" style={{ color: card.color }} />
              </div>
            </div>
            <div className="text-3xl font-bold text-[#F8FAFC] tracking-tighter tabular-nums">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </div>
            <div className="flex items-center gap-1 mt-2">
              <Cpu className="w-3 h-3 text-[#94A3B8]" />
              <span className="text-xs text-[#94A3B8]">
                {card.key === 'totalJobs'
                  ? `${stats.runningJobs} active`
                  : card.key === 'runningJobs'
                  ? `${((value as number) / stats.totalJobs * 100).toFixed(1)}%`
                  : card.key === 'queuedJobs'
                  ? `~${Math.round((value as number) * 2.5)}h wait`
                  : 'needs attention'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
