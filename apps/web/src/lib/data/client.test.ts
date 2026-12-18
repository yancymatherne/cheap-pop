import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SCHEMA_VERSION } from "@cheap-pop/schema";
import { describe, expect, test } from "vitest";
import { DataError, createDataClient } from "./client";

const sample = (file: string): unknown =>
  JSON.parse(readFileSync(join(import.meta.dirname, "sample-data", file), "utf8"));

/** A stand-in server: answers from `files` and records what was asked for. */
function server(files: Record<string, unknown>) {
  const requests: string[] = [];
  const caches: (RequestCache | undefined)[] = [];
  const fakeFetch: typeof fetch = (input, init) => {
    const url = typeof input === "string" ? input : "";
    requests.push(url);
    caches.push(init?.cache);
    const file = url.replace("/base/data/", "");
    if (!(file in files)) return Promise.resolve(new Response("Not found", { status: 404 }));
    const body = files[file];
    return Promise.resolve(
      body instanceof Response ? body : new Response(JSON.stringify(body), { status: 200 }),
    );
  };
  return {
    requests,
    caches,
    client: createDataClient({ baseUrl: "/base/data", fetch: fakeFetch }),
  };
}

const sampleFiles = () => ({
  "manifest.json": sample("manifest.json"),
  "game-results-2025.json": sample("game-results-2025.json"),
  "game-results-2026.json": sample("game-results-2026.json"),
  "chat-stats-2025.json": sample("chat-stats-2025.json"),
  "chat-stats-2026.json": sample("chat-stats-2026.json"),
});

async function failure(promise: Promise<unknown>): Promise<DataError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof DataError) return error;
    throw error;
  }
  throw new Error("Expected a DataError");
}

describe("reading the sample data", () => {
  test("the manifest", async () => {
    const manifest = await server(sampleFiles()).client.getManifest();

    expect(manifest.players.map((player) => player.name)).toEqual(["Dave", "Mel", "Sam", "Priya"]);
    expect(manifest.games.map((game) => game.id)).toEqual(["geosports", "geohistory"]);
  });

  test("all results, oldest first, across years", async () => {
    const results = await server(sampleFiles()).client.getResults();

    expect(results).toHaveLength(32);
    expect(results[0]?.date).toBe("2025-12-30");
    expect(results.at(-1)?.date).toBe("2026-12-07");
    expect(results.map((result) => result.date)).toEqual(
      results.map((result) => result.date).toSorted(),
    );
  });

  test("a date range keeps only matching results", async () => {
    const results = await server(sampleFiles()).client.getResults({
      from: "2025-12-31",
      to: "2026-12-01",
    });

    expect(new Set(results.map((result) => result.date))).toEqual(
      new Set(["2025-12-31", "2026-12-01"]),
    );
  });

  test("a date range fetches only the years it touches", async () => {
    const { client, requests } = server(sampleFiles());

    await client.getResults({ from: "2026-12-03" });

    expect(requests).toEqual(["/base/data/manifest.json", "/base/data/game-results-2026.json"]);
  });

  test("a week across New Year reads both years' files", async () => {
    const { client, requests } = server(sampleFiles());

    const results = await client.getResults({ from: "2025-12-29", to: "2026-01-04" });
    const days = await client.getChatDays({ from: "2025-12-29", to: "2026-01-04" });

    expect(new Set(results.map((result) => result.date.slice(0, 4)))).toEqual(new Set(["2025"]));
    expect(days.map((day) => day.date).every((date) => date >= "2025-12-29" && date <= "2026-01-04")).toBe(true);
    expect(requests.toSorted()).toEqual([
      "/base/data/chat-stats-2025.json",
      "/base/data/chat-stats-2026.json",
      "/base/data/game-results-2025.json",
      "/base/data/game-results-2026.json",
      "/base/data/manifest.json",
    ]);
  });

  test("chat days, oldest first, across years and by range", async () => {
    const { client } = server(sampleFiles());

    const all = await client.getChatDays();
    const december = await client.getChatDays({ from: "2026-12-07" });

    expect(all[0]?.date).toBe("2025-12-30");
    expect(all.at(-1)?.date).toBe("2026-12-08");
    expect(new Set(december.map((day) => day.date))).toEqual(new Set(["2026-12-07", "2026-12-08"]));
  });
});

