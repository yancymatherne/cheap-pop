/**
 * `aliases.yaml`: who is who.
 *
 * The file maps each sender in the chat (a phone number or a contact name) to a
 * player, and holds the player's public name. It lives outside the repo, beside the
 * message store, because it is the one place real senders and public identities meet.
 *
 * Players are identified by a permanent random ID. Senders nobody has named get a
 * random stand-in name, written back to the file so it stays the same on every run.
 * Two senders are only ever the same player because someone edited the file to say so.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { randomInt } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { playerIdSchema, slugSchema, timeZoneSchema } from "@cheap-pop/schema";
import { Document, isMap, parseDocument } from "yaml";
import { z } from "zod";
import { cleanText } from "../export/read";
import { resolveAliasesPath } from "../store/path";
import { NAME_COUNT, randomName, slugOf, type RandomInt } from "./names";

/** Thrown when `aliases.yaml` cannot be used as it is. The message says what to fix. */
export class AliasesError extends Error {
  override name = "AliasesError";
}

/** The most slugs a player can have, as the manifest's schema allows. */
const MAX_SLUGS = 20;

const locationSchema = z.strictObject({
  city: z.string().min(1).max(60).optional(),
  tz: timeZoneSchema,
  /** How much of the location may be published. */
  precision: z.enum(["city", "none"]).default("none"),
});

const playerSchema = z.strictObject({
  /** The public display name. */
  name: z.string().min(1).max(40),
  /** Link-facing slugs: the current one first, then past ones. */
  slugs: z.array(slugSchema).min(1).max(MAX_SLUGS),
  /** Avatar initials; worked out from the name when absent. */
  initials: z.string().min(1).max(3).optional(),
  /** Phone numbers and contact names this player has posted as. */
  senders: z.array(z.string().min(1).max(80)).default([]),
  location: locationSchema.optional(),
});

const fileSchema = z.strictObject({
  players: z.record(playerIdSchema, playerSchema).nullish(),
});

/** One player as described in `aliases.yaml`. */
export interface AliasPlayer {
  id: string;
  name: string;
  slugs: string[];
  initials?: string;
  senders: string[];
  location?: { city?: string; tz: string; precision: "city" | "none" };
}

/**
 * The form of a sender used for matching.
 *
 * The same person can look different between phones: a number may be written
 * `+1 (555) 010-1234` or `+1 555 010 1234`, and a contact name may differ in case or
 * spacing. Numbers are reduced to their digits; names are lower-cased with single
 * spaces. A leading `~` (WhatsApp's mark for a self-chosen profile name) is dropped.
 */
export function senderKey(sender: string): string {
  const cleaned = cleanText(sender).replace(/^~\s*/, "").replace(/\s+/g, " ");
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length >= 7 && /^[+\d][\d\s().‑-]*$/.test(cleaned)) return `+${digits}`;
  return cleaned.toLowerCase();
}

function randomId(random: RandomInt): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "p_";
  for (let index = 0; index < 6; index += 1) id += alphabet[random(alphabet.length)] ?? "a";
  return id;
}

/** The contents of `aliases.yaml`, checked, with lookups. Open one with {@link loadAliases}. */
export class Aliases {
  readonly path: string;
  readonly #document: Document;
  readonly #players = new Map<string, AliasPlayer>();
  readonly #bySender = new Map<string, string>();
  #changed = false;

  /** @internal Use {@link loadAliases}. */
  constructor(path: string, document: Document) {
    this.path = path;
    this.#document = document;

    if (document.errors.length > 0) {
      throw new AliasesError(
        `${path} is not valid YAML: ${document.errors[0]?.message ?? "unknown problem"}`,
      );
    }
    const parsed = fileSchema.safeParse(document.toJS() ?? {});
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new AliasesError(
        `${path} is not in the expected shape at ${issue?.path.join(".") || "the top level"}: ` +
          (issue?.message ?? "unknown problem"),
      );
    }

