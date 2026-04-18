/* global React */
const { useState: useS, useEffect: useE, useRef: useR, useMemo: useM } = React;

// ---------- STUDIO DATA ----------
const SKILL_SCRIPT = [
  { kind: "ai", text: "想创建什么 Skill？用一句话描述它要帮人做什么。" },
  { kind: "user", text: "我要一个「竞品周报」技能：每周自动拉 3 家竞品官网、App Store 评论和公众号更新，整理成差异清单。" },
  { kind: "ai", text: "明白了。我来生成初稿——",
    patches: [
      { sec: "basic", value: { name: "竞品周报", summary: "每周自动抓取竞品信息并生成差异清单", icon: "radar" } },
    ] },
  { kind: "ai", text: "我推断了几个关键输入，请确认：",
    patches: [
      { sec: "inputs", value: [
        { k: "competitors", label: "竞品列表", type: "string[]", required: true, example: "Notion, Linear, Height" },
        { k: "week_of", label: "周次", type: "date", required: false, example: "2026-04-14" },
      ] },
    ],
    quick: ["增加一个行业参数", "也抓 X/Twitter", "换成月报"] },
  { kind: "user", text: "也抓 X/Twitter，另外每家只要 Top 5 评论。" },
  { kind: "ai", text: "收到。已经把 twitter.search 加到 MCP 绑定，并限制评论数量。",
    patches: [
      { sec: "mcp", value: [
        { name: "web.fetch", scope: "读", why: "抓取官网更新" },
        { name: "appstore.reviews", scope: "读", why: "抓 App Store 评论", limit: "top 5 / 竞品" },
        { name: "wechat.gzh", scope: "读", why: "公众号最新文章" },
        { name: "twitter.search", scope: "读", why: "官方账号发推" },
      ] },
      { sec: "output", value: { format: "Markdown", sections: ["功能变更", "定价动作", "营销活动", "用户声音", "我方建议"] } },
    ] },
  { kind: "ai", text: "提示词和运行计划已就绪，你看一下右侧——确认无误可保存为企业技能，后续任何专家都能调用。",
    patches: [
      { sec: "prompt", value:
`你是竞品情报分析师。基于抓取的数据：
1. 按「功能变更 / 定价 / 营销 / 用户声音」分类
2. 过滤噪声，保留对我方有启示的 3-5 条
3. 每条差异点附「建议动作」
输出 Markdown，每家竞品不超过 400 字。` },
      { sec: "schedule", value: { trigger: "cron", cron: "0 9 * * MON", timezone: "Asia/Shanghai" } },
    ],
    quick: ["保存并发布", "先本地试跑", "再加一条风险提示"] },
];

const EXPERT_SCRIPT = [
  { kind: "ai", text: "你想召唤一位怎样的专家？描述一下 TA 的岗位与特长。" },
  { kind: "user", text: "我要一个「出海 GTM 顾问」：熟悉东南亚和拉美市场，能帮我做市场分析、渠道建议，还能 review 我们的 GTM 文档。" },
  { kind: "ai", text: "很好的角色。已初始化人设——",
    patches: [
      { sec: "persona", value: {
        name: "Noa Rivera", title: "出海 GTM 顾问",
        region: "LATAM + SEA",
        tone: "务实、数据驱动、敢于 pushback",
        avatar: "N", color: "oklch(60% 0.13 30)"
      } }
    ] },
  { kind: "ai", text: "我为 TA 绑定了 4 项核心技能，你可以加减。",
    patches: [
      { sec: "skills", value: [
        { name: "市场规模估算", source: "内置" },
        { name: "竞品周报", source: "企业技能库" },
        { name: "GTM 文档 Review", source: "内置" },
        { name: "渠道组合建议", source: "内置" },
      ] }
    ],
    quick: ["加一项定价建模", "去掉文档 Review", "加一项本地化检查"] },
  { kind: "user", text: "加一项本地化检查。" },
  { kind: "ai", text: "已添加「本地化检查」。接下来是 TA 可访问的知识库与工具：",
    patches: [
      { sec: "skills", value: [
        { name: "市场规模估算", source: "内置" },
        { name: "竞品周报", source: "企业技能库" },
        { name: "GTM 文档 Review", source: "内置" },
        { name: "渠道组合建议", source: "内置" },
        { name: "本地化检查", source: "内置" },
      ] },
      { sec: "knowledge", value: [
        { name: "企业 GTM 模板库", scope: "只读" },
        { name: "历史出海项目复盘", scope: "只读" },
      ] },
      { sec: "mcp", value: [
        { name: "similarweb.query", scope: "读" },
        { name: "feishu.docs", scope: "读写" },
      ] },
    ] },
  { kind: "ai", text: "最后是权限范围——默认仅「出海战略部」可用，你也可以全公司开放。",
    patches: [
      { sec: "access", value: { visible: ["出海战略部", "产品部"], canInvoke: "出海战略部", costCenter: "BU-Global" } }
    ],
    quick: ["全公司可见", "仅自己可用", "加审批"] },
];

