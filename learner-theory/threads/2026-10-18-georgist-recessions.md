# Are recessions land speculation?

*A T3 Code thread, 2026-10-18 to 2026-10-20: a literature review and data analysis of the Georgist claim. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-18 19:08

Can you do a comprehensive literature review + rigorous mathematical modeling to answer the question of whether georgist theory around what causes recessions is true or not? I.e. that recessions are mostly caused by speculation on land-type assets, and that the damage of a recession can be said to be proportional to how much speculation there was on land-type (monopolizable) assets. Do a comprehensive analysis of as many recessions you can find in as many countries as possible, re-analyzing data where you can find it, doing bayesian analyses between various potential causes, as well as investigate georgist theory (in addition to all the other theories) to make sure you understand it. Be creative, investigate as deeply as possible, and continue until you are confident you have exhausted all avenues of invesigation. If you need additional resources (api keys, higher limits on things, query me while subagents are running in background)

## User · 2026-10-18 19:09

my annas archive key is [secret] if you need it

## Claude · 2026-10-18 19:10

Setting up the topic folder and analysis environment now; next I'll check the Anna's Archive tool and data sources before launching the research workflow.

## Claude · 2026-10-18 19:12

The JST data and BIS endpoints are reachable. I'll download the core JST data now and then set up the Anna's Archive wrapper.

## Claude · 2026-10-18 19:13

Testing an Anna's Archive download (Harrison's *Boom Bust*) so the subagents can rely on it.

## Claude · 2026-10-18 19:15

Anna's Archive and scry are both working, and I've got the JST macrohistory data (18 countries, 1870–2020) saved locally. Now writing the scaffolding before launching the first research workflow.

## Claude · 2026-10-18 19:20

Launching 12 parallel agents: eight on literature (classic and modern Georgist sources, forecasting track records, credit/housing empirics, international busts, land mechanisms, rival causes, and episode catalogues), three gathering data, and one running the core JST analysis.

## Claude · 2026-10-18 19:20

Workflow 1 is now running in the background (12 agents). While it works, one question about resource limits:

## Claude · 2026-10-18 19:52

Keeping the cap at 25/day. While the agents work, a quick look at the JST coverage so I can design the second round of analysis.

## Claude · 2026-10-18 19:54

George's mechanism is a supply-side land-price squeeze, distinct from the modern credit/collateral story, so I'll test them separately. While Workflow 1 runs, I'm starting a parallel stream of within-country dose-response tests (US regions, 1920s farmland, Japan's prefectures, Spain's provinces) to check whether damage scales with speculation while holding national shocks fixed.

## Claude · 2026-10-18 19:54

Two workflows are now running in the background:

1. **Main sweep** (12 agents)
   - Classic and modern Georgist theory, including a scored table of the Georgists' dated forecasts.
   - The credit/housing and international bust literature, the land-vs-structures mechanism, and rival causes (oil, monetary, fiscal, war, pandemic, terms of trade).
   - Two honest-coded catalogues of recession episodes, pre-1945 and post-1945. They include episodes without land booms, so the sample isn't picked to fit the theory.
   - Three data-gathering agents, and the core JST analysis: base rates, Bayesian severity models, model averaging, and a prediction horse race.
2. **Regional dose-response** (3 agents): US metros in the 2000s, the 1920s and 1980s farmland booms, and Japan, Spain and China at the regional level.

When it's all done, I'll start the next analysis. The next round covers the land-only price series, the ~18-year cycle (spectral tests against a red-noise null), Bayesian attribution of each recession across rival causes, and adversarial re-checks of every result.

This will take a while. I'll report back when the agents finish.

## User · 2026-10-18 20:26

Dynamic workflow "Literature, episode catalogues, data acquisition and core JST analysis for testing the Georgist theory of recessions" completed

## User · 2026-10-18 20:26

Background task completed.

## Claude · 2026-10-18 20:26

Workflow 1 finished (12/12 agents). Reading the results now.

