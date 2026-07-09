import type { PBSJob, PBSNode, PBSQueue } from '@/types/pbs';

// Parse qstat -a output
export function parseQstatJobs(output: string): PBSJob[] {
  const jobs: PBSJob[] = [];
  const lines = output.split('\n');

  // Find the header line
  let headerIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('Job ID') || lines[i].includes('----')) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1) return jobs;

  // Parse data lines
  for (let i = headerIndex + 2; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('---')) continue;

    // qstat -a format: Job ID, Username, Queue, Jobname, SessID, NDS, TSK, Req'd Memory, Req'd Time, S, Elap Time
    // Or simpler format
    const parts = line.split(/\s+/);
    if (parts.length < 6) continue;

    const jobId = parts[0];
    const owner = parts[1] || 'unknown';
    const queue = parts[2] || 'batch';
    const name = parts[3] || 'unknown';
    let state: PBSJob['state'] = 'Q';
    const stateStr = parts[4] || 'Q';

    if (stateStr === 'R') state = 'R';
    else if (stateStr === 'Q') state = 'Q';
    else if (stateStr === 'H') state = 'H';
    else if (stateStr === 'E') state = 'E';
    else if (stateStr === 'C') state = 'C';
    else if (stateStr === 'T') state = 'Q'; // Transit treated as queued
    else if (stateStr === 'W') state = 'Q'; // Waiting treated as queued
    else if (stateStr === 'S') state = 'H'; // Suspended treated as held

    // Extract nodes, ncpus, mem from remaining fields
    let ncpus = 1;
    let mem = '1gb';
    let walltime = '01:00:00';
    let elapsed = '00:00:00';

    // Try to find time fields (they typically contain :)
    for (let j = 5; j < parts.length; j++) {
      if (parts[j].includes(':') && parts[j].length > 4) {
        if (!walltime || walltime === '01:00:00') {
          walltime = parts[j];
        } else {
          elapsed = parts[j];
        }
      }
      // Look for CPU count
      if (/^\d+$/.test(parts[j]) && parseInt(parts[j]) < 1000 && parseInt(parts[j]) > 0 && ncpus === 1) {
        ncpus = parseInt(parts[j]);
      }
    }

    jobs.push({
      id: jobId,
      name,
      owner,
      state,
      queue,
      nodes: [], // Will be filled from qstat -f if needed
      ncpus,
      mem,
      walltime,
      elapsed,
      ctime: new Date().toISOString(),
      stime: state === 'R' ? new Date().toISOString() : undefined,
    });
  }

  return jobs;
}

// Parse qstat -f output (full format with more details)
export function parseQstatFull(output: string): PBSJob[] {
  const jobs: PBSJob[] = [];
  const jobBlocks = output.split('Job Id:');

  for (const block of jobBlocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    const lines = trimmed.split('\n');
    const jobId = lines[0].trim();

    const job: Partial<PBSJob> = {
      id: jobId,
      nodes: [],
      ncpus: 1,
      mem: '1gb',
      walltime: '01:00:00',
      elapsed: '00:00:00',
      ctime: new Date().toISOString(),
    };

    for (const line of lines) {
      const trimmedLine = line.trim();

      if (trimmedLine.startsWith('Job_Name')) {
        job.name = trimmedLine.split('=')[1]?.trim() || 'unknown';
      } else if (trimmedLine.startsWith('Job_Owner')) {
        job.owner = trimmedLine.split('=')[1]?.trim().split('@')[0] || 'unknown';
      } else if (trimmedLine.startsWith('job_state')) {
        const state = trimmedLine.split('=')[1]?.trim();
        if (state === 'R') job.state = 'R';
        else if (state === 'Q') job.state = 'Q';
        else if (state === 'H') job.state = 'H';
        else if (state === 'E') job.state = 'E';
        else if (state === 'C') job.state = 'C';
        else if (state === 'T') job.state = 'Q';
        else if (state === 'W') job.state = 'Q';
        else if (state === 'S') job.state = 'H';
        else job.state = 'Q';
      } else if (trimmedLine.startsWith('queue')) {
        job.queue = trimmedLine.split('=')[1]?.trim() || 'batch';
      } else if (trimmedLine.startsWith('Resource_List.ncpus')) {
        job.ncpus = parseInt(trimmedLine.split('=')[1]?.trim() || '1');
      } else if (trimmedLine.startsWith('Resource_List.mem')) {
        job.mem = trimmedLine.split('=')[1]?.trim() || '1gb';
      } else if (trimmedLine.startsWith('Resource_List.walltime')) {
        job.walltime = trimmedLine.split('=')[1]?.trim() || '01:00:00';
      } else if (trimmedLine.startsWith('resources_used.walltime')) {
        job.elapsed = trimmedLine.split('=')[1]?.trim() || '00:00:00';
      } else if (trimmedLine.startsWith('exec_host')) {
        const hosts = trimmedLine.split('=')[1]?.trim() || '';
        const nodeNames = [...new Set(hosts.split('+').map(h => h.split('/')[0]))];
        job.nodes = nodeNames;
      } else if (trimmedLine.startsWith('ctime')) {
        job.ctime = trimmedLine.split('=')[1]?.trim() || new Date().toISOString();
      } else if (trimmedLine.startsWith('stime')) {
        job.stime = trimmedLine.split('=')[1]?.trim();
      }
    }

    if (job.id) {
      jobs.push(job as PBSJob);
    }
  }

  return jobs;
}

