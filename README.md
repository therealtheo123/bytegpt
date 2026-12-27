# ByteGPT backup

Source of https://chatbotai-8a1.pages.dev as last deployed on 26 December 2026 (US Pacific).

- `_worker.js`: the chat page, chat backend and admin pages
- `schema.sql`: the database tables (structure only, no logs)

## To restore
1. Create a Cloudflare D1 database, run `schema.sql` in it, and bind it to the Pages project as `DB`.
2. Add the secrets `OPENAI_API_KEY` and `ADMIN_PASSWORD` (12 characters or more). Sign in at `/admin` as `admin`, then add your own username and remove `admin`.
3. Put `_worker.js` in a folder of its own, say `dist`, and run `npx wrangler pages deploy dist --project-name chatbotai`.

No passwords, API keys or chat logs are included.
