# Tightrope fixtures

One message per file. The Tightrope lines (title, date, letters, rounds, score, link) are real shares from the group chat, with nothing that identifies who posted them, including the spacing the game writes. Comment text is invented. The GeoHistory share is real and is there only to check where the Tightrope share starts.

| File                     | Case                                                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `perfect.txt`            | Nine ✅: perfect, and the highest score seen                                                                                            |
| `plain.txt`              | Eight ✅ and one 💔                                                                                                                     |
| `lost-with-link.txt`     | Third 💔 on question 8: ⎵ for the question not reached, 🤕, then the link                                                               |
| `lost-on-last.txt`       | Third 💔 on the last question                                                                                                           |
| `zero.txt`               | Three 💔 in a row, score 0                                                                                                              |
| `no-title-no-blanks.txt` | No title line and no blank lines between the parts                                                                                      |
| `no-date.txt`            | Letters, rounds and score only, as some posts are: skipped, since the date is the puzzle (a real share with its title and date removed) |
| `comment-after.txt`      | A comment after the score, which must not be part of the share                                                                          |
| `with-geohistory.txt`    | After another game's share in the same message                                                                                          |
| `not-a-share.txt`        | Chat about the game and a score: no share                                                                                               |
