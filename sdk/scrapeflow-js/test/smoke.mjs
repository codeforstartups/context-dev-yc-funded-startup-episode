import ScrapeFlow from "../src/index.js";

const client = new ScrapeFlow({
  apiKey: process.env.SCRAPEFLOW_API_KEY || "sf_test_local",
  baseUrl: process.env.SCRAPEFLOW_API_URL || "http://localhost:8000",
});

console.log("health:", await client.health());
console.log("config:", await client.config());

const page = await client.web.scrape({ url: "https://example.com" });
console.log("scrape title:", page.data.metadata.title, "| credits:", page.credits_used);

console.log("\nStreaming pipeline on example.com…");
const done = await client.web.searchStream({ url: "https://example.com" }, (ev) => {
  if (ev.type === "step") console.log("  ✓", ev.label, "—", ev.detail, `(${ev.step_ms}ms)`);
});
console.log("@type:", done?.structured_data?.["@type"]);
console.log("JEV score:", done?.evaluation?.overall_score, "| latency:", done?.latency_ms, "ms");
console.log("cost:", `₹${done?.tokens?.cost_inr}`, `(${done?.tokens?.total_tokens} tokens)`);
