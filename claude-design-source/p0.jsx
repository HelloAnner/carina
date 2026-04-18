/* global React */
const { useState: uSp, useEffect: uEp, useMemo: uMp, useRef: uRp } = React;

// ============== NOTIFICATIONS ==============
const NOTIF = [
  { id: "n1", kind: "mention", expert: "财务", at: "3 分钟前", title: "在「东南亚市场调研」中 @ 了你", body: "建议将汇率敏感性上调至 ±18%，需要你确认。", unread: true, ctx: "东南亚智能家居市场调研" },
  { id: "n2", kind: "approval", at: "12 分钟前", title: "销售合同评审 · 等待你批准", body: "法务已完成条款审查，1 条中风险待决策", unread: true, action: "去审批", ctx: "ACME × Carina MSA v3" },
  { id: "n3", kind: "task", at: "1 小时前", title: "任务「补充 Shopee 渠道数据」到期", body: "分配给你 · 原定今日 18:00", unread: true, ctx: "东南亚市场调研" },
  { id: "n4", kind: "artifact", at: "今天 10:24", title: "你的报告被 2 位成员查看", body: "林知远、Ethan Zhou 查看了「Q3 竞品周报」", unread: false, ctx: "Q3 竞品周报" },
  { id: "n5", kind: "invite", at: "昨天", title: "Mia Chen 接受了邀请", body: "角色：访客 · HR · 外部", unread: false },
  { id: "n6", kind: "skill", at: "昨天", title: "技能「合同关键条款提取」被 12 次调用", body: "被调用次数周环比 +140%", unread: false },
  { id: "n7", kind: "system", at: "2 天前", title: "模型 Doubao Pro 已下线", body: "已绑定该模型的 2 位专家自动回退至 Claude Sonnet 4.5", unread: false },
];
const NOTIF_ICONS = {
  mention: "chat", approval: "check", task: "flow", artifact: "file",
  invite: "users", skill: "flash", system: "spark"
};

