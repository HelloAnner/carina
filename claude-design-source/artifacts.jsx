/* global React */
const { useState: uS, useEffect: uE, useMemo: uM } = React;

// Artifact types registry
const ART_TYPES = {
  report:   { name: "报告",   icon: "folder",  color: "oklch(62% 0.14 258)" },
  decision: { name: "决策",   icon: "check",   color: "oklch(60% 0.13 60)" },
  tasks:    { name: "任务",   icon: "flash",   color: "oklch(58% 0.12 160)" },
  data:     { name: "数据",   icon: "grid",    color: "oklch(55% 0.1 220)" },
  approval: { name: "审批",   icon: "users",   color: "oklch(55% 0.1 30)" },
  canvas:   { name: "画布",   icon: "edit",    color: "oklch(60% 0.1 330)" },
  notes:    { name: "纪要",   icon: "history", color: "oklch(58% 0.08 85)" },
};

// Sample library data (used by Library view + picker)
const LIBRARY = [
  {
    id: "a1", type: "report", title: "东南亚智能家居市场调研",
    session: "东南亚智能家居市场调研", author: "林知远",
    preview: "印尼 2024 市场 18.4 亿 USD，越南 7.2 亿 USD。印尼头部：Bardi、IKEA；越南：Lumi、Rạng Đông。",
    updated: "2 分钟前", refs: 3, subs: ["pm", "fin", "legal"]
  },
  {
    id: "a2", type: "decision", title: "越南 DTC 先行切入（非经销）",
    session: "东南亚智能家居市场调研", author: "陈航",
    preview: "基于 ASP 与渠道分析，决议越南以 DTC 切入，印尼采用本地经销。",
    updated: "14 分钟前", refs: 2, subs: ["pm", "fin"]
  },
  {
    id: "a3", type: "tasks", title: "市场调研后续任务（7 项）",
    session: "东南亚智能家居市场调研", author: "Carina",
    preview: "7 项任务，3 项待处理、2 项进行中、2 项已完成",
    updated: "刚刚", refs: 1, subs: ["pm", "ops"]
  },
  {
    id: "a4", type: "approval", title: "Q2 越南 DTC 预算审批 · USD 180K",
    session: "Q2 海外扩张预算", author: "Ethan Zhou",
    preview: "财务已签 / VP 待签 / CFO 待签",
    updated: "1 小时前", refs: 1, subs: ["fin"]
  },
  {
    id: "a5", type: "data", title: "东南亚智能家居 TOP 10 玩家排名",
    session: "东南亚智能家居市场调研", author: "林知远",
    preview: "Bardi、Lumi、IKEA Smart、Rạng Đông…", updated: "30 分钟前", refs: 4, subs: ["pm"]
  },
  {
    id: "a6", type: "canvas", title: "SWOT 头脑风暴 · 越南切入",
    session: "东南亚智能家居市场调研", author: "陈航",
    preview: "4 位贡献者，14 张便签", updated: "21 分钟前", refs: 2, subs: ["pm", "ops"]
  },
  {
    id: "a7", type: "notes", title: "4/17 董事会预会纪要",
    session: "董事会预会 · 4 月", author: "Carina",
    preview: "决策 3 条，待办 5 项，异议 1 处。", updated: "昨天", refs: 0, subs: []
  },
  {
    id: "a8", type: "report", title: "供应链合规排查",
    session: "供应链合规排查", author: "苏律",
    preview: "12 项供应商覆盖度、5 项高风险条款待整改。", updated: "周一", refs: 1, subs: ["legal"]
  },
];