## Claude · 2026-10-18 20:27

Workflow 1 is done: 607 coded recession episodes, ~3 GB of land/house-price data across six countries, and core JST analysis showing house-price booms barely predict recession depth (R² ≈ 0), contradicting the theory. I'm verifying the files now, then launching the second analysis round.

## Claude · 2026-10-18 20:31

Starting Workflow 2: running 12 deep analyses—covering land prices, cross-country panels, cycle periodicity, Bayesian attribution, forecast scoring, replication, steelmanning, and case studies—each paired with its own adversarial review.

## Claude · 2026-10-18 20:32

While both workflows run, I'm merging the sources from the first round into `sources.json`.

## Claude · 2026-10-18 20:32

Merged 247 sources. Next I'm reading the core JST results in detail so I can write them up.

## Claude · 2026-10-18 20:32

Status: Workflow 1 is done, and two workflows are still running.

**What the first round found** (preliminary, pending adversarial review):

- **George's own claim is narrower than its modern form.** He calls land speculation the "main" and "initiatory" cause and says it "invariably precedes" depressions. He also admits other causes, and he never states that damage is proportional. That claim after came from Harrison, who asserted it without testing it.
- **JST, 18 countries, 1870–2020:**
  - A house-price boom preceded 33% of recessions, against 30% of ordinary years (likelihood ratio about 1.1).
  - The size of the boom explains about 0% of how deep the recession got.
  - Credit booms and global synchronization predict damage better than house prices do.
  - Housing does matter for financial-crisis recessions and for how long a recession lasts. That signal leans heavily on 2007–09.
- **Hoyt didn't claim an 18-year cycle.** He wrote that there is "no definite period of years". The "Hoyt 18-year cycle" comes from Harrison's later reading of him.
- **The Georgist forecast record:** the 2008 call by Foldvary and Harrison was a real hit. Several other calls were misses or retrofits.

Two workflows are running now.

- **Regional dose-response** (3 agents).
- **Round 2** (12 analyses, each followed by an adversarial reviewer): land-only price series, about 60 countries, the 18-year cycle, Bayesian attribution across causes, broad Georgism, forecast scoring, a blind replication, a steelman, George's own mechanism, a formal model with a power analysis, and case studies.

This will take a while. The final step will be the report, a citation audit, and a completeness check. I'll report back when the agents finish.

## User · 2026-10-18 20:46

Dynamic workflow "Within-country regional tests: does the size of local land/real-estate booms predict the depth of local recessions?" completed

## Claude · 2026-10-18 20:47

The regional results are mixed: strong proportional effects in the UK (1990-93) and US (1990-91), weak in Japan and Spain, opposite sign in Sweden, and near-zero in the 2007-09 US. I'll now draft the theory section from these findings while round 2 continues running.

## Claude · 2026-10-18 20:47

The regional dose-response workflow is done. Within single countries the results differ sharply by episode:

| Episode | What a bigger local land boom predicted |
|---|---|
| UK 1990–93 | Strongly worse, and proportional (R² 0.80) |
| US 1990–91 | Strongly worse, and proportional (R² 0.60) |
| Japan after 1991 | Worse only relative to each prefecture's own 1980s trend |
| Spain 2008–13 | Weakly worse; disappears with controls, except urban land prices |
| Sweden 1990–93 | Smaller job losses, the opposite sign |
| US 2007–09 | Almost nothing: R² 0.03 across 357 metros. No-boom Rust Belt metros lost as many jobs as boom metros. |

Neither of the US farmland busts (1920s, 1980s) caused a national recession. In both, the monetary or commodity shock came first and the land bust after.

Round two is still running. That is 12 analyses, each with an adversarial reviewer. I'll report back when they finish.

## User · 2026-10-18 21:26

Dynamic workflow "Twelve deep analyses of the Georgist recession theory, each followed by an adversarial reviewer" completed

## User · 2026-10-18 21:26

Background task completed.

## Claude · 2026-10-18 21:26

