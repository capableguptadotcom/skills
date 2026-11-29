import { MemoryStore } from "./store.ts";
import { Events } from "./events.ts";
import { createPublicServer, createInternalServer, board } from "./server.ts";
import { startTicker, serverNow } from "./state.ts";

const publicPort = Number(process.env.PUBLIC_PORT ?? 8080);
const internalPort = Number(process.env.INTERNAL_PORT ?? 8081);

const deps = { store: new MemoryStore(), now: serverNow, events: new Events() };

// Silent agents go stale and offline with no request arriving (INV-5).
startTicker(deps.store, deps.now, () => deps.events.publish(board(deps)));

createPublicServer(deps).listen(publicPort, () => {
  console.log(`public (reports) on :${publicPort}`);
});
// Internal routes are bound to loopback only (INV-3, code-level).
createInternalServer(deps).listen(internalPort, "127.0.0.1", () => {
  console.log(`internal (registration, dashboard) on http:// 127.0.0.1:${internalPort}`);
});
