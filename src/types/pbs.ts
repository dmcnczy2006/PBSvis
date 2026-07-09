export interface PBSJob {
  id: string;
  name: string;
  owner: string;
  state: 'R' | 'Q' | 'H' | 'E' | 'C';
  queue: string;
  nodes: string[];
  ncpus: number;
  mem: string;
  walltime: string;
  elapsed: string;
  ctime: string;
  stime?: string;
  resources_used?: {
    cpupercent: number;
    mem: string;
    walltime: string;
  };
}

export interface PBSNode {
  name: string;
  state: 'free' | 'job-exclusive' | 'down' | 'offline' | 'busy' | 'job-sharing' | 'reserve';
  cluster: string;
  ncpus: number;
  memTotal: string;
  memUsed: string;
  memPercent: number;
  cpuPercent: number;
  jobs: string[];
  loadave: string;
  note?: string;
}

export interface PBSQueue {
  name: string;
  maxRunning: number;
  maxQueued: number;
  priority: number;
  totalJobs: number;
  runningJobs: number;
  queuedJobs: number;
  heldJobs: number;
  enabled: boolean;
  started: boolean;
}

export type TabType = 'overview' | 'nodes' | 'queues';
