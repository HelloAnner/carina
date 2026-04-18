/* global React */
const { useState: useStateR, useEffect: useEffectR, useMemo: useMemoR } = React;

// -------------------- Report panel --------------------
function ReportPanel({ factsBySection, pingSection }) {
  return (
    <aside className="report">
      <div className="report-topbar">
        <div className="title">
          <span className="live-dot" />
          报告 · 实时生成中
        </div>
        <div className="topbar-actions">
          <button className="btn-ghost" title="分享"><Icon name="share" size={14} /></button>
          <button className="btn-ghost" title="导出"><Icon name="download" size={14} /></button>
          <button className="btn-ghost" title="全屏"><Icon name="copy" size={14} /></button>
        </div>
      </div>
      <div className="report-body">
        <h1>东南亚智能家居市场调研</h1>
        <div className="r-sub">
          草稿 · v0.4 · 最后更新 14:07 · 作者：林知远、Ethan Zhou、苏律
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
                  <span className="typing" style={{ display: "inline-flex" }}><span/><span/><span/></span>
                  {sec.pending ? "待专家生成" : "等待输入…"}
                </div>
              )}
              {facts.map((f, i) => {
                if (f.type === "facts") {
                  return (
                    <div className="stat-grid" key={i}>
                      {f.content.map((c, j) => (
                        <div className="fact fresh" key={j} style={{ animationDelay: `${j*60}ms` }}>
                          <div className="fhead">
                            <span className="src">{c.src}</span>
                          </div>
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
                      <div style={{
                        height: 120,
                        borderRadius: 6,
                        background: "var(--bg-sunken)",
                        position: "relative",
                        overflow: "hidden",
                      }}>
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
      </div>
      <div className="report-footer">
        <div className="progress-inline">
          <span className="mono" style={{ color: "var(--ink-3)" }}>进度</span>
          <div className="bar"><div style={{ width: "62%" }} /></div>
          <span className="mono tnum">62%</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="btn-ghost"><Icon name="edit" size={12} /> 编辑</button>
          <button className="btn-ink"><Icon name="check" size={12} /> 定稿</button>
        </div>
      </div>
    </aside>
  );
}

// -------------------- Main chat view --------------------
function ChatView() {
  const [timeline, setTimeline] = useStateR([SCRIPT[0]]);
  const [idx, setIdx] = useStateR(1);
  const [confirmed, setConfirmed] = useStateR(false);
  const [factsBySection, setFactsBySection] = useStateR({});
  const [pingSection, setPingSection] = useStateR(null);
  const msgsRef = React.useRef(null);

  // assign timestamps to existing messages
  useEffectR(() => {
    timeline.forEach((m, i) => {
      if (!m._time) m._time = ["13:58","13:58","14:00","14:01","14:03","14:05","14:06","14:07","14:07","14:08","14:09"][i] || "14:10";
    });
  }, [timeline]);

  // Auto-advance script
  useEffectR(() => {
    if (idx >= SCRIPT.length) return;
    const next = SCRIPT[idx];

    // wait for confirm on confirm-cards
    if (next.kind === "user" && next.confirm && !confirmed) return;

    const delay = next.kind === "user" ? 1500
      : next.kind === "system" ? 800
      : next.kind === "confirm" ? 1200
      : 2200;
    const t = setTimeout(() => {
      setTimeline((tl) => [...tl, next]);
      setIdx((i) => i + 1);
      if (next.report) {
        next.report.forEach((r, k) => {
          setTimeout(() => {
            setPingSection(r.section);
            setFactsBySection((f) => ({
              ...f,
              [r.section]: [...(f[r.section] || []), r],
            }));
            setTimeout(() => setPingSection(null), 1400);
          }, 600 + k * 400);
        });
      }
    }, delay);
    return () => clearTimeout(t);
  }, [idx, confirmed]);

  useEffectR(() => {
    requestAnimationFrame(() => {
      if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
    });
  }, [timeline]);

  const activeExpertIds = ["pm", "fin", "legal"];
  const thinkingIds = useMemoR(() => {
    const last = timeline[timeline.length - 1];
    if (last?.typing) return [last.expertId];
    return [];
  }, [timeline]);

  const handleSend = (text) => {
    setTimeline((tl) => [...tl, { kind: "user", text, _time: "14:10" }]);
    setTimeout(() => {
      setTimeline((tl) => [...tl, {
        kind: "expert", expertId: "pm",
        text: "收到。我根据你的新指令调整研究方向，稍等。",
        _time: "14:11",
      }]);
    }, 1000);
  };

  return (
    <div className="chat-shell view">
      <Rail sessions={SESSIONS} />
      <section className="chat">
        <div className="chat-topbar">
          <div className="chat-title">
            <h1>东南亚智能家居市场调研</h1>
            <div className="sub">
              <span>3 位专家</span>
              <span className="sep" />
              <span>流程：市场调研 v2</span>
              <span className="sep" />
              <span className="mono">#s-2847</span>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="role-switch">
              <button className="active">对话模式</button>
              <button>文档模式</button>
            </div>
            <button className="btn-ghost"><Icon name="history" size={13} /> 历史</button>
            <button className="btn-ghost"><Icon name="dots" size={14} /></button>
          </div>
        </div>
        <ExpertsStrip activeExpertIds={activeExpertIds} thinkingIds={thinkingIds} />
        <div className="messages" ref={msgsRef}>
          {timeline.map((m, i) => {
            const done = i < timeline.length - 1;
            if (m.kind === "user") return (
              <div key={i}>
                <UserMessage msg={m} />
                {m._artifact && (
                  <div style={{ display: "flex", justifyContent: "flex-end", maxWidth: 760, marginLeft: "auto", marginTop: -12 }}>
                    <div style={{ maxWidth: 420, width: "100%" }}>
                      <ArtifactRef item={m._artifact} />
                    </div>
                  </div>
                )}
              </div>
            );
            if (m.kind === "system") return <SystemMessage key={i} msg={m} />;
            if (m.kind === "expert") return <ExpertMessage key={i} msg={m} done={done} />;
            if (m.kind === "confirm") return (
              <ConfirmMessage key={i} msg={m} confirmed={confirmed} onConfirm={() => setConfirmed(true)} />
            );
            return null;
          })}
        </div>
        <Composer onSend={handleSend} />
      </section>
      <ArtifactsPanel factsBySection={factsBySection} pingSection={pingSection} onInsertRef={(item) => setTimeline(tl => [...tl, { kind: "user", text: "把这份工件同步给大家：", _time: "14:12", _artifact: item }])} />
    </div>
  );
}

// -------------------- Admin: Experts --------------------
function AdminExperts() {
  const [experts, setExperts] = useStateR(ADMIN_EXPERTS);
  const toggle = (id) => setExperts(es => es.map(e => e.id === id ? { ...e, enabled: !e.enabled } : e));

  return (
    <div className="admin view">
      <AdminNav active="admin-experts" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>专家库</h1>
            <div className="sub">为企业定义、配置并分发专家角色 · 当前租户：Carina · {experts.length} 位专家</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="download" size={13} /> 导入</button>
            <button className="btn-ink"><Icon name="plus" size={13} /> 新建专家</button>
          </div>
        </div>
        <div className="admin-body">
          <div className="admin-toolbar">
            <div className="admin-search">
              <Icon name="search" size={13} />
              <input placeholder="搜索专家、角色或技能…" />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="btn-ghost"><Icon name="sliders" size={13} /> 筛选</button>
              <button className="btn-ghost">按使用频率</button>
            </div>
          </div>
          <div className="exp-grid">
            {experts.map(e => (
              <div key={e.id} className="exp-card">
                <div className="head">
                  <div className="av" style={{ background: e.color }}>{e.avatar}</div>
                  <div style={{ flex: 1 }}>
                    <div className="nm">{e.name}</div>
                    <div className="rl">{e.role}</div>
                  </div>
                  <div className={`toggle ${e.enabled ? "on" : ""}`} onClick={() => toggle(e.id)} />
                </div>
                <div className="desc">{e.desc}</div>
                <div className="foot">
                  <div className="tags">
                    {(e.skills || []).slice(0, 3).map(s => <span className="chip" key={s}>{s}</span>)}
                  </div>
                  <span>最近 {e.lastUsed}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

// -------------------- Admin: MCP --------------------
function AdminMCP() {
  const [tab, setTab] = useStateR("installed");
  return (
    <div className="admin view">
      <AdminNav active="admin-mcp" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>MCP 工具</h1>
            <div className="sub">企业可调用的数据源与外部工具 · 当前已装 {MCP_TOOLS.filter(t=>t.status==="on").length} 个</div>
          </div>
          <button className="btn-ink"><Icon name="plus" size={13} /> 连接新工具</button>
        </div>
        <div className="admin-body">
          <div className="tabs">
            {[["installed", "已安装"], ["market", "工具市场"], ["logs", "调用日志"]].map(([k,v]) => (
              <div key={k} className={`tab ${tab===k?"active":""}`} onClick={() => setTab(k)}>{v}</div>
            ))}
          </div>

          <div className="dtable">
            <div className="drow dhead" style={{ gridTemplateColumns: "1.4fr 1fr 0.8fr 0.8fr 1fr 80px" }}>
              <div>工具</div>
              <div>提供方</div>
              <div>权限</div>
              <div>调用量</div>
              <div>最近调用</div>
              <div>状态</div>
            </div>
            {MCP_TOOLS.map(t => (
              <div key={t.name} className="drow"
                style={{ gridTemplateColumns: "1.4fr 1fr 0.8fr 0.8fr 1fr 80px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 6,
                    background: "var(--bg-sunken)", border: "1px solid var(--line)",
                    display: "grid", placeItems: "center",
                    color: "var(--ink-3)",
                  }}>
                    <Icon name="plug" size={14} />
                  </div>
                  <div>
                    <div className="mono" style={{ fontSize: 12.5, color: "var(--ink)" }}>{t.name}</div>
                  </div>
                </div>
                <div style={{ color: "var(--ink-2)" }}>{t.provider}</div>
                <div><span className="chip">{t.scope}</span></div>
                <div className="tnum mono" style={{ color: "var(--ink-2)" }}>{t.calls.toLocaleString()}</div>
                <div className="mono" style={{ color: "var(--ink-3)", fontSize: 12 }}>{t.lastCall}</div>
                <div>
                  <span className={`status-badge ${t.status === "on" ? "on" : "off"}`}>
                    <span className="d" />
                    {t.status === "on" ? "启用" : "关闭"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

// -------------------- Admin: Workflows --------------------
function AdminWorkflow() {
  const [selected, setSelected] = useStateR("wf1");
  const wf = WORKFLOWS.find(w => w.id === selected);

  return (
    <div className="admin view">
      <AdminNav active="admin-workflow" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>企业流程</h1>
            <div className="sub">定义复杂任务的专家编排与节点审批 · {WORKFLOWS.length} 个流程</div>
          </div>
          <button className="btn-ink"><Icon name="plus" size={13} /> 新建流程</button>
        </div>
        <div className="admin-body">
          <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {WORKFLOWS.map(w => (
                <div key={w.id}
                  onClick={() => setSelected(w.id)}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 10,
                    border: "1px solid " + (selected === w.id ? "var(--ink)" : "var(--line)"),
                    background: selected === w.id ? "var(--bg-elev)" : "var(--bg)",
                    cursor: "pointer",
                  }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>{w.name}</div>
                    <span className={`status-badge ${w.status === "on" ? "on" : "off"}`}>
                      <span className="d" />{w.status === "on" ? "运行中" : "已暂停"}
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-4)" }} className="mono">
                    {w.owner} · 运行 {w.runs} 次 · 最近 {w.last}
                  </div>
                </div>
              ))}
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{wf.name}</div>
                  <div style={{ fontSize: 12, color: "var(--ink-3)" }} className="mono">
                    market_research_v2.yaml · 由 {wf.owner} 维护
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn-ghost"><Icon name="play" size={12} /> 试运行</button>
                  <button className="btn-ghost"><Icon name="edit" size={12} /> 编辑</button>
                  <button className="btn-ghost"><Icon name="history" size={12} /> 日志</button>
                </div>
              </div>
              <div className="wf-canvas">
                <WFNode x={40} y={60} kind="start" name="用户提问" meta="input: text / files" />
                <WFArrow x1={200} y1={86} x2={260} y2={86} />
                <WFNode x={260} y={60} kind="router" name="LLM 路由" meta="决定召集哪些专家" />
                <WFArrow x1={420} y1={86} x2={490} y2={40} bend />
                <WFArrow x1={420} y1={86} x2={490} y2={150} bend />
                <WFArrow x1={420} y1={86} x2={490} y2={260} bend />
                <WFNode x={490} y={10} kind="expert" name="市场分析师" meta="similarweb.query · questmobile.query" />
                <WFNode x={490} y={120} kind="expert" name="财务分析师" meta="erp.finance" />
                <WFNode x={490} y={230} kind="expert" name="法务顾问" meta="compliance.check" />
                <WFArrow x1={660} y1={40} x2={740} y2={150} bend />
                <WFArrow x1={660} y1={150} x2={740} y2={150} />
                <WFArrow x1={660} y1={260} x2={740} y2={150} bend />
                <WFNode x={740} y={120} kind="confirm" name="节点 1 · 用户确认" meta="范围与结构" />
                <WFArrow x1={890} y1={150} x2={950} y2={150} />
                <WFNode x={950} y={120} kind="end" name="输出报告" meta="feishu.docs · pdf" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
function WFNode({ x, y, kind, name, meta }) {
  return (
    <div className={`wf-node ${kind}`} style={{ left: x, top: y }}>
      <div className="wf-kind">{kind}</div>
      <div className="wf-name">{name}</div>
      <div className="wf-meta mono">{meta}</div>
    </div>
  );
}
function WFArrow({ x1, y1, x2, y2, bend }) {
  const w = 2000, h = 400;
  const d = bend
    ? `M ${x1} ${y1} C ${(x1+x2)/2} ${y1}, ${(x1+x2)/2} ${y2}, ${x2} ${y2}`
    : `M ${x1} ${y1} L ${x2} ${y2}`;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke="var(--ink-5)" strokeWidth="1.5" strokeDasharray="0" markerEnd="url(#arr)" />
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-4)" />
        </marker>
      </defs>
    </svg>
  );
}

// -------------------- Admin nav --------------------
function AdminNav({ active }) {
  const groups = [
    { label: "工作空间", items: [
      { id: "chat", name: "chat", label: "对话" },
    ] },
    { label: "企业管理", items: [
      { id: "admin-experts", name: "users", label: "专家库" },
      { id: "admin-mcp", name: "plug", label: "MCP 工具" },
      { id: "admin-workflow", name: "flow", label: "企业流程" },
    ] },
    { label: "治理", items: [
      { id: "admin-members", name: "users", label: "成员与部门" },
      { id: "admin-audit", name: "history", label: "审计日志" },
      { id: "admin-settings", name: "settings", label: "租户设置" },
    ] },
  ];
  return (
    <aside className="admin-nav">
      {groups.map((g, i) => (
        <div key={g.label} className={i > 0 ? "admin-nav-section" : ""}>
          <h2>{g.label}</h2>
          {g.items.map((it) => (
            <div key={it.id}
              className={`admin-nav-item ${active === it.id ? "active" : ""}`}
              onClick={() => window.__setView?.(it.id)}>
              <Icon name={it.name} size={14} />
              <span>{it.label}</span>
            </div>
          ))}
        </div>
      ))}
    </aside>
  );
}

// -------------------- Placeholder admin views --------------------
function AdminPlaceholder({ view }) {
  const map = {
    "admin-members": { title: "成员与部门", sub: "企业成员、部门与角色管理" },
    "admin-audit": { title: "审计日志", sub: "所有操作、数据访问与专家调用可追溯" },
    "admin-settings": { title: "租户设置", sub: "租户基本信息、计费与安全策略" },
    "history": { title: "历史会话", sub: "所有历史对话与报告" },
  };
  const m = map[view] || { title: view, sub: "" };
  return (
    <div className="admin view">
      <AdminNav active={view} />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>{m.title}</h1>
            <div className="sub">{m.sub}</div>
          </div>
        </div>
        <div className="admin-body">
          <div style={{
            border: "1px dashed var(--line)",
            borderRadius: 12,
            padding: 80,
            textAlign: "center",
            color: "var(--ink-3)",
          }}>
            <Icon name="folder" size={20} />
            <div style={{ marginTop: 12, fontSize: 14, color: "var(--ink-2)" }}>此模块为 Demo 占位</div>
            <div style={{ marginTop: 4, fontSize: 12 }}>结构已搭好，欢迎提需求继续展开</div>
          </div>
        </div>
      </main>
    </div>
  );
}

Object.assign(window, {
  ReportPanel, ChatView,
  AdminExperts, AdminMCP, AdminWorkflow, AdminNav, AdminPlaceholder,
});
