import express from "express";
import morgan from "morgan";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();

app.use(morgan("combined"));

app.get("/api/status/healthz", (req, res) => {
  res.status(200).json({ status: "Okay" });
});

app.get("/api/status/readyz", (req, res) => {
  res.status(200).json({ status: "ready" });
});

app.use((req, res, next) => {
  const host = req.headers.host?.split(":")[0];

  if (!host) {
    return res.status(400).send("Missing host header");
  }

  const sandboxId = host.split(".")[0];
  const target = `http://sandbox-service-${sandboxId}:80`;

  return createProxyMiddleware({
    target,
    changeOrigin: false,
    ws: true,
  })(req, res, next);
});

export default app;