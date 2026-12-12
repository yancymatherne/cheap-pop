# MapTap fixtures

One message per file. The MapTap lines (header, rounds, final score) are real shares from the group chat, with nothing that identifies who posted them. Comment text is invented. `old-format.txt` is the older format without round emoji, from an example on the web. The GeoHistory share is real and is there only to check where the MapTap share starts.

| File                             | Case                                                            |
| -------------------------------- | --------------------------------------------------------------- |
| `plain.txt`                      | A typical share                                                 |
| `highest-score.txt`              | The highest score seen (991), then a comment                    |
| `lowest-score.txt`               | The lowest score seen (559): a botch                            |
| `no-final.txt`                   | No final score line: the score is worked out from the rounds    |
| `no-final-comment-next-line.txt` | No final score line, a comment where it would be                |
| `comment-same-line.txt`          | A comment on the final score line                               |
| `two-shares.txt`                 | Two days' shares in one message                                 |
| `old-format.txt`                 | Rounds without emoji                                            |
| `after-geohistory.txt`           | A GeoHistory share first, as most MapTap posts in the chat have |
| `not-a-share.txt`                | Chat about the game: no share                                   |
