# LAJU — a statistical atlas of Indonesia

[![make.fun · best-national-statistics-site](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/Bimobudimantoro/best-national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/Bimobudimantoro/best-national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

An atlas of Indonesia's national statistics: population, the economy, trade, household
welfare, and all 38 provinces in 2024, drawn from official releases and held entirely in the
site's own files. Nothing loads over the network: no fonts, no images, no scripts from another
origin.

Eight pages, each reached from the masthead:

- **Overview** — the latest readings, then the population story in charts.
- **Population** — a 2025 population pyramid, age shares since 1960, growth, fertility, urban share.
- **Economy** — GDP and growth since 1960, inflation and unemployment, income per head.
- **Trade** — exports and imports, the balance, destinations, origins and commodities.
- **Society** — eight welfare series (health, education, digital, households) with their sources.
- **Regions** — a province treemap that switches measure, a poverty/HDI scatter, and a sortable table of all 38 provinces.
- **Explorer** — 43 national series, searchable and filterable by theme, sortable, with a CSV download.
- **Method** — where every figure comes from, its publisher and vintage, and the definitions that change the answer.

Every figure is printed with its year and publisher, on the page and on the method page.

## Run

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

Node 22, standard library only. `main.ts` copies `app/` and `screenshots/` to the output and
writes `dossier.json` with the kit's `vendor/makefun-frontend.ts`. To read the site locally:

    node serve.ts
    # http://localhost:8080

## Layout

    app/index.html        the shell: masthead, section nav, footer
    app/css/style.css     the whole design
    app/js/               routing, views (one per section), charts, widgets, formatting
    app/data/             43 national series and the 38 provinces, as plain data
    screenshots/          four renders of the site, one at a phone's size
    main.ts, serve.ts     hand-in and local server
    vendor/               make.fun's dossier library, unchanged

## Bounty

Entry for make.fun's "Make the best national statistics site":
<https://make.fun/bounty/best-national-statistics-site-20261126-0539> (referral <https://make.fun/r/qphtyq6p>).

## License

MIT — see `LICENSE`. The site is an independent presentation of public statistics, not an
official BPS publication.
