import { Play, Clock, Pause, AlertTriangle, CheckCircle, ChevronRight } from 'lucide-react';
import type { PBSJob } from '@/types/pbs';

interface RecentJobsProps {
  jobs: PBSJob[];
}

const stateConfig: Record<string, { icon: typeof Play; color: string; label: string }> = {
  R: { icon: Play, color: '#8B5CF6', label: 'Running' },
  Q: { icon: Clock, color: '#F59E0B', label: 'Queued' },
  H: { icon: Pause, color: '#EF4444', label: 'Held' },
  E: { icon: AlertTriangle, color: '#3B82F6', label: 'Exiting' },
  C: { icon: CheckCircle, color: '#10B981', label: 'Completed' },
};

export default function RecentJobs({ jobs }: RecentJobsProps) {
  const recentJobs = [...jobs]
    .sort((a, b) => new Date(b.ctime).getTime() - new Date(a.ctime).getTime())
    .slice(0, 8);

  return (
    <div className="bg-[#181A21] rounded-xl border border-[#272A34] p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-[#94A3B8] uppercase tracking-wider">
          Recent Jobs
        </h3>
        <button className="text-xs text-[#8B5CF6] hover:text-[#A78BFA] transition-colors flex items-center gap-1">
          View All <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      <div className="space-y-1 flex-1">
        {recentJobs.map((job) => {
          const config = stateConfig[job.state];
          const Icon = config.icon;
          return (
            <div
              key={job.id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#0F1117] transition-colors duration-150 cursor-pointer group"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${config.color}15` }}
              >
                <Icon className="w-4 h-4" style={{ color: config.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#F8FAFC] font-medium truncate group-hover:text-[#8B5CF6] transition-colors">
                  {job.name}
                </p>
                <p className="text-xs text-[#94A3B8]">
                  {job.owner} &middot; {job.queue}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${config.color}15`, color: config.color }}
                >
                  {config.label}
                </span>
                <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
                  {job.state === 'R' ? job.elapsed : job.walltime}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
