# The Loop fixtures

One message per file. The Loop lines (header, subject line, circles, link) are real shares from the group chat, with nothing that identifies who posted them, written with the emoji variation selectors an export carries. Comment text is invented. `failed.txt` is the owner's deliberate fail, the only fail sample. The Connections share is real and is there only to check where The Loop share ends.

| File                                  | Case                                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `plain.txt`                           | Right on the second attempt, no link                                                              |
| `first-try-link-same-line.txt`        | Right first time: perfect. The link with the puzzle number on the circles line (the older format) |
| `fifth-try-then-comment.txt`          | Right on the fifth attempt, link on the circles line, then a comment                              |
| `link-next-line.txt`                  | The link on its own line                                                                          |
| `failed.txt`                          | ❌ and five white circles: not solved, a botch                                                    |
| `between-comment-and-connections.txt` | A comment before, a Connections share after                                                       |
| `comment-on-circles-line.txt`         | A comment on the circles line: not read as a share                                                |
| `not-a-share.txt`                     | Chat about the game: no share                                                                     |
