import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, AlertTriangle, Server } from 'lucide-react';
import type { PBSNode } from '@/types/pbs';

interface NodesTabProps {
  nodes: PBSNode[];
}

const stateColors: Record<string, string> = {
  free: '#10B981',
  'job-exclusive': '#8B5CF6',
  busy: '#F59E0B',
  down: '#EF4444',
  offline: '#6B7280',
  'job-sharing': '#3B82F6',
  reserve: '#EC4899',
};

export default function NodesTab({ nodes }: NodesTabProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');

  const downNodes = nodes.filter(n => n.state === 'down');

  const filteredNodes = nodes.filter(node => {
    const matchesSearch = node.name.toLowerCase().includes(search.toLowerCase()) ||
      node.cluster.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || node.state === filter;
    return matchesSearch && matchesFilter;
  });

  const stateFilters = ['all', 'free', 'job-exclusive', 'busy', 'down', 'offline'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Warning Banner */}
      {downNodes.length > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-yellow-400 font-medium">
              Warning: {downNodes.length} node{downNodes.length > 1 ? 's' : ''} offline
            </p>
            <p className="text-xs text-yellow-500/70">
              {downNodes.map(n => n.name).join(', ')} — check node connectivity
            </p>
          </div>
          <button className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors font-medium">
            View Details
          </button>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search nodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#181A21] border border-[#272A34] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#8B5CF6] transition-colors"
          />
        </div>
        <div className="flex items-center gap-1 bg-[#181A21] border border-[#272A34] rounded-lg p-1">
          {stateFilters.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                filter === s
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Nodes Table */}
      <div className="bg-[#181A21] rounded-xl border border-[#272A34] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#272A34]">
                <th className="text-left px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Node</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Cluster</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">State</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">CPU Usage</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Memory</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Jobs</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Load</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272A34]">
              {filteredNodes.map((node) => (
                <tr
                  key={node.name}
                  className="hover:bg-[#0F1117] transition-colors duration-150"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: stateColors[node.state] || '#94A3B8',
                          boxShadow: `0 0 6px ${stateColors[node.state] || '#94A3B8'}40`,
                        }}
                      />
                      <span className="text-sm text-[#F8FAFC] font-medium">{node.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[#94A3B8] capitalize bg-[#272A34] px-2 py-0.5 rounded">
                      {node.cluster}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {node.state === 'down' ? (
                      <span className="text-xs bg-red-500/20 text-red-400 rounded px-2 py-0.5 font-medium">
                        {node.state}
                      </span>
                    ) : (
                      <span className="text-xs text-[#94A3B8] capitalize">{node.state}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-[#272A34] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${node.cpuPercent}%`,
                            backgroundColor: node.cpuPercent > 80 ? '#EF4444' : node.cpuPercent > 50 ? '#F59E0B' : '#10B981',
                          }}
                        />
                      </div>
                      <span className="text-xs text-[#94A3B8] tabular-nums w-8">{node.cpuPercent}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-[#272A34] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${node.memPercent}%`,
                            background: `linear-gradient(90deg, #8B5CF6 0%, #3B82F6 100%)`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-[#94A3B8] tabular-nums">
                        {node.memUsed}/{node.memTotal}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Server className="w-3 h-3 text-[#94A3B8]" />
                      <span className="text-xs text-[#94A3B8] tabular-nums">{node.jobs.length}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[#94A3B8] tabular-nums font-mono">{node.loadave}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredNodes.length === 0 && (
          <div className="text-center py-12">
            <Server className="w-8 h-8 text-[#272A34] mx-auto mb-2" />
            <p className="text-sm text-[#94A3B8]">No nodes match your search</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
