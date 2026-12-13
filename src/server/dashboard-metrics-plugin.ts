import type { ServerResponse } from "node:http";
import type { Connect, Plugin } from "vite";
import { DashboardMetricsError, readDashboardMetrics } from "../features/dashboard/services/dashboard.server.ts";

const metricsPath = "/api/dashboard/metrics";

function sendJson(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(body));
}

function metricsMiddleware(): Connect.NextHandleFunction {
  return async (request, response, next) => {
    const path = request.url?.split("?")[0];
    if (request.method !== "GET" || path !== metricsPath) {
      next();
      return;
    }

    try {
      sendJson(response, 200, await readDashboardMetrics());
    } catch (error) {
      const status = error instanceof DashboardMetricsError ? error.status : 500;
      console.error("GET /api/dashboard/metrics failed", error instanceof Error ? error.name : "Error");
      sendJson(response, status, { error: "Metrics are unavailable." });
    }
  };
}

export function dashboardMetricsPlugin(): Plugin {
  const middleware = metricsMiddleware();
  return {
    name: "dashboard-metrics-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
