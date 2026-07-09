import type { PBSJob, PBSNode, PBSQueue } from '@/types/pbs';

const JOB_NAMES = [
  'fluid_dyn_sim', 'ml_training_v2', 'quantum_chem', 'astro_nbody',
  'climate_model', 'genome_align', 'cfd_mesh_gen', 'neural_net_train',
  'mol_dynamics', 'data_preprocess', 'image_segment', ' lstm_train',
  'weather_pred', 'ocean_model', 'seismic_imaging', 'protein_fold',
  'wind_tunnel', 'combustion_3d', 'battery_sim', 'material_dft',
  'cryptanalysis', 'video_encode', 'text_mining', 'graph_analytics'
];

const OWNERS = ['alice', 'bob', 'charlie', 'diana', 'eve', 'frank', 'grace', 'henry'];
const QUEUES = ['batch', 'gpu', 'devel', 'smp'];
const NODES = Array.from({ length: 32 }, (_, i) => `node${String(i + 1).padStart(2, '0')}`);

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatTime(hours: number, minutes: number, seconds: number) {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function randomElapsed(wallHours: number) {
  const elapsedHours = randomInt(0, wallHours);
  const elapsedMinutes = randomInt(0, 59);
  const elapsedSeconds = randomInt(0, 59);
  return formatTime(elapsedHours, elapsedMinutes, elapsedSeconds);
}

let jobIdCounter = 100;

export function generateMockJobs(count: number = 80): PBSJob[] {
  const jobs: PBSJob[] = [];

  for (let i = 0; i < count; i++) {
    const wallHours = randomChoice([1, 2, 4, 8, 12, 24, 48, 72]);
    const state = randomChoice(['R', 'Q', 'H', 'E', 'C'] as const);
    const queue = randomChoice(QUEUES);
    const nodeCount = queue === 'gpu' ? randomInt(1, 2) : randomInt(1, 4);
    const assignedNodes = Array.from({ length: nodeCount }, () => randomChoice(NODES));

    jobs.push({
      id: `${jobIdCounter + i}.server`,
      name: randomChoice(JOB_NAMES),
      owner: randomChoice(OWNERS),
      state,
      queue,
      nodes: [...new Set(assignedNodes)],
      ncpus: randomChoice([4, 8, 16, 32, 64]),
      mem: randomChoice(['16gb', '32gb', '64gb', '128gb', '256gb']),
      walltime: formatTime(wallHours, 0, 0),
      elapsed: state === 'R' ? randomElapsed(wallHours) : '00:00:00',
      ctime: new Date(Date.now() - randomInt(0, 7 * 24 * 3600 * 1000)).toISOString(),
      stime: state === 'R' || state === 'E' || state === 'C'
        ? new Date(Date.now() - randomInt(0, 3 * 24 * 3600 * 1000)).toISOString()
        : undefined,
      resources_used: state === 'R' ? {
        cpupercent: randomInt(50, 100),
        mem: `${randomInt(1, 64)}gb`,
        walltime: randomElapsed(wallHours),
      } : undefined,
    });
  }

  return jobs;
}

export function generateMockNodes(): PBSNode[] {
  const clusters = [
    { name: 'production', range: [1, 20] },
    { name: 'devel', range: [21, 24] },
    { name: 'gpu', range: [25, 28] },
    { name: 'smp', range: [29, 32] },
  ];

  const nodes: PBSNode[] = [];

  for (const cluster of clusters) {
    for (let i = cluster.range[0]; i <= cluster.range[1]; i++) {
      const isDown = Math.random() < 0.03;
      const isBusy = Math.random() < 0.4 && !isDown;
      const isExclusive = isBusy && Math.random() < 0.7;

      let state: PBSNode['state'] = 'free';
      if (isDown) state = 'down';
      else if (isExclusive) state = 'job-exclusive';
      else if (isBusy) state = 'busy';

      const ncpus = cluster.name === 'gpu' ? 64 : cluster.name === 'smp' ? 128 : 32;
      const memGb = cluster.name === 'gpu' ? 256 : cluster.name === 'smp' ? 512 : 128;
      const memPercent = state === 'job-exclusive' || state === 'busy' ? randomInt(40, 95) : state === 'down' ? 0 : randomInt(0, 20);
      const cpuPercent = state === 'job-exclusive' || state === 'busy' ? randomInt(50, 100) : state === 'down' ? 0 : randomInt(0, 15);

      nodes.push({
        name: `node${String(i).padStart(2, '0')}`,
        state,
        cluster: cluster.name,
        ncpus,
        memTotal: `${memGb}gb`,
        memUsed: `${Math.floor(memGb * memPercent / 100)}gb`,
        memPercent,
        cpuPercent,
        jobs: state === 'job-exclusive' || state === 'busy'
          ? Array.from({ length: randomInt(1, 3) }, () => `${randomInt(100, 200)}.server`)
          : [],
        loadave: cpuPercent > 0 ? (cpuPercent / 100 * ncpus * 0.8).toFixed(2) : '0.00',
        note: state === 'down' ? 'Node down: communication closed' : undefined,
      } as unknown as PBSNode);
    }
  }

  return nodes;
}

export function generateMockQueues(): PBSQueue[] {
  return [
    { name: 'batch', maxRunning: 50, maxQueued: 200, priority: 10, totalJobs: 45, runningJobs: 18, queuedJobs: 22, heldJobs: 5, enabled: true, started: true },
    { name: 'gpu', maxRunning: 20, maxQueued: 100, priority: 20, totalJobs: 15, runningJobs: 6, queuedJobs: 7, heldJobs: 2, enabled: true, started: true },
    { name: 'devel', maxRunning: 10, maxQueued: 50, priority: 5, totalJobs: 8, runningJobs: 3, queuedJobs: 4, heldJobs: 1, enabled: true, started: true },
    { name: 'smp', maxRunning: 15, maxQueued: 80, priority: 15, totalJobs: 12, runningJobs: 5, queuedJobs: 6, heldJobs: 1, enabled: true, started: true },
    { name: 'testing', maxRunning: 5, maxQueued: 30, priority: 1, totalJobs: 3, runningJobs: 1, queuedJobs: 2, heldJobs: 0, enabled: false, started: false },
  ];
}

export function generateTimeSeriesData() {
  const data = [];
  const now = new Date();
  for (let i = 23; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3600 * 1000);
    data.push({
      time: `${String(time.getHours()).padStart(2, '0')}:00`,
      running: randomInt(15, 35),
      queued: randomInt(40, 80),
    });
  }
  return data;
}