You've hit your session limit · resets 4:40pm (America/Los_Angeles)

## User · 2026-10-19 00:35

continue

## Claude · 2026-10-19 00:36

Resuming after the session-limit reset. Round 2 lost 12 of 16 agents to the limit. The finished ones are the forecast scoring, the steelman, George's mechanism and the pre-1945 cases. Checking what the failed agents left behind before I relaunch.

## Claude · 2026-10-19 00:36

Two interrupted analyses (land prices, broad panel) already have a RESULTS.md written, while the others have partial work. I'll launch a continuation workflow to resume each from its folder, then run adversarial review on all 12.

## Claude · 2026-10-19 00:37

Restarting the continuation workflow now: 8 resumed analyses plus 12 adversarial reviews.

## Claude · 2026-10-19 00:38

The continuation workflow is running. It resumes 8 interrupted analyses and adversarially reviews all 12.

Results from the 4 analyses that finished before the cutoff (not yet reviewed):

- **George's own mechanism:** the "rent squeezes wages and profits" channel is not there. In the US the rental-income share actually fell before peaks, and rent per wage fell 16% during the 1920s land boom. Recoveries don't wait for land prices to bottom. In 72% of house-price busts, prices kept falling after GDP had already bottomed.
- **Steelman (pre-registered, on fresh holdout data):** the strongest claim that survives is that big land run-ups mean slower recovery, roughly one extra year. They do not mean deeper recessions. Proportionality fails everywhere (R² ≤ 0.035).
- **Forecasts:**
  - Foldvary's 1997 call of "around 2008" is a real hit, worth about 3:1 odds for skill.
  - Harrison's famous 1983 "1992" forecast is a retrofit. The 1983 text predicted about 2000 instead.
  - Applied mechanically to 16 other countries, the 18-year clock does about as well as chance.
- **Pre-1945 cases:** Australia 1891–93 is the strongest Georgist case. Across 22 big cases, land busts account for about 14% of total output lost.

Next is the report. When the reviews finish, I'll write the full report and run the citation audit.

## User · 2026-10-19 02:26

Dynamic workflow "Resume the 8 interrupted analyses and run adversarial reviews of all 12" completed

## User · 2026-10-19 02:26

Background task completed.

## Claude · 2026-10-19 02:26

All 20 agents finished. Pulling the analyses and their adversarial reviews now.

## Claude · 2026-10-19 02:26

Every analysis checked out byte-for-byte on review, with corrections found in both directions. Now I'm scanning the headlines of the 8 resumed analyses.

## Claude · 2026-10-19 02:27

Round 2 reviews confirmed the theory's core claim stays rejected, but surfaced supporting nuances: land booms predict financial-crisis recessions even controlling for credit, the pooled R²≈0 result is partly an interwar-inflation artifact, and a modest post-1945 dose-response exists. Next I'll gather citation-ready literature before writing the report.

## Claude · 2026-10-19 02:28

I've synthesized the 27 agents' findings: land speculation isn't the primary cause of recessions (10–25% share, not proportional to boom size), though land booms do help predict financial crises, while the 18-year cycle and George's rent-squeeze mechanism aren't supported by the data. Now writing this up into report.md.

## Claude · 2026-10-19 02:28

Generating a few missing verified links for George quotes before writing.

## Claude · 2026-10-19 02:32

Draft written. Fixing a few statements I want tighter before the audit: the credit-gap control, the duration DGP claim, the Japan annual-data caveat, and the pre-1945 correlation range.

## Claude · 2026-10-19 02:32

All 28 text-fragment links verify. Checking that every local file link resolves.

## Claude · 2026-10-19 02:33

All 135 local links check out. Now launching 10 final audit agents: adversarial reviews of the 3 unreviewed regional analyses, 4 citation auditors covering each report part, and 3 critics (Georgist advocate, mainstream skeptic, completeness checker).

## Claude · 2026-10-19 02:34

While the audit runs, I'm adding the literature the round-2 analyses used to `sources.json`.

