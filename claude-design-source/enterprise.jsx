/* global React */
const { useState: uSs, useEffect: uEe } = React;

// ========== MODELS ==========
const MODELS = [
  { id: "claude-opus", provider: "Anthropic", name: "Claude Opus 4.5", ctx: "200K", in: "$15/M", out: "$75/M", status: "on", default: true },
  { id: "claude-sonnet", provider: "Anthropic", name: "Claude Sonnet 4.5", ctx: "200K", in: "$3/M", out: "$15/M", status: "on" },
  { id: "gpt5", provider: "OpenAI", name: "GPT-5", ctx: "256K", in: "$10/M", out: "$30/M", status: "on" },
  { id: "gpt5-mini", provider: "OpenAI", name: "GPT-5 mini", ctx: "128K", in: "$0.4/M", out: "$1.6/M", status: "on" },
  { id: "gemini-pro", provider: "Google", name: "Gemini 2.5 Pro", ctx: "1M", in: "$3/M", out: "$12/M", status: "on" },
  { id: "qwen3-max", provider: "Alibaba", name: "Qwen3 Max", ctx: "128K", in: "¥20/M", out: "¥60/M", status: "on" },
  { id: "deepseek-v3", provider: "DeepSeek", name: "DeepSeek V3.2", ctx: "128K", in: "¥1/M", out: "¥4/M", status: "on" },
  { id: "doubao-pro", provider: "ByteDance", name: "Doubao Pro", ctx: "128K", in: "¥2/M", out: "¥8/M", status: "off" },
];

// ========== MEMBERS ==========
const MEMBERS = [
  { name: "陈航", email: "hang@carina.ai", role: "admin", dept: "核心团队", joined: "2024-03-01", av: "C", color: "var(--ink)" },
  { name: "林知远", email: "zhiyuan@carina.ai", role: "member", dept: "产品", joined: "2024-03-12", av: "林", color: "oklch(62% 0.14 258)" },
  { name: "Ethan Zhou", email: "ethan@carina.ai", role: "member", dept: "财务", joined: "2024-04-02", av: "E", color: "oklch(58% 0.12 160)" },
  { name: "苏律", email: "lu@carina.ai", role: "member", dept: "法务", joined: "2024-04-02", av: "苏", color: "oklch(55% 0.1 30)" },
  { name: "Alex Tan", email: "alex@carina.ai", role: "member", dept: "运营", joined: "2024-05-18", av: "A", color: "oklch(60% 0.13 60)" },
  { name: "Mia Chen", email: "mia@carina.ai", role: "guest", dept: "HR · 外部", joined: "2025-01-22", av: "M", color: "oklch(60% 0.1 330)" },
];

// ========== SKILLS ==========
const SKILLS = [
  { id: "k1", name: "竞品周报", owner: "企业", dept: "产品", calls: 248, author: "林知远", updated: "2 天前", tags: ["情报", "周报"], desc: "每周抓取竞品官网、App Store、公众号与 X，输出差异清单。" },
  { id: "k2", name: "GTM 文档 Review", owner: "企业", dept: "商业化", calls: 132, author: "陈航", updated: "1 周前", tags: ["Review", "文档"], desc: "对照 GTM 标准检查清单批注改进建议。" },
  { id: "k3", name: "合同关键条款提取", owner: "企业", dept: "法务", calls: 487, author: "苏律", updated: "3 天前", tags: ["合同", "法务"], desc: "提取合同的付款条款、违约金、争议解决等关键字段。" },
  { id: "k4", name: "财务敏感性测试", owner: "企业", dept: "财务", calls: 86, author: "Ethan Zhou", updated: "5 天前", tags: ["建模"], desc: "对既有财务模型做 ±15% 参数扫掠并生成报告。" },
  { id: "k5", name: "我的每日简报", owner: "个人", dept: "个人", calls: 44, author: "陈航", updated: "今天", tags: ["个人"], desc: "每天早 9 点汇总我订阅的 5 家媒体并做 TL;DR。" },
  { id: "k6", name: "Notion 笔记总结", owner: "个人", dept: "个人", calls: 18, author: "陈航", updated: "昨天", tags: ["个人"], desc: "定时把本周 Notion 笔记总结为一页要点。" },
  { id: "k7", name: "本地化检查", owner: "企业", dept: "全球化", calls: 61, author: "Carina", updated: "2 周前", tags: ["全球化"], desc: "检查文案在目标地区的表达、合规、文化适配。" },
];

