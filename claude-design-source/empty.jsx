/* global React */
const { useState: uS_e, useEffect: uE_e } = React;

// ============== Carina Mark (logo icon) ==============
// A minimal constellation: 3 nodes linked, with a central gem — speaks to
// "multiple experts converging around a single idea".
function CarinaMark({ size = 28, tone = "ink", className = "" }) {
  const fg = tone === "invert" ? "var(--bg)" : "var(--ink)";
  const soft = tone === "invert" ? "var(--bg)" : "var(--ink)";
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className}
      style={{ display: "block" }}>
      {/* outer rounded square */}
      <rect x="1" y="1" width="38" height="38" rx="10"
        stroke={fg} strokeOpacity="0.12" fill="none" />
      {/* constellation lines */}
      <path d="M11 13 L20 20 L29 12 M20 20 L20 30"
        stroke={fg} strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round" />
      {/* nodes */}
      <circle cx="11" cy="13" r="2.2" fill={fg} />
      <circle cx="29" cy="12" r="2.2" fill={fg} />
      <circle cx="20" cy="30" r="2.2" fill={fg} />
      {/* center gem */}
      <g transform="translate(20 20)">
        <path d="M 0 -5 L 4.3 0 L 0 5 L -4.3 0 Z" fill="var(--accent)" />
        <path d="M 0 -5 L 4.3 0 L 0 0 Z" fill="var(--accent)" fillOpacity="0.6" />
        <path d="M 0 -5 L -4.3 0 L 0 0 Z" fill="var(--accent)" fillOpacity="0.85" />
      </g>
    </svg>
  );
}

// ============== Empty chat view ==============
function EmptyChat({ onStart }) {
  const hr = new Date().getHours();
  const greet = hr < 6 ? "夜深了" : hr < 12 ? "早上好" : hr < 14 ? "中午好" : hr < 18 ? "下午好" : "晚上好";
  const [val, setVal] = uS_e("");
  const [mention, setMention] = uS_e(null);

  const starters = [
    { ic: "spark", t: "帮我起草下半年 GTM 策略", sub: "@产品 + @商业化" },
    { ic: "flow", t: "评审这份销售合同的关键风险", sub: "@法务 + @财务" },
    { ic: "flash", t: "跑一次本周的竞品情报", sub: "调用「竞品周报」技能" },
    { ic: "users", t: "为「东南亚市场」组一个工作组", sub: "自动邀请相关专家" },
  ];

  const suggested = [
    { av: "产", nm: "产品专家", color: "oklch(62% 0.14 258)" },
    { av: "财", nm: "财务专家", color: "oklch(58% 0.12 160)" },
    { av: "法", nm: "法务专家", color: "oklch(55% 0.1 30)" },
    { av: "销", nm: "销售专家", color: "oklch(60% 0.13 60)" },
    { av: "研", nm: "研究专家", color: "oklch(60% 0.1 330)" },
  ];

  const submit = () => {
    if (!val.trim()) return;
    onStart?.(val);
    setVal("");
  };

  return (
    <div className="empty-chat">
      {/* ambient constellation backdrop */}
      <svg className="empty-bg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="glow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.07" />
            <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.02" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <pattern id="grid" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="var(--ink)" strokeOpacity="0.035" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <rect width="100%" height="100%" fill="url(#glow)" />
        {/* constellation nodes */}
        {[[240,180],[380,260],[520,190],[680,240],[820,160],[950,280],[310,520],[480,600],[660,560],[840,640],[990,540],[170,420],[740,420]]
          .map(([x,y],i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.5 : 1.5}
              fill="var(--ink)" fillOpacity={i % 3 === 0 ? 0.18 : 0.1}>
              <animate attributeName="fillOpacity"
                values={`${i%3===0?0.22:0.1};${i%3===0?0.08:0.04};${i%3===0?0.22:0.1}`}
                dur={`${3 + (i%4)}s`} repeatCount="indefinite" />
            </circle>
          ))}
        {/* a few faint links */}
        <g stroke="var(--ink)" strokeOpacity="0.07" strokeWidth="0.8" fill="none">
          <path d="M240 180 L380 260 L520 190 L680 240 L820 160" />
          <path d="M310 520 L480 600 L660 560 L840 640" />
          <path d="M170 420 L480 600" />
          <path d="M740 420 L820 160" />
        </g>
      </svg>

      <div className="empty-inner">
        <div className="empty-mark"><CarinaMark size={48} /></div>
        <div className="empty-greet">
          <span className="greet">{greet}</span>
          <h1>今天要和谁一起工作？</h1>
          <div className="hint">
            <span className="kbd">@</span> 召集专家 ·
            <span className="kbd">/</span> 使用技能 ·
            <span className="kbd">⌘ K</span> 快捷命令
          </div>
        </div>

        <div className="empty-composer">
          <div className="experts-hint">
            <span className="lbl">建议召集</span>
            <div className="av-row">
              {suggested.map((e, i) => (
                <div key={e.av} className="ava" style={{ background: e.color, zIndex: 10 - i }}
                  title={e.nm}>{e.av}</div>
              ))}
              <div className="ava more">+7</div>
            </div>
          </div>
          <div className="composer-box">
            <textarea
              placeholder="描述你想要解决的问题…例如：帮我策划面向东南亚市场的智能家居上市计划"
              value={val}
              onChange={(e) => setVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
                if (e.key === "@") setMention(true);
              }}
              rows={3}
            />
            <div className="composer-bar">
              <div className="tools">
                <button title="附件"><Icon name="paperclip" size={14} /></button>
                <button title="@专家"><span style={{ fontSize: 13, fontFamily: "var(--font-mono)" }}>@</span></button>
                <button title="/ 技能"><Icon name="flash" size={13} /></button>
                <div className="model-pick">
                  <Icon name="spark" size={12} />
                  <span>Claude Opus 4.5</span>
                  <Icon name="arrow" size={10} />
                </div>
              </div>
              <button className={`send ${val.trim() ? "ready" : ""}`} onClick={submit}>
                <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="empty-starters">
          {starters.map((s, i) => (
            <button key={i} className="starter" onClick={() => onStart?.(s.t)}>
              <div className="sic"><Icon name={s.ic} size={13} /></div>
              <div className="stx">
                <div className="st">{s.t}</div>
                <div className="ss">{s.sub}</div>
              </div>
              <Icon name="arrow" size={11} className="sarrow" />
            </button>
          ))}
        </div>

        <div className="empty-foot">
          <div className="foot-item">
            <CarinaMark size={16} />
            <span>你所在的工作空间：<b>Carina 股份</b></span>
          </div>
          <div className="dot" />
          <div className="foot-item">6 位成员在线 · 12 位专家可召集</div>
          <div className="dot" />
          <div className="foot-item">最近协作：竞品周报、合同评审、Q3 OKR</div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { CarinaMark, EmptyChat });
