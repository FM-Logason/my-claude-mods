# my-claude-mods

Private Claude Code plugin marketplace: the token-saving-mods set plus usage-panel.

## Install on a computer
```
/plugin marketplace add <owner>/my-claude-mods
/plugin install usage-panel@my-claude-mods
```

## Load in cloud sessions (claude.ai/code)
Add to the project repo's `.claude/settings.json` and commit:
```json
{
  "extraKnownMarketplaces": {
    "my-claude-mods": { "source": { "source": "github", "repo": "<owner>/my-claude-mods" } }
  },
  "enabledPlugins": { "usage-panel@my-claude-mods": true }
}
```
Since the repo is private, the cloud session's GitHub access must include it.
