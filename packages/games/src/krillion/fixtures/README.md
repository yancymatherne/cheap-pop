# Krillion fixtures

One message per file. The Krillion lines (header, total, tier emoji) are real shares from the group chat, with nothing that identifies who posted them. Comment text is invented. `no-tiers.txt` is a real share with its emoji line left out.

| File                                | Case                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------ |
| `plain.txt`                         | A typical share, with 🏮 (85)                                                              |
| `highest-score.txt`                 | The highest total seen (415), then a comment                                               |
| `lowest-no-blank-comment-under.txt` | The lowest total seen (120): a botch. No blank line before the emoji, a comment under them |
| `no-answer.txt`                     | ⬛, a prompt with no answer (0)                                                            |
| `clown.txt`                         | 🤡, seen once (15)                                                                         |
| `after-comment.txt`                 | A comment, then the share                                                                  |
| `no-tiers.txt`                      | Header and total only                                                                      |
| `not-a-share.txt`                   | Chat about the game: no share                                                              |
