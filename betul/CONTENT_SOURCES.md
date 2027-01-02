# BETUL KE? content review

The bank contains 2,000 questions, including the 560 legacy IDs and 1,440 new questions. Legacy wording, distractors or difficulty were adjusted for 105 IDs. The 250 Sports questions cover international football, local athletes, motor racing, Olympic events and other sports.

## Sources and attribution

- Sports: official FIFA, UEFA, Premier League, FIA, IOC, IFAB and World Athletics references where applicable, with a source on each item.
- Geography: UNGEGN country/capital names, ISO 4217 currency references, and country metadata from [mledoze/countries](https://github.com/mledoze/countries). The derived country-facts subset in `packs/world.js` is attributable to the countries database and available under its [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/); this attribution does not change the license of the game engine or original question wording. Chemical elements use IUPAC's periodic table.
- `packs/facts.js`: factual statements from [Wikidata (CC0)](https://www.wikidata.org/wiki/Wikidata:Licensing), with item URLs. Dates, locations, releases and creators were selected from structured statements. These are source-backed records, not individually independently fact-checked.
- `packs/mixed.js`: original questions, with DBP PRPM, NASA, relevant topic references and arithmetic explanations. Legacy questions retain their existing references.

## Difficulty and accuracy

Easy keeps one recognizable answer and distinct alternatives. Medium introduces close, contextually plausible alternatives. Hard uses close competitors, dates, geography, precise rules or specific distinctions. No deliberately double-correct answer is intended. Correct option positions are shuffled by the engine. The host retains authoritative scoring, and a fresh bank rotation avoids repetitive question families where space permits.

Automated checks check unique IDs and prompts, option and correct-answer structure, categories, difficulty, rotation, and browser loader parity. They cannot establish that every answer is true, each distractor is unambiguous or the perceived difficulty is identical across players. Before public release, spot-check questions against the per-item references, especially dated facts, regional language and ambiguous categories, and playtest all three difficulty levels.