function NotificationCenter({ open, onClose }) {
  const [tab, setTab] = uSp("action"); // action | all | done
  const [list, setList] = uSp(NOTIF);
  const [expanded, setExpanded] = uSp(null);

  const filtered = list.filter(n => {
    if (tab === "action") return n.unread && (n.kind === "mention" || n.kind === "approval" || n.kind === "task");
    if (tab === "all") return true;
    return !n.unread;
  });
  const actionCount = list.filter(n => n.unread && ["mention","approval","task"].includes(n.kind)).length;
  const unreadCount = list.filter(n => n.unread).length;

  const markAll = () => setList(ns => ns.map(n => ({ ...n, unread: false })));
  const markOne = (id) => setList(ns => ns.map(n => n.id === id ? { ...n, unread: false } : n));

  if (!open) return null;
  return (
    <>
      <div className="notif-scrim" onClick={onClose} />
      <div className="notif-panel">
        <div className="notif-head">
          <h3>通知</h3>
          <div style={{ display: "flex", gap: 4 }}>
            <button className="btn-ghost" onClick={markAll} style={{ fontSize: 11.5 }}>全部已读</button>
            <button className="btn-ghost" onClick={onClose} style={{ padding: "4px 6px" }}>
              <Icon name="close" size={12} />
            </button>
          </div>
        </div>
        <div className="notif-tabs">
          {[["action", "需要行动", actionCount], ["all", "全部", list.length], ["done", "已读", list.length - unreadCount]].map(([k, v, c]) => (
            <div key={k} className={`ntab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
              {v}
              {c > 0 && <span className="ntab-count">{c}</span>}
            </div>
          ))}
        </div>
        <div className="notif-list">
          {filtered.length === 0 && (
            <div className="notif-empty">
              <Icon name="check" size={20} />
              <div>全部处理完了 🎉</div>
            </div>
          )}
          {filtered.map(n => (
            <div key={n.id} className={`notif-item ${n.unread ? "unread" : ""}`} onClick={() => { setExpanded(expanded === n.id ? null : n.id); markOne(n.id); }}>
              <div className={`nicon nicon-${n.kind}`}>
                <Icon name={NOTIF_ICONS[n.kind]} size={13} />
              </div>
              <div className="ntext">
                <div className="nttl">{n.title}</div>
                <div className="nbody">{n.body}</div>
                <div className="nmeta">
                  <span>{n.at}</span>
                  {n.ctx && <><span>·</span><span className="nctx">{n.ctx}</span></>}
                </div>
              </div>
              {n.unread && <div className="ndot" />}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ============== COMMAND PALETTE (⌘K) ==============
function CommandPalette({ open, onClose }) {
  const [q, setQ] = uSp("");
  const [sel, setSel] = uSp(0);
  const inputRef = uRp(null);

  uEp(() => {
    if (open) {
      setQ(""); setSel(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const all = uMp(() => [
    // Jumps
    { kind: "nav", icon: "chat", label: "打开：对话主界面", hint: "跳转", action: () => window.__setView("chat") },
    { kind: "nav", icon: "folder", label: "打开：我的工件", hint: "跳转", action: () => window.__setView("library") },
    { kind: "nav", icon: "spark", label: "打开：AI 工坊", hint: "跳转", action: () => window.__setView("studio") },
    { kind: "nav", icon: "users", label: "打开：专家库", hint: "跳转", action: () => window.__setView("admin-experts") },
    { kind: "nav", icon: "flash", label: "打开：技能库", hint: "跳转", action: () => window.__setView("admin-skills") },
    { kind: "nav", icon: "plug", label: "打开：MCP 工具", hint: "跳转", action: () => window.__setView("admin-mcp") },
    { kind: "nav", icon: "flow", label: "打开：企业流程", hint: "跳转", action: () => window.__setView("admin-workflow") },
    { kind: "nav", icon: "spark", label: "打开：模型配置", hint: "跳转", action: () => window.__setView("admin-models") },
    { kind: "nav", icon: "users", label: "打开：成员与邀请", hint: "跳转", action: () => window.__setView("admin-members") },
    { kind: "nav", icon: "history", label: "打开：审计日志", hint: "跳转", action: () => window.__setView("admin-audit") },
    { kind: "nav", icon: "settings", label: "打开：企业信息", hint: "跳转", action: () => window.__setView("admin-enterprise") },
    // Actions
    { kind: "action", icon: "plus", label: "新建对话", hint: "操作", action: () => window.__setView("chat-new") },
    { kind: "action", icon: "plus", label: "邀请新成员", hint: "操作", action: () => window.__setView("admin-members") },
    { kind: "action", icon: "spark", label: "对话创建新专家", hint: "操作", action: () => window.__setView("studio-expert") },
    { kind: "action", icon: "flash", label: "对话创建新技能", hint: "操作", action: () => window.__setView("studio-skill") },
    { kind: "action", icon: "flow", label: "对话重塑新流程", hint: "操作", action: () => window.__setView("studio-workflow") },
    // Experts
    ...(window.ADMIN_EXPERTS || []).slice(0, 8).map(e => ({
      kind: "expert", icon: "users", avatar: e.avatar, color: e.color,
      label: e.name, hint: e.role, action: () => window.__setView("admin-experts")
    })),
    // Skills
    ...(window.SKILLS || []).slice(0, 4).map(s => ({
      kind: "skill", icon: "flash",
      label: s.name, hint: s.owner + " 技能", action: () => window.__setView("admin-skills")
    })),
    // Recent sessions
    ...(window.SESSIONS || []).slice(0, 4).map(s => ({
      kind: "session", icon: "chat",
      label: s.title, hint: "对话", action: () => window.__setView("chat")
    })),
  ], []);

  const results = uMp(() => {
    if (!q.trim()) return all.slice(0, 14);
    const ql = q.toLowerCase();
    return all.filter(i =>
      i.label.toLowerCase().includes(ql) ||
      (i.hint && i.hint.toLowerCase().includes(ql))
    ).slice(0, 20);
  }, [q, all]);

  uEp(() => { setSel(0); }, [q]);

  uEp(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        window.__openPalette?.();
      }
      if (open) {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowDown") { e.preventDefault(); setSel(s => Math.min(results.length - 1, s + 1)); }
        if (e.key === "ArrowUp") { e.preventDefault(); setSel(s => Math.max(0, s - 1)); }
        if (e.key === "Enter" && results[sel]) { results[sel].action(); onClose(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, sel]);

  if (!open) return null;

  const groups = uMp(() => {
    const g = {};
    results.forEach(r => { (g[r.kind] = g[r.kind] || []).push(r); });
    return g;
  }, [results]);
  const groupOrder = ["nav", "action", "expert", "skill", "session"];
  const groupLabel = { nav: "导航", action: "操作", expert: "专家", skill: "技能", session: "最近会话" };

  let globalIdx = -1;
  return (
    <>
      <div className="cmdk-scrim" onClick={onClose} />
      <div className="cmdk-panel" role="dialog" aria-label="Command palette">
        <div className="cmdk-input">
          <Icon name="search" size={14} />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="搜索对话、专家、技能、工件，或输入命令…" />
          <span className="cmdk-kbd">ESC</span>
        </div>
        <div className="cmdk-list">
          {results.length === 0 && (
            <div className="cmdk-empty">
              没有匹配结果 · 按 Enter 向 Carina 提问 "{q}"
            </div>
          )}
          {groupOrder.map(g => groups[g] && (
            <div key={g} className="cmdk-group">
              <div className="cmdk-group-label">{groupLabel[g]}</div>
              {groups[g].map(r => {
                globalIdx++;
                const isSel = globalIdx === sel;
                return (
                  <div key={g + globalIdx}
                    className={`cmdk-item ${isSel ? "sel" : ""}`}
                    onMouseEnter={() => setSel(globalIdx)}
                    onClick={() => { r.action(); onClose(); }}>
                    {r.avatar ? (
                      <div className="cmdk-ava" style={{ background: r.color }}>{r.avatar}</div>
                    ) : (
                      <div className="cmdk-ic"><Icon name={r.icon} size={13} /></div>
                    )}
                    <div className="cmdk-lbl">{r.label}</div>
                    <div className="cmdk-hint">{r.hint}</div>
                    {isSel && <span className="cmdk-enter">↵</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="cmdk-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>↵</kbd> 打开</span>
          <span><kbd>ESC</kbd> 关闭</span>
          <span className="cmdk-brand">Carina · ⌘K</span>
        </div>
      </div>
    </>
  );
}

// ============== AUDIT LOG ==============
const AUDIT = [
  { t: "14:12:03", actor: "陈航", role: "admin", act: "专家.编辑", target: "财务专家 · 模型切换为 Claude Opus 4.5", ip: "10.1.3.22", sev: "info" },
  { t: "14:09:41", actor: "林知远", role: "member", act: "对话.开启", target: "东南亚智能家居市场调研", ip: "10.1.3.45", sev: "info" },
  { t: "13:58:12", actor: "苏律", role: "member", act: "工件.导出", target: "ACME MSA v3 · PDF", ip: "10.1.3.67", sev: "warn" },
  { t: "13:42:58", actor: "Ethan Zhou", role: "member", act: "MCP.调用", target: "Snowflake.query · SELECT … FROM sales", ip: "10.1.3.33", sev: "info" },
  { t: "13:11:07", actor: "system", role: "system", act: "模型.降级", target: "Doubao Pro → Sonnet（2 位专家）", ip: "—", sev: "warn" },
  { t: "12:58:22", actor: "陈航", role: "admin", act: "成员.邀请", target: "sarah@acme.com · 成员", ip: "10.1.3.22", sev: "info" },
  { t: "11:04:18", actor: "Mia Chen", role: "guest", act: "登录.成功", target: "SSO · 飞书", ip: "221.11.2.44", sev: "info" },
  { t: "10:21:55", actor: "Alex Tan", role: "member", act: "技能.执行", target: "竞品周报 · 运行 4m12s", ip: "10.1.3.51", sev: "info" },
  { t: "09:47:02", actor: "苏律", role: "member", act: "对话.分享", target: "销售合同评审 → @Ethan Zhou", ip: "10.1.3.67", sev: "info" },
  { t: "09:12:33", actor: "system", role: "system", act: "费用.告警", target: "本月 Claude 用量已达 80% 预算", ip: "—", sev: "danger" },
  { t: "08:40:11", actor: "陈航", role: "admin", act: "流程.发布", target: "销售合同评审 v2.1", ip: "10.1.3.22", sev: "info" },
];
const ACT_COLORS = {
  info: "oklch(60% 0.1 258)",
  warn: "oklch(65% 0.14 75)",
  danger: "oklch(58% 0.18 25)",
};

function AuditLog() {
  const [filter, setFilter] = uSp("all");
  const list = AUDIT.filter(a => filter === "all" ? true : a.sev === filter);
  return (
    <div className="admin view">
      <AdminNav active="admin-audit" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>审计日志</h1>
            <div className="sub">记录企业内所有敏感操作 · 保留 18 个月 · 仅管理员可见</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="download" size={13} /> 导出 CSV</button>
            <button className="btn-ghost"><Icon name="settings" size={13} /> 告警规则</button>
          </div>
        </div>
        <div className="admin-body">
          <div className="stat-row">
            <div className="stat-card">
              <div className="sv">{AUDIT.length}</div>
              <div className="sl">今日事件</div>
              <div className="sspark">
                {[3,5,4,8,6,9,7,11,5,8,12,6].map((h, i) => <span key={i} style={{ height: h * 3 }} />)}
              </div>
            </div>
            <div className="stat-card">
              <div className="sv">{AUDIT.filter(a => a.sev === "warn").length}</div>
              <div className="sl">警告</div>
              <div className="sfoot" style={{ color: ACT_COLORS.warn }}>需关注</div>
            </div>
            <div className="stat-card">
              <div className="sv">{AUDIT.filter(a => a.sev === "danger").length}</div>
              <div className="sl">高危</div>
              <div className="sfoot" style={{ color: ACT_COLORS.danger }}>要求跟进</div>
            </div>
            <div className="stat-card">
              <div className="sv">6</div>
              <div className="sl">活跃成员</div>
              <div className="sfoot">/ 共 {(window.MEMBERS || []).length}</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {[["all","全部",AUDIT.length],["info","信息",AUDIT.filter(a=>a.sev==="info").length],["warn","警告",AUDIT.filter(a=>a.sev==="warn").length],["danger","高危",AUDIT.filter(a=>a.sev==="danger").length]].map(([k,v,c]) => (
              <button key={k} className={`filter-pill ${filter===k?"active":""}`} onClick={() => setFilter(k)}>
                {v} <span>{c}</span>
              </button>
            ))}
            <div style={{ flex: 1 }} />
            <div className="admin-search" style={{ maxWidth: 240 }}>
              <Icon name="search" size={13} />
              <input placeholder="按 actor / target 搜索…" />
            </div>
          </div>

          <div className="audit-table">
            <div className="arow ahead">
              <div>时间</div><div>操作者</div><div>动作</div><div>对象</div><div>来源</div>
            </div>
            {list.map((a, i) => (
              <div key={i} className="arow">
                <div className="mono" style={{ color: "var(--ink-3)", fontSize: 11.5 }}>{a.t}</div>
                <div>
                  <span className="actor">
                    <span className={`adot adot-${a.role}`} />
                    {a.actor}
                  </span>
                </div>
                <div>
                  <span className="aact" data-sev={a.sev}>{a.act}</span>
                </div>
                <div style={{ color: "var(--ink-2)", fontSize: 12.5 }}>{a.target}</div>
                <div className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>{a.ip}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

// ============== BILLING & USAGE ==============
function Billing() {
  const used = 2413.82;
  const budget = 3000;
  const pct = Math.round((used / budget) * 100);

  const byModel = [
    { name: "Claude Opus 4.5", calls: "24.1K", tokens: "18.2M", cost: 1284.50, c: "oklch(62% 0.14 258)" },
    { name: "Claude Sonnet 4.5", calls: "142K", tokens: "88.7M", cost: 642.80, c: "oklch(58% 0.12 160)" },
    { name: "GPT-5", calls: "8.7K", tokens: "5.3M", cost: 312.20, c: "oklch(55% 0.1 30)" },
    { name: "Gemini 2.5 Pro", calls: "3.1K", tokens: "4.2M", cost: 124.30, c: "oklch(60% 0.13 60)" },
    { name: "DeepSeek V3.2", calls: "18.4K", tokens: "22.1M", cost: 50.02, c: "oklch(60% 0.1 330)" },
  ];
  const total = byModel.reduce((s, m) => s + m.cost, 0);

  const byMember = [
    { name: "陈航", dept: "核心团队", cost: 684.20, color: "var(--ink)", av: "C" },
    { name: "林知远", dept: "产品", cost: 512.80, color: "oklch(62% 0.14 258)", av: "林" },
    { name: "Ethan Zhou", dept: "财务", cost: 402.50, color: "oklch(58% 0.12 160)", av: "E" },
    { name: "苏律", dept: "法务", cost: 388.42, color: "oklch(55% 0.1 30)", av: "苏" },
    { name: "Alex Tan", dept: "运营", cost: 281.60, color: "oklch(60% 0.13 60)", av: "A" },
    { name: "Mia Chen", dept: "HR", cost: 144.30, color: "oklch(60% 0.1 330)", av: "M" },
  ];
  const memTotal = byMember.reduce((s, m) => s + m.cost, 0);

  return (
    <div className="admin view">
      <AdminNav active="admin-billing" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>计费与用量</h1>
            <div className="sub">当前计费周期 · 2026-04-01 → 2026-04-30 · 距结算 12 天</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="download" size={13} /> 导出账单</button>
            <button className="btn-ink"><Icon name="plus" size={13} /> 调整预算</button>
          </div>
        </div>
        <div className="admin-body">
          {/* Headline card */}
          <div className="bill-hero">
            <div className="bh-left">
              <div className="bh-label">本月消耗</div>
              <div className="bh-amt">
                <span className="cur">¥</span>
                <span className="num">{used.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                <span className="bud">/ ¥{budget.toLocaleString()} 预算</span>
              </div>
              <div className="bh-bar">
                <div className="bh-fill" style={{ width: `${pct}%` }} />
                <div className="bh-tick" style={{ left: "70%" }} title="告警阈值 70%" />
              </div>
              <div className="bh-meta">
                <span>已用 <b>{pct}%</b></span>
                <span className="warn">告警阈值 70% · 已触发</span>
                <span>预计月末 ¥3,217 · <span className="warn">超预算 ¥217</span></span>
              </div>
            </div>
            <div className="bh-right">
              <div className="bh-mini">
                <div className="sl">当前套餐</div>
                <div className="sv">Enterprise</div>
                <div className="sfoot">128 席位 · 6 已用</div>
              </div>
              <div className="bh-mini">
                <div className="sl">下次续费</div>
                <div className="sv">2027-03-01</div>
                <div className="sfoot">按年 · ¥198,000</div>
              </div>
            </div>
          </div>

          {/* Cost breakdown */}
          <div className="bill-split">
            <div className="bill-card">
              <div className="bc-head">
                <h2>按模型</h2>
                <span className="bc-total">¥{total.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="bmodel-bar">
                {byModel.map(m => (
                  <div key={m.name} style={{ width: `${(m.cost / total) * 100}%`, background: m.c }}
                    title={`${m.name} ¥${m.cost}`} />
                ))}
              </div>
              <div className="bmodel-list">
                {byModel.map(m => (
                  <div key={m.name} className="bmr">
                    <div className="dot" style={{ background: m.c }} />
                    <div className="nm">{m.name}</div>
                    <div className="cl mono">{m.calls}</div>
                    <div className="tk mono">{m.tokens}</div>
                    <div className="co">¥{m.cost.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bill-card">
              <div className="bc-head">
                <h2>按成员</h2>
                <span className="bc-total">¥{memTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="bmem-list">
                {byMember.sort((a,b) => b.cost - a.cost).map(m => {
                  const pct = (m.cost / byMember[0].cost) * 100;
                  return (
                    <div key={m.name} className="bmem">
                      <div className="ava" style={{ background: m.color }}>{m.av}</div>
                      <div className="info">
                        <div className="top">
                          <span className="nm">{m.name}</span>
                          <span className="co">¥{m.cost.toFixed(2)}</span>
                        </div>
                        <div className="bar"><div className="fill" style={{ width: pct + "%", background: m.color }} /></div>
                        <div className="sub">{m.dept}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Usage trend */}
          <div className="bill-card" style={{ marginTop: 16 }}>
            <div className="bc-head">
              <h2>每日 token 走势 · 本月</h2>
              <div style={{ display: "flex", gap: 6 }}>
                <span className="chip">输入 114.7M</span>
                <span className="chip">输出 23.8M</span>
              </div>
            </div>
            <div className="usage-chart">
              {Array.from({ length: 18 }).map((_, i) => {
                const vIn = 30 + Math.round(Math.sin(i / 2) * 18 + (i > 14 ? 20 : 0) + (i % 3) * 10);
                const vOut = Math.round(vIn * (0.15 + (i % 4) * 0.04));
                return (
                  <div key={i} className="ucol">
                    <div className="uin" style={{ height: vIn + "px" }} />
                    <div className="uout" style={{ height: vOut + "px" }} />
                    <div className="ulbl mono">{i + 1}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

Object.assign(window, { NotificationCenter, CommandPalette, AuditLog, Billing });