// Parse pbsnodes -a output
export function parsePbsNodes(output: string): PBSNode[] {
  const nodes: PBSNode[] = [];
  const nodeBlocks = output.split('\n\n');

  for (const block of nodeBlocks) {
    const trimmed = block.trim();
    if (!trimmed || !trimmed.includes('=')) continue;

    const lines = trimmed.split('\n');
    const firstLine = lines[0].trim();
    const nodeName = firstLine.split(/\s+/)[0] || 'unknown';

    const node: Partial<PBSNode> = {
      name: nodeName,
      state: 'free',
      cluster: 'unknown',
      ncpus: 1,
      memTotal: '1gb',
      memUsed: '0gb',
      memPercent: 0,
      cpuPercent: 0,
      jobs: [],
      loadave: '0.00',
    };

    for (const line of lines) {
      const trimmedLine = line.trim();

      if (trimmedLine.startsWith('state')) {
        const state = trimmedLine.split('=')[1]?.trim() || 'free';
        if (state.includes('down') || state.includes('offline')) {
          node.state = 'down';
        } else if (state.includes('job-exclusive')) {
          node.state = 'job-exclusive';
        } else if (state.includes('busy')) {
          node.state = 'busy';
        } else if (state.includes('free')) {
          node.state = 'free';
        } else if (state.includes('reserve')) {
          node.state = 'reserve';
        } else {
          node.state = 'free';
        }
      } else if (trimmedLine.startsWith('resources_available.ncpus')) {
        node.ncpus = parseInt(trimmedLine.split('=')[1]?.trim() || '1');
      } else if (trimmedLine.startsWith('resources_available.mem')) {
        node.memTotal = trimmedLine.split('=')[1]?.trim() || '1gb';
      } else if (trimmedLine.startsWith('resources_assigned.mem')) {
        node.memUsed = trimmedLine.split('=')[1]?.trim() || '0gb';
      } else if (trimmedLine.startsWith('resources_assigned.ncpus')) {
        const assignedCpus = parseInt(trimmedLine.split('=')[1]?.trim() || '0');
        if (node.ncpus && node.ncpus > 0) {
          node.cpuPercent = Math.round((assignedCpus / node.ncpus) * 100);
        }
      } else if (trimmedLine.startsWith('jobs')) {
        const jobsStr = trimmedLine.split('=')[1]?.trim() || '';
        node.jobs = jobsStr.split(',').map(j => j.trim()).filter(Boolean);
      } else if (trimmedLine.startsWith('loadave')) {
        node.loadave = trimmedLine.split('=')[1]?.trim() || '0.00';
      } else if (trimmedLine.startsWith('note')) {
        node.note = trimmedLine.split('=')[1]?.trim();
      } else if (trimmedLine.startsWith('resources_available.host')) {
        // Try to infer cluster from hostname pattern
        const host = trimmedLine.split('=')[1]?.trim() || '';
        if (host.includes('gpu')) node.cluster = 'gpu';
        else if (host.includes('dev')) node.cluster = 'devel';
        else if (host.includes('smp')) node.cluster = 'smp';
        else node.cluster = 'production';
      }
    }

    // Calculate memory percentage
    try {
      const totalMatch = (node.memTotal || '').match(/(\d+)/);
      const usedMatch = (node.memUsed || '').match(/(\d+)/);
      if (totalMatch && usedMatch) {
        const total = parseInt(totalMatch[1]);
        const used = parseInt(usedMatch[1]);
        if (total > 0) {
          node.memPercent = Math.round((used / total) * 100);
        }
      }
    } catch {
      // ignore
    }

    nodes.push(node as PBSNode);
  }

  return nodes;
}

