# my-claude-mods

Private Claude Code plugin marketplace: the token-saving-mods set plus usage-panel, and HeyGen's HyperFrames video skills.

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

## HyperFrames video skills
`hyperframes` is not copied into this repo: its marketplace entry points at
[heygen-com/hyperframes](https://github.com/heygen-com/hyperframes), pinned to tag `v0.10.43`.
To move to a newer release, change `ref` and `version` in `.claude-plugin/marketplace.json`.

It adds 9 skills: `hyperframes` (read first), `hyperframes-cli`, `hyperframes-registry`, `media-use`,
`reverse-any-video`, `style-sampling`, `figma`, `slideshow`, `remotion-to-hyperframes`.
They run the `hyperframes` npm CLI through `npx` (needs Node 22+, Chrome and ffmpeg for rendering),
and ask once before sending HeyGen a usage note; say no to skip it.

This repo's own `.claude/settings.json` enables `hyperframes@my-claude-mods`, so any session
working in this repo (including cloud project threads) installs it at start.
On a computer: `/plugin install hyperframes@my-claude-mods`.
