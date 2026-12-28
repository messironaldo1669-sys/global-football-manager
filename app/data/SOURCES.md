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

This source is free to access, but it is **not** a no-conditions public-domain dataset. The ShareAlike obligation must be respected.

## Assets and other data

A dataset licence does not automatically grant rights to club crests, league marks, player photographs, sponsor marks or third-party game artwork. Those assets stay out unless their own licence is checked.

Player ratings and market values are not supplied by the CC0 player list. Do not describe game-generated ratings or estimated transfer values as official or sourced market values.

## Current implementation status

The current game still contains legacy hard-coded player lists and game ratings. They have **not yet** been replaced by a verified full-squad import. The source registry in `sources.json` records the licence and intended use of each dataset; it is not proof that the import is already complete.

## Source references

- [OpenFootball Players README and CC0 licence](https://github.com/openfootball/players)
- [OpenFootball Clubs README and CC0 licence](https://github.com/openfootball/clubs)
- [OpenFootball Leagues README and public-domain licence](https://github.com/openfootball/leagues)
- [OpenFootballBase data import guide and licence notes](https://github.com/florentfougeres/OpenFootballBase-Data/blob/main/docs/en/getting-started.md)
- [OpenFootballBase data model and source provenance](https://github.com/florentfougeres/OpenFootballBase-Data/blob/main/docs/en/data-model.md)