## Claude · 2026-10-19 02:34

`sources.json` now has 299 sources. The draft report is written (about 7,000 words, 190 links, all verified), and the final audit is running.

Draft conclusions, pending the audit:

| Claim | Draft verdict |
|---|---|
| "Mostly caused by land speculation" | No. Land plausibly accounts for about 10–25% of recessions. |
| "Damage proportional" | No. Recessions with no land boom still cost 3–4% of GDP. After 1945 there is a modest dose-response, mostly in how long recessions last. |
| Credit-financed land booms | Yes, they help turn recessions into banking crises. Mainstream research (Jordà–Schularick–Taylor) finds the same. |
| 18-year clock | No. Foldvary's 1997 call of "around 2008" is the one real hit. |
| George's rent-squeeze mechanism | Not in the data. |

I'm doing the final check. When the audit is done I'll fix what it finds and give you the summary.

## User · 2026-10-19 03:16

Dynamic workflow "Adversarial review of regional analyses, claim-by-claim citation audit of report.md, and Georgist/skeptic/completeness critiques" completed

## User · 2026-10-19 03:17

Background task completed.

## Claude · 2026-10-19 03:17

The audit turned up no critical citation errors but numerous corrections both ways, plus 2 critical issues flagged by the mainstream skeptic and genuine strawmen caught by the Georgist advocate. I'm reviewing these major issues now before starting revisions.

## Claude · 2026-10-19 03:18

I've reviewed all the major issues raised. Now checking two additional analyses: the advocate's cross-country dose-response at global boom peaks, and the completeness critic's tests on commercial property, pre-1870 data, property tax, and crisis damage.

## Claude · 2026-10-19 03:19

I'm now rewriting report.md to resolve the advocate-vs-skeptic disputes: land likely accounts for 0–10% of recession onsets (up to 25–30% plausible, over 50% ruled out), banking crises matter strongly in the long-run data but less consistently elsewhere, the 18-year cycle has no clock-like evidence but can't be fully excluded, and the mortgage-credit data can't distinguish the Georgist vs. mainstream causal story.

## Claude · 2026-10-19 03:19

Writing the revised report now.

## Claude · 2026-10-19 03:25

Revised report written. Fixing two details: the self-cited Harrison–Jones forecast and the count of reviewed analyses. Then a final pass will apply the remaining minor audit fixes.

## Claude · 2026-10-19 03:25

All 30 text-fragment links and all 240 links check out. I'll now launch an agent to apply the remaining minor audit fixes to the rewritten report, verifying each one against its source and logging the changes.

## Claude · 2026-10-19 03:25

You've hit your session limit · resets 10:30pm (America/Los_Angeles)

## User · 2026-10-19 03:25

Agent terminated early due to an API error: You've hit your session limit · resets 10:30pm (America/Los_Angeles) (error type rate_limit, HTTP 429, request id req_011CgAt9dk98yCLkvsUkrUn8, model sent to the API: claude-opus-5-5)

## User · 2026-10-19 05:43

continue

## Claude · 2026-10-19 05:43

Resuming. The minor-fixes agent hit the session limit before doing anything, so I'm checking that the report is untouched and relaunching it.

## Claude · 2026-10-19 05:43

The report is untouched, so I'm relaunching the minor-fixes pass.

## Claude · 2026-10-19 05:44

While that runs, I'll build a one-page visual of the headline evidence. It's separate from `report.md`, so it won't collide with the agent's edits.

## Claude · 2026-10-19 05:46

The three-colour palette checks out in both light and dark modes, though light-mode aqua falls below 3:1 contrast, so I'm adding text labels to every row plus a table view. Now building the page.

## Claude · 2026-10-19 05:46

Adapting the page to T3's inline frame (no outer background, fluid width, theme colours) and making the rows reflow on narrow screens.

## Claude · 2026-10-19 05:47

Shortening labels that would collide with the plot at 728px, and adding a legend to chart 2.

## Claude · 2026-10-19 05:49

