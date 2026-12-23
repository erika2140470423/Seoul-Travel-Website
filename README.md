# Seoul Trip Website (Notion → read-only website)

A minimal responsive Next.js site. It reads one Notion page server-side and refreshes only when the visitor presses the refresh button (plus initial page load). The Notion token is never sent to the browser.

## 1. Notion setup
- Create an internal integration with **Read content** capability only.
- Copy its secret. Do not commit it or share it publicly.
- Open the `1/8~1/12 Seoul` page in Notion → `•••` → Connections → connect the integration.

## 2. Deploy on Vercel (free Hobby plan)
1. Create a GitHub repository and upload the contents of this folder.
2. In Vercel, choose **Add New → Project**, import that repository.
3. Before deploying, add Environment Variables:
   - `NOTION_TOKEN` = your integration secret
   - `NOTION_PAGE_ID` = `43d1af73-0fbb-805c-bc1a-cd807ef01b89`
4. Deploy. Vercel will provide a public `*.vercel.app` URL.

If you already deployed before adding variables, open Project → Settings → Environment Variables, add them, then redeploy.

## Local development
- `npm install`
- Copy `.env.example` to `.env.local`, then fill `NOTION_TOKEN`.
- `npm run dev`

## Security
- Keep `NOTION_TOKEN` only in Vercel Environment Variables / `.env.local`.
- Never add the token to client components, source control, screenshots, or chat.
- This site is public and read-only. Anyone with the URL can see the itinerary.
