# Export fixtures

Invented chats in the one layout the reader takes: WhatsApp's "Export chat" from an Android phone in US English, `12/5/26, 9:14 AM - Sender: text`. Nothing here comes from a real conversation: the senders are the stand-in names used in the design mockups, and the puzzle shares are the samples from `docs/research/07-game-catalog.md`.

| File                       | What it is                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `android-us.txt`           | A chat from its start, exported in Los Angeles                                                                                                             |
| `android-later.txt`        | The same chat exported later from a replaced phone: it starts part-way through, repeats six messages of the first and adds two newer ones                  |
| `android-renamed.txt`      | The first chat exported again from a third phone: Mel's contact is saved as `Mel Jones`, Dave has edited a message, and one message is newer               |
| `android-reposts.txt`      | A separate chat for the one-result rule: Dave posts a share twice, Priya posts a correction with a different score, and Sam passes on Mel's score in words |
| `android-mixed-layout.txt` | A short chat whose third message has an iPhone timestamp, which ingest must refuse rather than join to the message above                                   |
| `unknown-games.txt`        | A separate chat for the unknown-score report: shares of games with no parser yet, one GeoSports share, and comments that hold numbers                      |

Every timestamp has a narrow no-break space (U+202F) before `AM`/`PM`, which is easy to lose in an editor.
