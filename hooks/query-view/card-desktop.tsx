// The card on the desktop: a native frame - header (mark, tabs, tier, meta),
// the panel drawn as one SVG, and a footer of the tab's controls. An SVG draws as
// an image (no clicks reach the mod), so it holds the data alone and every
// control is a native Button in the frame's own flow.

import type { CardModel, Ui } from './card'
import { MAX_ROWS, OUTCOME_BADGE, REF_KIND, TIER_COLOR, TIER_LABEL, cell, clean, fmtNumber, marksFor, own } from './result'
import { templateColor } from './spans'
import { formatLines, lineText } from './sql'
import type { DetailsTab, TabId } from './state'
import { bodyHeightFor, codeLinesFor, columnWidths, fitColumns, renderCardSvg } from './svgcard'
import type { SvgPanel } from './svgcard'

export function drawDesktopCard(ui: Ui, m: CardModel): unknown {
  const { Box, Text, Button, Svg } = ui
  const { active, result, injections, kbRefs, kbCount, hidden, cols, shown, upstream, layers } = m

  // Right-aligned only when the page holds a number; an all-null (masked) column stays left.
  const numeric = cols.map(c => !hidden.has(c) && shown.some(r => typeof r[c] === 'number') && shown.every(r => typeof r[c] === 'number' || r[c] === null))
  // Columns page like rows: the ones that fit the card, then the next set.
  // A midnight timestamp is a date: 2026-09-01T00:00:00 reads 2026-09-01.
  const shownCell = (v: unknown) => (typeof v === 'number' ? fmtNumber(v) : cell(v).replace(/^(\d{4}-\d{2}-\d{2})[T ]00:00:00(\.0+)?Z?$/, '$1'))
  const cellRows = shown.map(r => cols.map(c => shownCell(r[c])))
  const widths = columnWidths(cols, cellRows, hidden)
  const colStarts: number[] = []
  for (let at = 0; at < cols.length; at += fitColumns(widths, at)) colStarts.push(at)
  const colPage = Math.min(Math.max(m.colPage, 0), Math.max(colStarts.length - 1, 0))
  const cStart = colStarts[colPage] ?? 0
  const cEnd = cStart + fitColumns(widths, cStart)
  const goCols = (n: number) => m.act.goCols(n, colStarts.length)

  const sqlPanel = (kind: 'base' | 'runtime', text: string | undefined): SvgPanel => ({
    kind: 'code',
    lines: formatLines(clean(text ?? '')).map(line => {
      const marks = marksFor(line, kind, injections, m.expansions)
      const notes = [...new Set(marks.map(mk => mk.note).filter(Boolean))]
      return { tokens: line, mark: marks[0] ? { glyph: marks[0].marker, color: marks[0].color, note: notes.join(', ') } : undefined }
    }),
    maxLines: sqlLines,
    // The count of lines past the card is said in the footer, beside Open full SQL.
    moreNote: false,
  })
  const panels: Record<TabId, () => SvgPanel> = {
    results: () => ({
      kind: 'table',
      columns: cols.slice(cStart, cEnd),
      rows: cellRows.map(r => r.slice(cStart, cEnd)),
      hidden,
      numeric: numeric.slice(cStart, cEnd),
      note: hidden.size > 0 ? `⊘ hidden by policy: ${[...hidden].join(', ')}` : undefined,
    }),
    chart: () => ({ kind: 'chart', spec: m.chart }),
    lineage: () => ({ kind: 'layers', spec: layers }),
    base: () => sqlPanel('base', m.baseSql),
    runtime: () => sqlPanel('runtime', m.runSql),
    // The KB tab holds the semantic references and, after them, the rules that
    // changed the query: one tab, so the top bar keeps room for the meta.
    kb: () => ({
      kind: 'list',
      items: [...kbItems(), ...ruleItems()],
    }),
    governance: () => ({ kind: 'list', items: [...kbItems(), ...ruleItems()] }),
  }
  function kbItems() {
    return kbRefs.map(ref => {
        const kindName = own(REF_KIND, ref.kind) ?? 'Metric'
        const x = m.expansionFor(kindName, ref.name ?? '')
        return {
          title: cell(ref.name),
          badge: { text: kindName.toUpperCase(), color: templateColor(kindName) },
          lines: [`{{ ${kindName}('${cell(ref.name)}') }}`, ...(x.expr ? [`${x.expr === x.alias ? 'Column' : 'Compiles to'}  ${x.expr}`] : [])],
        }
      })
  }
  function ruleItems() {
    return injections.map(inj => {
        const outcome = own(OUTCOME_BADGE, inj.outcome) ?? { label: clean(inj.outcome ?? 'applied').toUpperCase(), color: '#6b7280' }
        return {
          title: cell(inj.rule_name ?? inj.source_id ?? 'rule'),
          badge: { text: outcome.label, color: outcome.color },
          lines: [
            ...(inj.why ? [clean(inj.why)] : []),
            ...(inj.added_clauses ?? []).map(cl => `+ ${clean(cl)}`),
            ...(inj.transformations ?? []).filter(t => t.column).map(t => `~ ${cell(t.column)} returned as NULL`),
          ],
        }
      })
  }

  // Sized by the first page, so paging to a short last page keeps the height.
  const bodyH = bodyHeightFor(Math.min(result.rows.length, MAX_ROWS), hidden.size > 0)
  // The card shows this many SQL lines; the sidebar shows them all.
  const sqlLines = codeLinesFor(bodyH)

  const isSql = active === 'base' || active === 'runtime'
  const segments: Array<{ id: TabId; label: string; on: boolean; go: TabId }> = [
    { id: 'chart', label: 'Graph', on: active === 'chart', go: 'chart' },
    { id: 'results', label: 'Results', on: active === 'results', go: 'results' },
    { id: 'runtime', label: 'SQL', on: isSql, go: isSql ? active : 'runtime' },
    { id: 'lineage', label: 'Lineage', on: active === 'lineage', go: 'lineage' },
    { id: 'kb', label: `KB (${kbCount + injections.length})`, on: active === 'kb' || active === 'governance', go: 'kb' },
  ]
  const segment = (key: string, label: string, on: boolean, press: () => unknown) => (
    // Every tab is an outlined button (the active one filled), so tabs read as
    // controls and the plain text beside them reads as information.
    <Button key={key} label={label} variant={on ? 'primary' : 'secondary'} onPress={press} />
  )
  const sqlText = clean((active === 'base' ? m.baseSql : m.runSql) ?? '')
  // Feature #1067: every footer reads from the left - the desktop sizes the
  // laid-over controls a little wider than the card's own cells, so a row
  // anchored to the right edge runs past it.
  const n = (x: number) => x.toLocaleString('en-US')
  // The lineage status reads in the native footer, after its buttons.
  const status =
    active === 'lineage'
      ? upstream?.status === 'ok'
        ? upstream.notFound
          ? `${upstream.notFound} isn't in your Graphit org - showing the query only`
          : `Warehouse to result, read from Graphit at ${upstream.loadedAt ?? ''}`
        : upstream?.status === 'loading'
          ? 'Reading the warehouse, data source and KB definitions…'
          : upstream?.status === 'error'
            ? `Upstream not read: ${upstream.error ?? 'unknown error'}`
            : 'Showing the query only; load the upstream for the full chain'
      : undefined
  const card = renderCardSvg({
    logoInner: m.logoInner,
    // Governed is the expected case and goes unsaid; Verified and Ad hoc keep their pill.
    tierLabel: m.tier === 'governed' ? '' : (own(TIER_LABEL, m.tier) ?? clean(m.tier)),
    tierColor: own(TIER_COLOR, m.tier) ?? TIER_COLOR.ad_hoc,
    meta: m.meta.join(' · '),
    panel: panels[active](),
    // Feature #1067: every tab keeps the body height, so switching tabs never
    // changes the card's height.
    body: bodyH,
    bare: true,
  })
  const logo = m.logoInner
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 432 432"><circle cx="216" cy="216" r="216" fill="#222224"/>${m.logoInner}</svg>`
    : ''
  // The one way into the sidebar: every tab's footer starts with Details, which
  // opens the Query details sidebar on the matching tab.
  const detailsTab: DetailsTab = isSql ? 'sql' : active === 'lineage' ? 'lineage' : active === 'kb' || active === 'governance' ? 'kb' : 'results'
  const details = (
    <Button
      key={`details-${m.rowKey}`}
      label="Details ↗"
      variant="secondary"
      onPress={() =>
        m.act.openDetails({
          tab: detailsTab,
          sqlKind: active === 'base' ? 'base' : 'runtime',
          kb: kbRefs.map(ref => {
            const kind = own(REF_KIND, ref.kind) ?? 'Metric'
            const x = m.expansionFor(kind, ref.name ?? '')
            // The full name: the sidebar reads the definition by it and shortens it itself.
            return { kind, name: clean(ref.name ?? ''), alias: x.alias, expansion: x.expr }
          }),
          rules: ruleItems().map(r => ({ title: r.title, badge: r.badge.text, color: r.badge.color, lines: r.lines })),
        })
      }
    />
  )
  const extras = active === 'results' && shown.length > 0 ? (
    <Box justifyContent="flex-start" alignItems="center" gap={3}>
      <Box alignItems="center" gap={2}>
        <Box alignItems="center" gap={1}>
          {m.pageCount > 2 ? <Button key={`pg-first-${m.rowKey}`} label="«" plain dimColor={m.page === 0} onPress={() => m.act.goTo(0)} /> : null}
          {m.pageCount > 1 ? <Button key={`pg-prev-${m.rowKey}`} label="❮" variant="secondary" dimColor={m.page === 0} onPress={() => m.act.goTo(m.page - 1)} /> : null}
          <Text dimColor>{`Rows ${n(m.first + 1)}-${n(m.first + shown.length)} of ${n(result.rows.length)}`}</Text>
          {m.pageCount > 1 ? <Button key={`pg-next-${m.rowKey}`} label="❯" variant="secondary" dimColor={m.page === m.pageCount - 1} onPress={() => m.act.goTo(m.page + 1)} /> : null}
          {m.pageCount > 2 ? <Button key={`pg-last-${m.rowKey}`} label="»" plain dimColor={m.page === m.pageCount - 1} onPress={() => m.act.goTo(m.pageCount - 1)} /> : null}
        </Box>
        {colStarts.length > 1 ? (
          <Box alignItems="center" gap={1}>
            <Button key={`col-prev-${m.rowKey}`} label="❮" variant="secondary" dimColor={colPage === 0} onPress={() => goCols(colPage - 1)} />
            <Text dimColor>{`Columns ${cStart + 1}-${cEnd} of ${cols.length}`}</Text>
            <Button key={`col-next-${m.rowKey}`} label="❯" variant="secondary" dimColor={colPage === colStarts.length - 1} onPress={() => goCols(colPage + 1)} />
          </Box>
        ) : null}
      </Box>
    </Box>
  ) : active === 'lineage' ? (
    <Box justifyContent="flex-start" alignItems="center" gap={1}>
      <Button
        key={`up-load-${m.rowKey}`}
        label={upstream?.status === 'ok' ? 'Reload' : upstream?.status === 'loading' ? 'Loading…' : 'Load upstream'}
        variant="secondary"
        dimColor={upstream?.status === 'loading'}
        onPress={() => m.act.loadUpstream()}
      />
      {status ? <Text dimColor wrap="truncate-end">{status}</Text> : null}
    </Box>
  ) : isSql ? (
    <Box justifyContent="flex-start" alignItems="center" gap={3}>
      {/* Which SQL the panel shows, as a highlighted toggle on the left. */}
      <Box alignItems="center" gap={1}>
        {(['base', 'runtime'] as const).map(kind => (
          <Button
            key={`sql-${kind === 'base' ? 'base' : 'run'}-${m.id}`}
            label={kind === 'base' ? 'As written' : 'As run'}
            variant={active === kind ? 'primary' : 'secondary'}
            onPress={() => m.act.setTab(kind)}
          />
        ))}
      </Box>
      <Box alignItems="center" gap={1}>
      {sqlText ? (
        <Button key={`sql-copy-${m.id}`} label="Copy" plain onPress={() => m.act.copy(formatLines(sqlText).map(lineText).join('\n'))} />
      ) : null}
      {card.more > 0 ? <Text dimColor>{`+${card.more} more line${card.more === 1 ? '' : 's'}`}</Text> : null}
      </Box>
    </Box>
  ) : null
  // The source names the data on the footer's right, except on Lineage, whose
  // status line and graph already name it.
  const source = m.sourceName && active !== 'lineage' ? cell(m.sourceName) : undefined

  // One native card: a hairline frame holding the header (mark, tabs, tier and
  // meta), the panel's picture and the footer. Everything flows in the frame's own
  // layout; nothing is laid over the picture, so no control can drift past its edge.
  return (
    <Box flexDirection="column" marginTop={1} alignSelf="flex-start" borderStyle="round" borderDimColor paddingX={1.5} paddingY={0.5} gap={0.5}>
      <Box alignItems="center" justifyContent="space-between" gap={2}>
        <Box alignItems="center" gap={1} flexShrink={0}>
          {logo ? <Svg key="logo" source={logo} alt="Graphit" width={22} height={22} /> : null}
          <Box alignItems="center">
            {segments.map(t =>
              segment(`tab-${t.id}`, t.label, t.on, async () => {
                await m.act.setTab(t.go)
                if (t.go === 'lineage' && !upstream) await m.act.loadUpstream()
              }),
            )}
          </Box>
        </Box>
        <Box alignItems="center" gap={1} flexShrink={1} minWidth={0}>
          {/* Governed is the expected case and goes unsaid; Verified and Ad hoc keep their mark. */}
          {m.tier !== 'governed' ? (
            <Box flexShrink={0}>
              <Text color={own(TIER_COLOR, m.tier) ?? TIER_COLOR.ad_hoc} wrap="truncate">{`● ${own(TIER_LABEL, m.tier) ?? clean(m.tier)}`}</Text>
            </Box>
          ) : null}
          <Text dimColor wrap="truncate-end">{m.meta.join(' · ')}</Text>
        </Box>
      </Box>
      {/* Feature #1067: the lineage tab draws interactive, so a node's <title> shows its full name on hover. */}
      <Svg key="card" source={card.svg} alt={`Graphit query result: ${m.meta.join(', ')}`} width={card.width} height={card.height} isInteractive={active === 'lineage' || undefined} />
      <Box alignItems="center" justifyContent="space-between" gap={2}>
        <Box alignItems="center" gap={2} flexShrink={1} minWidth={0}>
          {m.nav}
          {details}
          {extras}
        </Box>
        {source ? (
          <Box flexShrink={1} minWidth={0}>
            <Text dimColor wrap="truncate-end">{source}</Text>
          </Box>
        ) : null}
      </Box>
    </Box>
  )
}
