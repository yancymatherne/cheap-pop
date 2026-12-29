# catfishing.net fixtures

One message per file. The catfishing.net lines (domain, score line, two rows of answers) are real shares from the group chat, with nothing that identifies who posted them. Comment text is invented. `no-rows.txt` is a real share with its rows left out, and the second share in `not-a-share.txt` is invented.

| File                    | Case                                                                         |
| ----------------------- | ---------------------------------------------------------------------------- |
| `typical.txt`           | 3/10                                                                         |
| `half-right.txt`        | 3.5/10: one 🥚, a half-right answer                                          |
| `holiday.txt`           | 5/10 in the Christmas 2026 emoji: 🎅🏻 right, ❄️ wrong                         |
| `best-then-comment.txt` | The best score seen (7/10), then a blank line and a comment                  |
| `zero.txt`              | 0/10, a botch, with a comment straight after the rows                        |
| `blank-line-first.txt`  | A blank line before the domain, as some shares have                          |
| `comment-on-score.txt`  | A comment on the score line: the share ends there, without the rows          |
| `no-rows.txt`           | Domain and score line only                                                   |
| `not-a-share.txt`       | Chat naming the site with a score not under it, and a score over 10: nothing |
