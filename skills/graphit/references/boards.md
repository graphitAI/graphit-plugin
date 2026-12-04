# Boards: a Whole Dashboard on One Frame

Load with `regions.md` for every new dashboard, and when converting a page in flow layout into a board. `regions.md` owns the roles, the rules and `set-layout`.

## A new dashboard is one board

Build every new dashboard as one frame with every block placed directly on it: people drag, resize and arrange only blocks placed on a board, never a page in flow layout. A deck is `presentations.md`, not a board.

A manual edit is what people call editing the page themselves ("edit it manually", "by hand"): retype or restyle a text block, restyle a graph or its card, drag or resize a block. It reaches only entities; plain markup without `data-graphit-id`, such as a header title, cannot be selected. So make every part people may edit an entity, and when someone says a manual edit does nothing on part of the page, run `list-entities` and make that part an entity (in flow layout, ask before converting).

A page already in flow layout stays as it is until someone asks to convert it. Before converting one whose sections grow with the data (lists, logs, a table of every row), say that each such section gets a fixed height and scrolls inside it, and ask.

A frame used as a whole page needs no `aspect-ratio`: without one, the board is as tall as its blocks.

```html
<main data-graphit-id="page" data-graphit-role="frame" data-graphit-label="Revenue">
  <h1 data-graphit-id="title" data-graphit-role="text" data-graphit-label="Title"
      data-graphit-x="24" data-graphit-y="24" data-graphit-w="1232">Revenue</h1>
  <!-- KPI cards: y 88, w 296, h 184, x 24 / 336 / 648 / 960 -->
  <!-- graphs: y 288, w 608, h 360, x 24 / 648; the next row at y 664 -->
  <!-- detail table: x 24, w 1232, h 440, below the last graph row -->
</main>
```

Give each block the `h` its content needs at full width: a KPI card about 184 (shorter clips its value and delta), a graph 320-400 (it draws to fit its box), a table its header and first ten rows (about 440); more scrolls inside. Keep 16 between blocks and 24 from the board's edges. Nothing drags under 640px of board width, where the blocks stack, or inside a tab group, which is flow content.

## Units

`x`, `y`, `w` and `h` are design px on a board 1280 wide, and only they and text sizes scale with the board: one design px renders at the frame's width / 1280 screen px. The page's own CSS px (font sizes, padding, gaps inside a block) do not scale, so content written in plain px is relatively larger in a narrower frame, and a fixed `h` that fits at full width overflows as the frame narrows. Give data-driven blocks room, or size their content with `calc(N * 100cqw / 1280)`, which scales with the board as positions do (the frame is the container).

A text block takes its size in the same unit: `data-graphit-text-size="28"` on a `data-graphit-role="text"` element is 28 design px, a whole number from 8 to 160.

## Placing blocks

Only entities placed directly on the frame take `x`, `y`, `w` and `h`. An entity inside a placed box is flow content of that box and moves with it: `set-layout` on it refuses and names the box. `default` on `--x`, `--y`, `--w` or `--h` removes that value.

`list-entities` names each board with `blocks_bottom`, the lowest stored `y + h` of the blocks placed on it, and the `set-layout` receipt carries it for the entity's board. To add a section, place it below that; the board grows and scrolls with the page. It is the stored bottom: the board renders at least that plus a margin, and a text block that wraps longer can make it taller.

## One query, several blocks

A board splits one result across several placed blocks. The bound wrapper owns the query; name the other blocks it renders into with `targetEntityIds`, and write no second resolve or state subscription for this query:

```js
graphit.bind('#screen-time-host', {
  deps: ['day'],
  params: () => ({ day: graphit.state.get('day') }),
  targetEntityIds: ['screen-strip', 'screen-table'],
  render(res) { drawStrip(res); drawTable(res); }
});
```

Each named block shows the loading state while the query runs, and an answer that lands after a newer run started is dropped, so a stale day never paints over the current one.

## Converting a page in flow layout

- Placed blocks lose their margins. A full-width band built on negative margins becomes a `data-graphit-role="box"` placed first (it paints below), with its lines and data placed on top of it.
- A page-wide rule such as `[data-graphit-id]{padding-left:20px}` now also reaches the frame, its boxes and its text blocks. Scope it to the blocks it meant, for example `[data-graphit-id]:not([data-graphit-role])`, or override it on the frame.
- A text block holds plain text only, so a styled fragment inside it is lost: a bold lead-in, a colored dot, a counter letter. Draw it from the page CSS with `::before` or `::after` and `content` on that block's selector, or place a box around the text block and put the fragment in the box.
- Keep sticky navigation (a table of contents) outside the frame: a placed block cannot be sticky.
