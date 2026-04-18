/* global React */
// Scenario data for Carina: 市场调研报告 (市场分析师 + 财务 + 法务)

const EXPERTS = [
  {
    id: "pm",
    name: "林知远",
    role: "市场分析师",
    shortRole: "Market",
    avatar: "市",
    color: "oklch(62% 0.14 258)",
    skills: ["行业洞察", "竞品对标", "用户调研"],
    desc: "擅长消费科技与出海市场，10 年一线分析经验，可调用 Similarweb、QuestMobile 等数据源。",
    lastUsed: "2 分钟前",
    enabled: true,
  },
  {
    id: "fin",
    name: "Ethan Zhou",
    role: "财务分析师",
    shortRole: "Finance",
    avatar: "财",
    color: "oklch(58% 0.12 160)",
    skills: ["财务建模", "估值", "单位经济"],
    desc: "DCF / 可比公司估值专家，熟悉 SaaS、消费品行业财务结构，可接入内部 ERP。",
    lastUsed: "5 分钟前",
    enabled: true,
  },
  {
    id: "legal",
    name: "苏律",
    role: "法务顾问",
    shortRole: "Legal",
    avatar: "法",
    color: "oklch(55% 0.1 30)",
    skills: ["合规审查", "跨境合规", "隐私"],
    desc: "前红圈所合伙人，专注数据合规与跨境业务。自动校对 GDPR / CCPA / 数安法。",
    lastUsed: "刚刚",
    enabled: true,
  },
  {
    id: "ops",
    name: "Alex Tan",
    role: "运营专家",
    shortRole: "Ops",
    avatar: "运",
    color: "oklch(60% 0.13 60)",
    skills: ["GTM", "增长", "渠道"],
    desc: "跨境 DTC 品牌增长负责人，擅长渠道组合与投放结构设计。",
    lastUsed: "1 小时前",
    enabled: false,
  },
  {
    id: "hr",
    name: "Mia Chen",
    role: "HR 专家",
    shortRole: "People",
    avatar: "人",
    color: "oklch(60% 0.1 330)",
    skills: ["组织", "薪酬", "招聘"],
    desc: "擅长中后台团队搭建与关键岗位 JD 生成。",
    lastUsed: "昨天",
    enabled: false,
  },
];

const USER = { name: "陈航", initials: "CH" };

const SESSIONS = [
  {
    id: "s1",
    title: "东南亚智能家居市场调研",
    preview: "林知远 正在汇总竞品数据…",
    time: "刚刚",
    active: true,
    unread: true,
    group: "进行中",
  },
  {
    id: "s2",
    title: "Q2 海外扩张法务风险评估",
    preview: "苏律：已完成东南亚合规梳理",
    time: "14:32",
    group: "进行中",
  },
  {
    id: "s3",
    title: "新品定价策略 — Ethan & 林知远",
    preview: "报告已确认，等待签署",
    time: "昨天",
    group: "本周",
  },
  {
    id: "s4",
    title: "供应链合规排查",
    preview: "输出 12 页报告",
    time: "周一",
    group: "本周",
  },
  {
    id: "s5",
    title: "北美 DTC 渠道复盘",
    preview: "Alex Tan：已归档",
    time: "4 月 10 日",
    group: "已归档",
  },
  {
    id: "s6",
    title: "2025 年度预算评审",
    preview: "3 位专家，已确认",
    time: "4 月 8 日",
    group: "已归档",
  },
];

