# The World Today — 5 December 2026

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/firehorse20/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/firehorse20/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

A one-page newspaper front page summing up the world news of Saturday,
5 December 2026 — 36 stories across 12 regions, with two original drawn
scenes: Kyiv's night sky under interceptor fire (lead) and a Bitcoin price
chart (markets).

## Leads

- **Kyiv overnight raid:** Russia's overnight missile-and-drone blitz
  kills at least 12 across Ukraine; Kyiv 2 killed, 17 injured, Kaniv dam
  hit, 25 cruise missiles shot down.
- **Bitcoin crash deepens:** below $42,000, intraday low $40,782 — first
  since January 2024; $4.34bn of leveraged positions liquidated in 24
  hours.
- **Reko Diq siege:** 8 hostages killed (1 Australian, 2 South Africans,
  5 Pakistanis), 1 soldier died, all 7 gunmen killed.
- **Fort Hood execution:** US Army executes Nidal Hasan by firing squad —
  first US military execution in 65 years.
- **Tianwen-2:** China samples asteroid Kamo'oalewa at 11:59 Beijing time,
  the smallest body ever sampled (~18m across).
- **Fujian tunnel fire:** 26 dead in a tyre fire late Friday night.

The Hormuz tanker-mine report is a single-source IRGC claim and is
labelled CLAIM. Dec 4 items (Kyiv evening attack, Bitcoin below $50,000,
Sarov blast) are not reused as Dec 5 news.

## How it is built

`page.html` is rendered to `entry.png` (1024x1024) in headless Chromium
at build time. `main.ts` (Node 22, standard library only) only copies the
committed `entry.png` to `/output` after verifying PNG magic, a 1024x1024
IHDR (bit depth 8, truecolor), an IDAT chunk, every chunk's CRC-32, and a
trailing IEND chunk with no bytes after it. It launches no browser and
makes no network requests.
