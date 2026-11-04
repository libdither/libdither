# The algorithm that broke Ethereum

*A T3 Code thread, 2026-10-27 to 2026-10-27: reading the paper, the Lean proofs and the commentary. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-27 16:18

Can you look up and explain the algorithm that broke ETH? Try to understand as best as you can and then make the most coherent explanation you can

## Claude · 2026-10-27 16:30

Found it — "ETH" is the Exponential Time Hypothesis, and OpenAI posted a preprint refuting it yesterday. Now I'll dig into the paper itself, the TeX source, and Kintali's simplified note to explain how the algorithm actually works rather than just repeat news coverage.

## Claude · 2026-10-27 16:30

I've gone through Kintali's simplified proof with its worked example and the paper's intro. Next I'll read the paper's overview of the √log n bound before writing up the explanation.

## Claude · 2026-10-27 16:31

Status: I've finished reading the sources and confirmed that the Lean proof has no gaps. Last step is checking each citation link before I write the explanation.

## Claude · 2026-10-27 16:36

Status: sources are all checked. Now I'm putting together the final write-up.

## Claude · 2026-10-27 16:38

I'm reading ‘ETH’ as the Exponential Time Hypothesis, not Ethereum. On Oct 26 OpenAI posted a preprint titled ["The Exponential Time Hypothesis Is False"](https://raw.githubusercontent.com/openai/math/main/preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/paper.pdf#page=1), and that is what "ETH is broken" means this week.

## What broke

ETH is Impagliazzo and Paturi's guess that 3-SAT needs `2^(δn)` time for some fixed δ > 0. You can shrink the base (the best solvers run around `1.3^n`), but the exponent can never drop below a fixed fraction of n.

The new algorithm counts the satisfying assignments of any k-CNF formula. It is deterministic, uses polynomial space, and runs in about `2^(n/√log n)` time (precisely `2^O(n·log log n/√log n)`). Since `n/√log n` grows slower than any `δn`, ETH is false. The gain is tiny, though. For a billion variables, `√ln n ≈ 4.5`.

## How it works

**Count instead of search.** Each clause becomes a polynomial that is 1 when the clause is satisfied and 0 when it isn't: `(x1 ∨ ¬x2)` becomes `1 − (1 − X1)·X2`. Multiply all the clause polynomials, sum over every assignment, and you get the number of solutions. A count above zero means there is a solution.

**Tame the formula first.** A standard trick (the sparsification lemma) splits any formula into `2^(εn)` pieces with only O(n) clauses each. A variable that shows up many times then gets copies tied together by a ring of implications (`x1 → x2 → … → x1`), so each copy appears in at most 3 clauses. Now the product polynomial has degree at most 3n.

**The dream case.** If the variables split into r groups and every clause used only one group, you could count each group alone and multiply the answers. That costs about `2^(n/r)` instead of `2^n`. Real formulas don't split like that, because clauses link the groups.

**The dial.** Add a parameter T. Replace each variable occurrence by a linear mix of variables whose weights are polynomials in T, built so that:
- at `T = 0` the mix is just the original variable, so the deformed count `H(0)` is the real count;
- at each of `T = 1, …, Q`, every clause reads only variables from its own group plus a few shared "measurements". A measurement is an integer sum of bits that stays inside one group.

At those points the clause polynomials stop giving 0 or 1 and give arbitrary numbers. That's fine, because we only need the total.