const WORKFLOW_SCRIPT = [
  { kind: "ai", text: "描述你想自动化的企业流程。越具体越好——谁发起、经过谁、在哪里卡住。" },
  { kind: "user", text: "销售合同评审：销售发起→法务审条款→财务审回款→分管 VP 签字→归档到 CRM。现在邮件来回太慢。" },
  { kind: "ai", text: "我重构了流程，把三个 review 并行化，人工节点只留关键审批——预计把 5.2 天压缩到 1.1 天。",
    patches: [
      { sec: "meta", value: { name: "销售合同评审 v2", baseline: "5.2 天", target: "1.1 天", owner: "法务部" } },
      { sec: "nodes", value: [
        { id: "n1", kind: "start", name: "销售发起", x: 30, y: 130 },
        { id: "n2", kind: "router", name: "LLM 预检", meta: "识别风险等级", x: 180, y: 130 },
        { id: "n3", kind: "expert", name: "苏律 · 法务", x: 340, y: 40 },
        { id: "n4", kind: "expert", name: "Ethan · 财务", x: 340, y: 130 },
        { id: "n5", kind: "expert", name: "市场分析师", x: 340, y: 220 },
        { id: "n6", kind: "decision", name: "风险汇总", meta: "红/黄/绿", x: 520, y: 130 },
        { id: "n7", kind: "human", name: "VP 签字", meta: "仅红/黄触发", x: 680, y: 130 },
        { id: "n8", kind: "end", name: "归档 CRM", x: 840, y: 130 },
      ] },
      { sec: "edges", value: [
        ["n1","n2"],["n2","n3"],["n2","n4"],["n2","n5"],
        ["n3","n6"],["n4","n6"],["n5","n6"],["n6","n7"],["n7","n8"]
      ] },
    ],
    quick: ["加一个合同模板匹配", "VP 签字前加客户复核", "把法务改为串行"] },
  { kind: "user", text: "加一个合同模板匹配，匹配度 >90% 的自动跳过三项 review。" },
  { kind: "ai", text: "已添加模板匹配节点，匹配度 > 90% 走快速通道。预估 70% 的合同会走快速通道，平均时长可再压到 **11 分钟**。",
    patches: [
      { sec: "meta", value: { name: "销售合同评审 v2", baseline: "5.2 天", target: "11 分钟 (快速通道) / 1.1 天 (标准)", owner: "法务部" } },
      { sec: "nodes", value: [
        { id: "n1", kind: "start", name: "销售发起", x: 30, y: 130 },
        { id: "n9", kind: "router", name: "模板匹配", meta: "相似度 > 90%", x: 180, y: 130 },
        { id: "n10", kind: "end", name: "快速归档", x: 340, y: 40 },
        { id: "n2", kind: "router", name: "LLM 预检", meta: "识别风险等级", x: 340, y: 180 },
        { id: "n3", kind: "expert", name: "苏律 · 法务", x: 500, y: 100 },
        { id: "n4", kind: "expert", name: "Ethan · 财务", x: 500, y: 180 },
        { id: "n5", kind: "expert", name: "市场分析师", x: 500, y: 260 },
        { id: "n6", kind: "decision", name: "风险汇总", x: 680, y: 180 },
        { id: "n7", kind: "human", name: "VP 签字", meta: "仅红/黄", x: 830, y: 180 },
        { id: "n8", kind: "end", name: "归档 CRM", x: 980, y: 180 },
      ] },
      { sec: "edges", value: [
        ["n1","n9"],["n9","n10"],["n9","n2"],
        ["n2","n3"],["n2","n4"],["n2","n5"],
        ["n3","n6"],["n4","n6"],["n5","n6"],["n6","n7"],["n7","n8"]
      ] },
    ],
    quick: ["发布到生产", "先灰度 10%", "加一条 SLA 告警"] },
];

