# GeoScreen fixtures

One message per file. The GeoScreen lines (header, score, rounds, domain) are real shares from the group chat, with nothing that identifies who posted them. Comment text is invented. The GeoHistory share is real and is there only to check that it is ignored.

| File                     | Case                                                                    |
| ------------------------ | ----------------------------------------------------------------------- |
| `plain.txt`              | The usual four lines; one-digit day                                     |
| `lowest-score.txt`       | The lowest score seen, above the botch line                             |
| `highest-score.txt`      | The highest score seen: four 🎬 rounds                                  |
| `other-theme-rounds.txt` | The one share whose rounds carry GeoHistory's 📜: score only, no rounds |
| `no-domain-comment.txt`  | Domain line replaced by a comment, which must not be part of the share  |
| `after-geohistory.txt`   | Follows a GeoHistory share with no blank line between                   |
