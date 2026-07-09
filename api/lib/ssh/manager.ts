import { NodeSSH } from 'node-ssh';

export interface SSHConfig {
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
  passphrase?: string;
}

export interface SSHSession {
  id: string;
  ssh: NodeSSH;
  config: SSHConfig;
  connectedAt: Date;
  lastUsed: Date;
}

// In-memory session store
const sessions = new Map<string, SSHSession>();

export async function createSession(sessionId: string, config: SSHConfig): Promise<SSHSession> {
  // Disconnect existing session if any
  await disconnectSession(sessionId);

  const ssh = new NodeSSH();

  const connectConfig: any = {
    host: config.host,
    port: config.port || 22,
    username: config.username,
    readyTimeout: 20000,
    tryKeyboard: true,
  };

  if (config.password) {
    connectConfig.password = config.password;
  }

  if (config.privateKey) {
    connectConfig.privateKey = config.privateKey;
    if (config.passphrase) {
      connectConfig.passphrase = config.passphrase;
    }
  }

  await ssh.connect(connectConfig);

  const session: SSHSession = {
    id: sessionId,
    ssh,
    config: {
      host: config.host,
      port: config.port || 22,
      username: config.username,
    },
    connectedAt: new Date(),
    lastUsed: new Date(),
  };

  sessions.set(sessionId, session);
  return session;
}

export function getSession(sessionId: string): SSHSession | undefined {
  const session = sessions.get(sessionId);
  if (session) {
    session.lastUsed = new Date();
  }
  return session;
}

export async function disconnectSession(sessionId: string): Promise<void> {
  const session = sessions.get(sessionId);
  if (session) {
    try {
      session.ssh.dispose();
    } catch {
      // ignore
    }
    sessions.delete(sessionId);
  }
}

export async function execCommand(sessionId: string, command: string): Promise<{ stdout: string; stderr: string; code: number }> {
  const session = getSession(sessionId);
  if (!session) {
    throw new Error('SSH session not found. Please connect first.');
  }

  const result = await session.ssh.execCommand(command);
  session.lastUsed = new Date();
  return {
    stdout: result.stdout,
    stderr: result.stderr,
    code: result.code ?? 0,
  };
}

export function listSessions(): { id: string; host: string; username: string; connectedAt: Date; lastUsed: Date }[] {
  return Array.from(sessions.values()).map(s => ({
    id: s.id,
    host: s.config.host,
    username: s.config.username,
    connectedAt: s.connectedAt,
    lastUsed: s.lastUsed,
  }));
}

// Cleanup idle sessions every 5 minutes
setInterval(() => {
  const now = Date.now();
  const maxIdle = 30 * 60 * 1000; // 30 minutes
  for (const [id, session] of sessions) {
    if (now - session.lastUsed.getTime() > maxIdle) {
      disconnectSession(id).catch(() => {});
    }
  }
}, 5 * 60 * 1000);