describe("caching", () => {
  test("every file is checked with the server, past the browser's cache", async () => {
    const { client, caches } = server(sampleFiles());

    await Promise.all([client.getManifest(), client.getResults()]);

    expect(caches.length).toBeGreaterThan(1);
    expect(new Set(caches)).toEqual(new Set(["no-cache"]));
  });

  test("each file is fetched once, however often it is asked for", async () => {
    const { client, requests } = server(sampleFiles());

    await Promise.all([client.getManifest(), client.getManifest(), client.getResults()]);
    await client.getResults({ from: "2026-01-01" });
    await client.getManifest();

    expect(requests.toSorted()).toEqual([
      "/base/data/game-results-2025.json",
      "/base/data/game-results-2026.json",
      "/base/data/manifest.json",
    ]);
  });

  test("a failure is not remembered", async () => {
    const files: Record<string, unknown> = {};
    const { client, requests } = server(files);

    expect((await failure(client.getManifest())).kind).toBe("missing");
    files["manifest.json"] = sample("manifest.json");

    await expect(client.getManifest()).resolves.toMatchObject({ schemaVersion: SCHEMA_VERSION });
    expect(requests).toHaveLength(2);
  });
});

describe("schema version mismatch", () => {
  test("newer data says to reload", async () => {
    const error = await failure(
      server({ "manifest.json": { schemaVersion: SCHEMA_VERSION + 1, shiny: true } }).client.getManifest(),
    );

    expect(error.kind).toBe("version");
    expect(error.message).toBe(
      "The site and its data are out of step: this page reads data format 1, and the published " +
        "data is format 2. The site was updated after this page loaded. Reload to get the new version.",
    );
  });

  test("older data says it needs publishing again", async () => {
    const error = await failure(
      server({ "manifest.json": { schemaVersion: 0 } }).client.getManifest(),
    );

    expect(error.kind).toBe("version");
    expect(error.message).toContain("the published data is format 0");
    expect(error.message).toContain("needs to be published again");
  });

  test("a results file in another format is caught too", async () => {
    const files = { ...sampleFiles(), "game-results-2026.json": { schemaVersion: 2, results: [] } };
    const error = await failure(server(files).client.getResults());

    expect(error).toMatchObject({ kind: "version", file: "game-results-2026.json" });
  });

  test("a file with no version at all", async () => {
    const error = await failure(server({ "manifest.json": [1, 2, 3] }).client.getManifest());

    expect(error.kind).toBe("version");
    expect(error.message).toContain("format unknown");
  });
});

describe("file identity", () => {
  test("a yearly file holding another year is rejected", async () => {
    const files = { ...sampleFiles(), "game-results-2025.json": { ...Object(sample("game-results-2025.json")), year: 2024, results: [] } };
    const error = await failure(server(files).client.getResults());

    expect(error).toMatchObject({ kind: "invalid", file: "game-results-2025.json" });
    expect(error.message).toBe("The data file game-results-2025.json holds 2024, not 2025.");
  });

  test("a chat stats file served under a results name is rejected", async () => {
    const files = { ...sampleFiles(), "game-results-2026.json": sample("chat-stats-2026.json") };

    expect((await failure(server(files).client.getResults())).kind).toBe("invalid");
  });
});

describe("other failures", () => {
  test("no manifest means nothing is published yet", async () => {
    expect(await failure(server({}).client.getManifest())).toMatchObject({
      kind: "missing",
      file: "manifest.json",
    });
  });

  test("a field the schema does not list is rejected, and the message says where", async () => {
    const manifest = structuredClone(sample("manifest.json"));
    Object.assign(Object(manifest).players[0], { phone: "x" });
    const error = await failure(server({ "manifest.json": manifest }).client.getManifest());

    expect(error.kind).toBe("invalid");
    expect(error.message).toContain("manifest.json is not in the expected shape at players.0");
  });

  test("a file that is not JSON", async () => {
    const error = await failure(
      server({ "manifest.json": new Response("<html>oops</html>") }).client.getManifest(),
    );

    expect(error).toMatchObject({ kind: "invalid", message: "The data file manifest.json is not valid JSON." });
  });

  test("a server error", async () => {
    const error = await failure(
      server({ "manifest.json": new Response("", { status: 503 }) }).client.getManifest(),
    );

    expect(error.kind).toBe("network");
    expect(error.message).toContain("answered 503");
  });

  test("no connection", async () => {
    const client = createDataClient({
      baseUrl: "/base/data",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await failure(client.getManifest())).toMatchObject({
      kind: "network",
      message: "Could not reach the data. Check your connection and reload.",
    });
  });
});
