/* global React */
const { useState: uSr } = React;

// ============== Rich message cards ==============
// Usage in chat: expert message has a `card` field pointing to one of these.

function ChartBar({ data, title, insight, source }) {
  const max = Math.max(...data.map(d => d.v));
  return (
    <div className="rc rc-chart">
      <div className="rc-head">
        <h4>{title}</h4>
        {source && <span className="rc-src">{source}</span>}
      </div>
      <div className="rc-bars">
        {data.map((d, i) => (
          <div key={i} className="rc-bar-row">
            <div className="rc-bar-lbl">{d.k}</div>
            <div className="rc-bar-track">
              <div className="rc-bar-fill"
                style={{ width: `${(d.v / max) * 100}%`, background: d.c || "var(--accent)" }} />
              <span className="rc-bar-val">{d.v}{d.unit || ""}</span>
            </div>
          </div>
        ))}
      </div>
      {insight && <div className="rc-insight"><Icon name="spark" size={12} />{insight}</div>}
    </div>
  );
}

function ChartLine({ points, title, legend, source, insight }) {
  // points: [[x, y1, y2], ...]
  const w = 320, h = 90, pad = 8;
  const maxY = Math.max(...points.flatMap(p => p.slice(1)));
  const series = legend || [{ k: "series", c: "var(--accent)" }];
  const toPath = (idx) => points.map((p, i) => {
    const x = pad + (i / (points.length - 1)) * (w - pad * 2);
    const y = h - pad - (p[idx + 1] / maxY) * (h - pad * 2);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return (
    <div className="rc rc-chart">
      <div className="rc-head">
        <h4>{title}</h4>
        {source && <span className="rc-src">{source}</span>}
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ marginTop: 4 }}>
        <g stroke="var(--line-2)" strokeWidth="0.6">
          {[0.25, 0.5, 0.75].map(t => (
            <line key={t} x1={pad} x2={w - pad} y1={h - pad - t * (h - pad * 2)} y2={h - pad - t * (h - pad * 2)} />
          ))}
        </g>
        {series.map((s, i) => (
          <g key={i}>
            <path d={toPath(i)} fill="none" stroke={s.c} strokeWidth="1.6" strokeLinecap="round" />
            {points.map((p, j) => {
              const x = pad + (j / (points.length - 1)) * (w - pad * 2);
              const y = h - pad - (p[i + 1] / maxY) * (h - pad * 2);
              return <circle key={j} cx={x} cy={y} r="2" fill={s.c} />;
            })}
          </g>
        ))}
      </svg>
      <div className="rc-legend">
        {series.map((s, i) => (
          <span key={i}><i style={{ background: s.c }} />{s.k}</span>
        ))}
      </div>
      {insight && <div className="rc-insight"><Icon name="spark" size={12} />{insight}</div>}
    </div>
  );
}

