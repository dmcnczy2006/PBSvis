import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import type { PBSNode } from '@/types/pbs';

interface NodeStatusChartProps {
  nodes: PBSNode[];
}

export default function NodeStatusChart({ nodes }: NodeStatusChartProps) {
  const clusterGroups = ['production', 'devel', 'gpu', 'smp'];

  const data = clusterGroups.map(cluster => {
    const clusterNodes = nodes.filter(n => n.cluster === cluster);
    const free = clusterNodes.filter(n => n.state === 'free').length;
    const busy = clusterNodes.filter(n => n.state === 'job-exclusive' || n.state === 'busy').length;
    const down = clusterNodes.filter(n => n.state === 'down' || n.state === 'offline').length;
    return { cluster, free, busy, down };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#181A21] border border-[#272A34] rounded-lg px-3 py-2 shadow-xl">
          <p className="text-[#F8FAFC] text-sm font-medium mb-1 capitalize">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {entry.value} nodes
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#181A21] rounded-xl border border-[#272A34] p-5">
      <h3 className="text-sm font-medium text-[#94A3B8] uppercase tracking-wider mb-4">
        Node Status by Cluster
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#272A34" vertical={false} />
          <XAxis
            dataKey="cluster"
            tick={{ fill: '#94A3B8', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => v.charAt(0).toUpperCase() + v.slice(1)}
          />
          <YAxis
            tick={{ fill: '#94A3B8', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }}
            iconType="circle"
            iconSize={8}
          />
          <Bar dataKey="free" name="Free" stackId="a" fill="#8B5CF6" radius={[0, 0, 4, 4]} barSize={40} />
          <Bar dataKey="busy" name="Busy" stackId="a" fill="#10B981" barSize={40} />
          <Bar dataKey="down" name="Down" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
