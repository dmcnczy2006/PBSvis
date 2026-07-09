import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router';
import type { TabType } from '@/types/pbs';
import { usePBSData } from '@/hooks/usePBSData';
import { useRealPBSData } from '@/hooks/useRealPBSData';
import { useSSH } from '@/hooks/useSSH';
import Sidebar from '@/sections/Sidebar';
import Header from '@/sections/Header';
import OverviewTab from '@/sections/OverviewTab';
import NodesTab from '@/sections/NodesTab';
import QueuesTab from '@/sections/QueuesTab';

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const { isConnected, connectionInfo, disconnect, sessionId } = useSSH();
  const mockData = usePBSData(10000);
  const realData = useRealPBSData(sessionId, isConnected);

  // Use real data when connected, mock data otherwise
  const data = isConnected ? realData : mockData;
  const isLoading = isConnected ? realData.loading : mockData.loading;

  if (isLoading && data.jobs.length === 0) {
    return (
      <div className="flex h-screen bg-[#0F1117]">
        <div className="w-64 bg-[#0F1117] border-r border-[#272A34]" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-[#8B5CF6] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-[#94A3B8]">
              {isConnected ? 'Loading PBS data from server...' : 'Loading PBS data...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0F1117] overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onRefresh={data.refresh}
        refreshing={isLoading}
        isConnected={isConnected}
        connectionInfo={connectionInfo}
        onConnect={() => navigate('/connect')}
        onDisconnect={disconnect}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col ml-64 overflow-hidden">
        <Header lastUpdated={data.lastUpdated} isConnected={isConnected} connectionInfo={connectionInfo} />

        {/* Connection error banner */}
        {isConnected && realData.error && (
          <div className="mx-6 mt-4 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2 flex items-center gap-2 text-red-400 text-xs">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            {realData.error}
          </div>
        )}

        {/* Tab Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <OverviewTab
                key="overview"
                jobs={data.jobs}
                nodes={data.nodes}
                stats={data.stats}
                timeSeries={data.timeSeries}
              />
            )}
            {activeTab === 'nodes' && (
              <NodesTab key="nodes" nodes={data.nodes} />
            )}
            {activeTab === 'queues' && (
              <QueuesTab key="queues" queues={data.queues} />
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