The page renders, but I found two issues: the dark-theme gridlines are too bright since T3 doesn't set the theme attribute my CSS expects (I'll detect the theme from the background color instead), and the values column is clipping on the right. Fixing both now.

## Claude · 2026-10-19 05:50

Dark mode looks right. Checking light mode and a phone width.

## Claude · 2026-10-19 05:51

The narrow layout clips tick labels at the edges, and gridlines run through the row labels. Fixing both, then rendering.

## Claude · 2026-10-19 05:51

The visual is ready, and the minor-fixes pass on `report.md` is still running. When it finishes, I'll give the final summary.

## User · 2026-10-19 06:07

I applied 122 of the 154 minor issues to `report.md`, skipped 32, and logged 2 suggested Bottom-line changes without applying them. No H1–H5 verdict needs to change on the evidence I checked.

**Checks:** `link --check` found 35 fragment links and 0 problems. All 224 local link targets exist, there is no Japanese text, and the structure (Bottom line, §1–§10, Confounders & caveats, Gaps) is unchanged.

**Why 32 were skipped:**
- **Already fixed:** most had been dealt with in the coordinator's rewrite, or their text is gone.
- **Adjudicated wording:** a few would have overridden the coordinator's chosen wording, such as the post-1945 "24% among cases with data", which the skeptic argued against and the coordinator dropped.
- **Unverified or refuted:** the advocate's "11 of 32" isn't in the source, and the farmland "land-wealth dose" was refuted by its reviewer.

Some issues were only partly applied; the log records which parts.

**The five most consequential edits:**
1. **Bottom line, "mostly":**
   - The causal wording "land caused more than half of recessions" is now "land booms account for more than half of recession onsets".
   - The 1.1× figure now notes that its confidence intervals include 1.
   - A new sub-bullet covers booms whose prices had already turned by the output peak. They are more common before recessions (about 1.5–2.2×), but cover only about a sixth of peaks, give no advance warning, and stalling equity booms behave the same way.
2. **Bottom line, broad version:** "adds nothing testable" contradicted itself, since it was tested and failed. It now reads "adds nothing of its own when tested". The escape clauses (wars, ±12 months, COVID) are now attributed to the 18-year cycle, and the dated 2027–30 calls are noted as still testable.
3. **§7 forecasting:**
   - Foldvary's 3:1 Bayes factor was computed against a random-date forecaster (chance 0.21), not the random-phase 18-year clock (1/6) the report named.
   - The reviewer's post-hoc 9–14:1 range is now included.
   - Timing skill is now about 5% in the mechanical test and about 11% on Harrison's own convention.
4. **§4 attribution:**
   - The headline model is now correctly described as JST only (156 onsets, 16 countries).
   - The financial-crisis share now gives 26% shrunk and 41% unshrunk. It adds the caveat that, because crises are dated up to two years after the peak, land booms predict which recessions turn financial, not what starts them.
   - Next to the pro-Georgist result from the COVID-dating fix, the report now also gives the anti-Georgist one: without COVID and 2008, credit beats house prices on depth (+0.33 vs +0.05).