// Conversation script — streamed in order
const SCRIPT = [
  {
    kind: "user",
    text: "帮我做一份《东南亚智能家居市场》的调研报告，重点看印尼和越南，下周一董事会用。需要市场规模、主要玩家、进入壁垒，还有跨境合规的重点。",
  },
  {
    kind: "system",
    text: "已启动流程 · market_research_v2 · 已召集 3 位专家",
    meta: { flow: "market_research_v2", experts: ["林知远", "Ethan Zhou", "苏律"] },
  },
  {
    kind: "expert",
    expertId: "pm",
    text:
      "我来牵头。先确认范围：聚焦印尼 + 越南，时间窗口 2023–2025，品类包括智能照明、安防摄像头、智能音箱与家电中控。我会调 **Similarweb** 与 **QuestMobile** 的数据。",
    tool: {
      name: "market_data.query",
      params: [
        ["region", "IDN, VNM"],
        ["category", "smart_home"],
        ["window", "2023–2025"],
      ],
    },
    report: [
      {
        section: "scope",
        type: "text",
        content: "聚焦印尼与越南智能家居市场，时间窗口 2023–2025，覆盖智能照明、安防摄像头、智能音箱与家电中控。",
      },
    ],
  },
  {
    kind: "expert",
    expertId: "pm",
    text:
      "市场规模已经拉出来了：**印尼 2024 年约 18.4 亿美元，越南 7.2 亿美元**，复合增速印尼 22%、越南 26%。印尼头部玩家是 Bardi、IKEA 智能系列，越南是 Lumi、Rạng Đông。",
    card: {
      type: "chart-bar",
      props: {
        title: "东南亚智能家居市场规模 · 2024",
        source: "Similarweb + QuestMobile · 2025Q1",
        insight: "印尼为越南的 2.6 倍；但越南增速更高（26% vs 22%），长期势能强",
        data: [
          { k: "印尼 🇮🇩", v: 18.4, unit: "亿 USD", c: "oklch(62% 0.14 30)" },
          { k: "越南 🇻🇳", v: 7.2, unit: "亿 USD", c: "oklch(60% 0.14 120)" },
          { k: "泰国 🇹🇭", v: 12.4, unit: "亿 USD", c: "oklch(60% 0.14 60)" },
          { k: "菲律宾 🇵🇭", v: 4.8, unit: "亿 USD", c: "oklch(60% 0.14 258)" },
        ],
      },
    },
    report: [
      {
        section: "market_size",
        type: "facts",
        content: [
          { src: "Similarweb · 2025Q1", label: "印尼市场规模", value: "18.4 亿 USD" },
          { src: "QuestMobile", label: "越南市场规模", value: "7.2 亿 USD" },
          { src: "Similarweb · 2025Q1", label: "印尼年复合增速", value: "22.0%" },
          { src: "QuestMobile", label: "越南年复合增速", value: "26.0%" },
        ],
      },
      {
        section: "players",
        type: "text",
        content:
          "印尼头部玩家：Bardi、IKEA 智能系列。越南头部玩家：Lumi、Rạng Đông。主要销售渠道为 Tokopedia 与 Shopee。",
      },
    ],
  },
  {
    kind: "expert",
    expertId: "fin",
    text:
      "基于林知远的规模数据，我做了一份毛利与 LTV 建模。单位经济层面，印尼 ASP 约 USD 42，毛利率 38%，回本周期 6.2 个月。@林知远 按 5% 渗透率目标，印尼三年营收可达 **USD 276M**。",
    card: {
      type: "kpi",
      props: {
        title: "印尼 · 单位经济模型",
        source: "finance.model · unit_econ_v3",
        items: [
          { label: "ASP", value: "USD 42", delta: "+6%", hint: "vs 区域均值", spark: [6,7,8,9,10] },
          { label: "毛利率", value: "38%", delta: "+4pt", hint: "vs 基准", spark: [8,9,10,10,11] },
          { label: "回本周期", value: "6.2 mo", delta: "-1.3mo", hint: "好于预期", spark: [12,10,8,7,6] },
          { label: "3 年营收潜力", value: "$276M", delta: "+21%", hint: "5% 渗透率", spark: [4,8,12,18,24] },
        ],
      },
    },
    tool: {
      name: "finance.model",
      params: [
        ["model", "unit_econ_v3"],
        ["horizon", "36mo"],
      ],
    },
    report: [
      {
        section: "unit_economics",
        type: "facts",
        content: [
          { src: "Ethan · 建模", label: "印尼 ASP", value: "USD 42" },
          { src: "Ethan · 建模", label: "印尼毛利率", value: "38%" },
          { src: "Ethan · 建模", label: "印尼 3 年营收潜力", value: "USD 276M" },
        ],
      },
    ],
  },
  {
    kind: "expert",
    expertId: "legal",
    text:
      "法务侧，我梳理了跨境三种落地方案。**本地 CSP 托管**在成本与速度之间最平衡，适合首年策略。",
    card: {
      type: "compare",
      props: {
        title: "数据合规落地方案 · 对比",
        options: ["跨境传输", "本地 CSP 托管", "自建数据中心"],
        recommend: 1,
        criteria: [
          { k: "合规等级", values: ["基础", "完全合规", "完全合规"] },
          { k: "部署周期", values: ["2 周", "6 周", "12 月"], higher: "worse" },
          { k: "一次性成本", values: ["¥50K", "¥350K", "¥8M"], higher: "worse" },
          { k: "年运营成本", values: ["¥240K", "¥620K", "¥1.8M"], higher: "worse" },
          { k: "数据主权", values: ["⚠️ 风险", "✓ 安全", "✓ 安全"] },
          { k: "退出灵活性", values: ["高", "中", "低"] },
        ],
      },
    },
    report: [
      {
        section: "compliance",
        type: "text",
        content:
          "印尼 PP 71/2019：个人数据本地化存储；越南 PDPD 2023：明示同意 + 指定 DPO；摄像头类需通过 SNI（印尼）与 QCVN（越南）认证。建议采用本地 CSP 或自建本地数据中心。",
      },
    ],
  },
  {
    kind: "confirm",
    title: "确认研究范围与结构",
    desc: "基于以上输入，报告将包含 5 个章节：概述、市场规模、玩家格局、进入壁垒、合规与风险。确认后专家将并行生成完整报告。",
    badge: "节点 1 / 3",
  },
  {
    kind: "user",
    text: "确认。另外补一个 SWOT，重点关注品牌如何从越南切入。",
    confirm: true,
  },
  {
    kind: "expert",
    expertId: "pm",
    text:
      "收到。SWOT 放到「玩家格局」之后，作为 4.2 节。这是下一步的工作安排：",
    card: {
      type: "timeline",
      props: {
        title: "后续 7 天 · 工作安排",
        items: [
          { title: "竞争矩阵采集", when: "今天", note: "@林知远 · Similarweb + 现场探店", active: true },
          { title: "财务敏感性测试", when: "明天", note: "@Ethan · 基于竞争矩阵数据" },
          { title: "SWOT 生成（4.2 节）", when: "T+2", note: "聚焦越南切入路径" },
          { title: "合规方案详评", when: "T+3", note: "@苏律 · 本地 CSP 候选" },
          { title: "内部评审 v0.9", when: "T+5", note: "邀请战略投资 & BD 参与" },
          { title: "董事会终稿", when: "下周一", note: "含完整建议与 3 种情景" },
        ],
      },
    },
    report: [
      {
        section: "competitive_matrix",
        type: "chart",
        content: "4 家核心玩家在价格 / 分销 / 研发三维度的象限图（生成中）",
      },
    ],
  },
  {
    kind: "expert",
    expertId: "pm",
    typing: true,
  },
];

