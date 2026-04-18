/* global React */
const { useState, useEffect, useRef, useMemo } = React;

// -------------------- Icons --------------------
const Icon = ({ name, size = 16, stroke = 1.6 }) => {
  const common = {
    width: size, height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  const paths = {
    chat: <><path d="M4 5h16v12H8l-4 4z" /></>,
    grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    plug: <><path d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0V8zM12 17v4"/></>,
    flow: <><rect x="3" y="4" width="6" height="6" rx="1"/><rect x="15" y="4" width="6" height="6" rx="1"/><rect x="9" y="14" width="6" height="6" rx="1"/><path d="M9 7h6M12 10v4"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></>,
    send: <><path d="M4 12l16-8-6 16-2-7-8-1z"/></>,
    paperclip: <><path d="M21 12l-9 9a5 5 0 0 1-7-7l9-9a3 3 0 0 1 4 4l-9 9a1 1 0 0 1-1.4-1.4L15 9"/></>,
    at: <><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0 10 10 0 1 0-4 8"/></>,
    flash: <><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></>,
    check: <><path d="M5 12l4 4 10-10"/></>,
    dots: <><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></>,
    moon: <><path d="M21 13a8 8 0 1 1-10-10 6 6 0 0 0 10 10z"/></>,
    sliders: <><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h14M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2" fill="currentColor"/></>,
    download: <><path d="M12 4v12M6 14l6 6 6-6M4 22h16"/></>,
    share: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5L8.6 10.5"/></>,
    spark: <><path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/></>,
    users: <><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 11a4 4 0 0 0 0-8M22 21a7 7 0 0 0-6-7"/></>,
    folder: <><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></>,
    archive: <><rect x="3" y="4" width="18" height="4"/><path d="M5 8v12h14V8M10 13h4"/></>,
    x: <><path d="M6 6l12 12M18 6L6 18"/></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2"/></>,
    trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/></>,
    edit: <><path d="M16 3l5 5L8 21H3v-5z"/></>,
    play: <><path d="M6 4l14 8-14 8z" fill="currentColor" stroke="none"/></>,
    bell: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9zM10 21a2 2 0 0 0 4 0"/></>,
    file: <><path d="M6 3h9l5 5v13H6z"/><path d="M15 3v5h5"/></>,
    close: <><path d="M6 6l12 12M18 6L6 18"/></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
};

// -------------------- Vertical nav --------------------
function VNav({ view, setView, role = "admin", setRole, onLogout }) {
  const items = [
    { id: "chat", name: "chat", label: "对话" },
    { id: "library", name: "folder", label: "我的工件" },
    { id: "studio", name: "spark", label: "AI 工坊" },
  ];
  const adminItems = role === "admin" ? [
    { id: "admin-experts", name: "users", label: "专家库" },
    { id: "admin-skills", name: "flash", label: "技能库" },
    { id: "admin-mcp", name: "plug", label: "MCP" },
    { id: "admin-workflow", name: "flow", label: "流程" },
    { id: "admin-models", name: "spark", label: "模型" },
    { id: "admin-members", name: "users", label: "成员" },
    { id: "admin-audit", name: "history", label: "审计" },
    { id: "admin-billing", name: "grid", label: "计费" },
    { id: "admin-enterprise", name: "settings", label: "企业" },
  ] : [
    { id: "admin-skills-personal", name: "flash", label: "我的技能" },
  ];
  const [menu, setMenu] = React.useState(false);
  return (
    <div className="vnav">
      <div className="logo" title="Carina" style={{ background: "transparent", padding: 0, width: 32, height: 32 }}>
        <CarinaMark size={32} />
      </div>
      {items.map((i) => (
        <button key={i.id} title={i.label}
          className={`vnav-btn ${view === i.id ? "active" : ""}`}
          onClick={() => setView(i.id)}>
          <Icon name={i.name} size={17} />
        </button>
      ))}
      <div className="vnav-divider" />
      {adminItems.map((i) => (
        <button key={i.id} title={i.label}
          className={`vnav-btn ${view === i.id ? "active" : ""}`}
          onClick={() => setView(i.id)}>
          <Icon name={i.name} size={17} />
        </button>
      ))}
      <div className="vnav-spacer" />
      <div style={{ position: "relative" }}>
        <button onClick={() => setMenu(!menu)} title={role === "admin" ? "管理员" : "成员"}
          style={{
            width: 28, height: 28, borderRadius: 999, marginTop: 8,
            background: role === "admin" ? "var(--ink)" : "var(--bg-elev)",
            color: role === "admin" ? "var(--bg)" : "var(--ink-2)",
            border: "1px solid var(--line)",
            display: "grid", placeItems: "center", fontSize: 11, fontWeight: 600,
          }}>{USER.initials}</button>
        {menu && (
          <div onMouseLeave={() => setMenu(false)}
            style={{
              position: "absolute", left: 44, bottom: 0, width: 220,
              background: "var(--bg-elev)", border: "1px solid var(--line)",
              borderRadius: 10, boxShadow: "var(--shadow-md)", padding: 8, zIndex: 100,
              display: "flex", flexDirection: "column", gap: 2,
            }}>
            <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--line-2)", marginBottom: 4 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{USER.name || "陈航"}</div>
              <div style={{ fontSize: 11.5, color: "var(--ink-4)", fontFamily: "var(--font-mono)" }}>Carina 股份</div>
            </div>
            <div style={{ fontSize: 11, color: "var(--ink-4)", padding: "4px 10px", textTransform: "uppercase", letterSpacing: "0.04em", fontFamily: "var(--font-mono)" }}>演示身份</div>
            {["admin", "member"].map(r => (
              <button key={r} onClick={() => { setRole?.(r); setMenu(false); if (r === "member" && view.startsWith("admin-") && view !== "admin-skills-personal") setView("chat"); }}
                style={{
                  textAlign: "left", padding: "7px 10px", borderRadius: 6,
                  background: role === r ? "var(--bg-sunken)" : "transparent",
                  fontSize: 12.5, display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                <span>{r === "admin" ? "管理员" : "普通成员"}</span>
                {role === r && <Icon name="check" size={12} />}
              </button>
            ))}
            <div style={{ borderTop: "1px solid var(--line-2)", marginTop: 4, paddingTop: 4 }}>
              <button onClick={() => { onLogout?.(); setMenu(false); }}
                style={{ textAlign: "left", padding: "7px 10px", borderRadius: 6, fontSize: 12.5, width: "100%", color: "var(--danger)" }}>退出登录</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------- Sessions rail --------------------
function Rail({ sessions }) {
  const groups = useMemo(() => {
    const g = {};
    sessions.forEach(s => { (g[s.group] = g[s.group] || []).push(s); });
    return g;
  }, [sessions]);

  return (
    <aside className="rail">
      <div className="rail-header">
        <h2>会话</h2>
        <button className="rail-new" title="新建会话" onClick={() => window.__setView?.("chat-new")}><Icon name="plus" size={14} /></button>
      </div>
      <div className="rail-search">
        <Icon name="search" size={13} />
        <input placeholder="搜索会话…" />
      </div>
      <div className="rail-list">
        {Object.entries(groups).map(([label, items]) => (
          <div key={label}>
            <div className="rail-group-label">{label}</div>
            {items.map((s) => (
              <div key={s.id} className={`rail-item ${s.active ? "active" : ""}`}>
                <div className="title">
                  {s.unread && <span className="dot" />}
                  <span className="name">{s.title}</span>
                </div>
                <div className="preview">{s.preview}</div>
                <div className="meta tnum mono">{s.time}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
}

// -------------------- Expert avatar helpers --------------------
const Avatar = ({ expert, size = 30 }) => (
  <div className="avatar"
    style={{ background: expert.color, width: size, height: size, fontSize: size * 0.38 }}>
    {expert.avatar}
  </div>
);

const expertById = (id) => EXPERTS.find((e) => e.id === id);

// -------------------- Chat — experts strip --------------------
function ExpertsStrip({ activeExpertIds, thinkingIds }) {
  const active = EXPERTS.filter((e) => activeExpertIds.includes(e.id));
  return (
    <div className="experts-strip">
      <div className="experts-list">
        {active.map((e) => {
          const thinking = thinkingIds.includes(e.id);
          return (
            <div key={e.id} className={`exp-chip ${thinking ? "thinking" : ""}`}>
              <div className="exp-avatar" style={{ background: e.color }}>{e.avatar}</div>
              <span>{e.name}</span>
              <span style={{ color: "var(--ink-4)", fontSize: 11 }}>· {e.role}</span>
              {thinking && (
                <span className="typing" style={{ marginLeft: 4 }}>
                  <span/><span/><span/>
                </span>
              )}
            </div>
          );
        })}
        <button className="exp-chip" style={{ color: "var(--ink-3)", cursor: "pointer" }}>
          <Icon name="plus" size={12} />
          <span style={{ paddingLeft: 2, paddingRight: 4 }}>召集</span>
        </button>
      </div>
      <div className="experts-strip-right">
        <span>流程</span>
        <span className="mono" style={{ color: "var(--ink-2)" }}>market_research_v2</span>
        <span className="sep" style={{width:2,height:2,borderRadius:999,background:"var(--ink-5)"}} />
        <span className="tnum">节点 2 / 3</span>
      </div>
    </div>
  );
}

// -------------------- Message rendering --------------------
function parseInline(text) {
  // parse **bold**, @mentions, `code`
  const parts = [];
  const re = /(\*\*[^*]+\*\*|@[\w\u4e00-\u9fa5]+|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("**")) parts.push(<strong key={m.index}>{t.slice(2,-2)}</strong>);
    else if (t.startsWith("@")) parts.push(<span className="mention" key={m.index}>{t}</span>);
    else parts.push(<code className="ref" key={m.index}>{t.slice(1,-1)}</code>);
    last = m.index + t.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function StreamedText({ text, done }) {
  const [n, setN] = useState(done ? text.length : 0);
  useEffect(() => {
    if (done) { setN(text.length); return; }
    setN(0);
    let i = 0;
    const id = setInterval(() => {
      i += 2 + Math.floor(Math.random() * 3);
      if (i >= text.length) { setN(text.length); clearInterval(id); }
      else setN(i);
    }, 22);
    return () => clearInterval(id);
  }, [text, done]);
  const shown = text.slice(0, n);
  return (
    <span>
      {parseInline(shown)}
      {!done && n < text.length && <span className="caret" />}
    </span>
  );
}

function ExpertMessage({ msg, done }) {
  const e = expertById(msg.expertId);
  const time = msg._time || "";
  if (msg.typing) {
    return (
      <div className="msg">
        <Avatar expert={e} />
        <div className="bubble-wrap">
          <div className="meta">
            <span className="name">{e.name}</span>
            <span className="role">· {e.role}</span>
          </div>
          <div className="bubble" style={{ padding: "10px 14px" }}>
            <span className="typing"><span/><span/><span/></span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="msg">
      <Avatar expert={e} />
      <div className="bubble-wrap">
        <div className="meta">
          <span className="name">{e.name}</span>
          <span className="role">· {e.role}</span>
          <span className="time">{time}</span>
        </div>
        <div className="bubble">
          <p><StreamedText text={msg.text} done={done} /></p>
          {done && msg.card && <div style={{ marginTop: 10 }}><RichCard card={msg.card} /></div>}
          {done && msg.tool && (
            <div className="tool-card">
              <div className="head">
                <Icon name="flash" size={12} />
                <span className="name">{msg.tool.name}</span>
                <span style={{ marginLeft: "auto", color: "var(--ok)" }}>已完成 · 0.8s</span>
              </div>
              <div className="body">
                {msg.tool.params.map(([k,v]) => (
                  <div className="kv" key={k}><span className="k">{k}</span><span>{v}</span></div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UserMessage({ msg }) {
  return (
    <div className="msg user">
      <div className="avatar user-av">{USER.initials}</div>
      <div className="bubble-wrap" style={{ alignItems: "flex-end" }}>
        <div className="meta" style={{ justifyContent: "flex-end" }}>
          <span className="time">{msg._time}</span>
          <span className="name">{USER.name}</span>
        </div>
        <div className="bubble"><p>{parseInline(msg.text)}</p></div>
      </div>
    </div>
  );
}

function SystemMessage({ msg }) {
  return (
    <div style={{
      alignSelf: "center",
      fontSize: 11.5,
      color: "var(--ink-3)",
      fontFamily: "var(--font-mono)",
      padding: "6px 12px",
      background: "var(--bg-sunken)",
      borderRadius: 999,
      border: "1px solid var(--line)",
      display: "inline-flex", gap: 10, alignItems: "center",
    }}>
      <Icon name="spark" size={11} />
      <span>{msg.text}</span>
    </div>
  );
}

function ConfirmMessage({ msg, confirmed, onConfirm }) {
  return (
    <div style={{ alignSelf: "center", width: "100%", maxWidth: 560 }}>
      <div className={`confirm-card ${confirmed ? "confirmed" : ""}`}>
        <div className="title">
          <span className="badge">{confirmed ? "已确认" : msg.badge}</span>
          {msg.title}
        </div>
        <div className="desc">{msg.desc}</div>
        {!confirmed ? (
          <div className="actions">
            <button className="btn-ink" onClick={onConfirm}>
              <Icon name="check" size={13} /> 确认并继续
            </button>
            <button className="btn-ghost">修改意见</button>
            <button className="btn-ghost">查看变更</button>
          </div>
        ) : (
          <div style={{ fontSize: 12, color: "var(--ink-3)", display: "flex", gap: 6, alignItems: "center" }}>
            <Icon name="check" size={12} /> 陈航 14:02 确认 · 专家已并行启动
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------- Composer --------------------
function Composer({ onSend }) {
  const [val, setVal] = useState("");
  const [showMention, setShowMention] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setShowMention(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handle = (e) => {
    const v = e.target.value;
    setVal(v);
    setShowMention(v.endsWith("@"));
  };
  const pickMention = (ex) => {
    setVal(val + ex.name + " ");
    setShowMention(false);
    ref.current?.focus();
  };
  const submit = () => {
    if (!val.trim()) return;
    onSend(val);
    setVal("");
  };
  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  return (
    <div className="composer">
      <div className="composer-card" style={{ position: "relative" }}>
        {showMention && (
          <div className="mention-menu">
            <div className="mm-header">召集专家</div>
            {EXPERTS.filter((e) => e.enabled).map((e) => (
              <div key={e.id} className="mm-item" onMouseDown={(ev) => { ev.preventDefault(); pickMention(e); }}>
                <div className="exp-avatar" style={{ background: e.color }}>{e.avatar}</div>
                <span className="name">{e.name}</span>
                <span className="role">{e.role}</span>
              </div>
            ))}
          </div>
        )}
        <textarea
          ref={ref}
          className="composer-textarea"
          placeholder="输入消息，@ 召唤专家…  按 Enter 发送，Shift+Enter 换行"
          rows={2}
          value={val}
          onChange={handle}
          onKeyDown={onKeyDown}
        />
        <div className="composer-bar">
          <div className="left">
            <button className="tool-btn"><Icon name="at" size={14} /> 召集</button>
            <button className="tool-btn"><Icon name="paperclip" size={14} /> 附件</button>
            <button className="tool-btn"><Icon name="flow" size={14} /> 流程</button>
          </div>
          <div className="right">
            <span style={{ fontSize: 11, color: "var(--ink-4)", marginRight: 8 }} className="mono">
              market_research_v2 · 3 位专家
            </span>
            <button className="send-btn" onClick={submit} disabled={!val.trim()}>
              <Icon name="arrow" size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  Icon, VNav, Rail, Avatar, expertById, ExpertsStrip,
  parseInline, StreamedText,
  ExpertMessage, UserMessage, SystemMessage, ConfirmMessage, Composer,
});
