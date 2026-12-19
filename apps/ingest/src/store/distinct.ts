/**
 * The store's messages as the group sent them, each once.
 *
 * The store keeps what every export said, keyed on the sender as each phone spelled it.
 * Two exports can then hold the same message twice: once per spelling of a contact saved
 * differently on a new phone, or once before and once after the sender edited it. Both
 * would count twice in results and chat. Players come from the aliases, which change
 * after an import, so this runs at build time rather than in the store.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { compareText } from "@cheap-pop/core";
import type { StoredMessage } from "./store";

/** What WhatsApp adds to the end of an edited message. */
const EDITED = / ?<This message was edited>$/u;

/**
 * Each message once: same minute, player, kind and text (the edited marker removed) is
 * the same message. Its count is the most any one export saw, so real repeats within a
 * minute stay. An unedited message is dropped when an import that came after it has an
 * edited one from the same player in the same minute: that export would hold the
 * original too if it were still unedited, so the newest text wins.
 *
 * @param playerOf - The player a sender is; a sender with none stands for itself.
 * @returns The messages oldest first, each with the newest row's id and sender.
 */
export function distinctMessages(
  messages: readonly StoredMessage[],
  playerOf: (sender: string) => string | undefined,
): StoredMessage[] {
  const player = (message: StoredMessage) => playerOf(message.sender) ?? `sender:${message.sender}`;

  const same = new Map<string, { message: StoredMessage; edited: boolean }>();
  for (const stored of messages) {
    const text = stored.text.replace(EDITED, "");
    const edited = text !== stored.text;
    const key = JSON.stringify([stored.tsUtc, player(stored), stored.kind, text]);
    const kept = same.get(key);
    if (!kept) {
      same.set(key, { message: { ...stored, text }, edited });
      continue;
    }
    const newer = stored.id > kept.message.id ? stored : kept.message;
    kept.message = {
      ...newer,
      text,
      occurrences: Math.max(kept.message.occurrences, stored.occurrences),
      firstImportId: Math.min(kept.message.firstImportId, stored.firstImportId),
      lastImportId: Math.max(kept.message.lastImportId, stored.lastImportId),
    };
    kept.edited ||= edited;
  }

  const byMinute = Map.groupBy(same.values(), ({ message }) =>
    JSON.stringify([message.tsUtc, player(message), message.kind]),
  );
  return [...byMinute.values()]
    .flatMap((minute) => {
      const edits = minute.filter(({ edited }) => edited);
      return minute.filter(
        ({ message, edited }) =>
          edited || !edits.some(({ message: edit }) => message.lastImportId < edit.firstImportId),
      );
    })
    .map(({ message }) => message)
    .toSorted((a, b) => compareText(a.tsUtc, b.tsUtc) || a.id - b.id);
}
