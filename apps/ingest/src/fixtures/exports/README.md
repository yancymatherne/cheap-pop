# Export fixtures

Invented chats in the layouts WhatsApp's "Export chat" produces. Nothing here comes from a real conversation: the senders are the stand-in names used in the design mockups, and the puzzle shares are the samples from `docs/research/07-game-catalog.md`.

| File             | Phone                            | Layout                                                                                   |
| ---------------- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| `android-us.txt` | Android, US English, Los Angeles | `12/5/26, 9:14 AM - Sender: text`                                                        |
| `ios-uk.txt`     | iPhone, UK English, London       | `[05/12/2026, 17:14:32] Sender: text`, with CRLF line ends and invisible direction marks |

Both are exports of the same chat. The iPhone one starts part-way through, overlaps the first and continues past it, the way an export does after a phone is replaced.

`unknown-games.txt` (Android layout) is a separate chat for the unknown-score report: shares of games that have no parser yet (Connections, MapTap, Tightrope and Revealed, from the catalog samples), one GeoSports share, and comments that hold numbers.

The files contain characters that are easy to lose in an editor: a narrow no-break space before `AM`/`PM` in the Android file, and left-to-right marks in the iPhone one.
