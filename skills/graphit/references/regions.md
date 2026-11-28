# Regions: Frames, Tab Groups and Tabs

Load when a dashboard needs a slide or poster people arrange by hand, a tab group, or when `list-entities` returns a `frame`, `tabs` or `tab` role. `runtime.md` owns the entity contract and `resolve`; `presentations.md` owns `graphit.presentation()` decks, which are separate from boards. `boards.md` owns a whole dashboard on one board.

A region is an entity that holds other entities and nothing of its own. It gives a slide or a tab a name: `list-entities` shows it, you can point at it, and the entities inside it are what you edit. Three roles, each a block element with `data-graphit-id`, `data-graphit-label` and `data-graphit-role`:

| Role | What it is |
|---|---|
| `frame` | A board: a slide, a poster or a whole dashboard page. Its own CSS shape (`aspect-ratio`) is its smallest size; the entities inside it are placed with `data-graphit-x/-y/-w/-h` |
| `tabs` | A tab group. The canvas draws a tab bar from the children's labels, before the panels |
| `tab` | One panel, a direct child of a `tabs`. One is shown; the others carry `hidden`, and their entities load when first shown |

## Rules

Every save checks them; a save that breaks one is refused and names the region.

- A region carries none of `data-graphit-sql`, `-ds`, `-query-spec`, `-vocab`, no `data-graphit-text-*` and no `-x/-y/-w/-h`.
- A frame holds no frame. A `tab` is a direct child of a `tabs`; a `tabs` holds only `tab` element children (comments and whitespace aside), at least one.
- A frame may sit inside a tab. A `tabs` inside a frame is flow content: it takes the frame's width and is not placed.
- Region ids are entity ids: lowercase letters, digits, `-` and `_`, unique on the page.
- `set-layout` and `set-text` never take a region. Both refuse with the ids inside it that they take; edit those.

## A board

```html
<section data-graphit-id="cover" data-graphit-role="frame" data-graphit-label="Cover" style="aspect-ratio:16/9">
  <h2 data-graphit-id="title" data-graphit-role="text" data-graphit-label="Title"
      data-graphit-x="64" data-graphit-y="43" data-graphit-w="768">Regional revenue</h2>
  <div data-graphit-id="filters" data-graphit-role="box" data-graphit-label="Filters"
       data-graphit-x="64" data-graphit-y="115" data-graphit-w="1152" data-graphit-h="58">...</div>
  <div data-graphit-id="revenue" data-graphit-label="Revenue" data-graphit-ds="ORDERS_DS"
       data-graphit-sql="SELECT day, {{ Metric('revenue') }} AS revenue FROM ORDERS_DS GROUP BY 1"
       data-graphit-x="64" data-graphit-y="202" data-graphit-w="704" data-graphit-h="446"></div>
</section>
```

`x` and `y` together place an entity; `w` and `h` size it, in whole design px on a board 1280 wide (the unit of `data-graphit-text-size` there): `x + w` at most 1280, `w` and `h` at least 16. Only these four values and text sizes scale with the board's width, not the page's CSS px (`boards.md`). The board grows to fit an entity placed below its shape; only an entity placed directly on it takes a position. Wrap a filter bar, logo or divider as `data-graphit-role="box"`.

People drag and resize these entities, so the page may have changed since you read it. Move or resize with `dashboard set-layout <id> <entityId>`; outside a frame it stores the value and moves nothing, and its receipt says `in_frame: false`. On the frame itself it refuses and lists the children.

A move changes only the entity that moved: it lands where it is put, and nothing else on the board is pushed or re-packed. There is no grid region.

Blocks on a frame paint in page order, a later one on top. To put one above or below another, use `dashboard set-layout <id> <entity> --layer front|back|up|down` (or an exact 1-999, or default to remove). It stores `data-graphit-layer` on that frame's blocks, higher on top; a block without one sits above every block that has one. Keep these attributes when you rewrite the page. Layers never change the phone order.

On a narrow screen a frame restacks by itself. Under 640px of its own width its direct entities leave their positions and stack in one column in reading order (top to bottom, then left to right, read from `x` and `y`, not from the order in the markup), each at the column's width and its natural height, and a stored `data-graphit-text-size` becomes plain px between 14 and 40. Nothing is stored for that layout and nothing drags in it, so place entities for the wide layout only and write no breakpoint CSS for them.

A placed entity does not grow with its content: a graph is drawn to fit its box, and so is the one graph showing in a tab or a card inside a box, so leave that graph's host without a CSS height (two graphs showing in one box keep their own heights). Anything taller than its box, such as a long table, scrolls inside it, so give a table the `h` its first rows need. A text entity's `h` is a minimum, so its words never clip, and a longer one grows the board. To place a tab group, put it inside a `data-graphit-role="box"` and place the box.

## A tab group

```html
<div data-graphit-id="views" data-graphit-role="tabs" data-graphit-label="Views">
  <section data-graphit-id="overview" data-graphit-role="tab" data-graphit-label="Overview">...</section>
  <section data-graphit-id="retention" data-graphit-role="tab" data-graphit-label="Retention">...</section>
</div>
```

Write no tab JavaScript and no tab CSS. The canvas builds the bar (`role="tablist"`, one `role="tab"` button per panel from its `data-graphit-label`), marks the panels `role="tabpanel"`, shows one and hides the rest. Arrow keys, Home and End move between tabs. The bar follows light and dark mode through the canvas variables.

The active tab is the `graphit.state` value `tab_<tabs-id>` (hyphens in the id become underscores), registered as a param named after the group, so a saved view reopens on the same tab. Your own code may set it, `graphit.state.set('tab_views', 'retention')`; the first tab is the default.

Tabs are flow layout and stay responsive: a panel takes the page's width. Put a frame inside a tab when a slide must keep its shape; never put `x` or `y` on a `tabs`: on a board, wrap it in a box and place the box.

Entities inside a panel the group does not show are not resolved until that panel is first shown: a `graphit.resolve()` or `bind()` for one waits, then runs once. `graphit.readiness` leaves them out: a target inside a hidden panel is accepted and ignored, so the open measures only what it paints. So declare every entity statically, hidden panels included, start each panel's loads from its own code path, and never await a hidden panel's call together with the visible ones: it settles when the panel opens.

Tabs you built by hand (no `tabs` role) keep working as they are; nothing reads them.

## Editing a page with regions

Before `update-html`, re-read with `get-html` and keep every `data-graphit-*` attribute on every kept entity, regions included: a role, a position or a text style that is dropped is lost with no refusal. Copy only stored markup: the tab bar and the `hidden`, `role` and `aria-*` attributes the canvas adds at runtime never belong in a save.