// Parse qstat -q output for queue info
export function parseQstatQueues(output: string): PBSQueue[] {
  const queues: PBSQueue[] = [];
  const lines = output.split('\n');

  // Find data lines after header
  let inData = false;
  for (const line of lines) {
    if (line.includes('---')) {
      inData = true;
      continue;
    }
    if (!inData || !line.trim()) continue;

    const parts = line.trim().split(/\s+/);
    if (parts.length < 5) continue;

    const name = parts[0];
    const maxRunning = parseInt(parts[1]) || 0;
    const totalJobs = parseInt(parts[2]) || 0;
    const enabled = parts[3] === 'yes' || parts[3] === 'True';
    const started = parts[4] === 'yes' || parts[4] === 'True';

    queues.push({
      name,
      maxRunning,
      maxQueued: maxRunning * 4, // Estimate
      priority: 10,
      totalJobs,
      runningJobs: Math.floor(totalJobs * 0.4), // Estimate
      queuedJobs: Math.floor(totalJobs * 0.5), // Estimate
      heldJobs: totalJobs - Math.floor(totalJobs * 0.4) - Math.floor(totalJobs * 0.5),
      enabled,
      started,
    });
  }

  return queues;
}

// Parse qstat -Q -f output (full queue format)
export function parseQstatQueuesFull(output: string): PBSQueue[] {
  const queues: PBSQueue[] = [];
  const queueBlocks = output.split('Queue:');

  for (const block of queueBlocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    const lines = trimmed.split('\n');
    const name = lines[0].trim();

    const queue: Partial<PBSQueue> = {
      name,
      maxRunning: 0,
      maxQueued: 0,
      priority: 10,
      totalJobs: 0,
      runningJobs: 0,
      queuedJobs: 0,
      heldJobs: 0,
      enabled: true,
      started: true,
    };

    for (const line of lines) {
      const trimmedLine = line.trim();

      if (trimmedLine.startsWith('queue_type')) {
        // Execution or Route
      } else if (trimmedLine.startsWith('max_running')) {
        queue.maxRunning = parseInt(trimmedLine.split('=')[1]?.trim() || '0');
      } else if (trimmedLine.startsWith('max_queuable')) {
        queue.maxQueued = parseInt(trimmedLine.split('=')[1]?.trim() || '0');
      } else if (trimmedLine.startsWith('Priority')) {
        queue.priority = parseInt(trimmedLine.split('=')[1]?.trim() || '10');
      } else if (trimmedLine.startsWith('total_jobs')) {
        queue.totalJobs = parseInt(trimmedLine.split('=')[1]?.trim() || '0');
      } else if (trimmedLine.startsWith('state_count')) {
        const countStr = trimmedLine.split('=')[1]?.trim() || '';
        // Format: "Transit:0 Queued:10 Held:5 Running:20 Waiting:0 Exit:0"
        const runningMatch = countStr.match(/Running:(\d+)/);
        const queuedMatch = countStr.match(/Queued:(\d+)/);
        const heldMatch = countStr.match(/Held:(\d+)/);
        if (runningMatch) queue.runningJobs = parseInt(runningMatch[1]);
        if (queuedMatch) queue.queuedJobs = parseInt(queuedMatch[1]);
        if (heldMatch) queue.heldJobs = parseInt(heldMatch[1]);
      } else if (trimmedLine.startsWith('enabled')) {
        queue.enabled = trimmedLine.split('=')[1]?.trim() === 'True';
      } else if (trimmedLine.startsWith('started')) {
        queue.started = trimmedLine.split('=')[1]?.trim() === 'True';
      }
    }

    queues.push(queue as PBSQueue);
  }

  return queues;
}
