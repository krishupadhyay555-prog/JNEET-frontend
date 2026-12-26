// A deploy sends SIGTERM. Finish what students are doing (submitting a test,
// confirming a payment, reading an answer) BEFORE the database is closed.
// Render kills the process 30 s after SIGTERM, so we stop waiting at 25 s.
export function createShutdown({ server, closeDb, exit = process.exit, waitMs = 25_000 }) {
  let stopping = false;
  return async function stop(signal) {
    if (stopping) return;
    stopping = true;
    console.log(`[Server] ${signal} received — finishing open requests...`);
    let timer;
    const timeout = new Promise((r) => { timer = setTimeout(() => r("timeout"), waitMs); });
    const closed = new Promise((r) => { server.close(() => r("closed")); });
    server.closeIdleConnections?.();
    const how = await Promise.race([closed, timeout]);
    clearTimeout(timer);
    if (how === "timeout") server.closeAllConnections?.();
    await closeDb().catch((e) => console.error("[DB] close failed:", e.message));
    console.log(`[Server] stopped (${how}).`);
    exit(0);
  };
}