// ========== AUTH ==========
function Auth({ onDone }) {
  const [tab, setTab] = uSs("login");
  const field = (label, type="text", ph="") => (
    <div className="field">
      <label>{label}</label>
      <input type={type} placeholder={ph} defaultValue={type === "password" ? "" : ""} />
    </div>
  );
  return (
    <div className="auth-shell">
      <div className="auth-left">
        <div className="auth-brand"><div className="lg">C</div>Carina</div>
        <div className="auth-form">
          {tab === "login" && <>
            <h1>欢迎回来</h1>
            <div className="sub">使用企业邮箱登录 Carina 工作空间</div>
            {field("企业邮箱", "email", "you@company.com")}
            {field("密码", "password", "••••••••")}
            <button className="auth-btn" onClick={onDone}>登录</button>
            <div className="divider-or">或</div>
            <button className="sso-btn"><Icon name="users" size={13} /> 企业 SSO（SAML / OIDC）</button>
            <button className="sso-btn">飞书登录</button>
            <div className="auth-alt">还没有账户？<a onClick={() => setTab("register")}>注册企业</a> · <a onClick={() => setTab("invite")}>我有邀请链接</a></div>
          </>}
          {tab === "register" && <>
            <h1>创建企业</h1>
            <div className="sub">你将成为该工作空间的管理员</div>
            {field("企业名称", "text", "ACME 股份")}
            {field("工作空间地址", "text", "acme")}
            {field("你的姓名", "text", "张三")}
            {field("企业邮箱", "email", "zhang@acme.com")}
            {field("密码", "password")}
            <button className="auth-btn" onClick={onDone}>创建企业</button>
            <div className="auth-alt">已有账户？<a onClick={() => setTab("login")}>登录</a></div>
          </>}
          {tab === "invite" && <>
            <h1>加入企业</h1>
            <div className="sub">接受邀请即可成为该企业的成员</div>
            <div className="invite-card" style={{ margin: "18px 0" }}>
              <div className="org">
                <div className="logo">A</div>
                <div>
                  <h2>ACME 股份</h2>
                  <div style={{ fontSize: 12, color: "var(--ink-3)" }}>hang@carina.ai 邀请你加入</div>
                </div>
              </div>
              <div className="role-row"><span>角色</span><span className="role-chip is-member">成员</span></div>
              <div className="role-row"><span>部门</span><span>产品部</span></div>
              <div className="role-row"><span>可见专家</span><span>12 位</span></div>
              <button className="auth-btn" onClick={onDone}>接受邀请并加入</button>
            </div>
            <div className="auth-alt"><a onClick={() => setTab("login")}>返回登录</a></div>
          </>}
        </div>
        <div className="auth-footer">© 2026 Carina · 隐私 · 条款</div>
      </div>
      <div className="auth-right">
        <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", letterSpacing: "0.06em", color: "var(--accent)", textTransform: "uppercase" }}>多专家协同 · 对话即创造</div>
        <div className="quote">
          "我们把合同评审从邮件来回 5 天压到 11 分钟，秘诀不是一个更聪明的 AI，而是一个让专家、流程与人都住在同一个对话里的系统。"
        </div>
        <div className="meta">— 陈航 / Carina 产品负责人</div>
        <div className="stats">
          <div className="s"><v style={{display:"block",fontSize:22,fontWeight:500,letterSpacing:"-0.01em"}}>240+</v><l style={{fontSize:11,color:"var(--ink-4)",display:"block",marginTop:3,fontFamily:"var(--font-mono)"}}>ENTERPRISES</l></div>
          <div className="s"><v style={{display:"block",fontSize:22,fontWeight:500}}>38K</v><l style={{fontSize:11,color:"var(--ink-4)",display:"block",marginTop:3,fontFamily:"var(--font-mono)"}}>EXPERTS SPAWNED</l></div>
          <div className="s"><v style={{display:"block",fontSize:22,fontWeight:500}}>4.2×</v><l style={{fontSize:11,color:"var(--ink-4)",display:"block",marginTop:3,fontFamily:"var(--font-mono)"}}>AVG SPEEDUP</l></div>
        </div>
      </div>
    </div>
  );
}

