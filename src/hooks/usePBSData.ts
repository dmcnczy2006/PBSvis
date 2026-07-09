import { useState, useEffect, useCallback, useRef } from 'react';
import type { PBSJob, PBSNode, PBSQueue } from '@/types/pbs';
import {
  generateMockJobs,
  generateMockNodes,
  generateMockQueues,
  generateTimeSeriesData,
} from './mockData';

export interface PBSStats {
  totalJobs: number;
  runningJobs: number;
  queuedJobs: number;
  heldJobs: number;
  exitingJobs: number;
  completedJobs: number;
  totalNodes: number;
  freeNodes: number;
  busyNodes: number;
  downNodes: number;
}

export interface TimeSeriesPoint {
  time: string;
  running: number;
  queued: number;
}

interface PBSData {
  jobs: PBSJob[];
  nodes: PBSNode[];
  queues: PBSQueue[];
  stats: PBSStats;
  timeSeries: TimeSeriesPoint[];
  loading: boolean;
  lastUpdated: Date | null;
}

export function usePBSData(refreshInterval: number = 10000) {
  const [data, setData] = useState<PBSData>({
    jobs: [],
    nodes: [],
    queues: [],
    stats: {
      totalJobs: 0, runningJobs: 0, queuedJobs: 0, heldJobs: 0,
      exitingJobs: 0, completedJobs: 0, totalNodes: 0, freeNodes: 0,
      busyNodes: 0, downNodes: 0,
    },
    timeSeries: [],
    loading: true,
    lastUpdated: null,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const calculateStats = useCallback((jobs: PBSJob[], nodes: PBSNode[]): PBSStats => {
    const runningJobs = jobs.filter(j => j.state === 'R').length;
    const queuedJobs = jobs.filter(j => j.state === 'Q').length;
    const heldJobs = jobs.filter(j => j.state === 'H').length;
    const exitingJobs = jobs.filter(j => j.state === 'E').length;
    const completedJobs = jobs.filter(j => j.state === 'C').length;

    const freeNodes = nodes.filter(n => n.state === 'free').length;
    const busyNodes = nodes.filter(n => n.state === 'job-exclusive' || n.state === 'busy').length;
    const downNodes = nodes.filter(n => n.state === 'down' || n.state === 'offline').length;

    return {
      totalJobs: jobs.length,
      runningJobs,
      queuedJobs,
      heldJobs,
      exitingJobs,
      completedJobs,
      totalNodes: nodes.length,
      freeNodes,
      busyNodes,
      downNodes,
    };
  }, []);

  const refresh = useCallback(() => {
    setData(prev => ({ ...prev, loading: true }));

    // Simulate network delay
    setTimeout(() => {
      const jobs = generateMockJobs(80);
      const nodes = generateMockNodes();
      const queues = generateMockQueues();
      const timeSeries = generateTimeSeriesData();
      const stats = calculateStats(jobs, nodes);

      setData({
        jobs,
        nodes,
        queues,
        stats,
        timeSeries,
        loading: false,
        lastUpdated: new Date(),
      });
    }, 600);
  }, [calculateStats]);

  useEffect(() => {
    refresh();
    intervalRef.current = setInterval(refresh, refreshInterval);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [refresh, refreshInterval]);

  return { ...data, refresh };
}