    for (const [id, entry] of Object.entries(parsed.data.players ?? {})) {
      this.#players.set(id, {
        id,
        name: entry.name,
        slugs: entry.slugs,
        senders: entry.senders,
        ...(entry.initials === undefined ? {} : { initials: entry.initials }),
        ...(entry.location === undefined
          ? {}
          : {
              location: {
                tz: entry.location.tz,
                precision: entry.location.precision,
                ...(entry.location.city === undefined ? {} : { city: entry.location.city }),
              },
            }),
      });
    }
    this.#check();
    this.#followRenames();
  }

  /**
   * Gives a renamed player the slug of their new name: when a player's name no longer makes
   * their first slug, that slug goes first and the old ones follow it as past slugs, so old
   * links keep working. Saved to the file with {@link save}, so the old slug is kept for good.
   *
   * @throws {AliasesError} If the new slug is another player's, or the player would have more
   *   slugs than a manifest holds.
   */
  #followRenames(): void {
    const owner = new Map(
      this.players().flatMap((player) => player.slugs.map((slug) => [slug, player.id])),
    );
    for (const player of this.#players.values()) {
      const slug = slugOf(player.name);
      if (slug === "" || slug === player.slugs[0]) continue;
      const other = owner.get(slug);
      if (other !== undefined && other !== player.id) {
        throw new AliasesError(
          `${this.path}: ${player.id} is now named "${player.name}", whose slug "${slug}" is ` +
            `already ${other}'s. Pick another name, or merge the two players.`,
        );
      }
      const slugs = [slug, ...player.slugs.filter((past) => past !== slug)];
      if (slugs.length > MAX_SLUGS) {
        throw new AliasesError(
          `${this.path}: ${player.id} would have ${slugs.length} slugs after the rename to ` +
            `"${player.name}", more than the ${MAX_SLUGS} a manifest holds. Drop an old one.`,
        );
      }
      player.slugs = slugs;
      owner.set(slug, player.id);
      this.#document.setIn(
        ["players", player.id, "slugs"],
        this.#document.createNode(slugs, { flow: true }),
      );
      this.#changed = true;
    }
  }

  /** Cross-checks that a schema cannot express. */
  #check(): void {
    const slugOwner = new Map<string, string>();
    const nameOwner = new Map<string, string>();

    for (const player of this.#players.values()) {
      for (const sender of player.senders) {
        const key = senderKey(sender);
        const other = this.#bySender.get(key);
        if (other !== undefined && other !== player.id) {
          throw new AliasesError(
            `${this.path}: the sender "${sender}" is listed under two players, ${other} and ` +
              `${player.id}. A sender belongs to one player. To merge two players, move the ` +
              `other's senders and slugs to the one that survives, after its own slugs, and ` +
              `delete the other.`,
          );
        }
        this.#bySender.set(key, player.id);
      }

      for (const slug of player.slugs) {
        const other = slugOwner.get(slug);
        if (other !== undefined && other !== player.id) {
          throw new AliasesError(
            `${this.path}: the slug "${slug}" is used by two players, ${other} and ${player.id}. ` +
              `Slugs must be unique across current and past slugs, since each one is a link.`,
          );
        }
        slugOwner.set(slug, player.id);
      }

      const key = player.name.toLowerCase();
      const other = nameOwner.get(key);
      if (other !== undefined) {
        throw new AliasesError(
          `${this.path}: two players are both named "${player.name}", ${other} and ${player.id}.`,
        );
      }
      nameOwner.set(key, player.id);
    }
  }

  /** Every player in the file. */
  players(): AliasPlayer[] {
    return [...this.#players.values()];
  }

  /** The player a sender posts as, or `undefined` for a sender not in the file. */
  resolve(sender: string): string | undefined {
    return this.#bySender.get(senderKey(sender));
  }

  /**
   * Makes sure every sender has a player, creating one with a random ID and a random
   * stand-in name for each sender not seen before.
   *
   * Never guesses that a new sender is an existing player: that is only ever done by
   * editing the file. Call {@link save} afterwards to keep the new players.
   *
   * @param random - The source of randomness; only tests pass one.
   * @returns The players that were created, in the order their senders were given.
   */
  addUnknownSenders(senders: Iterable<string>, random: RandomInt = randomInt): AliasPlayer[] {
    const added: AliasPlayer[] = [];
    for (const raw of senders) {
      const sender = cleanText(raw);
      if (sender === "" || this.#bySender.has(senderKey(sender))) continue;

      const player = this.#newPlayer(sender, random);
      this.#players.set(player.id, player);
      this.#bySender.set(senderKey(sender), player.id);
      // "players:" with nothing under it reads as null, which cannot be added to.
      if (!isMap(this.#document.get("players"))) {
        this.#document.set("players", this.#document.createNode({}));
      }
      this.#document.setIn(["players", player.id], {
        name: player.name,
        slugs: player.slugs,
        senders: player.senders,
      });
      this.#changed = true;
      added.push(player);
    }
    return added;
  }

  #newPlayer(sender: string, random: RandomInt): AliasPlayer {
    const names = new Set(this.players().map((player) => player.name.toLowerCase()));
    const slugs = new Set(this.players().flatMap((player) => player.slugs));

    let id = randomId(random);
    for (let tries = 0; this.#players.has(id); tries += 1) {
      if (tries > 1000) throw new AliasesError("Could not find an unused player ID.");
      id = randomId(random);
    }

    // Enough tries that, with most names still free, running out means they are gone.
    for (let tries = 0; tries < NAME_COUNT * 20; tries += 1) {
      const name = randomName(random);
      const slug = slugOf(name);
      if (!names.has(name.toLowerCase()) && !slugs.has(slug)) {
        return { id, name, slugs: [slug], senders: [sender] };
      }
    }
    throw new AliasesError(
      `${this.path}: no unused stand-in name is left. Give some players real names to free up more.`,
    );
  }

  /** Whether there are new players or a renamed player's slugs that {@link save} would write. */
  get changed(): boolean {
    return this.#changed;
  }

  /**
   * Writes the file back, keeping its comments and layout. Does nothing if no player
   * was added or renamed. The file is readable only by its owner.
   */
  save(): void {
    if (!this.#changed) return;
    mkdirSync(dirname(this.path), { recursive: true, mode: 0o700 });
    // Written beside the file and moved into place, so a crash cannot leave half a file.
    const temporary = `${this.path}.tmp`;
    writeFileSync(temporary, this.#document.toString({ flowCollectionPadding: false }), {
      mode: 0o600,
    });
    renameSync(temporary, this.path);
    this.#changed = false;
  }
}

/**
 * Reads and checks `aliases.yaml`. A file that does not exist yet is an empty one.
 *
 * @param path - Where the file is; defaults to `~/.cheap-pop/aliases.yaml`.
 * @throws {AliasesError} If the file is malformed, or a sender, slug or name appears
 *   under two players.
 * @throws {StoreLocationError} If the path is inside a git repository.
 */
export function loadAliases(path?: string): Aliases {
  const resolved = resolveAliasesPath(path);
  const text = existsSync(resolved) ? readFileSync(resolved, "utf8") : "";
  const parsed = parseDocument(text);
  // An empty file, or one with only comments, has no content to add players to.
  const document: Document = parsed.contents === null ? new Document({}) : parsed;
  return new Aliases(resolved, document);
}
