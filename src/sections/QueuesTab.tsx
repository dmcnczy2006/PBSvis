import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { CheckCircle, XCircle, Zap } from 'lucide-react';
import type { PBSQueue } from '@/types/pbs';

interface QueuesTabProps {
  queues: PBSQueue[];
}

export default function QueuesTab({ queues }: QueuesTabProps) {
  const chartData = queues.map(q => ({
    name: q.name,
    running: q.runningJobs,
    queued: q.queuedJobs,
    held: q.heldJobs,
    maxRunning: q.maxRunning,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#181A21] border border-[#272A34] rounded-lg px-3 py-2 shadow-xl">
          <p className="text-[#F8FAFC] text-sm font-medium mb-1 capitalize">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Queue Distribution Chart */}
      <div className="bg-[#181A21] rounded-xl border border-[#272A34] p-5">
        <h3 className="text-sm font-medium text-[#94A3B8] uppercase tracking-wider mb-4">
          Queue Job Distribution
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#272A34" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="running" name="Running" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={32} />
            <Bar dataKey="queued" name="Queued" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={32} />
            <Bar dataKey="held" name="Held" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Queue Cards */}
      <div className="grid grid-cols-3 gap-4">
        {queues.map((queue) => {
          const utilizationPercent = (queue.runningJobs / queue.maxRunning) * 100;
          return (
            <div
              key={queue.name}
              className="bg-[#181A21] rounded-xl border border-[#272A34] p-5 hover:border-[#3f4452] transition-colors duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-bold text-[#F8FAFC] capitalize">{queue.name}</h4>
                  {queue.enabled ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  queue.enabled
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-red-500/15 text-red-400'
                }`}>
                  {queue.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <p className="text-xs text-[#94A3B8] mb-1">Max Running</p>
                  <p className="text-sm text-[#F8FAFC] font-medium tabular-nums">{queue.maxRunning}</p>
                </div>
                <div>
                  <p className="text-xs text-[#94A3B8] mb-1">Max Queued</p>
                  <p className="text-sm text-[#F8FAFC] font-medium tabular-nums">{queue.maxQueued}</p>
                </div>
                <div>
                  <p className="text-xs text-[#94A3B8] mb-1">Priority</p>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-[#F59E0B]" />
                    <p className="text-sm text-[#F8FAFC] font-medium">{queue.priority}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[#94A3B8] mb-1">Total Jobs</p>
                  <p className="text-sm text-[#F8FAFC] font-medium tabular-nums">{queue.totalJobs}</p>
                </div>
              </div>

              {/* Utilization Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#94A3B8]">Utilization</span>
                  <span className="text-[#F8FAFC] font-medium tabular-nums">{utilizationPercent.toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 bg-[#272A34] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(utilizationPercent, 100)}%`,
                      background: utilizationPercent > 90
                        ? 'linear-gradient(90deg, #EF4444, #F59E0B)'
                        : utilizationPercent > 70
                        ? 'linear-gradient(90deg, #F59E0B, #8B5CF6)'
                        : 'linear-gradient(90deg, #8B5CF6, #3B82F6)',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#94A3B8]">{queue.runningJobs} running</span>
                  <span className="text-[#94A3B8]">{queue.maxRunning} max</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
