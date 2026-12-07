import type { Shaped } from 'claude-code'

export type UsageLimit = { kind: string; percentUsed: number; resetsAt?: string }

export type UsageSnapshot = {
  tokens?: number
  window: number
  percent?: number
  limits: UsageLimit[]
  usd?: number
  hasUnknownPrice: boolean
  measuredAt: number
}

declare module 'claude-code' {
  interface PluginState {
    'usage-panel': { usage: Shaped<UsageSnapshot | null> }
  }
}