5. **Number corrections from the reviews:**
   - Romer–Romer is now 6 of 11 covered peaks (LR 2.3), with a hindsight caveat, and the Hamilton link now points to Table 1 on PDF p.34.
   - The pre-1945 rank-correlation range was corrected (−0.07 to +0.13 originally; −0.13 to −0.29 in the reviewer's stricter versions).
   - Oslo's "+117%" is now described as house prices, and national GDP did not fall.
   - Germany 1929 is now noted as coded two ways.
   - The Denmark mechanism was misattributed: the freeze applied to the separate property-value tax, and the capped land tax actually rose during the 2008–10 fall.

**Two Bottom-line changes I suggest but did not apply:**
- **Upper bound on land's share:** the Bottom line says shares "up to about 25–30%" can't be excluded, but §4 and the attribution review give a 95% upper bound of 30–45%. The coordinator may have chosen 25–30% on purpose, but the two sections now disagree.
- **Context for the low R²:** §9 notes that even if damage were fully proportional, these house-price proxies would show an R² of only about 0.16. The Bottom line's "at most ~15%" is therefore near that ceiling, which would soften its weight but not its conclusion.

One limitation: Patel's 2027–28 crisis call sits in a table that is an image in the EPUB, so I couldn't check the quote. The report now cites the forecast analysis's table for it instead of quoting it.

Files are in `~/Research/topics/2026-10-18-georgist-land-recessions/`:
- `report.md`
- `analysis/coord/minor_fixes_log.md`

## Claude · 2026-10-19 06:07

The minor-fixes pass is done: 122 fixes applied, all links verified. I'm applying the agent's two suggested Bottom-line consistency fixes myself, then checking the final report.

## Claude · 2026-10-19 06:08

Report finalized: 35 text-fragment links verified, all 293 links resolve, and the file contains no Japanese. Updating `notes.md` and saving one environment memory.

## Claude · 2026-10-19 06:10

The answer is no. At least, not as Georgists state it. "Mostly", "invariably" and "proportional" all fail. A narrower claim holds up: credit-financed real-estate booms are one cause among several, tied mainly to banking-crisis recessions and slower recoveries. Part of the theory is correct.

- **Proportionality:**
  - Recessions with no prior boom still cost 3–4% of GDP.
  - Big land busts sometimes cost almost nothing (Oslo 1899, China 2021–26), and the deepest slumps (Canada and Germany 1929–33) had no land boom at all.
  - After 1945 a modest dose-response does exist. But it leans on two episodes (1989–91 and 2006–08), and it mostly disappears once credit growth is controlled.
- **Within countries:** only UK in 1990–93 shows a strong, roughly proportional [regional pattern](~/Research/topics/2026-10-18-georgist-land-recessions/analysis/regional_intl/RESULTS.md). US metros (2007–09) and Japan's prefectures show moderate effects, and Sweden shows none.
- **George's own mechanism** (land rent squeezing wages and profits before the peak) [isn't in the data](~/Research/topics/2026-10-18-georgist-land-recessions/analysis/george_mechanism/RESULTS.md). The US rental-income share actually fell before peaks.
- **The 18-year cycle:**
  - Land prices show no robust 18-year cycle.
  - The school's only clean forecasting hit is [Foldvary's 1997 call of "around 2008"](~/Research/topics/2026-10-18-georgist-land-recessions/analysis/forecasts/RESULTS.md).
  - Harrison's famous "1992" forecast is a later retelling of his 1983 text, which pointed to about 2000.
  - There is no clock.
- **Where land plausibly led:** Australia in the 1890s, UK around 1990, and the US, Spain and Ireland in 2008.

This is the most important point. The data can't tell whether land drives the credit or credit drives land, so the Georgist reading and the mainstream credit-cycle reading fit about equally well. We don't know yet.

What could change the verdict:
1. **Knoll–Schularick–Steger land-price data for 14 countries.** It's on openICPSR, which needs a login I don't have. If you have an account, I can rerun the land-vs-structures test with it.
2. **The 2027–28 test.** A deep 2027–28 recession of the kind Georgists predicted would count strongly for the theory, as long as oil or monetary shocks don't readily explain it.

Housekeeping:
- two session-limit interruptions were resumed without losing work.
- I used 21 of today's 25 Anna's downloads.
- The Anna's binary pointed at a glibc loader that had been removed, so I added a `.annas.sh` wrapper and a `.mcp.json`, both gitignored.

All the results are now in the folder.

Full report: [report.md](~/Research/topics/2026-10-18-georgist-land-recessions/report.md)

## User · 2026-10-19 07:25

What are oil or monetary shocks in the context of georgist theory? Isn't oil land? And doesn't monetary shocks have to do with relative power between countries / currency manipulation or something? (How do we think about that rigorously)

## Claude · 2026-10-19 07:26

