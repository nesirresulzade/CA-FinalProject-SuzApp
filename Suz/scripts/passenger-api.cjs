// Expo development only. Forward passenger routes to the local ASP.NET process.
const http = require("node:http");

const mobile = /^\/api\/v1\/mobile\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/;
const catalog = new Set([
  "/api/v1/airports/active",
  "/api/v1/fares",
  "/api/v1/layouts/SUZ-144",
]);

module.exports = function passengerApi(req, res) {
  const path = req.url.slice("/suz-api".length);
  const route = path.split("?")[0];
  const read = req.method === "GET";
  if (
    req.headers.origin ||
    req.headers["x-forwarded-for"] ||
    !(
      ((read || req.method === "POST") && mobile.test(route)) ||
      (read && catalog.has(route))
    )
  ) {
    res.writeHead(404).end();
    return;
  }

  const headers = { "content-type": "application/json" };
  if (req.headers.authorization)
    headers.authorization = req.headers.authorization;
  const upstream = http.request(
    {
      hostname: "127.0.0.1",
      port: 5001,
      path,
      method: req.method,
      headers,
    },
    (response) => {
      res.writeHead(response.statusCode, {
        "content-type": response.headers["content-type"] || "application/json",
        "cache-control": "no-store",
      });
      response.on("error", () => res.destroy());
      response.pipe(res);
    },
  );
  upstream.setTimeout(15000, () => upstream.destroy());
  upstream.on("error", () => {
    if (!res.headersSent) res.writeHead(502).end();
    else res.destroy();
  });
  res.on("close", () => upstream.destroy());
  req.pipe(upstream);
};
