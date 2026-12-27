# Production promotion of reviewed 1.23.0-rc.1

Owner approved staging commit dabfdad96f8daa86c5f39814b3fdb5d5999a1b86. Production assets are promoted from that candidate with environment metadata and the existing production contact settings. No calculator, example, authentication or MCP changes.

Retire the five obsolete preview entry points, their existing workers and the repository root entry using the prepared redirects. Preserve immutable files and history. The labelled staging preview remains available. The GitHub sigfi mirror serves the same current app; no older calculator is linked from the current product.

Previous production: 1.22.0, commit e466a207735a9042ff010f1e2254d9afadf1062e, Render deploy dep-dcog1e4s728c7390rk5g. Roll back only the standalone service and, if necessary, restore the separately recorded retired route blobs. Do not revert unrelated repository changes.

Already-open pages are never forcibly reloaded. Offline devices must reconnect to receive updated workers. Unsaved answers are not transferred across origins.
