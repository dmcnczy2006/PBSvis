import { createRouter, publicQuery } from "./middleware";
import { sshRouter, pbsRouter } from "./routers/ssh";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),

  ssh: sshRouter,
  pbs: pbsRouter,
});

export type AppRouter = typeof appRouter;
