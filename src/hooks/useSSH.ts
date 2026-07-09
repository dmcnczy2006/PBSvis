import { useState, useCallback, useEffect } from 'react';
import { trpc } from '@/providers/trpc';

export interface SSHCredentials {
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
  passphrase?: string;
}

function generateSessionId(): string {
  return `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function useSSH() {
  const [sessionId, setSessionId] = useState<string>(() => {
    return localStorage.getItem('pbs_ssh_session_id') || '';
  });
  const [isConnected, setIsConnected] = useState(false);
  const [connectionInfo, setConnectionInfo] = useState<{ host: string; username: string } | null>(null);

  const connectMutation = trpc.ssh.connect.useMutation();
  const disconnectMutation = trpc.ssh.disconnect.useMutation();
  const statusQuery = trpc.ssh.status.useQuery(
    { sessionId },
    { enabled: !!sessionId, refetchInterval: 30000 }
  );

  useEffect(() => {
    if (statusQuery.data) {
      setIsConnected(statusQuery.data.connected);
      if (statusQuery.data.connected && statusQuery.data.host) {
        setConnectionInfo({
          host: statusQuery.data.host,
          username: statusQuery.data.username || '',
        });
      }
    }
  }, [statusQuery.data]);

  const connect = useCallback(async (creds: SSHCredentials) => {
    const newSessionId = generateSessionId();
    const result = await connectMutation.mutateAsync({
      ...creds,
      sessionId: newSessionId,
    });

    if (result.success) {
      localStorage.setItem('pbs_ssh_session_id', newSessionId);
      setSessionId(newSessionId);
      setIsConnected(true);
      setConnectionInfo({ host: creds.host, username: creds.username });
      // Refetch status
      await statusQuery.refetch();
    }

    return result;
  }, [connectMutation, statusQuery]);

  const disconnect = useCallback(async () => {
    if (sessionId) {
      await disconnectMutation.mutateAsync({ sessionId });
      localStorage.removeItem('pbs_ssh_session_id');
      setSessionId('');
      setIsConnected(false);
      setConnectionInfo(null);
    }
  }, [sessionId, disconnectMutation]);

  return {
    sessionId,
    isConnected,
    connectionInfo,
    connect,
    disconnect,
    isConnecting: connectMutation.isPending,
    isDisconnecting: disconnectMutation.isPending,
    error: connectMutation.error?.message || statusQuery.error?.message,
  };
}