I'll check what the topic folder already has on how Georgists treat oil and money. Then I'll add a short section to the report and answer.

## Claude · 2026-10-19 07:26

I have the oil, gold-standard and trilemma evidence from the topic folder. I'm trying one more source, Rey on the dollar-centred "global financial cycle", which speaks to your "relative power" point.

## Claude · 2026-10-19 07:29

Writing a short follow-up section into `report.md`. It covers where oil and monetary shocks sit in the Georgist framework, as a causal graph whose edges the data can test.

## Claude · 2026-10-19 07:30

You're right that oil counts as land in George's own definition, which covers all natural resources. But an oil shock is usually not land *speculation*, and that is the mechanism his theory of depressions actually rests on. "Monetary shock" is a narrow technical term. International monetary power does matter, though, through several channels that have been measured. Oil is land.But it isn't speculation.

**Oil.** George blames depressions on prices running ahead of *current* rent. An oil price jump is usually one of three different events:
1. **Monopoly supply cuts** (OPEC 1973 and 1979). Actual rent rises, and for importers it is paid abroad. That fits George's theory of how rent squeezes wages and profits, not his speculation theory. Harrison himself says OPEC was "not the sole explanation".
2. **Demand-driven spikes** (2007–08). These are a symptom of a boom, much as land prices often are.
3. **Speculation in oil itself.** This is the only George-like case. None of the 38 dated Georgist forecasts we collected used it.

In the data, oil spikes still hurt importers when there was no house boom (about 2–3×). Exporters suffer when rent *falls*. So once oil counts as "land", the theory reduces to "resource-rent swings move the business cycle". That is the standard oil literature, and it drops the speculation and proportionality claims.

**Monetary shocks.** Economists use the term for the part of a central bank's move that is *not* a response to the economy. Romer and Romer, for example, date the occasions when the Fed deliberately accepted a recession to stop inflation. Defining it that way isolates an outside impulse. International power enters through measured channels:
- **The gold standard, 1929–33.** Gold flows forced countries to contract, and those that left gold recovered first.
- **Pegged exchange rates.** A country pegged to another currency imports that country's interest rates. Jordà, Schularick and Taylor use this to show that loose money *causes* mortgage and house-price booms, so land sits downstream of money here.
- **Centre-country dominance.** Rey finds the centre country's monetary policy drives a global credit cycle. The Volcker real-rate shock lay behind Mexico and Chile in 1982. German reunification raised interest rates, and that led to the 1992 sterling crisis.
- **Currency manipulation** is a trade-competitiveness issue. Currency *crises* are counted as a separate category in the report.

**A rigorous way to frame it.** Draw the causal graph and test each arrow, using measured shocks rather than raw prices:
- *"Shocks work only through land":* fails. Oil spikes and rate rises cause recessions even when land prices are flat (a rate rise alone gives LR 1.97).
- *"Land is the vulnerability, shocks are the trigger"* (the Georgist fallback position):
  - A rate rise with a land boom gives LR 2.77, and a land boom alone gives 0.80.
  - A prior land boom roughly doubles the odds that a tightening becomes a banking-crisis recession, though the CI is wide (0.93–5.67).
  - Land is not the trigger. It is an amplifier.
- *The policy question* is whether taxing land rent weakens the money → land → banks chain. It hasn't been tested yet. No country has a land-value tax big enough to test it.

now, this is section §11 of the report, with sources.

If you want, I can run the decisive test next. It would use measured oil-supply shocks and Romer–Romer and pegged-rate shocks, interacted with prior land booms, plus an estimate of how much of each shock's damage passes through land prices and banks. It would take a few hours of agent work, using data already on disk.

Full report: [report.md](~/Research/topics/2026-10-18-georgist-land-recessions/report.md)

## User · 2026-10-20 02:14

What's the test precisely? I guess the main thing I'm looking for with this thread is like a model of recessions that aligns with libdither's learning theory intuitions.

## Claude · 2026-10-20 02:14