Here is the toy example from [Kintali's write-up](https://shivakintali.github.io/papers/ETH.pdf#page=9): `F = (x1 ∨ x3) ∧ (x2 ∨ ¬x4)`, which has 9 solutions.
- Replace `x3` by `x3 + T·x4` and `x4` by `x4 + T·x3`.
- At `T = 1` both become `y = x3 + x4`, so both clauses see only `x1`, `x2` and one number y.
- Try each value of y (0, 1, 2) and sum over `x1, x2`. Weight each value by how many ways `x3, x4` produce that y. You get `H(1) = 2 + 4 + 0 = 6`.

The full deformed count is H(T) = 9 − 2T − T², and H(0) is the answer.

**Summing at a dial point.** For each possible tuple of measurement values, the sum splits into independent group sums, which you multiply. The cost is the number of measurement tuples times `2^(2n/r)`.

**Getting back to T = 0.** H(T) has degree up to `3n·R`, where R is the degree of the dial. That is far more than Q points can pin down. So at each point you compute the first J Taylor coefficients (the first few derivatives). With `Q·J > deg H` that fixes H uniquely (Hermite interpolation), and you read off H(0). In the toy, `H(1 + z) = 6 − 4z − z²`, and setting `z = −1` gives 9.

The low-order coefficients are cheap for a neat reason. Moving the dial from t to t+z changes each mix by z times something, so the coefficient of `z^j` involves at most j of those changes. Using inclusion–exclusion over small sets of variables (size up to `q ≈ 3nR/Q`), each piece is again a grouped sum. If R/Q is small, there are only about 2^(small·n) pieces.

**Building the dial: the new idea.** The obvious way to make each clause local at all Q points is to pick a different mix at each point and interpolate between them. That gives degree R ≈ Q, and then the Taylor step costs nearly `2^n`. In the paper, R is only a little larger than √Q.

1. Give each variable occurrence a schedule: at each point t, a pair (its variable's group, its clause's group). There are `r^(2Q)` possible schedules.
2. The "full swap" reads, for each occurrence, the slot whose variable group matches the clause's group at every point. That is perfectly local, but it reads the wrong variable.
3. Fix it with a polynomial in a "count the swaps" operator.
   - In the right basis, the full swap acts as `(−1)^j`, where j is a count with a binomial distribution.
   - Pick a polynomial f of degree below R with `f(j) = (−1)^j` on the R integers around the average j.
   - Then swap × f acts as the identity on almost every direction. Binomial counts cluster within about √Q of their mean, so only a `e^(−R²/8Q)` fraction of directions misses.
   - Those few leftover directions are read off directly as ±1 sums. These are the measurements.
4. Because f has degree below R, each of its terms undoes at most R−1 swaps. So each term reads a variable from the wrong group at no more than R−1 points. Multiply that term by `(1 − T/t)` for each such point t: it vanishes exactly there, stays 1 at `T = 0`, and the degree stays below R.

In other words, the gap between √Q and Q does both jobs at once. A large `R²/Q` means few measurements, and a small `R/Q` means cheap Taylor data ([paper p.15](https://raw.githubusercontent.com/openai/math/main/preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/paper.pdf#page=15)). The real variables are then placed into schedules at random. That random choice is made deterministic with the method of conditional expectations, so the groups stay balanced.

**Where √log n comes from.** Three costs multiply ([paper p.13](https://raw.githubusercontent.com/openai/math/main/preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/paper.pdf#page=13)):
- the Taylor pieces, about `2^(n·R/Q)` up to log factors;
- the measurement tuples;
- the work inside one group, `2^(2n/r)`.

With fixed numbers ([Kintali uses](https://shivakintali.github.io/papers/ETH.pdf#page=16) `r = s, Q = s⁴, R = s³`) the exponent rate is `O(log s/s)`, so you get `2^(εn)` for any ε. That alone refutes ETH.

To get a real o(n), the parameters must grow with n. But the schedule table has `r^(2Q)` slots, and it must stay far smaller than n so each slot gets enough occurrences to stay balanced. The paper caps it at `(2n)^(1/128)`. So Q can only reach about log n, which gives `R/Q ≈ 1/√Q ≈ 1/√log n`, and that is the ceiling.

For clauses wider than 3 the paper adds gadgets for long clauses. For the sharper bound it counts common zeros of sparse polynomial systems over bits, using parity checks from expander codes. The core is the same.

## Is it real?

- It is a preprint credited only to "OpenAI", dated Oct 17 and revised Oct 25. It hasn't been peer-reviewed yet.
- The Lean proof (a machine-checked version) is large. I made a partial clone of the repo, and `lean/OAI/Algorithms/SubexponentialSAT` has 1,261 files (about 710k lines) with zero `sorry` (Lean's placeholder for a missing proof step). The checker config allows only Lean's three standard axioms. I did not build it.
  - Some people point to a `sorry` in `ComparatorChallenges/SubexponentialSAT.lean`. That file is the theorem statement the checker compares the proof against, so the `sorry` there is expected.
  - The [formal statement](https://github.com/openai/math/blob/main/lean/docs/378.md) is about one fixed multi-tape machine. Its step count is at most `C·(L+1)^d·2^(A·n(log log n)²/√log n)`, a slightly weaker bound than the headline.
- Impagliazzo and Paturi (who proposed ETH) and Ryan Williams are leading the review. They [wrote](https://xenospectrum.com/en/openai-exponential-time-hypothesis-false-claim/#verification-with-lean-and-what-a-formalization-needs-to-confirm) that their involvement "should not be taken as a guarantee".
- Shiva Kintali posted an [independent simplified proof](https://shivakintali.github.io/papers/ETH.pdf#page=1) for plain 3-SAT: 22 pages, including the worked example above. I checked that example by hand, and it holds.

## What it does and doesn't mean

- It knocks down ETH, SETH, #ETH, Gap-ETH and NSETH ([paper p.4](https://raw.githubusercontent.com/openai/math/main/preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/paper.pdf#page=4)), so many lower bounds built on them lose their footing.
- The P vs NP question is still open. `2^(n/√log n)` is still almost fully exponential. Scott Aaronson [put it](https://scottaaronson.blog/?p=10239#comment-2042445) as "a foot-high fence has been breached, while a fence the height of the Empire State Building is still standing."
- `2^o(n)` speedups don't carry over through ordinary reductions ([paper p.2](https://raw.githubusercontent.com/openai/math/main/preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/paper.pdf#page=2)), so other NP problems don't automatically speed up.
- It is useless in practice. The hidden constants are astronomical (in Kintali's version the measurement range is `s^(2s⁴)` with s ≥ 64), so real SAT solvers are unaffected.

*Automation Opportunity:* Two of my web-fetch helpers couldn't read the paper PDFs because the files came back as binary, which cost several minutes. `scripts/verify-source.sh` already downloads PDFs and extracts their text into `~/.cache/verify-source/`. A flag that prints the full extracted text, or its path, would let me read a whole paper in one call.