function KPIGroup({ title, items, source }) {
  return (
    <div className="rc rc-kpi">
      <div className="rc-head">
        <h4>{title}</h4>
        {source && <span className="rc-src">{source}</span>}
      </div>
      <div className="rc-kpi-grid">
        {items.map((k, i) => (
          <div key={i} className="rc-kpi-cell">
            <div className="kl">{k.label}</div>
            <div className="kv">{k.value}</div>
            {k.delta && (
              <div className={`kd ${k.delta.startsWith("-") ? "down" : "up"}`}>
                {k.delta.startsWith("-") ? "↓" : "↑"} {k.delta.replace("-", "")}
                {k.hint && <span> · {k.hint}</span>}
              </div>
            )}
            {k.spark && (
              <div className="kspark">
                {k.spark.map((s, j) => <span key={j} style={{ height: s + "px" }} />)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function DataTable({ title, cols, rows, source, sortable = true }) {
  const [sortBy, setSortBy] = uSr(null);
  const [desc, setDesc] = uSr(true);
  let sorted = rows;
  if (sortBy !== null) {
    sorted = [...rows].sort((a, b) => {
      const av = a[sortBy], bv = b[sortBy];
      const na = parseFloat(String(av).replace(/[^0-9.-]/g, ""));
      const nb = parseFloat(String(bv).replace(/[^0-9.-]/g, ""));
      const va = isNaN(na) ? av : na, vb = isNaN(nb) ? bv : nb;
      return (va < vb ? -1 : va > vb ? 1 : 0) * (desc ? -1 : 1);
    });
  }
  return (
    <div className="rc rc-table">
      <div className="rc-head">
        <h4>{title}</h4>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {source && <span className="rc-src">{source}</span>}
          <button className="rc-mini-btn" title="导出 CSV"><Icon name="download" size={11} /></button>
        </div>
      </div>
      <div className="rc-tb-wrap">
        <table className="rc-tb">
          <thead>
            <tr>
              {cols.map((c, i) => (
                <th key={i} onClick={() => sortable && (sortBy === i ? setDesc(!desc) : (setSortBy(i), setDesc(true)))}
                  style={{ cursor: sortable ? "pointer" : "default" }}>
                  {c}{sortBy === i && <span>{desc ? " ↓" : " ↑"}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => <td key={j}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CompareCard({ title, options, criteria, recommend }) {
  // criteria: [{k, values:[..], higher:"better"|"worse"|null}]
  const bestIdx = (c) => {
    const nums = c.values.map(v => parseFloat(String(v).replace(/[^0-9.-]/g, "")));
    if (nums.some(isNaN)) return -1;
    if (c.higher === "better") return nums.indexOf(Math.max(...nums));
    if (c.higher === "worse") return nums.indexOf(Math.min(...nums));
    return -1;
  };
  return (
    <div className="rc rc-compare">
      <div className="rc-head">
        <h4>{title}</h4>
      </div>
      <div className="cmp-grid" style={{ gridTemplateColumns: `140px repeat(${options.length}, 1fr)` }}>
        <div />
        {options.map((o, i) => (
          <div key={i} className={`cmp-h ${i === recommend ? "is-rec" : ""}`}>
            <div className="n">{o}</div>
            {i === recommend && <span className="rec">推荐</span>}
          </div>
        ))}
        {criteria.map((c, ci) => {
          const b = bestIdx(c);
          return (
            <React.Fragment key={ci}>
              <div className="cmp-k">{c.k}</div>
              {c.values.map((v, i) => (
                <div key={i} className={`cmp-v ${i === b ? "is-best" : ""} ${i === recommend ? "is-rec-col" : ""}`}>
                  {v}
                </div>
              ))}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function TimelineCard({ title, items }) {
  return (
    <div className="rc rc-timeline">
      <div className="rc-head"><h4>{title}</h4></div>
      <div className="tl">
        {items.map((it, i) => (
          <div key={i} className={`tl-item ${it.done ? "done" : it.active ? "active" : ""}`}>
            <div className="tl-marker" />
            <div className="tl-body">
              <div className="tl-top">
                <span className="tl-ttl">{it.title}</span>
                <span className="tl-when">{it.when}</span>
              </div>
              {it.note && <div className="tl-note">{it.note}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PollCard({ title, question, options, onPick }) {
  const [picked, setPicked] = uSr(null);
  return (
    <div className="rc rc-poll">
      <div className="rc-head"><h4>{title}</h4></div>
      <div className="pq">{question}</div>
      <div className="po-list">
        {options.map((o, i) => (
          <button key={i} className={`po ${picked === i ? "picked" : ""}`}
            onClick={() => { setPicked(i); onPick?.(i); }}>
            <span className="pc" />
            <div className="pt">
              <div className="pt-ttl">{o.t}</div>
              {o.sub && <div className="pt-sub">{o.sub}</div>}
            </div>
            {picked === i && <Icon name="check" size={13} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function ProgressCard({ title, items }) {
  return (
    <div className="rc rc-progress">
      <div className="rc-head"><h4>{title}</h4></div>
      {items.map((it, i) => (
        <div key={i} className="pg-row">
          <div className="pg-top">
            <span>{it.k}</span>
            <span className="mono">{it.v}%</span>
          </div>
          <div className="pg-bar">
            <div className="pg-fill" style={{
              width: it.v + "%",
              background: it.v >= 80 ? "oklch(55% 0.14 160)" : it.v >= 40 ? "var(--accent)" : "oklch(58% 0.14 30)"
            }} />
          </div>
          {it.sub && <div className="pg-sub">{it.sub}</div>}
        </div>
      ))}
    </div>
  );
}

function EvidenceCard({ title, claim, sources }) {
  return (
    <div className="rc rc-evidence">
      <div className="rc-head"><h4>{title}</h4></div>
      <div className="ev-claim">{claim}</div>
      <div className="ev-srcs">
        {sources.map((s, i) => (
          <a key={i} className="ev-src" href="#" onClick={(e) => e.preventDefault()}>
            <div className="ev-n mono">[{i + 1}]</div>
            <div className="ev-info">
              <div className="ev-t">{s.title}</div>
              <div className="ev-u mono">{s.url}</div>
              {s.quote && <div className="ev-q">"{s.quote}"</div>}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

function MapCard({ title, regions }) {
  // regions: [{ name, value, x, y }]
  const max = Math.max(...regions.map(r => r.value));
  return (
    <div className="rc rc-map">
      <div className="rc-head"><h4>{title}</h4></div>
      <div className="mp-wrap">
        <svg viewBox="0 0 320 180" width="100%">
          {/* stylised SE Asia blob */}
          <path d="M40 80 Q60 40 110 50 T210 60 Q250 70 260 110 T220 150 Q160 160 110 150 T40 120 Z"
            fill="var(--bg-sunken)" stroke="var(--line)" strokeWidth="1" />
          {regions.map((r, i) => {
            const rad = 6 + (r.value / max) * 16;
            return (
              <g key={i}>
                <circle cx={r.x} cy={r.y} r={rad} fill="var(--accent)" fillOpacity="0.28" />
                <circle cx={r.x} cy={r.y} r="3" fill="var(--accent)" />
                <text x={r.x} y={r.y - rad - 4} fontSize="9" fill="var(--ink-2)" textAnchor="middle" fontFamily="var(--font-sans)">
                  {r.name} · {r.value}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ============== Dispatcher ==============
function RichCard({ card }) {
  if (!card) return null;
  const types = {
    "chart-bar": ChartBar,
    "chart-line": ChartLine,
    "kpi": KPIGroup,
    "table": DataTable,
    "compare": CompareCard,
    "timeline": TimelineCard,
    "poll": PollCard,
    "progress": ProgressCard,
    "evidence": EvidenceCard,
    "map": MapCard,
  };
  const C = types[card.type];
  if (!C) return null;
  return <C {...card.props} />;
}

// ============== Showcase scene for demo ==============
const SHOWCASE_CARDS = [
  {
    expert: "research", expertName: "研究专家", color: "oklch(60% 0.1 330)",
    text: "基于公开数据，东南亚五国智能家居市场 2025 Q3 排名如下，印尼依然领先：",
    card: {
      type: "chart-bar",
      props: {
        title: "东南亚智能家居市场规模",
        source: "Statista · Q3 2025",
        insight: "印尼占 38%，是越南的 2.3 倍。若聚焦主力，建议以印尼+泰国为第一波",
        data: [
          { k: "印尼 🇮🇩", v: 1.82, unit: "B", c: "oklch(60% 0.14 30)" },
          { k: "泰国 🇹🇭", v: 1.24, unit: "B", c: "oklch(60% 0.14 60)" },
          { k: "越南 🇻🇳", v: 0.78, unit: "B", c: "oklch(60% 0.14 120)" },
          { k: "马来 🇲🇾", v: 0.62, unit: "B", c: "oklch(60% 0.14 200)" },
          { k: "菲律宾 🇵🇭", v: 0.48, unit: "B", c: "oklch(60% 0.14 258)" },
        ],
      },
    },
  },
  {
    expert: "fin", expertName: "财务专家", color: "oklch(58% 0.12 160)",
    text: "我把三种定价策略的 5 年现金流跑了一下，渗透定价的 NPV 最高：",
    card: {
      type: "kpi",
      props: {
        title: "三种定价方案 · 5 年 NPV 对比",
        source: "财务模型 v2.3 · 折现率 12%",
        items: [
          { label: "撇脂定价", value: "¥12.4M", delta: "-22%", hint: "vs 基准", spark: [8,6,5,4,3] },
          { label: "基准定价", value: "¥15.9M", delta: "0%", hint: "baseline", spark: [8,9,10,11,12] },
          { label: "渗透定价", value: "¥19.2M", delta: "+21%", hint: "vs 基准 · 推荐", spark: [5,8,12,16,20] },
        ],
      },
    },
  },
  {
    expert: "pm", expertName: "产品专家", color: "oklch(62% 0.14 258)",
    text: "我建议按这个时间线推进，Q2 之前要完成印尼本地化和第一批样品：",
    card: {
      type: "timeline",
      props: {
        title: "2026 GTM 时间线",
        items: [
          { title: "市场验证 · 焦点小组", when: "2026 Q1", note: "雅加达 + 曼谷 各 2 场", done: true },
          { title: "产品本地化 v1", when: "2026 Q1 末", note: "6 语言 · IDR/THB 双币种", done: true },
          { title: "Shopee/Lazada 首发", when: "2026 Q2", note: "先印尼站，7 天引入期", active: true },
          { title: "KOL 种草 · 50 人", when: "2026 Q2", note: "家居博主 · 科技博主 各半" },
          { title: "线下体验店 · 3 家", when: "2026 Q3", note: "雅加达商圈旗舰" },
        ],
      },
    },
  },
  {
    expert: "legal", expertName: "法务专家", color: "oklch(55% 0.1 30)",
    text: "不同渠道的合规要求差别挺大，我做了一个对比：",
    card: {
      type: "compare",
      props: {
        title: "三种入市路径 · 合规维度",
        options: ["直营跨境", "本地代理", "合资公司"],
        recommend: 1,
        criteria: [
          { k: "合规成本", values: ["¥120K", "¥80K", "¥450K"], higher: "worse" },
          { k: "数据落地要求", values: ["低", "中", "高"] },
          { k: "利润率", values: ["32%", "26%", "38%"], higher: "better" },
          { k: "准备周期", values: ["2 个月", "1 个月", "6 个月"], higher: "worse" },
          { k: "退出成本", values: ["低", "低", "高"] },
        ],
      },
    },
  },
  {
    expert: "research", expertName: "研究专家", color: "oklch(60% 0.1 330)",
    text: "我把关键用户调研数据整理成表格，带源数据链接：",
    card: {
      type: "table",
      props: {
        title: "目标用户画像调研",
        source: "N=1,204 · 2025-11",
        cols: ["细分人群", "占比", "月收入", "付费意愿", "首选渠道"],
        rows: [
          ["都市白领", "38%", "USD 800", "高", "Shopee"],
          ["新中产家庭", "24%", "USD 1,500", "极高", "线下"],
          ["Z 世代", "21%", "USD 400", "中", "TikTok"],
          ["小企业主", "11%", "USD 2,200", "高", "官网"],
          ["数字游民", "6%", "USD 3,100", "极高", "Lazada"],
        ],
      },
    },
  },
  {
    expert: "research", expertName: "研究专家", color: "oklch(60% 0.1 330)",
    text: "目标市场的地理分布如下 — 点代表市场规模：",
    card: {
      type: "map",
      props: {
        title: "东南亚市场热力",
        regions: [
          { name: "雅加达", value: 1.82, x: 160, y: 115 },
          { name: "曼谷", value: 1.24, x: 115, y: 80 },
          { name: "河内", value: 0.78, x: 170, y: 65 },
          { name: "吉隆坡", value: 0.62, x: 125, y: 110 },
          { name: "马尼拉", value: 0.48, x: 225, y: 85 },
        ],
      },
    },
  },
  {
    expert: "pm", expertName: "产品专家", color: "oklch(62% 0.14 258)",
    text: "为了推进，我需要你拍板核心策略：",
    card: {
      type: "poll",
      props: {
        title: "决策：2026 主打策略",
        question: "请选择下半年主推方向（可会后修改）",
        options: [
          { t: "全功能高端线", sub: "对标 Google Nest · 单价 ¥2,000+" },
          { t: "性价比主力", sub: "对标小米 · 单价 ¥400–¥800" },
          { t: "垂直场景（养老）", sub: "银发用户专属 · 高 ARPU" },
        ],
      },
    },
  },
  {
    expert: "pm", expertName: "产品专家", color: "oklch(62% 0.14 258)",
    text: "这是当前各子项的准备进度：",
    card: {
      type: "progress",
      props: {
        title: "GTM 准备度 · 2026-01-15 快照",
        items: [
          { k: "产品本地化", v: 82, sub: "印尼/泰语完成，马来语剩余 2 模块" },
          { k: "供应链就绪", v: 64, sub: "马来西亚仓已建，泰国仓谈判中" },
          { k: "KOL 招募", v: 35, sub: "首批 12/50 已签，预算待拍板" },
          { k: "合规材料", v: 91, sub: "印尼 SNI 认证待签发" },
          { k: "财务建模", v: 100, sub: "3 个版本对比 + 敏感性" },
        ],
      },
    },
  },
  {
    expert: "research", expertName: "研究专家", color: "oklch(60% 0.1 330)",
    text: "以下是重要结论的证据来源：",
    card: {
      type: "evidence",
      props: {
        title: "关键事实核查",
        claim: "印尼家庭互联网覆盖率 2024 年达 78%，是东南亚增长最快的市场。",
        sources: [
          { title: "APJII 2024 年互联网普及率报告", url: "apjii.or.id/survei2024", quote: "78.0% of Indonesian households now have fixed internet access" },
          { title: "Statista · SEA Connectivity Index", url: "statista.com/sea-2024", quote: "Indonesia leads growth with +12.4 pts YoY" },
          { title: "Bain & Co · e-Conomy SEA 2024", url: "bain.com/econ-sea-24" },
        ],
      },
    },
  },
  {
    expert: "fin", expertName: "财务专家", color: "oklch(58% 0.12 160)",
    text: "如果按推荐方案执行，前 6 个季度营收走势如下：",
    card: {
      type: "chart-line",
      props: {
        title: "2026–27 营收预测 · 渗透定价",
        source: "财务模型 v2.3",
        insight: "Q4 即可转正现金流，IRR 34%",
        legend: [
          { k: "乐观", c: "oklch(55% 0.14 160)" },
          { k: "基准", c: "oklch(62% 0.14 258)" },
          { k: "保守", c: "oklch(65% 0.14 30)" },
        ],
        points: [
          ["Q1", 2, 1.6, 1.2],
          ["Q2", 4.5, 3.6, 2.8],
          ["Q3", 7.8, 6.1, 4.6],
          ["Q4", 12.4, 9.2, 6.8],
          ["Q5", 18.8, 13.6, 9.8],
          ["Q6", 26.2, 18.4, 13.2],
        ],
      },
    },
  },
];

Object.assign(window, {
  RichCard, SHOWCASE_CARDS,
  ChartBar, ChartLine, KPIGroup, DataTable,
  CompareCard, TimelineCard, PollCard, ProgressCard, EvidenceCard, MapCard,
});
