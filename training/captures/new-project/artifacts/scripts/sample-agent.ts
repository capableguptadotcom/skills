// Sample agent: reports to the board every 10 s.
// Usage: node --experimental-strip-types scripts/sample-agent.ts <token> [status]
// REPORT_URL defaults to http://127.0.0.1:8080/v1/reports.
import { randomUUID } from "node:crypto";

const [token, status = "ok"] = process.argv.slice(2);
if (!token) {
  console.error("usage: sample-agent.ts <token> [status]");
  process.exit(2);
}
const url = process.env.REPORT_URL ?? "http://127.0.0.1:8080/v1/reports";
const runId = randomUUID();
let seq = 0;

async function send() {
  const body = { run_id: runId, seq: seq++, status, sent_at: new Date().toISOString() };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    console.log(`seq ${body.seq}: ${res.status}`);
  } catch (err) {
    console.log(`seq ${body.seq}: ${(err as Error).message}`);
  }
}

console.log(`run ${runId}, status "${status}"`);
send();
setInterval(send, 10_000);
