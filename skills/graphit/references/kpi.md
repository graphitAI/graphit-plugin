# KPI Cards (`graphit.kpi`)

Load when authoring or editing KPI cards - the hero-number tiles that lead a dashboard. Data tables live in `table.md`, chart types in `chart-patterns.md`. Format keys and the non-scaling percent rule live in chart-patterns.md's Value formatting section and apply here unchanged.

## graphit.kpi(el, config)

A KPI card: hero value, optional delta badge against a comparison value, optional area sparkline. Replaces the target element's innerHTML and escapes all values automatically.

```js
graphit.kpi('#kpi-credits', {
  value: 28679663,            // required - the hero number
  label: 'Total Credits',     // card header
  format: 'number',           // 'currency' | 'percent' | 'number'
  compareValue: 26100000,     // renders the delta badge: (value - compareValue) / compareValue as %
  compareLabel: 'vs last month', // badge caption (default 'vs previous')
  positiveDirection: 'up',    // 'up' (default) | 'down' - use 'down' when a drop is good (error rate, churn) so it colors green
  sparkline: [3.1, 2.8, 3.4], // optional number[] (2+ points) - area trend under the value
  color: 'var(--graphit-accent)' // optional hero override; default auto-colors green/red by delta direction, plain fg without compareValue
})
```

Fetch `compareValue` in the same resolve as the value (a prior-period column) - never a second request just for the delta. Derive the value and `compareValue` from a trend query you already run only when it returns sums or row counts (for a ratio, add up its numerator and denominator, then divide); a distinct count or average is not the total of its periods, so query it at the KPI's own grain. The sparkline may still come from the trend.

## KPI Row: One Query, Several Cards

The standard dashboard header - several KPI cards fed by ONE query (per the rate-limit budget in `runtime.md`). One card OWNS the shared query: its `data-graphit-sql` is the combined statement. The other cards are `targetEntityIds` - each keeps its own complete, executable `data-graphit-sql` and gets the live query in its details panel. Pass no `sql` and no `dataSourceId`; the entity contract in `runtime.md` holds here too, and passing both is the legacy shape that trips a `legacy_query_source` save warning (`migration.md`).

On a board each card is a block placed directly on the frame, so it drags on its own. Bind the owner: `bind` runs its query, shows the loading state on every named card and clears each card's baked overlay when the query settles.

```html
<div id="kpi-credits" data-graphit-id="kpi-credits" data-graphit-label="Total Credits" class="card gh-loading"
     data-graphit-sql="SELECT SUM(CREDIT_USED) AS credits, COUNT(*) AS txns, AVG(CASE WHEN SUCCESS THEN 100.0 ELSE 0 END) AS success_pct FROM CREDIT_USAGE_DS"
     data-graphit-ds="CREDIT_USAGE_DS"
     data-graphit-x="24" data-graphit-y="88" data-graphit-w="296" data-graphit-h="184">
  <!-- gh-loading-overlay spinner from runtime.md First-paint section goes here -->
  <div id="kpi-credits-card"></div>
</div>
<!-- kpi-txns at x 336 and kpi-success at x 648: same shape, each with its own sql -->
<script>
graphit.bind('#kpi-credits', {
  targetEntityIds: ['kpi-txns', 'kpi-success'],
  render: function (r) {
    var row = r.data[0];
    graphit.kpi('#kpi-credits-card', { value: row.credits, label: 'Total Credits', format: 'number' });
    graphit.kpi('#kpi-txns-card', { value: row.txns, label: 'Transactions', format: 'number' });
    graphit.kpi('#kpi-success-card', { value: row.success_pct, label: 'Success Rate', format: 'percent' });
  }
});
</script>
```

A page already in flow layout may keep its row container: pass it as the single `target` of one `graphit.resolve` that names the owner with `sourceEntityId` and the others with `targetEntityIds`, and put the overlay on that container only. `sourceEntityId` is what makes that legal. NEVER copy this container-as-`target` shape without it - a `target` that wraps its entity walks up to nothing, so the call rejects before any request is sent and the container spins forever (`runtime.md`). Cards fed by a shared query are never left to spin on their own.
