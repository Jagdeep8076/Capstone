import express from "express";
import morgan from "morgan";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();

app.use(morgan("combined"));

// Health Check
app.get("/api/status/healthz", (req, res) => {
  res.status(200).json({ status: "Okay" });
});

// Readiness Check
app.get("/api/status/readyz", (req, res) => {
  res.status(200).json({ status: "ready" });
});

// Proxy Cache
const proxies = {};
const agentProxies = {};

// Preview Proxy
function getProxy(sandboxId) {
  if (!proxies[sandboxId]) {
    const target = `http://sandbox-service-${sandboxId}:80`;

    proxies[sandboxId] = createProxyMiddleware({
      target,
      changeOrigin: true,
      ws: true,
    });
  }

  return proxies[sandboxId];
}

// Agent Proxy
function getAgentProxy(sandboxId) {
  if (!agentProxies[sandboxId]) {
    const target = `http://sandbox-service-${sandboxId}:3000`;

    agentProxies[sandboxId] = createProxyMiddleware({
      target,
      changeOrigin: true,
      ws: true,
    });
  }

  return agentProxies[sandboxId];
}

// Host Based Routing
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