// ---------- Studio shared chat ----------
function StudioChat({ script, onPatch, onDone }) {
  const [timeline, setTimeline] = useS([script[0]]);
  const [idx, setIdx] = useS(1);
  const [pending, setPending] = useS(false);
  const ref = useR(null);

  useE(() => {
    if (idx >= script.length) { onDone?.(); return; }
    const next = script[idx];
    if (next.kind === "user") return; // wait for quick-chip click
    setPending(true);
    const t = setTimeout(() => {
      setTimeline((tl) => [...tl, next]);
      setIdx((i) => i + 1);
      setPending(false);
      if (next.patches) next.patches.forEach(p => onPatch(p));
    }, 1600);
    return () => clearTimeout(t);
  }, [idx]);

  useE(() => {
    requestAnimationFrame(() => {
      if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
    });
  }, [timeline]);

  const chooseUser = () => {
    const next = script[idx];
    if (next?.kind !== "user") return;
    setTimeline((tl) => [...tl, next]);
    setIdx((i) => i + 1);
  };

  const aiPersona = { avatar: "C", color: "var(--ink)" };

  return (
    <>
      <div className="studio-messages" ref={ref}>
        {timeline.map((m, i) => {
          const done = i < timeline.length - 1;
          if (m.kind === "user") return (
            <UserMessage key={i} msg={{ ...m, _time: "" }} />
          );
          return (
            <div key={i} className="msg">
              <div className="avatar" style={{ background: "var(--ink)", color: "var(--bg)" }}>C</div>
              <div className="bubble-wrap">
                <div className="meta">
                  <span className="name">Carina</span>
                  <span className="role">· 助理</span>
                </div>
                <div className="bubble">
                  <p><StreamedText text={m.text} done={done} /></p>
                </div>
                {done && m.quick && (
                  <div className="quick-chips">
                    {m.quick.map((q, j) => (
                      <button key={j} className="quick-chip" onClick={chooseUser}>{q}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {pending && (
          <div className="msg">
            <div className="avatar" style={{ background: "var(--ink)", color: "var(--bg)" }}>C</div>
            <div className="bubble-wrap">
              <div className="bubble" style={{ padding: "10px 14px" }}>
                <span className="typing"><span/><span/><span/></span>
              </div>
            </div>
          </div>
        )}
      </div>
      <div style={{ padding: "14px 22px 18px", borderTop: "1px solid var(--line)", background: "var(--bg)", flexShrink: 0 }}>
        <div className="composer-card">
          <textarea className="composer-textarea" rows={2}
            placeholder={pending ? "Carina 正在思考…" : "继续对话…（或点击上方建议）"}
            defaultValue="" />
          <div className="composer-bar">
            <div className="left">
              <button className="tool-btn"><Icon name="paperclip" size={14} /> 附件</button>
              <button className="tool-btn"><Icon name="flash" size={14} /> 参考</button>
            </div>
            <div className="right">
              <button className="send-btn" onClick={chooseUser} disabled={script[idx]?.kind !== "user"}>
                <Icon name="arrow" size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ---------- SKILL FORGE ----------
function SkillForge({ onBack }) {
  const [art, setArt] = useS({ basic: null, inputs: [], mcp: [], output: null, prompt: null, schedule: null });
  const handlePatch = (p) => setArt((a) => ({ ...a, [p.sec]: p.value }));

  return (
    <div className="studio view">
      <section className="studio-chat">
        <div className="studio-topbar">
          <div>
            <div className="crumbs">AI 工坊 / 新建技能</div>
            <h1>
              <button className="btn-ghost" onClick={onBack} style={{ padding: "4px 6px" }}>
                <Icon name="arrow" size={13} style={{ transform: "rotate(180deg)" }} />
              </button>
              对话创建 Skill
              <span className="kind-pill">skill</span>
            </h1>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="copy" size={13} /> 复制</button>
            <button className="btn-ghost"><Icon name="download" size={13} /> YAML</button>
          </div>
        </div>
        <StudioChat script={SKILL_SCRIPT} onPatch={handlePatch} />
      </section>

      <aside className="artifact">
        <div className="artifact-top">
          <div className="ti"><span className="live-dot" /> 技能卡 · 实时生成</div>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>skill/v0.3</span>
        </div>
        <div className="artifact-body">
          <div className="art-card fade-in">
            <div className="head">
              <div className="icon-box"><Icon name="flash" size={20} /></div>
              <div style={{ flex: 1 }}>
                <div className="nm">{art.basic?.name || <span style={{ color: "var(--ink-4)", fontWeight: 400 }}>技能名称（待生成）</span>}</div>
                <div className="sub">{art.basic?.summary || "等待描述…"}</div>
              </div>
            </div>
            <div className="section">
              <div className="slabel">输入参数 <span className="fill">{art.inputs.length} 项</span></div>
              <div className="body">
                {art.inputs.length === 0 ? <div className="empty">尚未推断输入</div> : (
                  <div className="kv-list">
                    {art.inputs.map((p) => (
                      <div className="kv-row" key={p.k}>
                        <div className="k">{p.k}{p.required && "*"}</div>
                        <div className="v">
                          <div>{p.label} <span className="tag" style={{ marginLeft: 4 }}>{p.type}</span></div>
                          <div style={{ fontSize: 11.5, color: "var(--ink-4)", marginTop: 2 }}>例: {p.example}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="section">
              <div className="slabel">MCP 绑定 <span className="fill">{art.mcp.length} 个工具</span></div>
              <div className="body">
                {art.mcp.length === 0 ? <div className="empty">尚未绑定</div> : (
                  <div className="kv-list">
                    {art.mcp.map((m) => (
                      <div className="kv-row" key={m.name}>
                        <div className="k">{m.name}</div>
                        <div className="v">{m.why}{m.limit && <> · <span style={{ color: "var(--ink-4)" }}>{m.limit}</span></>}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="section">
              <div className="slabel">输出格式</div>
              <div className="body">
                {!art.output ? <div className="empty">—</div> : (
                  <>
                    <div><span className="tag accent">{art.output.format}</span></div>
                    <div className="tag-row" style={{ marginTop: 8 }}>
                      {art.output.sections.map(s => <span className="tag" key={s}>{s}</span>)}
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="section">
              <div className="slabel">提示词</div>
              <div className="body">
                {!art.prompt ? <div className="empty">—</div> : <div className="mono-block">{art.prompt}</div>}
              </div>
            </div>
            <div className="section">
              <div className="slabel">调度</div>
              <div className="body">
                {!art.schedule ? <div className="empty">手动触发</div> : (
                  <div className="mono-block">{art.schedule.cron}  · {art.schedule.timezone}  · 每周一 09:00</div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="artifact-foot">
          <div style={{ fontSize: 11.5, color: "var(--ink-4)" }} className="mono">已就绪 · 可发布</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="play" size={12} /> 试跑</button>
            <button className="btn-ink"><Icon name="check" size={12} /> 发布为企业技能</button>
          </div>
        </div>
      </aside>
    </div>
  );
}

// ---------- EXPERT FORGE ----------
function ExpertForge({ onBack }) {
  const [art, setArt] = useS({ persona: null, skills: [], knowledge: [], mcp: [], access: null });
  const handlePatch = (p) => setArt((a) => ({ ...a, [p.sec]: p.value }));

  return (
    <div className="studio view">
      <section className="studio-chat">
        <div className="studio-topbar">
          <div>
            <div className="crumbs">AI 工坊 / 新建专家</div>
            <h1>
              <button className="btn-ghost" onClick={onBack} style={{ padding: "4px 6px" }}>
                <Icon name="arrow" size={13} style={{ transform: "rotate(180deg)" }} />
              </button>
              对话创建专家
              <span className="kind-pill" style={{ background: "oklch(55% 0.1 30 / 0.1)", color: "oklch(55% 0.1 30)" }}>expert</span>
            </h1>
          </div>
        </div>
        <StudioChat script={EXPERT_SCRIPT} onPatch={handlePatch} />
      </section>

      <aside className="artifact">
        <div className="artifact-top">
          <div className="ti"><span className="live-dot" /> 专家档案 · 实时生成</div>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>expert/v0.4</span>
        </div>
        <div className="artifact-body">
          <div className="art-card fade-in">
            <div className="head">
              {art.persona ? (
                <div className="icon-box" style={{ background: art.persona.color, color: "#fff", fontSize: 18, fontWeight: 600 }}>
                  {art.persona.avatar}
                </div>
              ) : (
                <div className="icon-box"><Icon name="users" size={20} /></div>
              )}
              <div style={{ flex: 1 }}>
                <div className="nm">{art.persona?.name || <span style={{ color: "var(--ink-4)", fontWeight: 400 }}>专家姓名（待生成）</span>}</div>
                <div className="sub">
                  {art.persona ? `${art.persona.title} · ${art.persona.region}` : "等待描述…"}
                </div>
              </div>
            </div>

            <div className="section">
              <div className="slabel">人设与语气</div>
              <div className="body">
                {!art.persona ? <div className="empty">—</div> : (
                  <div>{art.persona.tone}</div>
                )}
              </div>
            </div>

            <div className="section">
              <div className="slabel">能力（技能） <span className="fill">{art.skills.length} 项</span></div>
              <div className="body">
                {art.skills.length === 0 ? <div className="empty">—</div> : (
                  <div className="tag-row">
                    {art.skills.map((s) => (
                      <span className="tag accent" key={s.name}>
                        {s.name}
                        <span style={{ marginLeft: 6, color: "var(--ink-4)", fontFamily: "var(--font-mono)", fontSize: 10 }}>
                          {s.source === "内置" ? "built-in" : "library"}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="section">
              <div className="slabel">知识库 <span className="fill">{art.knowledge.length}</span></div>
              <div className="body">
                {art.knowledge.length === 0 ? <div className="empty">未绑定</div> : (
                  <div className="kv-list">
                    {art.knowledge.map((k) => (
                      <div className="kv-row" key={k.name}>
                        <div className="k">📁</div>
                        <div className="v">{k.name} <span className="tag" style={{ marginLeft: 4 }}>{k.scope}</span></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="section">
              <div className="slabel">MCP 工具 <span className="fill">{art.mcp.length}</span></div>
              <div className="body">
                {art.mcp.length === 0 ? <div className="empty">—</div> : (
                  <div className="tag-row">
                    {art.mcp.map(m => <span className="tag" key={m.name}>{m.name}</span>)}
                  </div>
                )}
              </div>
            </div>

            <div className="section">
              <div className="slabel">可见范围与权限</div>
              <div className="body">
                {!art.access ? <div className="empty">默认私有</div> : (
                  <div className="kv-list">
                    <div className="kv-row"><div className="k">可见</div><div className="v">{art.access.visible.join(" · ")}</div></div>
                    <div className="kv-row"><div className="k">可调用</div><div className="v">{art.access.canInvoke}</div></div>
                    <div className="kv-row"><div className="k">成本中心</div><div className="v mono">{art.access.costCenter}</div></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="artifact-foot">
          <div style={{ fontSize: 11.5, color: "var(--ink-4)" }} className="mono">仅 3 分钟，1 位新专家上线</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="spark" size={12} /> 对话体验</button>
            <button className="btn-ink"><Icon name="check" size={12} /> 加入专家库</button>
          </div>
        </div>
      </aside>
    </div>
  );
}

// ---------- WORKFLOW FORGE ----------
function WorkflowForge({ onBack }) {
  const [art, setArt] = useS({ meta: null, nodes: [], edges: [] });
  const [freshIds, setFresh] = useS([]);
  const handlePatch = (p) => {
    if (p.sec === "nodes") {
      const newIds = p.value.map(n => n.id);
      setFresh(newIds);
      setTimeout(() => setFresh([]), 700);
    }
    setArt((a) => ({ ...a, [p.sec]: p.value }));
  };

  const nodeMap = useM(() => Object.fromEntries(art.nodes.map(n => [n.id, n])), [art.nodes]);

  return (
    <div className="studio view">
      <section className="studio-chat">
        <div className="studio-topbar">
          <div>
            <div className="crumbs">AI 工坊 / 新建流程</div>
            <h1>
              <button className="btn-ghost" onClick={onBack} style={{ padding: "4px 6px" }}>
                <Icon name="arrow" size={13} style={{ transform: "rotate(180deg)" }} />
              </button>
              对话重塑企业流程
              <span className="kind-pill" style={{ background: "oklch(60% 0.13 60 / 0.1)", color: "oklch(60% 0.13 60)" }}>workflow</span>
            </h1>
          </div>
        </div>
        <StudioChat script={WORKFLOW_SCRIPT} onPatch={handlePatch} />
      </section>

      <aside className="artifact">
        <div className="artifact-top">
          <div className="ti"><span className="live-dot" /> 流程图 · 实时编排</div>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>workflow/v0.2</span>
        </div>
        <div className="artifact-body">
          <div className="art-card fade-in" style={{ marginBottom: 14 }}>
            <div className="head" style={{ padding: "14px 18px" }}>
              <div className="icon-box"><Icon name="flow" size={18} /></div>
              <div style={{ flex: 1 }}>
                <div className="nm" style={{ fontSize: 15 }}>{art.meta?.name || "流程（待命名）"}</div>
                <div className="sub">{art.meta?.owner || "—"}</div>
              </div>
            </div>
            {art.meta && (
              <div className="section">
                <div className="slabel">效率提升</div>
                <div className="body">
                  <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                    <div>
                      <div style={{ fontSize: 10.5, color: "var(--ink-4)", fontFamily: "var(--font-mono)" }}>BEFORE</div>
                      <div style={{ fontSize: 15, fontWeight: 500, color: "var(--ink-3)", textDecoration: "line-through" }}>{art.meta.baseline}</div>
                    </div>
                    <Icon name="arrow" size={14} />
                    <div>
                      <div style={{ fontSize: 10.5, color: "var(--accent)", fontFamily: "var(--font-mono)" }}>AFTER</div>
                      <div style={{ fontSize: 15, fontWeight: 500, color: "var(--accent)" }}>{art.meta.target}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="dag-canvas" style={{ minHeight: 340 }}>
            {art.nodes.length === 0 && (
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "var(--ink-4)", fontSize: 12 }}>
                Carina 将在理解流程后自动编排…
              </div>
            )}
            {/* edges */}
            {art.edges.length > 0 && (
              <svg style={{ position: "absolute", inset: 0, pointerEvents: "none", width: "100%", height: "100%" }}>
                <defs>
                  <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-4)" />
                  </marker>
                </defs>
                {art.edges.map(([a, b], i) => {
                  const na = nodeMap[a], nb = nodeMap[b];
                  if (!na || !nb) return null;
                  const x1 = na.x + 70, y1 = na.y + 26;
                  const x2 = nb.x, y2 = nb.y + 26;
                  const mx = (x1 + x2) / 2;
                  const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
                  return <path key={i} d={d} fill="none" stroke="var(--ink-5)" strokeWidth="1.5" markerEnd="url(#ar2)" />;
                })}
              </svg>
            )}
            {art.nodes.map((n) => (
              <div key={n.id} className={`dag-node ${n.kind} ${freshIds.includes(n.id) ? "fresh" : ""}`}
                style={{ left: n.x, top: n.y }}>
                <div className="kind">{n.kind}</div>
                <div className="n">{n.name}</div>
                {n.meta && <div style={{ fontSize: 10.5, color: "var(--ink-4)", marginTop: 2 }}>{n.meta}</div>}
              </div>
            ))}
          </div>
        </div>
        <div className="artifact-foot">
          <div style={{ fontSize: 11.5, color: "var(--ink-4)" }} className="mono">{art.nodes.length} 节点 · {art.edges.length} 连线</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="play" size={12} /> 试跑 5 次</button>
            <button className="btn-ink"><Icon name="check" size={12} /> 发布流程</button>
          </div>
        </div>
      </aside>
    </div>
  );
}

// ---------- STUDIO HUB ----------
function StudioHub({ goto }) {
  const cards = [
    { id: "skill", icon: "flash", kind: "Skill", title: "对话创建技能",
      desc: "用一段对话把重复劳动变成可被任何专家调用的技能——输入、MCP、提示词、调度全部自动装配。",
      example: '例："每周帮我汇总 3 家竞品的动态" → 企业技能 · 竞品周报' },
    { id: "expert", icon: "users", kind: "Expert", title: "对话创建专家",
      desc: "像介绍同事一样描述一位新同事。Carina 生成人设、绑定技能与知识库、设好权限，3 分钟新专家上线。",
      example: '例："我要一位懂东南亚市场的 GTM 顾问" → 专家 · Noa Rivera' },
    { id: "workflow", icon: "flow", kind: "Workflow", title: "对话重塑流程",
      desc: "描述现有流程的痛点，Carina 提出并行化、去掉不必要的人工节点，给你一份可直接发布的 AI-native 流程。",
      example: '例："销售合同评审邮件来回太慢" → 5.2 天 → 11 分钟' },
  ];
  const recent = [
    { t: "竞品周报", k: "skill", who: "林知远", t2: "2 小时前" },
    { t: "出海 GTM 顾问", k: "expert", who: "陈航", t2: "昨天" },
    { t: "销售合同评审 v2", k: "workflow", who: "苏律", t2: "3 天前" },
    { t: "招聘 JD 生成", k: "skill", who: "Mia Chen", t2: "4 天前" },
    { t: "客户投诉分诊", k: "workflow", who: "产品部", t2: "上周" },
  ];
  return (
    <div className="studio hub view">
      <section className="studio-chat" style={{ borderRight: "none" }}>
        <div className="studio-topbar">
          <div>
            <div className="crumbs">AI 工坊</div>
            <h1>Studio</h1>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="history" size={13} /> 创建历史</button>
            <button className="btn-ghost"><Icon name="archive" size={13} /> 我的草稿 · 3</button>
          </div>
        </div>
        <div className="hub-body">
          <div className="hub-hero">
            <span className="eyebrow">对话即创造 / conversation-first</span>
            <h1>用对话，造出你想要的技能、专家与流程。</h1>
            <p className="lead">Carina 的工坊把过去需要几周的 SOP 评审、组件开发、流程梳理，变成一段和助理的聊天。每一次对话，都可沉淀为企业可复用的资产。</p>
          </div>
          <div className="hub-cards">
            {cards.map((c) => (
              <div key={c.id} className="hub-card" onClick={() => goto(c.id)}>
                <div className="hc-icon"><Icon name={c.icon} size={20} /></div>
                <div>
                  <div className="hc-kind">{c.kind}</div>
                  <div className="hc-title">{c.title}</div>
                </div>
                <div className="hc-desc">{c.desc}</div>
                <div className="hc-example">{c.example}</div>
                <div className="hc-foot">
                  开始对话 <Icon name="arrow" size={13} />
                </div>
              </div>
            ))}
          </div>

          <div className="hub-section-title">最近创建</div>
          <div className="recent-grid">
            {recent.map((r, i) => (
              <div className="recent-item" key={i}>
                <div className="rt">{r.t}</div>
                <div className="rm">
                  <span className="tag" style={{ padding: "1px 6px" }}>{r.k}</span>
                  <span>· {r.who} · {r.t2}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

Object.assign(window, { StudioHub, SkillForge, ExpertForge, WorkflowForge });
