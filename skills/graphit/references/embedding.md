<!-- SIZE EXEMPTION (embedding.md): per-file ceiling 8,704 chars, held by its own limit in cli/test/skill-size.test.mjs. Reviewed 2026-11-29. Connector links stay here because a link depends on the setup above it (an embed-enabled dashboard with filtered sources). The next addition to connector links moves them into their own reference. Rules: docs/knowledge/prompt-engineering/sizing/SIZING.md. -->

# Embedding: dashboards inside your own app

Load when the user wants a dashboard shown inside their own product or site, to their own customers, or asks about embed tokens, signing keys, customer filters, customers adding their own graphs or a connector link for a customer's own Claude. For named outsiders signing in by email, read `partner-share.md` instead.

## How it works

The host app's backend signs a short-lived token naming one customer. Graphit checks it and adds a filter to every query in that session, so customers see only their rows. They sign in to the host app, never to Graphit, and take no seats. Graphit never creates tokens, and there is no customer list to manage: a customer is a value in the data and in the token.

All `embed` commands need an org owner or admin signed in with their login. An access token (`GRAPHIT_TOKEN`) is refused.

## Setup, in order

1. `embed enable`
2. `embed site add <origin>`: the full origin of the site that frames the dashboard.
3. `embed key create --name <name> --out <file>`: terminal only, always with `--out`. See below.
4. `embed filter set <source> --column <column>` for every source the dashboard reads. `embed filter list` shows what is covered.
5. `embed dashboard enable <dashboard-id>`. Only a dashboard shared with a team or the org (never a private one), published, with every graph and dropdown declared can be enabled; a refusal names the reasons and the graph ids. `embed dashboard status <dashboard-id>` lists the same, with every source and its column. Fix what it names: share it with a team or the org, publish, and make the graphs and dropdowns declared as `partner-share.md` describes, then enable again.
6. `embed dashboard snippet <dashboard-id>`: the iframe, the claims the host's backend signs, and the two rules for the host page.

## Signing keys

`embed key create` and `embed key rotate` return a private key once, and it must never enter a conversation. Always pass `--out <file>`: the key is written to a new file with mode 0600 and only the path and the key id are printed. Never run them without `--out`, never read the file, and never print or repeat its contents; tell the person where the file is and that it is the only copy. In the app these verbs do not exist: send the person to Organization > Embedding, or to a terminal. Never ask anyone to paste a key. Keys are listed by id and name only.

`embed key rotate <kid> --out <file>` creates a replacement and leaves the old key working until `embed key revoke <kid>`, so the host can switch without an outage. `--revoke-old` revokes it at once, which refuses new sessions until the host has the new key.

## The token

ES256, with the key id in the `kid` header, signed on the host's server for every render, never in a browser. The host puts it in the iframe URL's fragment, `/embed/<dashboard-id>#token=...`, which the browser never sends to a server. Claims: `org_id`, `dashboard_id`, the token field (`customer_id` unless changed), `origin`, `aud` set to `graphit-embed`, `iat`, `exp` at most 10 minutes ahead, and `jti`, a random id new for every token. A token opens only the dashboard it names and is accepted once; the session it opens lasts one hour. Because a token is accepted once, the host page that carries the iframe must be served `Cache-Control: no-store`: a cached page would replay a used token and show the reload message instead of the dashboard.

The customer value is the host's own identifier for the customer, the value its data stores in the filter column, never an email address. It may not contain `:` or `$` followed by a letter or underscore anywhere in the value; such a token is refused.

## Customers adding their own graphs

A customer adds a graph or table by picking one metric and a dimension (none for a single number, up to two for a table) from lists the admin allows; the browser sends names only and Graphit builds the query, under the same customer filter. Two keys, both required: the admin's switch and the host token granting `access` "add".

- `embed dashboard self-serve set <dashboard-id> --metrics a,b --dimensions entity__x,entity__y`: a list left out is kept, `""` clears it. A name that cannot be offered is still stored and reported with its reason; fixing the cause offers it with no second save.
- `embed dashboard self-serve status <dashboard-id>` shows the lists, what is offered and why a name is not. `enable` needs embedding on for the org and the dashboard; `disable` stops adding within about 15 seconds, open sessions included; saved additions are kept, hidden.
- A dimension holding personal data shows it to every person at the customer who can add, and very high-cardinality dimensions (ids, emails, free text) belong off the list.

Two optional token claims (`embed dashboard snippet`):
- `access`: "add" lets this person add. Left out, or any other value, means view only; a value that is not a string refuses the token.
- `viewer`: the host's opaque id for the signed-in person, 1 to 128 characters, no spaces, never an email. Graphit keeps only a hash, not a secret: ids can be guessed. With it, a person's additions are theirs alone. Without it they belong to the whole customer, and anyone there who can add can remove any of them. A blank, too long or non-string `viewer` refuses the token.

Each owner keeps up to 12 additions; a page load makes one request per addition. Known limits: an addition checks that the dashboard is still shared, not that it is still published, so use the two switches to stop it; and a change to a source's sharing reaches customers only when their cached list is replaced (a list or knowledge-base change, or a restart): a source made private can stay listed, its queries already refused.

## Connector links

A connector link lets one customer's own Claude read one embedded dashboard: a secret address naming one dashboard and one customer value, working for 1 to 30 days, 7 by default. The dashboard must be enabled for embedding and its sources filtered, as in Setup.

- `embed link create --dashboard <id> --customer <value> [--days <n>] [--name <label>]`: terminal only; in the app, send the person to a terminal. The address is printed once and never stored. Best is that the person runs it themselves, so the address stays out of this conversation. If you run it, show it to them once and never repeat or save it. They hand it to the customer over a private channel, never a ticket or a chat. Never ask anyone to paste one back.
- `embed link list`: each link's id, label, dashboard, customer, expiry, last-used day and state, never the address.
- `embed link revoke <link-id>`: stops the link on its next call. A revoked link cannot be turned back on; create a new one.

## What refuses and what stops access

- A dashboard that is not shared (team or org), published and fully declared cannot be enabled; `embed dashboard status` names the reasons and the graphs.
- A source with no filter is refused in every embed: its graphs stay empty rather than show another customer's rows. Filter every source before enabling a dashboard.
- Every source must store the same customer values the token carries, or that customer sees empty graphs.
- A token used a second time is refused, whatever its `exp`; so is one whose `exp` is more than 10 minutes after `iat`, or missing `iat` or `jti`.
- The dashboard runs with its author's access. If the author leaves the org, the embed stops showing the dashboard.
- `embed dashboard disable`, `embed disable` and `embed dashboard self-serve disable` stop sessions already open, within about 15 seconds. Use them to cut access quickly.
- `embed key revoke` and `embed site remove` refuse new sessions only. Open sessions run until they expire, up to one hour.
- To remove one customer, the host stops signing tokens for them. Graphit has no per-customer switch.

A rejected token always answers `Invalid embed token`, on purpose, whichever check failed. Check the key, `aud`, `exp` (10 minutes), `iat`, `jti` (unused before), `origin` against `embed site list`, and that the dashboard is enabled. Inside the iframe a refused session shows "This dashboard is not available here - reload the page".
