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

const proxies = {};
const agentProxies = {};

function getProxy(sandboxId) {
  if (!proxies[sandboxId]) {
    const target = `http://sandbox-service-${sandboxId}`;

    proxies[sandboxId] = createProxyMiddleware({
      target,
      changeOrigin: false,
      ws: true,
    });
  }

  return proxies[sandboxId];
}

function getAgentProxy(sandboxId) {
  if (!agentProxies[sandboxId]) {
    const target = `http://sandbox-service-${sandboxId}:3000`;

    agentProxies[sandboxId] = createProxyMiddleware({
      target,
      changeOrigin: false,
      ws: true,
    });
  }

  return agentProxies[sandboxId];
}

app.use((req, res, next) => {
  const host = req.headers.host?.split(":")[0];

  if (!host) {
    return res.status(400).send("Missing host header");
  }

  const parts = host.split(".");
  const sandboxId = parts[0];
  const subdomain = parts[1];

  if (!sandboxId || !subdomain) {
    return res.status(400).send("Invalid hostname");
  }

  if (subdomain === "agent") {
    return getAgentProxy(sandboxId)(req, res, next);
  }

  if (subdomain === "preview") {
    return getProxy(sandboxId)(req, res, next);
  }

  return res.status(404).send("Unknown subdomain");
});

export default app;