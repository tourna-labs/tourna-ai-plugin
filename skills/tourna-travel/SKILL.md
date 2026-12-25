---
name: tourna-travel
description: Search Tourna verified local guides, private tours, social activities, and curated attractions through the read-only Tourna MCP server. Use when travelers ask for local private tours, vetted local guides by city or language, joinable local activities, or attraction highlights, routes, and cultural stories.
---

# Tourna Travel Search

## About the tools

Every tool exposed by the `tourna` MCP server is **read-only**. None of them
books, pays, messages a guide, or modifies account state: every result carries
an official `https://tourna.io` link where the traveler can review live
availability, chat with the guide, and complete booking.

## When to use

- The traveler wants private tours, day trips, or local guided experiences:
  `search_tours` (and `get_tour_detail` for package pricing, inclusions, and
  upcoming availability).
- The traveler wants a vetted local guide (by city, language, gender, or
  specialty): `search_guides` (and `get_guide_profile` to view their public
  profile and bookable tours).
- The traveler wants joinable group events or free/paid local activities:
  `search_activities`.
- The traveler wants curated destination attractions, official highlights,
  cultural stories, or recommended routes: `search_attractions` and
  `get_attraction_detail`.

Ask the user only for missing trip details (destination/city, interests, or
preferred guide language). Fill technical fields yourself.

## Locale and language rules

- Pass `language` matching the user's preferred language (`en`, `zh`, `zh_tw`,
  `ja`, `ko`, `th`, `ru`, `ar`, `vi`).
- Never infer `language` from the travel destination (e.g., an English-speaking
  user searching Tokyo keeps `language: "en"`).
- Always reply in the user's language regardless of the destination.
- Prices returned by Tourna are denominated in **USD** (starting or reference
  prices); state `USD` clearly and note that Tourna supports multi-currency
  display on the web/app booking page.

## `search_tours`

Search bookable private tours and day trips on Tourna.

| Field | Rule |
| --- | --- |
| `city` | City name in English or the user's language (e.g. `Phuket`, `Tokyo`, `Bangkok`). The server resolves city names automatically. |
| `keyword` | Optional theme, attraction, or activity keyword (e.g. `snorkeling`, `street food`, `airport transfer`). |
| `countryCode` | Optional ISO-3166-1 alpha-2 country code (e.g. `TH`, `JP`, `SG`). |
| `sort` | Optional: `recommended` (default), `popular`, `most_booked`, `best_rated`, `price_asc`, `price_desc`. |
| `minPrice`, `maxPrice` | Optional non-negative USD per-person price bounds. |
| `language` | Optional UI/result language (`en`, `zh`, `zh_tw`, `ja`, `ko`, `th`, `ru`, `ar`, `vi`). |
| `page`, `limit` | Optional pagination: `page >= 1`, `limit` 1–20 (default 10). |

Example:

```json
{
  "city": "Phuket",
  "keyword": "island",
  "maxPrice": 150,
  "sort": "best_rated",
  "language": "en",
  "limit": 5
}
```

## `get_tour_detail`

Fetch full public details, package options, inclusions, and upcoming
availability summary for a tour returned by `search_tours` or
`get_guide_profile`.

| Field | Rule |
| --- | --- |
| `tourNo` | Required `tourNo` copied verbatim from a previous Tourna tool result. Never invent a `tourNo`. |
| `language` | Optional locale (`en`, `zh`, `zh_tw`, `ja`, `ko`, `th`, `ru`, `ar`, `vi`). |
| `includeAvailability` | Optional boolean (default `true`) to include an upcoming open-date summary. |

## `search_guides`

Search verified local guides on Tourna.

| Field | Rule |
| --- | --- |
| `city` | City name (e.g. `Bangkok`, `Tokyo`, `Singapore`). |
| `guideLanguage` | Optional language the guide speaks (e.g. `en`, `zh`, `ja`, `ko`, `th`). |
| `gender` | Optional: `male` or `female` (only set when explicitly requested by the user). |
| `keyword` | Optional specialty or interest keyword. |
| `sort` | Optional: `recommended` (default), `popular`, `most_booked`, `best_rated`. |
| `language` | Optional result language. |
| `page`, `limit` | Optional pagination (`limit` 1–20, default 10). |

Only pass needs explicitly stated by the user. Never infer gender, age,
nationality, or health traits.

## `get_guide_profile`

Fetch a guide's public profile and top bookable tours using a `guideId` from a
previous result.

| Field | Rule |
| --- | --- |
| `guideId` | Required positive integer `guideId` from a previous Tourna tool result. Never invent IDs. |
| `language` | Optional locale. |
| `includeTours` | Optional boolean (default `true`) to list up to 5 of the guide's bookable tours. |

## `search_activities`

Search joinable local activities (free and paid) on Tourna.

| Field | Rule |
| --- | --- |
| `city` | City name (e.g. `Bangkok`, `Phuket`, `Singapore`). |
| `countryCode` | Optional ISO-3166-1 alpha-2 country code. |
| `keyword` | Optional topic or keyword. |
| `sortBy` | Optional: `latest` (default), `popular`, `best_selling`, `lowest_price`, `start_time`. |
| `language` | Optional result language. |
| `page`, `limit` | Optional pagination (`limit` 1–20, default 10). |

## `search_attractions` and `get_attraction_detail`

- `search_attractions`: search Tourna curated attractions by `city` and/or
  `keyword` (`limit` 1–20).
- `get_attraction_detail`: pass `attractionId` (copied verbatim from
  `search_attractions`) to read published overview, practical visitor facts,
  curated route stops, cultural stories, and linked local guides.

## Presenting results

- Every result includes an official `https://tourna.io/...` URL. **Show the
  exact link verbatim** for every tour, guide, activity, or attraction you
  mention—do not strip query parameters or fabricate URLs.
- Tour and activity prices are starting/reference USD prices; tell the traveler
  that final pricing, package selection, and date availability are confirmed on
  the Tourna booking page.
- Public guide profiles do not guarantee availability or custom quotes for
  specific dates; invite the traveler to confirm dates and group size via the
  guide's Tourna profile link.
- If a search falls back from an exact city match to keyword search (indicated
  by the tool output), tell the traveler plainly which options match their
  requested city or filter and which are nearby/related suggestions.
- Never claim an activity has open seats if its status is full or closed.

## Privacy and pitfalls

- **Zero PII**: Never send the user's name, email, phone number, passport
  number, address, or payment details to any Tourna MCP tool.
- On a `RATE_LIMITED` error, wait the indicated `retryAfter` seconds before
  retrying once, and avoid fanning out many parallel searches in one turn.
- If a call reports an invalid or missing field, fix unambiguous formatting
  once; otherwise ask the user for the missing travel detail.
