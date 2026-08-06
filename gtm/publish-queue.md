# DoOnce — publish queue (non-LinkedIn)

Post these in order. Check off after live. Log views after 24h.

## Already live
- [x] GitHub gist — https://gist.github.com/ivandubovyi/4425ec3cb6612528dfed6cc161526b4b
- [x] GitHub issue — https://github.com/ivandubovyi/teachloop/issues/1
- [x] Prod site — https://teachloop-iota.vercel.app/chat

## Needs your account (agent has no API keys)
- [ ] X thread — `tweets/doonce-launch/`
- [ ] X square — `tweets/doonce-square/`
- [ ] X math — `tweets/public-math/`
- [ ] Bluesky — `node scripts/post-bsky.mjs` (set BSKY_HANDLE + BSKY_APP_PASSWORD)
- [ ] TikTok Short A–G — `gtm/shorts/` covers + `scripts.md`
- [ ] YouTube Shorts — same verticals + `youtube-descriptions.md`
- [ ] Instagram Reels — same verticals
- [ ] Threads — `gtm/one-liners.md`
- [ ] Dev.to — `gtm/devto/`
- [ ] Indie Hackers — `gtm/indiehackers.md`
- [ ] Reddit/HN — `gtm/reddit-hn.md`

## Unlock auto-post
```bash
# Bluesky
export BSKY_HANDLE=you.bsky.social
export BSKY_APP_PASSWORD=xxxx
node scripts/post-bsky.mjs

# X
export X_API_KEY=... X_API_SECRET=... X_ACCESS_TOKEN=... X_ACCESS_SECRET=...
node scripts/post-x.mjs
```

## Log views
`npm run log-views -- tiktok 12000`
