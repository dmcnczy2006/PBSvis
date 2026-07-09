import { motion } from 'framer-motion';
import type { PBSJob, PBSNode } from '@/types/pbs';
import type { PBSStats, TimeSeriesPoint } from '@/hooks/usePBSData';
import StatsCards from './StatsCards';
import OverviewCharts from './OverviewCharts';
import NodeStatusChart from './NodeStatusChart';
import RecentJobs from './RecentJobs';

interface OverviewTabProps {
  jobs: PBSJob[];
  nodes: PBSNode[];
  stats: PBSStats;
  timeSeries: TimeSeriesPoint[];
}

export default function OverviewTab({ jobs, nodes, stats, timeSeries }: OverviewTabProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <StatsCards stats={stats} />
      <OverviewCharts timeSeries={timeSeries} stats={stats} />
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <NodeStatusChart nodes={nodes} />
        </div>
        <RecentJobs jobs={jobs} />
      </div>
    </motion.div>
  );
}
