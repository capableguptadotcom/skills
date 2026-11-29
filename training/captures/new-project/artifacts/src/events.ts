import type { ServerResponse } from "node:http";

/** Server-Sent Events fan-out to connected dashboards. */
export class Events {
  #clients = new Set<ServerResponse>();

  /** Starts an event stream on `res` and sends `first` as its first event. */
  subscribe(res: ServerResponse, first: unknown): void {
    res.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-store",
      connection: "keep-alive",
    });
    this.#clients.add(res);
    res.on("close", () => this.#clients.delete(res));
    write(res, first);
  }

  publish(data: unknown): void {
    for (const res of this.#clients) write(res, data);
  }
}

function write(res: ServerResponse, data: unknown) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}