// ========== ADMIN: MODELS ==========
function AdminModels() {
  const [list, setList] = uSs(MODELS);
  const toggle = (id) => setList(ms => ms.map(m => m.id === id ? { ...m, status: m.status === "on" ? "off" : "on" } : m));
  return (
    <div className="admin view">
      <AdminNav active="admin-models" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>模型配置</h1>
            <div className="sub">企业可用的 AI 模型池 · 已启用 {list.filter(m=>m.status==="on").length} / {list.length} · 默认 Claude Opus 4.5</div>
          </div>
          <button className="btn-ink"><Icon name="plus" size={13} /> 接入新模型</button>
        </div>
        <div className="admin-body">
          <div className="model-grid">
            {list.map(m => (
              <div key={m.id} className="model-card">
                <div className="mh">
                  <div className="provlogo">{m.provider.slice(0, 2).toUpperCase()}</div>
                  <div style={{ flex: 1 }}>
                    <div className="mnm">{m.name}{m.default && <span className="chip" style={{ marginLeft: 6 }}>默认</span>}</div>
                    <div className="mid">{m.provider} · {m.id}</div>
                  </div>
                  <div className={`toggle ${m.status === "on" ? "on" : ""}`} onClick={() => toggle(m.id)} />
                </div>
                <div className="mrow"><span className="k">上下文</span><span className="v">{m.ctx}</span></div>
                <div className="mrow"><span className="k">输入</span><span className="v">{m.in}</span></div>
                <div className="mrow"><span className="k">输出</span><span className="v">{m.out}</span></div>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }}>测试连接</button>
                  <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }}>API 密钥</button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 32 }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 12 }}>路由策略</h2>
            <div className="detail-row"><div className="lbl">默认模型</div><div className="val"><span className="select-lite">Claude Opus 4.5 <Icon name="arrow" size={10} /></span></div></div>
            <div className="detail-row"><div className="lbl">轻量任务</div><div className="val"><span className="select-lite">Claude Sonnet 4.5 <Icon name="arrow" size={10} /></span> <span style={{ color: "var(--ink-4)", fontSize: 12, marginLeft: 8 }}>≤ 2K tokens 的请求自动降级</span></div></div>
            <div className="detail-row"><div className="lbl">离线 / 内网</div><div className="val"><span className="select-lite">DeepSeek V3.2 <Icon name="arrow" size={10} /></span></div></div>
            <div className="detail-row"><div className="lbl">数据脱敏</div><div className="val"><span className="chip">PII 自动替换</span> <span className="chip">合同水印</span></div></div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ========== ADMIN: MEMBERS ==========