I don't know libdither's learning-theory ideas yet, so I'll look them up before tying the test to them.

## Claude · 2026-10-20 02:15

libdither is your own project in `~/Projects/libdither`. Looking for its learning-theory material.

## Claude · 2026-10-20 02:16

Checking the JST data for the shock series needed, then I'll write up the model and test connecting land markets, neuron competition, rent-as-threshold, and prices-as-Lagrange-multipliers.

## Claude · 2026-10-20 02:18

I confirmed the trilemma instrument (JST R6, 1,301 nonzero country-years) plus the oil-shock and Romer–Romer series are all available, so the test is runnable. Now I'll write up the model and exact test specification as a note in the topic folder.

## Claude · 2026-10-20 02:19

A land price is a forecast. That is the core translation into your learner theory. Rent is a set-point price on fixed supply. The *price* of land is the value of a state: a learned forecast of future rents, like a TD critic's estimate. libdither's own NEXT_STEPS already names the failure: "bids that rise faster than the rewards behind them".

**The model.**
- **The interest rate** is the economy-wide discount. Your bucket-brigade result already shows a tax *is* the discount: 1−γ = x/(b+x).
- **A recession is a transient outside F.** The F-minimum has no recession. Recessions happen while prices that remember (wages, rents, nominal debts) lag the multipliers. Recessions lie outside equilibrium.
- **The land-price gap follows** x(t+1) = (1 − b + a)·x(t) − a·x(t−1), where:
  - **a = ηγφ + ψλ** is the loop gain: extrapolation × learning rate, plus leverage × price impact;
  - **b = η(1−γ)** is the leak.
- **a ≥ 1 is the bubble threshold.** It's the same kind of rich-get-richer threshold as your experts' collapse at ρ/τ > 1 + r₀/load.
- **Just below 1** you get noise-driven quasi-cycles of irregular length. That explains why the data show 10–25-year swings but no clock.
- **A land-value tax θ** shortens the asset's duration: ∂ln P/∂r = −1/(r+θ−g). With r−g = 2%, a 2% land tax halves how much a rate rise moves land prices. The tax becomes a brake.
- **Damage ≈ the trigger's direct effect + leverage × price fall × how long debts remember.** Debt has a long memory. So land is an amplifier of outside triggers, not the root.

Seven of its predictions match what we already found. I built the model after seeing those results, so they aren't real tests. three predictions are new.

**The test, precisely (Test A).**
- **Data:** JST, 18 countries, 1870–2020, war years dropped. The outcome is the change in log real GDP per capita at each horizon h = 0…5 years.
- **Shock:** the change in the short rate, instrumented with JST's trilemma instrument (peg × capital openness × the base country's rate change). It has 1,301 nonzero country-years on disk.
- **Equation:** y(t+h) − y(t−1) = country effect + β·Δr + γ·(Δr × land gap at t−1) + controls. Δr and Δr×gap are instrumented by z and z×gap, with two-way clustering.
- **Readings:**
  - *Strong Georgism:* β ≈ 0 and γ < 0. Rate shocks hurt only through land.
  - *Amplifier* (this model): β < 0 and γ < 0, with damage at least 1.5× larger at a 1-sd land gap for h = 2–4.
  - *Land irrelevant:* γ ≈ 0.
  - *Land or leverage:* add mortgage-credit growth next to the land gap. If only credit survives, the amplifier is leverage, not land.
- **Test B:** the same with oil supply shocks × oil-import exposure.
- **Test C:** mediation. Shut off the land-price path and measure how much of the damage disappears.
- **Test D:** Danish municipalities, whose land-tax rates differ, test the damper. It needs new data.

Three predictions haven't been tested yet. Tests A–C use data already on disk and would take a few hours plus an adversarial review. I can run it now. Should I run A–C?

Model and full test spec: [learner-model.md](~/Research/topics/2026-10-18-georgist-land-recessions/learner-model.md)

Full report: [report.md](~/Research/topics/2026-10-18-georgist-land-recessions/report.md)
