# docs/temes — one decision record per topic

Audience: a cold-start Claude. David talks Catalan; these files are English.

**Why this folder (David, 2026-12-16, review «Maryam · Valoració, Fraccions i Sistemes», point V4: «I sempre ho farem
així, a partir d'ara»).** David decides in review artifacts on claude.ai. Their databases are private to his account
and an artifact can disappear, so a decision that lives only there can be lost, or be out of reach for a session on
another account. Every topic therefore has a record here, in the repository, with every decision David took about it
and where each one lives in the code.

## The method (always)

1. A topic (or a change to one) starts with a review artifact: points with ids (E1, T1, A1…), David's buttons and
   comments, Claude's answers in `replica`.
2. **When a review closes** (David's «Revisa artifact» and the work it approves), the topic's record here is updated
   in the same ZIP: the decision table (id, decision, David's own words when he gave a comment), what was built and
   where, what is left for later. A decision that changes another topic goes into that topic's record too.
3. The record names the artifact (title, link, slug) as its source, but never depends on it: everything a future
   session needs is in the record.
4. A topic is only data (`content/temes.json`, ARCHITECTURE.md §4.1): the record says which data, and why.

## The topics

| Topic (`id`) | Record |
|---|---|
| Equacions (`equacions`) | The original ladder: ARCHITECTURE.md §4.1, CHANGELOG (versions 25–62). |
| Percentatges (`percentatges`) | [`docs/percentatges/GUIA-percentatges-plan.md`](../percentatges/GUIA-percentatges-plan.md) (plan and decisions), [`docs/percentatges/OPERACIONS-percentatges.md`](../percentatges/OPERACIONS-percentatges.md). |
| Sistemes d'equacions (`sistemes`) | [`TOPIC-SISTEMES.md`](TOPIC-SISTEMES.md) |
| Sumar i restar fraccions (`fraccions-suma`), Multiplicar i dividir fraccions (`fraccions-producte`) | [`TOPIC-FRACCIONS.md`](TOPIC-FRACCIONS.md) |
| Potències (`potencies`) | [`TOPIC-POTENCIES.md`](TOPIC-POTENCIES.md) |
| Teorema de Pitàgores (`pitagores`) | [`TOPIC-PITAGORES.md`](TOPIC-PITAGORES.md) |
