import { NextResponse } from 'next/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const BASE = 'https://api.notion.com/v1';
async function getChildren(blockId: string, token: string): Promise<any[]> {
  let cursor: string | undefined;
  const all: any[] = [];
  do {
    const url = new URL(`${BASE}/blocks/${blockId}/children`);
    url.searchParams.set('page_size', '100');
    if (cursor) url.searchParams.set('start_cursor', cursor);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28' }, cache: 'no-store' });
    if (!res.ok) throw new Error(`Notion API ${res.status}: ${await res.text()}`);
    const data = await res.json(); all.push(...(data.results || [])); cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return all;
}
function plain(rt: any[] = []) { return rt.map(x => x.plain_text || x.text?.content || '').join(''); }
async function normalize(blocks: any[], token: string, depth = 0): Promise<any[]> {
  const out = [];
  for (const b of blocks) {
    const type = b.type; const v = b[type] || {};
    let item: any = { id: b.id, type, text: '' };
    if (v.rich_text) item.text = plain(v.rich_text);
    else if (v.title) item.text = plain(v.title);
    else if (type === 'child_page') item.text = v.title || '';
    else if (type === 'bookmark' || type === 'embed' || type === 'link_preview') { item.text = v.url || ''; item.url = v.url; }
    else if (type === 'image' || type === 'file' || type === 'pdf') { item.url = v.external?.url || v.file?.url || ''; item.caption = plain(v.caption); }
    else if (type === 'table_row') item.cells = (v.cells || []).map(plain);
    if (v.url && !item.url) item.url = v.url;
    if (b.has_children && depth < 4) item.children = await normalize(await getChildren(b.id, token), token, depth + 1);
    out.push(item);
  }
  return out;
}
export async function GET() {
  const token = process.env.NOTION_TOKEN; const pageId = process.env.NOTION_PAGE_ID;
  if (!token || !pageId) return NextResponse.json({ error: 'Missing NOTION_TOKEN or NOTION_PAGE_ID.' }, { status: 500 });
  try {
    const pageRes = await fetch(`${BASE}/pages/${pageId}`, { headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28' }, cache: 'no-store' });
    if (!pageRes.ok) throw new Error(`Cannot read Notion page (${pageRes.status}). Check token and page connection.`);
    const page = await pageRes.json();
    const blocks = await getChildren(pageId, token);
    return NextResponse.json({ title: page.properties?.title?.title?.[0]?.plain_text || page.properties?.Name?.title?.[0]?.plain_text || 'Seoul Trip', edited: page.last_edited_time, blocks: await normalize(blocks, token) }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  } catch (e: any) { return NextResponse.json({ error: e.message || 'Unable to load Notion content.' }, { status: 502 }); }
}
