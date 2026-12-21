/**
 * `compute`, remembering its answer for each results array it is given.
 *
 * Badges, records and pages that need the same view of one set of results (each day's
 * standings, the title history) then build it once, while each still asks for it on its own:
 * none knows about another. The array is the key, so new or filtered results are a new
 * array and get their own answer, and an answer is dropped with its array. Answers are shared,
 * so callers must never change them. An answer of `undefined` is worked out again each time.
 */
export function perResults<T, R>(compute: (results: readonly T[]) => R) {
  const answers = new WeakMap<readonly T[], R>();
  return (results: readonly T[]): R => {
    let answer = answers.get(results);
    if (answer === undefined) {
      answer = compute(results);
      answers.set(results, answer);
    }
    return answer;
  };
}
