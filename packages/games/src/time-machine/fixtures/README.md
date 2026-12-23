# Time Machine fixtures

One message per file. The Time Machine lines (header, score line, guess rows, link) are real shares from the group chat, with nothing that identifies who posted them. Comment text is invented. The GeoSports share before it in `after-another-game.txt` is invented, in the form of the real ones. `fail.txt` is invented: no one has failed yet, and its `X/6` is a guess at the format.

| File                     | Case                                                                    |
| ------------------------ | ----------------------------------------------------------------------- |
| `typical.txt`            | 4/6, a blank line before the rows and before the link                   |
| `no-blank-line.txt`      | 2/6, rows straight after the score line, then a comment                 |
| `first-guess.txt`        | 1/6, perfect, then a blank line and a comment                           |
| `after-another-game.txt` | After a GeoSports share in the same message, as Box Score shares come   |
| `fail.txt`               | `X/6`, six wrong guesses: a fail (invented)                             |
| `not-a-share.txt`        | Chat naming the game with the header mid-line, and a score over 6: none |
