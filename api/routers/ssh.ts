import { z } from 'zod';
import { createRouter, publicQuery } from '../middleware';
import { createSession, disconnectSession, execCommand, getSession } from '../lib/ssh/manager';
import {
  parseQstatJobs,
  parseQstatFull,
  parsePbsNodes,
  parseQstatQueues,
  parseQstatQueuesFull,
} from '../lib/ssh/pbsParser';

export const sshRouter = createRouter({
  connect: publicQuery
    .input(
      z.object({
        sessionId: z.string(),
        host: z.string(),
        port: z.number().default(22),
        username: z.string(),
        password: z.string().optional(),
        privateKey: z.string().optional(),
        passphrase: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        await createSession(input.sessionId, {
          host: input.host,
          port: input.port,
          username: input.username,
          password: input.password,
          privateKey: input.privateKey,
          passphrase: input.passphrase,
        });
        return { success: true, message: `Connected to ${input.host}` };
      } catch (error: any) {
        return { success: false, message: error.message || 'Connection failed' };
      }
    }),

  disconnect: publicQuery
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => {
      await disconnectSession(input.sessionId);
      return { success: true, message: 'Disconnected' };
    }),

  status: publicQuery
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      const session = getSession(input.sessionId);
      if (!session) {
        return { connected: false, message: 'Not connected' };
      }
      try {
        const result = await execCommand(input.sessionId, 'echo ok');
        return {
          connected: result.stdout.trim() === 'ok',
          host: session.config.host,
          username: session.config.username,
          connectedAt: session.connectedAt,
        };
      } catch {
        return { connected: false, message: 'Connection lost' };
      }
    }),
});

export const pbsRouter = createRouter({
  jobs: publicQuery
    .input(z.object({ sessionId: z.string(), useFullFormat: z.boolean().default(true) }))
    .query(async ({ input }) => {
      try {
        const cmd = input.useFullFormat ? 'qstat -f' : 'qstat -a';
        const result = await execCommand(input.sessionId, cmd);

        if (result.code !== 0) {
          throw new Error(result.stderr || 'qstat failed');
        }

        const jobs = input.useFullFormat
          ? parseQstatFull(result.stdout)
          : parseQstatJobs(result.stdout);

        return { success: true, jobs };
      } catch (error: any) {
        return { success: false, message: error.message, jobs: [] };
      }
    }),

  nodes: publicQuery
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      try {
        const result = await execCommand(input.sessionId, 'pbsnodes -a');

        if (result.code !== 0) {
          throw new Error(result.stderr || 'pbsnodes failed');
        }

        const nodes = parsePbsNodes(result.stdout);
        return { success: true, nodes };
      } catch (error: any) {
        return { success: false, message: error.message, nodes: [] };
      }
    }),

  queues: publicQuery
    .input(z.object({ sessionId: z.string(), useFullFormat: z.boolean().default(true) }))
    .query(async ({ input }) => {
      try {
        const cmd = input.useFullFormat ? 'qstat -Q -f' : 'qstat -q';
        const result = await execCommand(input.sessionId, cmd);

        if (result.code !== 0) {
          throw new Error(result.stderr || 'qstat -q failed');
        }

        const queues = input.useFullFormat
          ? parseQstatQueuesFull(result.stdout)
          : parseQstatQueues(result.stdout);

        return { success: true, queues };
      } catch (error: any) {
        return { success: false, message: error.message, queues: [] };
      }
    }),
});