// ---------- Artifacts Panel (tabbed, replaces old ReportPanel) ----------
function ArtifactsPanel({ factsBySection, pingSection, onInsertRef }) {
  const [tab, setTab] = uS("report");
  const [newMenu, setNewMenu] = uS(false);
  const [tasksDone, setTasksDone] = uS([false, false, true, false, false, true, false]);
  const toggleTask = (i) => setTasksDone(d => d.map((v, j) => j === i ? !v : v));

  const tabs = [
    { id: "report", label: "报告", count: 1 },
    { id: "decision", label: "决策", count: 2, fresh: true },
    { id: "tasks", label: "任务", count: 7 },
    { id: "data", label: "数据", count: 1 },
    { id: "approval", label: "审批", count: 1 },
    { id: "canvas", label: "画布", count: 1 },
  ];

  return (
    <aside className="report">
      <div className="report-topbar">
        <div className="title">
          <span className="live-dot" />
          会话工件
          <span className="mono" style={{ color: "var(--ink-4)", fontSize: 11, fontWeight: 400, marginLeft: 6 }}>
            · 7 项实时生成
          </span>
        </div>
        <div className="topbar-actions" style={{ position: "relative" }}>
          <button className="btn-ghost" onClick={() => setNewMenu(v => !v)} title="新建工件">
            <Icon name="plus" size={14} />
          </button>
          <button className="btn-ghost" title="分享"><Icon name="share" size={14} /></button>
          <button className="btn-ghost" title="导出"><Icon name="download" size={14} /></button>
          {newMenu && (
            <div className="new-art-menu" onMouseLeave={() => setNewMenu(false)}>
              <div className="nam-hd">新建工件</div>
              {Object.entries(ART_TYPES).map(([k, v]) => (
                <div key={k} className="nam-item" onClick={() => { setTab(k); setNewMenu(false); }}>
                  <div className="ic" style={{ background: "var(--accent-soft)" }}>
                    <Icon name={v.icon} size={12} />
                  </div>
                  <span>{v.name}</span>
                  <span className="kbd">⌘{k[0].toUpperCase()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="artifacts-tabs">
        {tabs.map(t => (
          <div key={t.id} className={`art-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
            {t.fresh && <span className="fresh-dot" />}
            {t.label}
            <span className="count">{t.count}</span>
          </div>
        ))}
      </div>

      <div className="report-body">
        {tab === "report" && <TabReport factsBySection={factsBySection} pingSection={pingSection} onInsertRef={onInsertRef} />}
        {tab === "decision" && <TabDecisions onInsertRef={onInsertRef} />}
        {tab === "tasks" && <TabTasks tasksDone={tasksDone} toggleTask={toggleTask} />}
        {tab === "data" && <TabData />}
        {tab === "approval" && <TabApproval />}
        {tab === "canvas" && <TabCanvas />}
      </div>

      <div className="report-footer">
        <div className="progress-inline">
          <span className="mono" style={{ color: "var(--ink-3)" }}>进度</span>
          <div className="bar"><div style={{ width: "62%" }} /></div>
          <span className="mono tnum">62%</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="btn-ghost" onClick={() => onInsertRef?.({
            id: "a1", type: "report", title: "东南亚智能家居市场调研", meta: "v0.4 · 7 章节"
          })}>
            <Icon name="share" size={12} /> 分享到对话
          </button>
          <button className="btn-ink"><Icon name="check" size={12} /> 定稿</button>
        </div>
      </div>
    </aside>
  );
}

function TabReport({ factsBySection, pingSection, onInsertRef }) {
  return (
    <>
      <h1>东南亚智能家居市场调研</h1>
      <div className="r-sub">
        草稿 · v0.4 · 最后更新 14:07 · 林知远、Ethan Zhou、苏律
      </div>
      {REPORT_SECTIONS.map((sec) => {
        const facts = factsBySection[sec.id] || [];
        return (
          <section key={sec.id}>
            <h2>
              <span className="num">{sec.num}</span>
              {sec.title}
              <span className={`ping ${pingSection === sec.id ? "on" : ""}`}>↻ 更新中</span>
            </h2>
            {facts.length === 0 && (
              <div className="pending">
                <span className="typing"><span/><span/><span/></span>
                {sec.pending ? "待专家生成" : "等待输入…"}
              </div>
            )}
            {facts.map((f, i) => {
              if (f.type === "facts") {
                return (
                  <div className="stat-grid" key={i}>
                    {f.content.map((c, j) => (
                      <div className="fact fresh" key={j} style={{ animationDelay: `${j*60}ms` }}>
                        <div className="fhead"><span className="src">{c.src}</span></div>
                        <div className="fval">{c.value}</div>
                        <div className="flabel">{c.label}</div>
                      </div>
                    ))}
                  </div>
                );
              }
              if (f.type === "chart") {
                return (
                  <div className="chart" key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <span style={{ fontSize: 12, color: "var(--ink-2)", fontWeight: 500 }}>竞争矩阵 · SWOT</span>
                      <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-4)" }}>生成中</span>
                    </div>
                    <div style={{ height: 120, borderRadius: 6, background: "var(--bg-sunken)", position: "relative", overflow: "hidden" }}>
                      <div style={{
                        position: "absolute", inset: 0,
                        backgroundImage: "linear-gradient(var(--line-2) 1px, transparent 1px), linear-gradient(90deg, var(--line-2) 1px, transparent 1px)",
                        backgroundSize: "16px 16px",
                      }} />
                      {[[20,30,"B"],[55,20,"I"],[35,70,"L"],[70,55,"R"]].map(([x,y,k],i) => (
                        <div key={i} style={{
                          position: "absolute", left: `${x}%`, top: `${y}%`,
                          width: 22, height: 22, borderRadius: 999,
                          background: "var(--accent-soft)", border: "1px solid var(--accent)",
                          color: "var(--accent)", display: "grid", placeItems: "center",
                          fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)",
                          transform: "translate(-50%, -50%)",
                        }}>{k}</div>
                      ))}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--ink-4)", marginTop: 8 }} className="mono">
                      axes: 价格水平 × 研发投入
                    </div>
                  </div>
                );
              }
              return <p key={i}>{f.content}</p>;
            })}
          </section>
        );
      })}
    </>
  );
}

function TabDecisions({ onInsertRef }) {
  const items = [
    {
      id: "d1", title: "越南市场以 DTC 模式切入", when: "14:04 · 陈航 确认",
      rationale: "基于 ASP (USD 42) 与 Shopee/Tokopedia 渠道占比，DTC 毛利率高出 12 pp，规避本地分销商绑架。",
      tag: "战略决议"
    },
    {
      id: "d2", title: "印尼数据本地化 · 采用 AWS Jakarta", when: "13:58 · 苏律 推荐",
      rationale: "满足 PP 71/2019 合规要求；对比 Biznet Gio 节省 18% TCO。",
      tag: "合规决议"
    },
  ];
  return (
    <>
      <h1>决策记录</h1>
      <div className="r-sub">本次会话中沉淀的关键决策 · 自动生成 · 可被其他对话引用</div>
      {items.map((d, i) => (
        <div key={d.id} className="decision-item" style={{ animationDelay: `${i*60}ms` }}>
          <div className="dh">
            <span>{d.tag}</span>
            <span className="who">{d.when}</span>
          </div>
          <div className="dt">{d.title}</div>
          <div className="dr">{d.rationale}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button className="btn-ghost" style={{ padding: "4px 8px", fontSize: 11.5 }}
              onClick={() => onInsertRef?.({ id: d.id, type: "decision", title: d.title, meta: d.when })}>
              <Icon name="share" size={11} /> 分享到对话
            </button>
            <button className="btn-ghost" style={{ padding: "4px 8px", fontSize: 11.5 }}>
              <Icon name="copy" size={11} /> 引用
            </button>
          </div>
        </div>
      ))}
    </>
  );
}

function TabTasks({ tasksDone, toggleTask }) {
  const tasks = [
    { title: "与越南 Lumi 法务对接 NDA", owner: { n: "苏律", c: "oklch(55% 0.1 30)", av: "法" }, due: "周五" },
    { title: "印尼 SNI 认证机构比价（3 家）", owner: { n: "林知远", c: "oklch(62% 0.14 258)", av: "市" }, due: "下周一" },
    { title: "财务敏感性测试 · 价格 ±15%", owner: { n: "Ethan", c: "oklch(58% 0.12 160)", av: "财" }, due: "已完成" },
    { title: "竞品 Bardi 供应链访谈预约", owner: { n: "林知远", c: "oklch(62% 0.14 258)", av: "市" }, due: "本周" },
    { title: "本地 CSP 方案评估（印尼）", owner: { n: "苏律", c: "oklch(55% 0.1 30)", av: "法" }, due: "4/24", soon: true },
    { title: "董事会讲稿初稿", owner: { n: "陈航", c: "var(--ink)", av: "C" }, due: "已完成" },
    { title: "东南亚媒介报价收集", owner: { n: "Alex", c: "oklch(60% 0.13 60)", av: "运" }, due: "4/22" },
  ];
  return (
    <>
      <h1>任务清单</h1>
      <div className="r-sub">7 项任务 · 2 已完成 · 1 本周到期 · 自动从对话中识别</div>
      <div style={{ marginTop: 10 }}>
        {tasks.map((t, i) => (
          <div key={i} className={`task-item ${tasksDone[i] ? "done" : ""}`}>
            <div className={`task-check ${tasksDone[i] ? "done" : ""}`} onClick={() => toggleTask(i)}>
              {tasksDone[i] && <Icon name="check" size={10} stroke={2.5} />}
            </div>
            <div className="task-body">
              <div className="tt">{t.title}</div>
              <div className="tm">
                <span className="owner">
                  <span className="mini-av" style={{ background: t.owner.c }}>{t.owner.av}</span>
                  {t.owner.n}
                </span>
                <span className={t.soon ? "due-soon" : ""}>· {t.due}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function TabData() {
  const rows = [
    { r: 1, n: "Bardi", country: "ID", share: "18.4%", growth: "+32%" },
    { r: 2, n: "IKEA Smart", country: "ID", share: "12.1%", growth: "+8%" },
    { r: 3, n: "Lumi", country: "VN", share: "22.5%", growth: "+41%" },
    { r: 4, n: "Rạng Đông", country: "VN", share: "19.8%", growth: "+14%" },
    { r: 5, n: "Xiaomi", country: "ID+VN", share: "9.2%", growth: "+6%" },
    { r: 6, n: "Aqara", country: "ID+VN", share: "5.4%", growth: "+22%" },
    { r: 7, n: "Schneider Wiser", country: "VN", share: "4.1%", growth: "+3%" },
  ];
  return (
    <>
      <h1>竞品排名 · TOP 7</h1>
      <div className="r-sub">东南亚智能家居 · 2024 Q4 · 来源 Similarweb + QuestMobile</div>
      <div className="atable" style={{ marginTop: 10 }}>
        <div className="tr th">
          <span>#</span><span>玩家</span><span>市场</span><span>份额</span>
        </div>
        {rows.map((row) => (
          <div className="tr" key={row.r}>
            <span className="rk">{String(row.r).padStart(2, "0")}</span>
            <span style={{ color: "var(--ink)", fontWeight: 450 }}>{row.n}</span>
            <span className="mono" style={{ color: "var(--ink-3)", fontSize: 11.5 }}>{row.country}</span>
            <span className="nv">
              {row.share}
              <span style={{ color: "var(--ok)", fontSize: 11, marginLeft: 6, fontFamily: "var(--font-mono)" }}>
                {row.growth}
              </span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function TabApproval() {
  return (
    <>
      <h1>审批单</h1>
      <div className="r-sub">本次对话自动生成的审批流 · 可一键推送到钉钉/飞书</div>
      <div className="approval" style={{ marginTop: 12 }}>
        <div className="ah">
          <div className="at">Q2 越南 DTC 预算 · USD 180K</div>
          <div className="as pending">审批中</div>
        </div>
        <div className="steps">
          <div className="step done">
            <div className="skw">提交人</div>
            <div className="skn">陈航</div>
            <div className="ski"><Icon name="check" size={8} stroke={3}/></div>
          </div>
          <div className="step done">
            <div className="skw">财务</div>
            <div className="skn">Ethan Zhou</div>
            <div className="ski"><Icon name="check" size={8} stroke={3}/></div>
          </div>
          <div className="step active">
            <div className="skw">分管 VP</div>
            <div className="skn">林然</div>
          </div>
          <div className="step">
            <div className="skw">CFO</div>
            <div className="skn">—</div>
          </div>
        </div>
        <div style={{ fontSize: 11.5, color: "var(--ink-4)", fontFamily: "var(--font-mono)" }}>
          SLA 24h · 已用 3h 12m
        </div>
      </div>
      <div className="approval">
        <div className="ah">
          <div className="at">跨境数据本地化架构变更</div>
          <div className="as ok">已通过</div>
        </div>
        <div className="steps">
          {["提交人","法务","IT","CTO"].map((s, i) => (
            <div key={i} className="step done">
              <div className="skw">{s}</div>
              <div className="skn">{["陈航","苏律","Jun Park","黎岸"][i]}</div>
              <div className="ski"><Icon name="check" size={8} stroke={3}/></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function TabCanvas() {
  const notes = [
    { c: "y", x: 10, y: 0, t: "越南 DTC 先行", who: "陈航" },
    { c: "b", x: 145, y: 18, t: "Lumi 合作可能性高", who: "林知远" },
    { c: "g", x: 10, y: 105, t: "本地客服是关键", who: "Alex" },
    { c: "p", x: 145, y: 120, t: "印尼须本地化存储", who: "苏律" },
  ];
  return (
    <>
      <h1>画布 · SWOT 便签墙</h1>
      <div className="r-sub">4 位专家实时贴便签 · 像白板一样协作</div>
      <div className="mini-canvas" style={{ marginTop: 12 }}>
        {notes.map((n, i) => (
          <div key={i} className={`sticky ${n.c}`} style={{ left: n.x, top: n.y }}>
            <div style={{ fontWeight: 500, fontSize: 12, marginBottom: 6 }}>{n.t}</div>
            <div style={{ fontSize: 10, opacity: 0.6 }}>— {n.who}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
        <button className="btn-ghost"><Icon name="plus" size={12} /> 新便签</button>
        <button className="btn-ghost"><Icon name="users" size={12} /> 邀请</button>
      </div>
    </>
  );
}

// ---------- Artifact reference card (inline in chat bubble) ----------
function ArtifactRef({ item, onOpen }) {
  const type = ART_TYPES[item.type] || ART_TYPES.report;
  return (
    <div className="art-ref" onClick={onOpen}>
      <div className="ai" style={{ background: "var(--accent-soft)" }}>
        <Icon name={type.icon} size={16} />
      </div>
      <div className="info">
        <div className="n">
          {item.title}
          <span className="tag" style={{ padding: "1px 6px", fontSize: 10.5 }}>{type.name}</span>
        </div>
        <div className="m">
          <span>{item.meta || "会话工件"}</span>
          {item.fromSession && <span>· 来自 {item.fromSession}</span>}
        </div>
      </div>
      <div className="go"><Icon name="arrow" size={13} /></div>
    </div>
  );
}

// ---------- Artifact picker (composer attach) ----------
function ArtifactPicker({ onPick, onClose }) {
  return (
    <div className="art-picker" onMouseLeave={onClose}>
      <div className="ap-hd">从「我的工件」中引用</div>
      {LIBRARY.slice(0, 5).map(a => {
        const type = ART_TYPES[a.type];
        return (
          <div key={a.id} className="ap-item" onClick={() => onPick(a)}>
            <div className="ic" style={{ background: "var(--accent-soft)" }}>
              <Icon name={type.icon} size={12} />
            </div>
            <div className="tx">
              <div className="nm">{a.title}</div>
              <div className="ms">{type.name} · {a.session} · {a.updated}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Library view ----------
function LibraryView() {
  const [filter, setFilter] = uS("all");
  const items = uM(() => filter === "all" ? LIBRARY : LIBRARY.filter(l => l.type === filter), [filter]);
  const filters = [
    { id: "all", label: "全部", count: LIBRARY.length },
    ...Object.entries(ART_TYPES).map(([k, v]) => ({
      id: k, label: v.name, count: LIBRARY.filter(l => l.type === k).length, icon: v.icon
    })).filter(f => f.count > 0),
  ];
  return (
    <div className="view" style={{ flex: 1, overflow: "auto", background: "var(--bg)" }}>
      <div className="library">
        <h1>我的工件</h1>
        <div className="lead">
          跨对话沉淀的 {LIBRARY.length} 项产出 · 可在任意对话中引用、共享与订阅更新
        </div>
        <div className="lib-filters">
          {filters.map(f => (
            <div key={f.id} className={`lib-filter ${filter === f.id ? "active" : ""}`} onClick={() => setFilter(f.id)}>
              {f.icon && <Icon name={f.icon} size={12} />}
              <span>{f.label}</span>
              <span className="mono" style={{ color: "var(--ink-4)", fontSize: 10.5 }}>{f.count}</span>
            </div>
          ))}
          <div style={{ flex: 1 }} />
          <button className="btn-ghost"><Icon name="sliders" size={12} /> 排序</button>
          <button className="btn-ink"><Icon name="plus" size={12} /> 新建工件</button>
        </div>
        <div className="lib-grid">
          {items.map(a => {
            const type = ART_TYPES[a.type];
            return (
              <div key={a.id} className="lib-card">
                <div className="lc-top">
                  <div className="kind-ic"><Icon name={type.icon} size={11} /></div>
                  <span>{type.name}</span>
                  <span style={{ marginLeft: "auto", color: "var(--ink-4)" }}>{a.updated}</span>
                </div>
                <div className="lc-title">{a.title}</div>
                <div className="lc-prev">{a.preview}</div>
                <div className="lc-foot">
                  <div className="refs">
                    <Icon name="share" size={10} /> {a.refs} 次引用
                  </div>
                  <div className="mini-avs">
                    {a.subs.slice(0, 3).map((s) => {
                      const e = EXPERTS.find(e => e.id === s);
                      if (!e) return null;
                      return <div key={s} className="mini-av" style={{ background: e.color }}>{e.avatar}</div>;
                    })}
                    {a.subs.length > 3 && <div className="mini-av" style={{ background: "var(--ink-4)" }}>+{a.subs.length - 3}</div>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ARTIFACT_TYPES: ART_TYPES, LIBRARY, ArtifactsPanel, ArtifactRef, ArtifactPicker, LibraryView });
