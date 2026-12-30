# factory-session-manager

A tiny local web app to delete Factory Desktop and Droid CLI sessions, which Factory doesn't let you delete from the Web UI, desktop app, or CLI. It talks to the Factory API directly.

Run:

```
ilfs@ilfs:~/Public/factory-session-manager$ node factory-proxy.mjs
```

Open http://localhost:8787 in your browser.

You'll need an API token: log into Factory Web, then go to **Settings > Agent Profiles > API Keys**.

![Factory Session Manager](factory-droid-cli-sessions.webp)