function AdminMembers() {
  return (
    <div className="admin view">
      <AdminNav active="admin-members" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>成员与邀请</h1>
            <div className="sub">{MEMBERS.length} 位成员 · {MEMBERS.filter(m=>m.role==="admin").length} 位管理员 · 企业创建者默认管理员</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="copy" size={13} /> 复制邀请链接</button>
            <button className="btn-ink"><Icon name="plus" size={13} /> 邀请成员</button>
          </div>
        </div>
        <div className="admin-body">
          <div style={{
            border: "1px solid var(--line)", borderRadius: 12, background: "var(--bg-elev)",
            padding: "16px 18px", marginBottom: 22, display: "flex", gap: 16, alignItems: "center",
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: "var(--ink-4)", fontFamily: "var(--font-mono)" }}>INVITE LINK · 7 天有效</div>
              <div className="mono" style={{ fontSize: 13, color: "var(--ink)", marginTop: 4 }}>https://carina.ai/join/acme/inv_9f2hk3r</div>
            </div>
            <div className="select-lite">默认角色：成员 <Icon name="arrow" size={10} /></div>
            <button className="btn-ghost"><Icon name="copy" size={13} /> 复制</button>
          </div>

          <div className="dtable">
            <div className="drow dhead" style={{ gridTemplateColumns: "1.5fr 1.5fr 1fr 0.8fr 0.8fr 80px" }}>
              <div>成员</div><div>邮箱</div><div>部门</div><div>角色</div><div>加入时间</div><div></div>
            </div>
            {MEMBERS.map(m => (
              <div key={m.email} className="drow" style={{ gridTemplateColumns: "1.5fr 1.5fr 1fr 0.8fr 0.8fr 80px" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div className="member-av" style={{ background: m.color }}>{m.av}</div>
                  <span>{m.name}</span>
                </div>
                <div className="mono" style={{ fontSize: 12, color: "var(--ink-3)" }}>{m.email}</div>
                <div style={{ color: "var(--ink-2)" }}>{m.dept}</div>
                <div><span className={`role-chip is-${m.role}`}>{m.role === "admin" ? "管理员" : m.role === "member" ? "成员" : "访客"}</span></div>
                <div className="mono" style={{ fontSize: 12, color: "var(--ink-4)" }}>{m.joined}</div>
                <div><button className="btn-ghost"><Icon name="dots" size={14} /></button></div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>待处理邀请 · 3</h2>
            <div className="dtable">
              {["pingli@partner.com", "frank@consult.io", "sarah@acme.com"].map((e, i) => (
                <div key={e} className="drow" style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr 80px" }}>
                  <div className="mono" style={{ fontSize: 12.5 }}>{e}</div>
                  <div><span className={`role-chip is-${["member","guest","member"][i]}`}>{["成员","访客","成员"][i]}</span></div>
                  <div style={{ color: "var(--ink-3)" }}>{["产品","法务 · 外部","运营"][i]}</div>
                  <div className="mono" style={{ color: "var(--ink-4)", fontSize: 12 }}>{["2 小时前","昨天","3 天前"][i]}</div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="btn-ghost" style={{ padding: "4px 8px", fontSize: 11 }}>重发</button>
                    <button className="btn-ghost" style={{ padding: "4px 8px", fontSize: 11 }}>撤回</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ========== ADMIN: ENTERPRISE ==========
function AdminEnterprise() {
  return (
    <div className="admin view">
      <AdminNav active="admin-enterprise" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>企业信息</h1>
            <div className="sub">工作空间基础配置 · 只有管理员可见此页</div>
          </div>
          <button className="btn-ink"><Icon name="check" size={13} /> 保存修改</button>
        </div>
        <div className="admin-body" style={{ maxWidth: 780 }}>
          <div className="detail-row">
            <div className="lbl">企业 logo</div>
            <div className="val">
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 52, height: 52, borderRadius: 12, background: "var(--ink)", color: "var(--bg)", display: "grid", placeItems: "center", fontSize: 20, fontWeight: 600 }}>C</div>
                <button className="btn-ghost">上传</button>
                <span style={{ fontSize: 11.5, color: "var(--ink-4)" }}>512 × 512 · PNG / SVG</span>
              </div>
            </div>
          </div>
          <div className="detail-row"><div className="lbl">企业名称</div><div className="val"><input className="field" defaultValue="Carina 股份" style={{ padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 6, width: 260 }} /></div></div>
          <div className="detail-row"><div className="lbl">工作空间</div><div className="val mono" style={{ color: "var(--ink-3)" }}>carina.ai/w/<span style={{ color: "var(--ink)" }}>carina</span></div></div>
          <div className="detail-row"><div className="lbl">企业描述</div><div className="val" style={{ color: "var(--ink-3)", fontSize: 12.5 }}>面向企业复杂协作场景的多专家工作空间</div></div>
          <div className="detail-row"><div className="lbl">创建者</div><div className="val">陈航 · <span className="role-chip is-admin">管理员</span></div></div>
          <div className="detail-row"><div className="lbl">套餐</div><div className="val"><span className="chip">Enterprise</span> <span style={{ color: "var(--ink-4)", fontSize: 12, marginLeft: 8 }}>128 席位 / 6 已用</span></div></div>
          <div className="detail-row"><div className="lbl">计费周期</div><div className="val">按年 · 下次续费 2027-03-01</div></div>
          <div className="detail-row"><div className="lbl">数据驻留</div><div className="val"><span className="select-lite">中国 · 上海 <Icon name="arrow" size={10} /></span></div></div>

          <h2 style={{ fontSize: 14, fontWeight: 500, margin: "28px 0 6px" }}>安全与合规</h2>
          <div className="detail-row"><div className="lbl">强制 SSO</div><div className="val"><div className="toggle on"></div></div></div>
          <div className="detail-row"><div className="lbl">双因素认证</div><div className="val"><div className="toggle on"></div></div></div>
          <div className="detail-row"><div className="lbl">对话留存</div><div className="val"><span className="select-lite">永久 <Icon name="arrow" size={10} /></span></div></div>
          <div className="detail-row"><div className="lbl">外部专家调用</div><div className="val"><div className="toggle"></div> <span style={{ color: "var(--ink-4)", fontSize: 12, marginLeft: 8 }}>禁止将企业上下文发送给外部模型（当前仅允许本地与合规区）</span></div></div>

          <h2 style={{ fontSize: 14, fontWeight: 500, margin: "28px 0 6px" }}>危险区域</h2>
          <div className="detail-row">
            <div className="lbl" style={{ color: "var(--danger)" }}>转移管理员</div>
            <div className="val"><button className="btn-ghost">选择新管理员</button></div>
          </div>
          <div className="detail-row">
            <div className="lbl" style={{ color: "var(--danger)" }}>解散企业</div>
            <div className="val"><button className="btn-ghost" style={{ color: "var(--danger)" }}>永久删除工作空间</button></div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ========== SKILLS LIBRARY ==========
function AdminSkills() {
  const [tab, setTab] = uSs("enterprise");
  const list = SKILLS.filter(s => tab === "enterprise" ? s.owner === "企业" : s.owner === "个人");
  return (
    <div className="admin view">
      <AdminNav active="admin-skills" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>技能库</h1>
            <div className="sub">企业技能全员可用 · 个人技能仅本人可见 · 来自 AI 工坊与手动创建</div>
          </div>
          <button className="btn-ink"><Icon name="plus" size={13} /> 对话创建技能</button>
        </div>
        <div className="admin-body">
          <div className="tabs">
            {[["enterprise", "企业技能", SKILLS.filter(s=>s.owner==="企业").length],
              ["personal", "我的技能", SKILLS.filter(s=>s.owner==="个人").length],
              ["market", "技能市场", "beta"]].map(([k, v, c]) => (
              <div key={k} className={`tab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
                {v} <span className="chip" style={{ marginLeft: 6, fontSize: 10, padding: "1px 6px" }}>{c}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
            <div className="admin-search" style={{ flex: 1, maxWidth: 360 }}>
              <Icon name="search" size={13} />
              <input placeholder="搜索技能…" />
            </div>
            {tab === "enterprise" && <span style={{ fontSize: 12, color: "var(--ink-4)" }}>企业技能由管理员审核发布，全员可用</span>}
            {tab === "personal" && <span style={{ fontSize: 12, color: "var(--ink-4)" }}>个人技能仅你自己可见，可提交审核转为企业技能</span>}
          </div>
          <div className="exp-grid">
            {list.map(s => (
              <div key={s.id} className="exp-card">
                <div className="head">
                  <div className="av" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
                    <Icon name="flash" size={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="nm">{s.name}</div>
                    <div className="rl">{s.dept} · {s.author}</div>
                  </div>
                  <span className={`role-chip is-${s.owner === "企业" ? "admin" : "member"}`}>{s.owner}</span>
                </div>
                <div className="desc">{s.desc}</div>
                <div className="foot">
                  <div className="tags">
                    {s.tags.map(t => <span className="chip" key={t}>{t}</span>)}
                  </div>
                  <span>{s.calls} 次调用 · {s.updated}</span>
                </div>
                {tab === "personal" && (
                  <div style={{ display: "flex", gap: 6, borderTop: "1px solid var(--line-2)", paddingTop: 10, marginTop: -4 }}>
                    <button className="btn-ghost" style={{ flex: 1, justifyContent: "center", fontSize: 11.5 }}>
                      <Icon name="share" size={11} /> 提交为企业技能
                    </button>
                    <button className="btn-ghost" style={{ padding: "4px 8px" }}><Icon name="edit" size={12} /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

// ========== Patched AdminExperts with model binding ==========
function AdminExpertsV2() {
  const [list, setList] = uSs(ADMIN_EXPERTS.map(e => ({ ...e, model: e.model || "claude-opus" })));
  const toggle = (id) => setList(es => es.map(e => e.id === id ? { ...e, enabled: !e.enabled } : e));
  const setModel = (id, model) => setList(es => es.map(e => e.id === id ? { ...e, model } : e));
  const modelName = (id) => MODELS.find(m => m.id === id)?.name || id;

  return (
    <div className="admin view">
      <AdminNav active="admin-experts" />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>专家库</h1>
            <div className="sub">企业级配置 · {list.length} 位专家 · 每位可绑定独立模型</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-ghost"><Icon name="download" size={13} /> 导入</button>
            <button className="btn-ink"><Icon name="plus" size={13} /> 对话创建专家</button>
          </div>
        </div>
        <div className="admin-body">
          <div className="exp-grid">
            {list.map(e => (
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderTop: "1px solid var(--line-2)" }}>
                  <span style={{ fontSize: 11.5, color: "var(--ink-4)", fontFamily: "var(--font-mono)" }}>MODEL</span>
                  <select className="select-lite" value={e.model} onChange={(ev) => setModel(e.id, ev.target.value)}
                    style={{ fontSize: 12, background: "var(--bg-elev)", border: "1px solid var(--line)" }}>
                    {MODELS.filter(m => m.status === "on").map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
                <div className="foot">
                  <div className="tags">
                    {(e.skills || []).slice(0, 2).map(s => <span className="chip" key={s}>{s}</span>)}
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

// ========== Patched AdminNav with new sections ==========
function AdminNavV2({ active }) {
  const groups = [
    { label: "工作空间", items: [
      { id: "chat", name: "chat", label: "对话" },
      { id: "library", name: "folder", label: "我的工件" },
      { id: "admin-skills-personal", name: "flash", label: "我的技能" },
    ] },
    { label: "企业配置", items: [
      { id: "admin-experts", name: "users", label: "专家库" },
      { id: "admin-skills", name: "flash", label: "技能库" },
      { id: "admin-mcp", name: "plug", label: "MCP 工具" },
      { id: "admin-workflow", name: "flow", label: "企业流程" },
      { id: "admin-models", name: "spark", label: "模型配置" },
    ] },
    { label: "治理", items: [
      { id: "admin-members", name: "users", label: "成员与邀请" },
      { id: "admin-enterprise", name: "settings", label: "企业信息" },
      { id: "admin-audit", name: "history", label: "审计日志" },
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

// Override AdminNav globally
window.AdminNav = AdminNavV2;

Object.assign(window, {
  MODELS, MEMBERS, SKILLS,
  Auth, AdminModels, AdminMembers, AdminEnterprise, AdminSkills, AdminExpertsV2
});
