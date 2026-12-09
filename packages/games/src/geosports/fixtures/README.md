# GeoSports fixtures

One message per file. The GeoSports lines (header, score, rounds, domain) are real shares from the group chat, with nothing that identifies who posted them. Comment text is invented. The GeoHistory and GeoScreen shares are there only to check that they are ignored.

| File                           | Case                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------- |
| `plain.txt`                    | The usual four lines                                                          |
| `full-month.txt`               | Month written in full; mostly 🏆 rounds; the highest score seen               |
| `single-digit-day.txt`         | One-digit day                                                                 |
| `lowest-score.txt`             | The lowest score seen, a botch                                                |
| `no-domain-comment.txt`        | Domain line replaced by a comment, which must not be part of the share        |
| `no-domain-then-next-game.txt` | No domain, then another GeoGame                                               |
| `no-rounds.txt`                | Rounds line replaced by text: score only                                      |
| `family-bundle.txt`            | All three GeoGames in one message with a comment                              |
| `not-a-share.txt`              | Chat that mentions the game and a score: no share                             |
| `unnormalized.txt`             | CRLF line ends and trailing spaces, as the parser sees them after normalizing |
