import { atom, read, update } from 'claude-code'
import type { Register, SessionMeasureInput, SessionUsage } from 'claude-code'

import type { UsageSnapshot } from '../types'

const PANE = 'usage-panel'
const TITLE = 'Usage'
const usage = atom({ plugin: 'usage-panel', key: 'usage' } as const, null, {
  shape: 'usage-1',
})

const snapshot = (u: SessionMeasureInput | SessionUsage, now: number): UsageSnapshot => ({
  tokens: u.context.tokens,
  window: u.context.window,
  percent: u.context.percent,
  limits: u.rateLimits.map(r => ({ kind: r.kind, percentUsed: r.percentUsed, resetsAt: r.resetsAt })),
  usd: u.cost?.usd,
  hasUnknownPrice: u.cost?.hasUnknownPrice === true,
  measuredAt: now,
})

const LABELS: Record<string, string> = {
  five_hour: '5-hour limit',
  seven_day: 'Weekly limit',
  spend_limit: 'Spend limit',
}

const bar = (pct: number, width = 20) => {
  const filled = Math.max(0, Math.min(width, Math.round((pct / 100) * width)))
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

const tone = (pct: number) => (pct >= 90 ? 'red' : pct >= 70 ? 'yellow' : 'green')

const fmtTokens = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`

const fmtReset = (iso: string | undefined, now: number) => {
  if (!iso) return ''
  const ms = Date.parse(iso) - now
  if (!Number.isFinite(ms) || ms <= 0) return 'resets now'
  const mins = Math.round(ms / 60000)
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  return `resets in ${d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`}`
}

const fmtTime = (ms: number) => {
  const t = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(t.getHours())}:${p(t.getMinutes())}:${p(t.getSeconds())}`
}

export const register: Register = (on, options) => {
  // The "Show usage pane" switch in the mod's settings; on unless turned off.
  const showPane = options.showPane !== false

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'usage-panel',
      description: 'Open the live usage pane',
    })
    // Changing the switch reloads the mod and runs this again.
    if (showPane) void $.ui.open({ id: PANE, title: TITLE })
    else void $.ui.close({ id: PANE })
    const ran = await next(e)
    const u = await $.session.usage()
    const now = await $.clock.now()
    await update($, usage, () => snapshot(u, now))
    return ran
  })

  on('command.run', { command: 'usage-panel' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'Usage pane opened.' }
  })

  // Fires after every turn and whenever a rate-limit window moves a point.
  on('session.measure', async ($, e, next) => {
    const now = await $.clock.now()
    await update($, usage, () => snapshot(e, now))
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const u = await read($, usage)
    const now = await $.clock.now()

    if (!u) return <Text dimColor>Waiting for the first reading…</Text>

    const ctxPct = u.percent ?? 0

    return (
      <Box flexDirection="column">
        <Text bold>Context</Text>
        <Text color={tone(ctxPct)}>
          {bar(ctxPct)} {u.percent ?? '–'}%
        </Text>
        <Text dimColor>
          {u.tokens !== undefined ? fmtTokens(u.tokens) : '–'} / {fmtTokens(u.window)} tokens
        </Text>

        <Text> </Text>
        <Text bold>Rate limits</Text>
        {u.limits.length === 0 && <Text dimColor>No reading yet (needs a subscription).</Text>}
        {u.limits.map(l => (
          <Box flexDirection="column">
            <Text>{LABELS[l.kind] ?? l.kind}</Text>
            <Text color={tone(l.percentUsed)}>
              {bar(l.percentUsed)} {l.percentUsed}%
            </Text>
            {l.resetsAt && <Text dimColor>{fmtReset(l.resetsAt, now)}</Text>}
          </Box>
        ))}

        <Text> </Text>
        <Text bold>Session cost (estimate)</Text>
        <Text>
          {u.usd !== undefined ? `$${u.usd.toFixed(2)}` : '–'}
          {u.hasUnknownPrice ? ' *' : ''}
        </Text>
        {u.hasUnknownPrice && <Text dimColor>* includes a model with no known price</Text>}

        <Text> </Text>
        <Text dimColor>Updated {fmtTime(u.measuredAt)}</Text>
      </Box>
    )
  })
}
