
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import './globals.css';

type Block = {
  id: string;
  type: string;
  text?: string;
  url?: string;
  caption?: string;
  cells?: string[];
  children?: Block[];
  [key: string]: any;
};

type Data = {
  title: string;
  edited?: string;
  lastEdited?: string;
  blocks: Block[];
  error?: string;
};

const DAY_LABELS = ['1/8 · FRI', '1/9 · SAT', '1/10 · SUN', '1/11 · MON', '1/12 · TUE'];
const DAY_TITLES = ['抵達首爾', '明洞・南大門・弘大', '演唱會日', '中央博物館・聖水', '安國・返程準備'];

function blockText(block: Block) {
  if (typeof block.text === 'string') return block.text;

  const value = block[block.type] ?? {};
  const items = value.rich_text ?? value.title ?? [];

  return items.map((x: any) => x.plain_text ?? x.text?.content ?? '').join('');
}

function BlockView({ block }: { block: Block }) {
  const text = blockText(block);

  if (block.type === 'child_page') {
    return <p className="plan-line">{text}</p>;
  }

  if (block.type === 'divider') {
    return <hr className="soft-rule" />;
  }

  if (block.type === 'to_do') {
    const checked = block.to_do?.checked;
    return (
      <div className="task-line">
        <span className={checked ? 'check checked' : 'check'}>
          {checked ? '✓' : ''}
        </span>
        {text}
      </div>
    );
  }

  if (block.type === 'bulleted_list_item' || block.type === 'numbered_list_item') {
    return (
      <div className="plan-line">
        <span className="bullet">
          {block.type === 'numbered_list_item' ? '—' : '•'}
        </span>
        <div>
          {text}
          {block.children?.length ? (
            <div className="nested">
              {block.children.map(c => <BlockView key={c.id} block={c} />)}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  if (block.type.startsWith('heading_')) {
    const Tag = block.type === 'heading_1' ? 'h2' : block.type === 'heading_2' ? 'h3' : 'h4';
    return <Tag>{text}</Tag>;
  }

  if (block.type === 'paragraph') {
    return text.trim() ? <p className="plan-paragraph">{text}</p> : null;
  }

  if (block.type === 'callout') {
    return (
      <div className="callout">
        {block.callout?.icon?.emoji ? `${block.callout.icon.emoji} ` : ''}
        {text}
      </div>
    );
  }

  if (block.type === 'bookmark' || block.type === 'embed' || block.type === 'link_preview') {
    const url = block.url || text;
    return url ? (
      <a className="external-link" href={url} target="_blank" rel="noreferrer">
        開啟連結 ↗
      </a>
    ) : null;
  }

  if (block.type === 'image' || block.type === 'file' || block.type === 'pdf') {
    return block.url ? (
      <a className="external-link" href={block.url} target="_blank" rel="noreferrer">
        開啟附件 ↗
      </a>
    ) : null;
  }

  return text ? <p className="plan-paragraph">{text}</p> : null;
}

function SectionCard({
  title,
  icon,
  blocks,
  tone = ''
}: {
  title: string;
  icon: string;
  blocks: Block[];
  tone?: string;
}) {
  if (!blocks.length) return null;

  return (
    <section className={`info-card ${tone}`}>
      <div className="card-heading">
        <span className="card-icon">{icon}</span>
        <h3>{title}</h3>
      </div>
      <div className="card-body">
        {blocks.map(b => <BlockView key={b.id} block={b} />)}
      </div>
    </section>
  );
}

export default function Home() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeDay, setActiveDay] = useState(0);
  const [openDay, setOpenDay] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const r = await fetch('/api/itinerary', { cache: 'no-store' });
      const d = await r.json();

      if (!r.ok) throw new Error(d.error || '載入失敗');

      setData(d);
    } catch (e: any) {
      setError(e.message || '載入失敗');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sections = useMemo(() => {
    const groups: { title: string; blocks: Block[] }[] = [];

    (data?.blocks ?? []).forEach(block => {
      if (block.type === 'heading_2') {
        groups.push({ title: blockText(block).trim(), blocks: [] });
      } else if (groups.length) {
        groups[groups.length - 1].blocks.push(block);
      }
    });

    return groups;
  }, [data]);

  const flight = sections.find(s => s.title.includes('航班'))?.blocks ?? [];
  const hotel = sections.find(s => s.title.includes('住宿'))?.blocks ?? [];
  const days = sections.filter(s => /^Day\s*\d/i.test(s.title));
  const extras = sections.find(s => s.title.includes('其餘景點'))?.blocks ?? [];
  const selected = days[activeDay];

  return (
    <main className="app-shell">
      <nav className="nav-bar">
        <a className="brand" href="#">
          <span className="brand-mark">S.</span>
          <span>SEOUL <small>TRAVEL NOTES</small></span>
        </a>
        <div className="nav-right">
          <span className="live-dot" /> NOTION SYNCED
          <button className="refresh-button" onClick={load} disabled={loading}>
            {loading ? '更新中…' : '↻ 更新資料'}
          </button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="kicker">A LITTLE WINTER GETAWAY · 2027</div>
          <h1>Seoul,<br /><em>slowly.</em></h1>
          <p className="hero-desc">
            五天四夜的首爾散步計畫。把想去的地方、想吃的料理，慢慢收進這趟旅程。
          </p>
          <div className="hero-date">
            <span>JAN</span>
            <strong>08—12</strong>
            <span>SEOUL, SOUTH KOREA</span>
          </div>
        </div>
        <div className="hero-art" aria-label="Seoul travel illustration">
          <div className="sun-disc" />
          <div className="hill hill-back" />
          <div className="hill hill-front" />
          <div className="tower"><i /><b /><span /></div>
          <div className="hero-caption">겨울의 서울 <span>·</span> WINTER IN SEOUL</div>
        </div>
      </section>

      {error ? (
        <div className="error-panel">
          <strong>行程讀取時遇到問題</strong>
          <p>{error}</p>
          <small>請確認 Vercel 環境變數，以及 Notion Integration 是否已獲授權讀取行程頁面。</small>
        </div>
      ) : null}

      <section className="trip-overview">
        <div className="section-label">THE JOURNEY <span>01 — 05</span></div>
        <div className="overview-grid">
          <SectionCard title="來回航班" icon="✈" blocks={flight} tone="flight-card" />
          <SectionCard title="入住資訊" icon="⌂" blocks={hotel} tone="hotel-card" />
        </div>
      </section>

      <section className="itinerary-section">
        <div className="section-label">DAY BY DAY <span>YOUR SEOUL STORY</span></div>

        <div className="day-tabs" role="tablist" aria-label="選擇旅程日期">
          {DAY_LABELS.map((label, i) => (
            <button
              key={label}
              role="tab"
              aria-selected={activeDay === i}
              className={activeDay === i ? 'day-tab active' : 'day-tab'}
              onClick={() => {
                setActiveDay(i);
                setOpenDay(true);
              }}
            >
              <small>DAY 0{i + 1}</small>
              <strong>{label.split(' · ')[0]}</strong>
              <span>{['抵達', '探索', '演唱會', '散步', '安國'][i]}</span>
            </button>
          ))}
        </div>

        <div className="day-panel">
          <div className="day-panel-head">
            <div>
              <div className="kicker">
                DAY 0{activeDay + 1} <span>／</span> {DAY_LABELS[activeDay]}
              </div>
              <h2>{DAY_TITLES[activeDay]}</h2>
            </div>
            <button className="collapse-button" onClick={() => setOpenDay(!openDay)}>
              {openDay ? '收合 −' : '展開 +'}
            </button>
          </div>

          {openDay && (
            <div className="timeline">
              {(selected?.blocks ?? []).map((block, i) => (
                <div className="timeline-item" key={block.id}>
                  <div className="timeline-marker">
                    <span>{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="timeline-content">
                    <BlockView block={block} />
                  </div>
                </div>
              ))}

              {!selected && (
                <p className="empty-day">目前找不到這天的行程，請確認 Notion 資料。</p>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="extras-section">
        <div className="section-label">SAVED PLACES <span>IDEAS & MAYBES</span></div>
        <SectionCard title="其他想去的地方" icon="✳" blocks={extras} />
      </section>

      <footer className="footer">
        <div className="footer-brand">S<span>.</span></div>
        <div>
          <strong>SEOUL, 2027</strong>
          <p>Made for slow days and good memories.</p>
        </div>
        <div className="footer-sync">
          CONTENT BY NOTION <span>·</span>{' '}
          {(data?.edited || data?.lastEdited)
            ? `更新於 ${new Date(data.edited || data.lastEdited!).toLocaleDateString('zh-TW')}`
            : '等待同步'}
        </div>
      </footer>
    </main>
  );
}
