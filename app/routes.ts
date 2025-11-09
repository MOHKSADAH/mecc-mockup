import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
	index("routes/dashboard.tsx"),
	route("deferral-request", "routes/deferral-request.tsx"),
	route("alerts", "routes/alerts.tsx"),
	route("assets", "routes/assets.tsx"),
	route("assets/map", "routes/assets.map.tsx"),
	route("assets/:id", "routes/assets-detail.tsx"),
	route("reports", "routes/reports.tsx"),
	route("field-inspector", "routes/field-inspector.tsx"),
	route("schedule", "routes/schedule.tsx"),
	route("copilot", "routes/copilot.tsx"),
] satisfies RouteConfig;
