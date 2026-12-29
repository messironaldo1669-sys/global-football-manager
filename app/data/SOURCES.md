# Football data sources and licence rules

This project uses free sources only. No paid API or paid subscription is part of the data plan.

## Approved CC0 sources

- [OpenFootball Clubs](https://github.com/openfootball/clubs) — club names and stadium data. Licence: CC0-1.0.
- [OpenFootball Leagues & Cups](https://github.com/openfootball/leagues) — competition and cup data. Licence: public domain / CC0.
- [OpenFootball Europe](https://github.com/openfootball/europe) — European fixtures and results. Licence: CC0.
- [OpenFootball Players](https://github.com/openfootball/players) — player names, positions and biographical facts where present. Licence: CC0.

The OpenFootball Players dataset is grouped by country, not by current club. It must never be used to guess which club a player currently belongs to.

## Conditional squad source: OpenFootballBase

[OpenFootballBase-Data](https://github.com/florentfougeres/OpenFootballBase-Data) publishes club-season squads with source pages and revisions. Its documentation says that Wikipedia-derived squad content is CC BY-SA 4.0, while Wikidata-derived fields are CC0.

If we import squad rows, we must:
1. Keep the source Wikipedia page and revision for every imported squad row.
2. Give visible credit to Wikipedia contributors via OpenFootballBase.
3. State when we changed or normalised imported data.
4. Apply the same or a compatible ShareAlike licence to any adapted squad database we publicly redistribute, where required by CC BY-SA 4.0.
5. Check the source coverage report and never label a club's squad complete when the source marks it incomplete.
6. Only mark a club-season as `attested` if the source's own coverage says it is attested; the source documents the minimum invariant as 11 players including a goalkeeper.
7. Keep the season and the exact source page/revision with the imported rows. Each player row must also store its source URL and licence; the import validator rejects missing provenance or undocumented licences.

This source is free to access, but it is **not** a no-conditions public-domain dataset. The ShareAlike obligation must be respected.

## Official Turkish squad lists: verification only

The Turkish Football Federation (TFF) published the 2026/27 professional clubs' official A-team registration lists on 16 September 2026, including Süper Lig clubs. The TFF page links to club-specific PDF lists. Its page states that all rights belong to TFF.

We may consult this source to check whether a proposed Turkish club/player association is plausible, but **do not bulk-copy or redistribute its PDFs, lists, logos or page content** into the game. It is not an approved open licence source. Use a separately licensed source for any imported squad rows.

Reference: [TFF — 2026/27 professional clubs' official A-team lists](https://www.tff.org/default.aspx?2707pg=48&ftxtID=51360&pageID=204).

## Fixtures and results

[OpenFootball football.json](https://github.com/openfootball/football.json) is CC0 and provides public-domain fixture/result JSON for several leagues and seasons. It is a separate source from the squad database: it must never be used to infer current player-club membership. Check the requested season/league file exists and inspect its contents before importing it.

## Assets and other data

A dataset licence does not automatically grant rights to club crests, league marks, player photographs, sponsor marks or third-party game artwork. Those assets stay out unless their own licence is checked.

Player ratings and market values are not supplied by the CC0 player list. Do not describe game-generated ratings or estimated transfer values as official or sourced market values.

## Current implementation status

The game currently contains 105 2026/27 club-season squad records and 1,651 player-name/position rows from Wikipedia in English, Turkish, Spanish, German, Italian, French, Dutch and Portuguese under CC BY-SA 4.0. Each retained club and player row keeps its exact source page, revision URL and licence; 727 rows also have a birth-date-derived age. Of the 105 records, 47 have at least 11 parsed players including a goalkeeper and are labelled `reconstructed`; 58 are explicitly `incomplete`. Ratings, potential, wages and market values remain game estimates. Ages are sourced where a birth date is available; missing ages remain estimates. Across 10 leagues and 180 clubs, 47 are `reconstructed`, 58 are `incomplete`, 1 remains `unverified_legacy`, and 74 are `simulation_only`. The 51 career-selectable clubs comprise 47 reconstructed squads and 4 legacy-list fallbacks; three of those fallbacks have an incomplete imported record, and one has no imported record. Incomplete and simulation-only clubs are not selectable unless a legacy list is available. The game UI distinguishes these statuses and links to source revisions. No squad is independently source-attested or labelled complete. The source registry in `sources.json` records licence and intended use; it is not proof that all 180 rosters are imported. The import parser also filters club names and page labels from player rows; the validation script rejects those labels.

A GitHub Actions workflow now runs the build checks and the game-specific room tests on pushes and pull requests. The latest run for the football-career test suite passed (build and 20 tests). This verifies the current code path, not the accuracy or completeness of player data.

## Imported Wikipedia squad data

The current import contains 105 2026/27 club-season squad records and 1,651 retained player-name/position rows; 727 rows also have an age derived from a sourced date of birth. Each retained row links to the exact Wikipedia page revision from which it was parsed. Only season-specific club pages are imported; a current-club page without an explicit 2026/27 season reference is not used to guess player membership. The parser removes known club names and non-player page labels, and the validator rejects those entries. Wikipedia-derived text is CC BY-SA 4.0: attribution is provided through revision links, modifications are disclosed as parsing/name normalisation and removal of non-player labels, and any redistributed adapted squad database must comply with ShareAlike. The import does not copy photographs or club crests. Ratings, potential, wages and market values are game-generated estimates. Ages are derived from sourced dates of birth where available; the remaining ages are estimates. The import workflow is separate from ordinary CI and is rate-limited to respect the public MediaWiki API.

## Source references

- [OpenFootball Players README and CC0 licence](https://github.com/openfootball/players)
- [OpenFootball Clubs README and CC0 licence](https://github.com/openfootball/clubs)
- [OpenFootball Leagues README and public-domain licence](https://github.com/openfootball/leagues)
- [OpenFootballBase data import guide and licence notes](https://github.com/florentfougeres/OpenFootballBase-Data/blob/main/docs/en/getting-started.md)
- [OpenFootballBase data model and source provenance](https://github.com/florentfougeres/OpenFootballBase-Data/blob/main/docs/en/data-model.md)
- [OpenFootballBase coverage and squad attestation rules](https://github.com/florentfougeres/OpenFootballBase-Data/blob/main/docs/en/adding-clubs-and-seasons.md)
- [OpenFootball football.json fixtures/results (CC0)](https://github.com/openfootball/football.json)

## 2026/27 club-participation audit

A CI audit cross-checks all 10 in-game leagues against free public-domain / CC0 2026/27 fixture feeds: Süper Lig, Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Eredivisie, Primeira Liga, Belgian Pro League and Scottish Premiership. JSON feeds are used for the five major leagues and Portugal; Football.TXT feeds are used for Turkey, the Netherlands, Belgium and Scotland. The exact, one-to-one club-name audit passed on 28 December 2026: all 180 in-game clubs matched a source participant, with no unmatched game clubs and no source-only clubs. The current-season club lists were adjusted where the source fixtures showed promoted/relegated teams. This verifies league participation only; fixtures do not prove player membership and do not verify squad completeness.

All 10 leagues now have an automated membership check, and CI publishes the detailed per-league results in its run summary. The remaining 74 simulation-only clubs and 4 legacy-list fallbacks still need current player-roster evidence. Reconstructed squads remain explicitly non-attested until a source coverage rule independently certifies completeness.

Sources: [OpenFootball football.json](https://github.com/openfootball/football.json) and [OpenFootball Europe](https://github.com/openfootball/europe) and [OpenFootball Belgium](https://github.com/openfootball/belgium) — public domain / CC0.
