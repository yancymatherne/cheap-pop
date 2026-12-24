/**
 * The data client: the only place the app reads published data.
 *
 * It fetches `data/*.json` at runtime, checks each file against the shared schema and
 * remembers what it has fetched for as long as the page stays open. Nothing here runs
 * at build time, so new data never needs a rebuild. A real backend later would change
 * only this file.
 *
 * @see docs/research/04-architecture-and-stack.md
 */
import type { ChatDay, IsoDate, Result } from "@cheap-pop/core";
import {
  MANIFEST_FILE,
  SCHEMA_VERSION,
  chatStatsFileName,
  chatStatsFileSchema,
  gameResultsFileName,
  gameResultsFileSchema,
  manifestSchema,
  type Manifest,
} from "@cheap-pop/schema";

/**
 * Why data could not be loaded.
 *
 * - `missing`: the file is not there. For the manifest, nothing has been published yet.
 * - `network`: the request failed or the server answered with an error.
 * - `version`: the data is in a format this version of the site does not read.
 * - `invalid`: the file is not in the shape the schema describes.
 * - `failed`: the data loaded, but working out the stats from it failed: a bug in the site.
 */
export type DataErrorKind = "missing" | "network" | "version" | "invalid" | "failed";

/** A failure to load data, with a message that can be shown to a visitor as it is. */
export class DataError extends Error {
  override name = "DataError";
  readonly kind: DataErrorKind;
  /** The file that failed, relative to the data folder. */
  readonly file: string;

  constructor(kind: DataErrorKind, file: string, message: string, options?: ErrorOptions) {
    super(message, options);
    this.kind = kind;
    this.file = file;
  }
}

/** The shape every schema used here shares: parse or report problems. */
interface Parser<T> {
  safeParse(
    value: unknown,
  ):
    | { success: true; data: T }
    | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } };
}

export interface DataClientOptions {
  /** Where the data folder is served, without a trailing slash. */
  baseUrl: string;
  /** The fetch to use; defaults to the browser's. */
  fetch?: typeof fetch;
}

/** A range of puzzle dates (for results) or days (for chat stats). Both ends included. */
export interface DateRange {
  /** First puzzle date to include. */
  from?: IsoDate;
  /** Last puzzle date to include. */
  to?: IsoDate;
}

export interface DataClient {
  /** The players, the games and which yearly files exist. */
  getManifest(): Promise<Manifest>;
  /** Results by puzzle date, oldest first. Fetches only the years the range touches. */
  getResults(query?: DateRange): Promise<Result[]>;
  /** Chat activity per player per day, oldest first. Fetches only the years the range touches. */
  getChatDays(query?: DateRange): Promise<ChatDay[]>;
}

/** The years in `years` that a date range touches, oldest first. */
function yearsIn(years: number[], range: DateRange): number[] {
  const from = range.from ? Number(range.from.slice(0, 4)) : -Infinity;
  const to = range.to ? Number(range.to.slice(0, 4)) : Infinity;
  return years.filter((year) => year >= from && year <= to).toSorted((a, b) => a - b);
}

function inRange(date: IsoDate, range: DateRange): boolean {
  return (!range.from || date >= range.from) && (!range.to || date <= range.to);
}

function versionMessage(found: unknown): string {
  const hint =
    typeof found === "number" && found > SCHEMA_VERSION
      ? "The site was updated after this page loaded. Reload to get the new version."
      : "The data needs to be published again in the current format.";
  return (
    `The site and its data are out of step: this page reads data format ${SCHEMA_VERSION}, ` +
    `and the published data is format ${typeof found === "number" ? found : "unknown"}. ${hint}`
  );
}

function hasVersion(value: unknown): value is { schemaVersion: unknown } {
  return typeof value === "object" && value !== null && "schemaVersion" in value;
}

/**
 * Makes a data client.
 *
 * Each file is fetched once and kept in memory until the page is closed. A failed
 * fetch is not kept, so a retry asks again. The browser asks the server whether its copy is
 * current, even within Pages' 10-minute cache, so a page never pairs a new manifest with old
 * results; an unchanged file costs a 304.
 */
export function createDataClient(options: DataClientOptions): DataClient {
  const cache = new Map<string, Promise<unknown>>();

  async function load<T>(file: string, schema: Parser<T>): Promise<T> {
    const doFetch = options.fetch ?? fetch;
    let response: Response;
    try {
      response = await doFetch(`${options.baseUrl}/${file}`, { cache: "no-cache" });
    } catch {
      throw new DataError(
        "network",
        file,
        "Could not reach the data. Check your connection and reload.",
      );
    }
    if (response.status === 404) {
      throw new DataError("missing", file, `The data file ${file} has not been published.`);
    }
    if (!response.ok) {
      throw new DataError(
        "network",
        file,
        `Could not load the data (${file} answered ${response.status}). Try reloading.`,
      );
    }

    let json: unknown;
    try {
      json = await response.json();
    } catch {
      throw new DataError("invalid", file, `The data file ${file} is not valid JSON.`);
    }

    // Checked before the full schema, so a format change reads as one clear message
    // and not as a list of fields that moved.
    if (!hasVersion(json) || json.schemaVersion !== SCHEMA_VERSION) {
      throw new DataError("version", file, versionMessage(hasVersion(json) && json.schemaVersion));
    }

    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const where = first && first.path.length > 0 ? ` at ${first.path.join(".")}` : "";
      throw new DataError(
        "invalid",
        file,
        `The data file ${file} is not in the expected shape${where}: ${first?.message ?? "unknown problem"}.`,
      );
    }
    return parsed.data;
  }

  function cached<T>(file: string, schema: Parser<T>): Promise<T> {
    const existing = cache.get(file);
    // The cache holds what `load` returned for this file, which this schema produced.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    if (existing) return existing as Promise<T>;
    const pending = load(file, schema);
    cache.set(file, pending);
    pending.catch(() => cache.delete(file));
    return pending;
  }

  const getManifest = () => cached(MANIFEST_FILE, manifestSchema);

  /** A yearly file, checked to hold the year its name says. */
  async function yearly<T extends { year: number }>(
    file: string,
    year: number,
    schema: Parser<T>,
  ): Promise<T> {
    const data = await cached(file, schema);
    if (data.year !== year) {
      throw new DataError("invalid", file, `The data file ${file} holds ${data.year}, not ${year}.`);
    }
    return data;
  }

  return {
    getManifest,
    async getResults(query = {}) {
      const manifest = await getManifest();
      const files = await Promise.all(
        yearsIn(manifest.gameResultYears, query).map((year) =>
          yearly(gameResultsFileName(year), year, gameResultsFileSchema),
        ),
      );
      return files
        .flatMap((file) => file.results)
        .filter((result) => inRange(result.date, query))
        .toSorted((a, b) => a.date.localeCompare(b.date));
    },
    async getChatDays(query = {}) {
      const manifest = await getManifest();
      const files = await Promise.all(
        yearsIn(manifest.chatStatsYears, query).map((year) =>
          yearly(chatStatsFileName(year), year, chatStatsFileSchema),
        ),
      );
      return files
        .flatMap((file) => file.days)
        .filter((day) => inRange(day.date, query))
        .toSorted((a, b) => a.date.localeCompare(b.date));
    },
  };
}

/**
 * The client the app uses. The data folder sits beside the site, under the same base
 * path (`/cheap-pop/data` on GitHub Pages and in local development).
 */
export const api: DataClient = createDataClient({
  baseUrl: `${process.env["NEXT_PUBLIC_BASE_PATH"] ?? ""}/data`,
});
