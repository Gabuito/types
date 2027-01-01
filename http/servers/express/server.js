// The Express competitor for the loads of the HTTP milestone (docs/marco-http.md). Usage:
// NODE_ENV=production node server.js PORT DIR [PROCESSES]
import cluster from "node:cluster";
import { createServer } from "node:http";
import express from "express";

const [port, root, processes = "1"] = process.argv.slice(2);

if (cluster.isPrimary && Number(processes) > 1) {
  for (let i = 0; i < Number(processes); i++) cluster.fork();
  let ready = 0;
  cluster.on("message", (_, address) => {
    if (++ready === Number(processes)) console.error(address);
  });
} else {
  const app = express();
  // The other responses do not carry these fields either.
  app.disable("x-powered-by");
  app.disable("etag");
  const text = (response, status, body) => response.status(status).type("text/plain").send(body);

  app.get("/", (_, response) => text(response, 200, "Hello, World!"));

  app.get("/users/:id", (request, response) => {
    const id = /^\d{1,10}$/.test(request.params.id) ? Number(request.params.id) : NaN;
    if (!(id <= 0xffffffff)) return text(response, 400, "invalid id");
    response.json({
      id, name: `User ${id}`, email: `user${id}@example.com`, roles: ["reader", "writer"], active: true, balance: 1234.5,
      address: { street: "12 Example Street", city: "Porto Alegre", country: "BR" },
    });
  });

  const isText = (value) => typeof value === "string" && value !== "";
  const isWhole = (value, least, most) => Number.isInteger(value) && value >= least && value <= most;
  app.post("/orders", express.json({ limit: "1mb", type: () => true }), (request, response) => {
    const order = request.body;
    const right = order !== null && typeof order === "object" && isText(order.id) && isText(order.customer) &&
      ["BRL", "EUR", "USD"].includes(order.currency) && Array.isArray(order.items) && order.items.length >= 1 && order.items.length <= 100 &&
      (order.note === undefined || order.note === null || typeof order.note === "string") &&
      order.items.every((item) => item !== null && typeof item === "object" && isText(item.sku) && isWhole(item.quantity, 1, 1000) && isWhole(item.cents, 0, 100_000_000));
    if (!right) return text(response, 400, "invalid order");
    let [items, cents] = [0, 0];
    for (const item of order.items) {
      items += item.quantity;
      cents += item.quantity * item.cents;
    }
    response.json({ id: order.id, items, cents });
  });

  app.use("/files", express.static(root, { index: false, redirect: false, etag: false, lastModified: false, cacheControl: false, acceptRanges: false }));
  app.use((_, response) => text(response, 404, "not found"));
  app.use((error, _, response, next) => response.headersSent ? next(error) : text(response, error.status ?? 500, error.status === 400 ? "invalid order" : "error"));

  const server = createServer({ maxHeaderSize: 16 * 1024, headersTimeout: 10_000, keepAliveTimeout: 30_000, connectionsCheckingInterval: 1000 }, app);
  server.listen(Number(port), "127.0.0.1", 1024, () => {
    if (process.send) process.send(server.address().port);
    else console.error(server.address().port);
  });
}
