# One studio for the whole team

Run the studio on a server, and everyone works in the same place: the same brands, looks, calendar and results. Each person signs in as themselves and sees only the brands you give them.

## Put it up

1. A machine with 4 processor cores and 8 GB of memory, Docker, and an address with https in front of it (Coolify, Caddy or Traefik all do this).
2. `RF_PASSWORD="a long sentence you will remember" docker compose up -d --build`. The first build downloads about 630 MB for the free voice.
3. Behind a proxy, also set `RF_PROXY=1`, so wrong passwords are counted for each visitor. On a machine shared with other apps, limit the container to 2 processors and set `RF_WORKERS=2`.
4. Open the address. Leave the email empty and type the studio password. That is the owner.

Everything lives in the `projects` volume. Back that up and you have it all.

## Let people in

**Team, Let someone in.** Give a name, an email, what they may do and which brands. You get a link to send them yourself, because the studio sends no email. It works once, for seven days, and they choose their own password on it.

| | Look | Make | Post | Facts of the brand | Accounts, keys, team |
|---|---|---|---|---|---|
| Can look | yes | | | | |
| Can make | yes | yes | asks | | |
| Can make and post | yes | yes | yes | yes | |
| Runs the studio | yes | yes | yes | yes | yes |

A brand someone was not given doesn't exist for them: not in a list, a file, a job or an answer from their AI app. When someone who can't post finishes a reel, they press **Ask to post**, and it waits on the Home page of whoever can.

Take someone out and their sessions, access keys and AI apps stop at once. A new password does the same to their old sessions.

## Everyone uses their own AI subscription

Each person opens **Connections** and connects the app they already pay for. The page has the exact steps for each.

- **Claude**: Customize, Connectors, Add custom connector, then the studio's address with `/mcp` at the end.
- **ChatGPT**: Plugins, add a custom MCP server, the same address.
- **Codex**: `codex mcp add reels --url https://your-studio/mcp`, then `codex mcp login reels`.
- **Claude Code**: `claude mcp add --transport http reels https://your-studio/mcp`.
- **Muse Code, Cursor, Gemini CLI** and anything else that speaks MCP: the page has the lines to paste.

They sign in as themselves, so the app gets their brands and their permissions and no more. The writing happens in their app, on their plan. The studio lays it out, draws it, voices it, renders and checks it.

What this can't do: a Claude or ChatGPT subscription can't be plugged into the studio's own Create box, because neither company lets a website sign in with one. For that box the server needs `OPENAI_API_KEY`, or people write through their own app instead.

## What to know

- One video renders at a time. The rest wait their turn.
- Signing in to YouTube or Instagram from Connections needs the address people use for the studio to be the one in `RF_URL`, because that address is registered with Google and Meta as the place to return to. Google keeps a sign-in for only 7 days while its consent screen is in testing, so publish it. Until Meta has reviewed your app, only Instagram accounts with a role on it can connect.
- A brand's agents can start a run by themselves: Agents, then the schedule button. The run stops at the finished video and waits for a person who may post. Set `RF_NOTIFY_URL` to a webhook (Slack, Discord, ntfy) and the server sends one line there when a run is waiting. Finding topics and writing need a writer on the server; without one the run waits for a connected AI app, or you start it from your own words.
- Passwords are stored as scrypt hashes, invitations and access keys as SHA-256 hashes, in files only the server's user can read.
- `RF_AUTOPUBLISH=1` posts what is on the calendar for a directly connected Instagram account. With it on, only people who may post can put a date on a reel.
