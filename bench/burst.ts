// 200 votes at once, each on a brand-new connection. macOS lets only 128 new connections wait.
import { alternate, save, withApp } from "./lib.ts";

const rows = await alternate((stack) =>
  withApp(stack, async (app) => {
    const start = performance.now();
    const replies = await Promise.allSettled(Array.from({ length: 200 }, (_, i) => app.vote(1, 1 + (i % 4))));
    const ms = performance.now() - start;
    const accepted = replies.filter((r) => r.status === "fulfilled" && r.value.status === 200).length;
    const saved = app.sql<{ n: number }>("SELECT count(*) AS n FROM votes WHERE poll_id = 1")[0]!.n - 684;
    return { accepted, refused: replies.filter((r) => r.status === "rejected").length, saved, ms };
  }),
);
save("burst", "200 votes at once on new connections: accepted, refused, saved, and ms until all are answered.", rows);
