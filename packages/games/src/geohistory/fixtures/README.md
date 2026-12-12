# GeoHistory fixtures

One message per file. The GeoHistory lines (header, score, rounds, domain) are real shares from the group chat, with nothing that identifies who posted them. Comment text is invented. The GeoScreen share is real and is there only to check where GeoHistory's share ends.

| File                     | Case                                                                   |
| ------------------------ | ---------------------------------------------------------------------- |
| `plain.txt`              | The usual four lines; one-digit day                                    |
| `full-month.txt`         | Month written in full                                                  |
| `lowest-score.txt`       | The lowest score seen, a botch                                         |
| `highest-score.txt`      | The highest score seen, then a comment                                 |
| `no-rounds.txt`          | Rounds line replaced by text: score only                               |
| `no-domain-comment.txt`  | Domain line replaced by a comment, which must not be part of the share |
| `next-game-no-blank.txt` | GeoScreen straight after, with no blank line between                   |
