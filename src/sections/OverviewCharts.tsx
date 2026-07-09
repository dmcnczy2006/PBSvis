import { useState, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Sector,
} from 'recharts';
import type { PBSStats } from '@/hooks/usePBSData';

interface OverviewChartsProps {
  timeSeries: { time: string; running: number; queued: number }[];
  stats: PBSStats;
}

const PIE_COLORS = {
  running: '#8B5CF6',
  queued: '#F59E0B',
  held: '#EF4444',
  exiting: '#3B82F6',
  completed: '#10B981',
};

// Custom active shape for pie chart
const renderActiveShape = (props: any) => {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle,
    fill, payload, percent, value,
  } = props;

  return (
    <g>
      <text x={cx} y={cy - 8} dy={0} textAnchor="middle" fill="#F8FAFC" fontSize={18} fontWeight="bold">
        {`${(percent * 100).toFixed(1)}%`}
      </text>
      <text x={cx} y={cy + 12} dy={0} textAnchor="middle" fill="#94A3B8" fontSize={12}>
        {`${value} ${payload.name}`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 5}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    </g>
  );
};

// Custom tooltip for area chart
const AreaTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#181A21] border border-[#272A34] rounded-lg px-3 py-2 shadow-xl">
        <p className="text-[#94A3B8] text-xs mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm font-medium" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function OverviewCharts({ timeSeries, stats }: OverviewChartsProps) {
  const [activePieIndex, setActivePieIndex] = useState(0);

  const pieData = [
    { name: 'Running', value: stats.runningJobs, key: 'running' },
    { name: 'Queued', value: stats.queuedJobs, key: 'queued' },
    { name: 'Held', value: stats.heldJobs, key: 'held' },
    { name: 'Exiting', value: stats.exitingJobs, key: 'exiting' },
    { name: 'Completed', value: stats.completedJobs, key: 'completed' },
  ].filter(d => d.value > 0);

  const onPieEnter = useCallback((_: any, index: number) => {
    setActivePieIndex(index);
  }, []);

  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Area Chart - takes 2 columns */}
      <div className="col-span-2 bg-[#181A21] rounded-xl border border-[#272A34] p-5">
        <h3 className="text-sm font-medium text-[#94A3B8] uppercase tracking-wider mb-4">
          Running vs Queued Time
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={timeSeries} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="colorRunning" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorQueued" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#272A34" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<AreaTooltip />} />
            <Area
              type="monotone"
              dataKey="running"
              name="Running"
              stroke="#8B5CF6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorRunning)"
            />
            <Area
              type="monotone"
              dataKey="queued"
              name="Queued"
              stroke="#3B82F6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorQueued)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart - takes 1 column */}
      <div className="bg-[#181A21] rounded-xl border border-[#272A34] p-5">
        <h3 className="text-sm font-medium text-[#94A3B8] uppercase tracking-wider mb-4">
          Current Job Status
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              activeIndex={activePieIndex}
              activeShape={renderActiveShape}
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="80%"
              dataKey="value"
              onMouseEnter={onPieEnter}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
              stroke="none"
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={PIE_COLORS[entry.key as keyof typeof PIE_COLORS]}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Legend */}
        <div className="space-y-2 mt-2">
          {pieData.map((entry) => (
            <div key={entry.key} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[entry.key as keyof typeof PIE_COLORS] }}
                />
                <span className="text-[#94A3B8]">{entry.name}</span>
              </div>
              <span className="text-[#F8FAFC] font-medium tabular-nums">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
