'use client';
import { useCallback, useEffect, useState } from 'react';
type Block = {id:string; type:string; text?:string; url?:string; caption?:string; cells?:string[]; children?:Block[]};
type Data = {title:string; edited:string; blocks:Block[]; error?:string};
const headings: Record<string,string> = {heading_1:'h1',heading_2:'h2',heading_3:'h3'};
function BlockView({b}:{b:Block}) {
  const children = b.children?.length ? <div className="nested">{b.children.map(c=><BlockView key={c.id} b={c}/>)}</div> : null;
  if (headings[b.type]) { const Tag = headings[b.type] as keyof JSX.IntrinsicElements; return <Tag>{b.text}</Tag>; }
  if (b.type === 'paragraph') return <p>{b.text}{children}</p>;
  if (b.type === 'bulleted_list_item' || b.type === 'numbered_list_item' || b.type === 'to_do') return <div className="listline"><span className="dot">{b.type==='numbered_list_item'?'–':b.type==='to_do'?'□':'•'}</span><span>{b.text}{children}</span></div>;
  if (b.type === 'quote' || b.type === 'callout') return <blockquote>{b.text}{children}</blockquote>;
  if (b.type === 'divider') return <hr/>;
  if (b.type === 'bookmark' || b.type === 'embed' || b.type === 'link_preview') return b.url ? <p><a href={b.url} target="_blank" rel="noreferrer">{b.text || b.url} ↗</a></p> : null;
  if (b.type === 'image' || b.type === 'file' || b.type === 'pdf') return b.url ? <p><a href={b.url} target="_blank" rel="noreferrer">{b.caption || '開啟附件'} ↗</a></p> : null;
  if (b.type === 'table_row') return <div className="tableline">{b.cells?.join('　·　')}</div>;
  if (b.type === 'child_page') return <p className="muted">{b.text}</p>;
  return b.text || children ? <p>{b.text}{children}</p> : null;
}
export default function Home() {
  const [data,setData] = useState<Data|null>(null); const [loading,setLoading] = useState(false); const [error,setError] = useState('');
  const refresh = useCallback(async()=>{ setLoading(true); setError(''); try { const r=await fetch('/api/itinerary',{cache:'no-store'}); const j=await r.json(); if(!r.ok) throw new Error(j.error || '讀取失敗'); setData(j); } catch(e:any){setError(e.message || '讀取失敗');} finally{setLoading(false);} },[]);
  useEffect(()=>{refresh();},[refresh]);
  const flights = data?.blocks.find(b=>b.type==='heading_2' && b.text?.includes('航班'));
  return <main className="shell">
    <header className="top"><div className="eyebrow">TRAVEL JOURNAL / 2027</div><div className="toprow"><div><h1>{data?.title || 'Seoul, Korea'}</h1><p className="sub">五天四夜・首爾旅行筆記</p></div><button onClick={refresh} disabled={loading}>{loading?'更新中…':'↻ 更新行程'}</button></div></header>
    {error && <div className="error">目前無法讀取 Notion：{error}<br/><small>請確認 Integration 已被邀請至行程頁面，且 Vercel 環境變數設定正確。</small></div>}
    {data && <><section className="meta"><div><span>TRIP</span><strong>JAN 08 — JAN 12</strong></div><div><span>DESTINATION</span><strong>SEOUL, SOUTH KOREA</strong></div><div><span>DATA SOURCE</span><strong>NOTION · LIVE FETCH</strong></div></section>
      <nav className="daynav">{['Day 1','Day 2','Day 3','Day 4','Day 5'].map((d,i)=><a key={d} href={`#day-${i+1}`}>{d}</a>)}</nav>
      <section className="content"><div className="intro"><span className="eyebrow">THE PLAN</span><h2>行程安排</h2><p>所有內容以 Notion 為準。修改 Notion 後，按右上角更新即可重新載入。</p></div>
      <div className="notioncontent">{data.blocks.map((b,i)=>{const isDay=b.type==='heading_2' && /^Day\s*\d/i.test(b.text||''); const n=isDay?(b.text||'').match(/\d+/)?.[0]:null; return <section id={n?`day-${n}`:undefined} className={isDay?'daysection':''} key={b.id}><BlockView b={b}/></section>;})}</div></section>
      <footer><span>SEOUL TRAVEL NOTES</span><span>Last synced: {new Date(data.edited).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})}</span></footer></>}
  </main>
}
