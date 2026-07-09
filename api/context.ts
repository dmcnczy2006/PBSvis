import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  sessionId: string | null;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const sessionId = opts.req.headers.get('x-session-id');
  return {
    req: opts.req,
    resHeaders: opts.resHeaders,
    sessionId,
  };
}