// Report scaffolding (section order)
const REPORT_SECTIONS = [
  { id: "overview", num: "01", title: "研究概述" },
  { id: "scope", num: "02", title: "研究范围" },
  { id: "market_size", num: "03", title: "市场规模" },
  { id: "players", num: "04", title: "玩家格局" },
  { id: "unit_economics", num: "05", title: "单位经济与财务" },
  { id: "compliance", num: "06", title: "合规与法律风险" },
  { id: "competitive_matrix", num: "07", title: "竞争矩阵（SWOT）" },
  { id: "recommendations", num: "08", title: "建议与下一步", pending: true },
];

// Admin data
const ADMIN_EXPERTS = [
  ...EXPERTS.map((e) => ({ ...e })),
  {
    id: "bd",
    name: "周若冰",
    role: "商务 BD",
    shortRole: "BD",
    avatar: "商",
    color: "oklch(60% 0.11 120)",
    desc: "擅长生态合作谈判与 channel partnership。",
    lastUsed: "3 天前",
    enabled: true,
    skills: ["合作谈判", "渠道"],
  },
  {
    id: "data",
    name: "Jun Park",
    role: "数据分析师",
    shortRole: "Data",
    avatar: "数",
    color: "oklch(58% 0.1 220)",
    desc: "SQL / Python 全栈数据分析，连接内部数据仓库。",
    lastUsed: "12 小时前",
    enabled: true,
    skills: ["SQL", "Python", "BI"],
  },
];

const MCP_TOOLS = [
  { name: "similarweb.query", provider: "Similarweb", scope: "读取", status: "on", calls: 8421, lastCall: "2 分钟前" },
  { name: "questmobile.query", provider: "QuestMobile", scope: "读取", status: "on", calls: 3124, lastCall: "3 分钟前" },
  { name: "erp.finance", provider: "内部 ERP", scope: "读写", status: "on", calls: 612, lastCall: "17 分钟前" },
  { name: "feishu.docs", provider: "飞书", scope: "读写", status: "on", calls: 10244, lastCall: "刚刚" },
  { name: "github.repo", provider: "GitHub", scope: "读取", status: "on", calls: 284, lastCall: "1 小时前" },
  { name: "compliance.check", provider: "合规数据库", scope: "读取", status: "on", calls: 189, lastCall: "5 分钟前" },
  { name: "dingtalk.im", provider: "钉钉", scope: "读写", status: "off", calls: 0, lastCall: "—" },
  { name: "salesforce.crm", provider: "Salesforce", scope: "读写", status: "off", calls: 0, lastCall: "—" },
];

const WORKFLOWS = [
  { id: "wf1", name: "市场调研 v2", runs: 124, last: "2 分钟前", owner: "产品部", status: "on" },
  { id: "wf2", name: "新品定价评审", runs: 86, last: "昨天", owner: "商业化", status: "on" },
  { id: "wf3", name: "合规风险排查", runs: 203, last: "3 小时前", owner: "法务部", status: "on" },
  { id: "wf4", name: "投资标的尽调", runs: 38, last: "4 月 12 日", owner: "战略投资", status: "on" },
  { id: "wf5", name: "年度预算评审", runs: 12, last: "4 月 8 日", owner: "财务部", status: "off" },
];

Object.assign(window, {
  EXPERTS, USER, SESSIONS, SCRIPT, REPORT_SECTIONS,
  ADMIN_EXPERTS, MCP_TOOLS, WORKFLOWS,
});
