window.AITABLE_SCENARIOS = [
  {
    id: "priority-kanban",
    code: "SCN-53",
    title: "需求优先级看板",
    domain: "项目与研发",
    specBadge: "1 表 · 9 字段 · 2 视图 · 1 仪表盘",
    deliveryTime: "30 分钟标准复用",
    guideTip: "试一试：在表格第 1 行把优先级从 P2 改为 P0，再切到「看板视图」与「统计仪表盘」查看实时联动。",
    quickDemoLabel: "将首条需求调为 P0 并切看板",
    roles: "产品经理、项目经理、交付负责人",
    painPoint: "需求从销售、客户、内部多方汇聚，优先级口径不统一，交付状态只在周会口头同步，散会后积压结构看不清。",
    customPoints: [
      "优先级档位可按客户习惯改为「紧急/高/中/低」或 P0–P3",
      "超过 200 条需求时可按产品线拆分视图或接入钉钉审批自动立项",
      "可叠加到期前 2 天自动 @ 负责人的钉钉群提醒工作流"
    ],
    tables: [
      {
        id: "req_list",
        name: "需求清单",
        kanbanField: "priority",
        kanbanOrder: ["P0", "P1", "P2", "P3"],
        fields: [
          { key: "title", label: "需求名称", type: "text", primary: true },
          { key: "requester", label: "需求方", type: "text" },
          { key: "owner", label: "我方负责人", type: "text" },
          { key: "priority", label: "优先级", type: "select", options: ["P0", "P1", "P2", "P3"] },
          { key: "status", label: "状态", type: "select", options: ["未开始", "进行中", "待确定", "已交付"] },
          { key: "cycle", label: "交付周期", type: "text" },
          { key: "risk", label: "风险点", type: "text" }
        ],
        rows: [
          { id: "r1", title: "大客户私有化沙箱审计日志导出", requester: "售前中心", owner: "示例负责人A", priority: "P2", status: "进行中", cycle: "本周五", risk: "需确认脱敏字段口径" },
          { id: "r2", title: "多维表与 OA 审批单状态双向同步", requester: "交付组", owner: "示例负责人B", priority: "P0", status: "进行中", cycle: "3 个工作日", risk: "接口限流需做重试" },
          { id: "r3", title: "财务报表字段冲突标红规则库扩展", requester: "行业客户部", owner: "示例负责人A", priority: "P1", status: "未开始", cycle: "下周二", risk: "暂无" },
          { id: "r4", title: "周会看板自动生成对外摘要口径", requester: "项目办", owner: "示例负责人C", priority: "P1", status: "待确定", cycle: "下周五", risk: "需业务方确认模板" },
          { id: "r5", title: "历史归档项目批量只读权限收敛", requester: "运维组", owner: "示例负责人B", priority: "P3", status: "已交付", cycle: "已完成", risk: "无" }
        ]
      }
    ]
  },
  {
    id: "req-bug",
    code: "SCN-34",
    title: "需求及 Bug 管理",
    domain: "项目与研发",
    specBadge: "2 业务表 · 24 字段 · 6 视图 · AI 建议",
    deliveryTime: "1 小时标准复用",
    guideTip: "试一试：点击「AI 生成」按钮触发智能跟进建议，或切到「录入表单」提交一条新需求。",
    quickDemoLabel: "运行 AI 智能跟进建议",
    roles: "产品负责人、研发负责人、测试、业务方",
    painPoint: "需求藏在聊天记录、Bug 记在群里，迭代上线前要翻三处核对未闭环事项，难以追溯哪个版本修了哪条缺陷。",
    customPoints: [
      "可按客户实际迭代命名（如 V2026.12）重设迭代版本分组视图",
      "可对接 Jira / 代码仓库或配置 Bug 提交自动 @ 指派人提醒",
      "AI 跟进建议提示词可按研发规范定制"
    ],
    tables: [
      {
        id: "reqs",
        name: "需求管理",
        kanbanField: "status",
        kanbanOrder: ["待评审", "研发中", "测试中", "已上线"],
        fields: [
          { key: "title", label: "需求名称", type: "text", primary: true },
          { key: "line", label: "所属产品线", type: "select", options: ["协同底座", "AI 助手", "数据看板"] },
          { key: "priority", label: "优先级", type: "select", options: ["高", "中", "低"] },
          { key: "status", label: "状态", type: "select", options: ["待评审", "研发中", "测试中", "已上线"] },
          { key: "sprint", label: "迭代版本", type: "text" },
          { key: "ai_advice", label: "AI 智能跟进建议", type: "ai" }
        ],
        rows: [
          { id: "rb1", title: "看板支持按部门自定义筛选", line: "协同底座", priority: "高", status: "研发中", sprint: "Sprint-12", ai_advice: "建议先输出交互稿并确认权限边界，本周四前完成联调。" },
          { id: "rb2", title: "移动端表单拍照自动识别异常", line: "AI 助手", priority: "高", status: "待评审", sprint: "Sprint-12", ai_advice: "" },
          { id: "rb3", title: "仪表盘指标卡支持同比环比", line: "数据看板", priority: "中", status: "测试中", sprint: "Sprint-11", ai_advice: "建议测试重点覆盖空数据与跨月边界场景。" },
          { id: "rb4", title: "批量导入 Excel 自动校验表头", line: "协同底座", priority: "中", status: "已上线", sprint: "Sprint-11", ai_advice: "已完成上线，建议观察 3 天导入报错率。" }
        ]
      },
      {
        id: "bugs",
        name: "Bug 工单",
        kanbanField: "severity",
        kanbanOrder: ["致命", "严重", "一般"],
        fields: [
          { key: "title", label: "Bug 标题", type: "text", primary: true },
          { key: "client", label: "终端", type: "select", options: ["Web 端", "钉钉移动端", "后台服务"] },
          { key: "severity", label: "严重程度", type: "select", options: ["致命", "严重", "一般"] },
          { key: "status", label: "处理状态", type: "select", options: ["待修复", "已修复", "已关闭"] },
          { key: "fix_ver", label: "修复版本", type: "text" }
        ],
        rows: [
          { id: "bg1", title: "大文件导出时偶发超时中断", client: "后台服务", severity: "严重", status: "待修复", fix_ver: "Sprint-12" },
          { id: "bg2", title: "窄屏下筛选下拉框被遮挡", client: "钉钉移动端", severity: "一般", status: "已修复", fix_ver: "Sprint-11" },
          { id: "bg3", title: "并发写入时版本号校验异常", client: "Web 端", severity: "致命", status: "待修复", fix_ver: "Sprint-12" }
        ]
      }
    ]
  },
  {
    id: "apparel-warroom",
    code: "SCN-44",
    title: "品牌女装作战指挥室",
    domain: "营销与电商",
    specBadge: "2 业务表 · 21 字段 · 9 视图 · 公式排期",
    deliveryTime: "30 分钟标准复用",
    guideTip: "试一试：在「战役全览」修改大促爆发日，切到「阶段任务全览」看全部任务日期由公式自动重排。",
    quickDemoLabel: "修改爆发日触发全表重排",
    roles: "大促总指挥、各阶段负责人、运营执行",
    painPoint: "大促战役一旦改期，几十条筹备、蓄水、爆发、返场任务需要人工逐条改截止时间，极易漏改错改。",
    customPoints: [
      "各阶段偏移天数（如筹备 -25 天、蓄水 -10 天）可按品牌节奏自定义",
      "支持并行多战役时为战役主键增加编号前缀",
      "可绑定任务到期前自动群内催办"
    ],
    tables: [
      {
        id: "campaigns",
        name: "战役全览",
        kanbanField: "stage",
        kanbanOrder: ["筹备期", "蓄水期", "爆发期", "返场期"],
        fields: [
          { key: "name", label: "战役名称", type: "text", primary: true },
          { key: "burst_date", label: "大促爆发日", type: "date" },
          { key: "stage", label: "当前阶段", type: "select", options: ["筹备期", "蓄水期", "爆发期", "返场期"] },
          { key: "owner", label: "总指挥", type: "text" },
          { key: "target_gmv", label: "目标 GMV(万)", type: "number" }
        ],
        rows: [
          { id: "cp1", name: "冬季焕新主推大促", burst_date: "2026-12-20", stage: "蓄水期", owner: "示例负责人A", target_gmv: 850 },
          { id: "cp2", name: "元旦跨年礼遇专场", burst_date: "2027-01-01", stage: "筹备期", owner: "示例负责人B", target_gmv: 520 }
        ]
      },
      {
        id: "stage_tasks",
        name: "阶段任务全览",
        kanbanField: "phase",
        kanbanOrder: ["筹备", "蓄水", "爆发", "返场"],
        fields: [
          { key: "task", label: "阶段任务", type: "text", primary: true },
          { key: "campaign", label: "所属战役", type: "text" },
          { key: "phase", label: "阶段", type: "select", options: ["筹备", "蓄水", "爆发", "返场"] },
          { key: "start_date", label: "自动开始日期", type: "formula" },
          { key: "end_date", label: "自动结束日期", type: "formula" },
          { key: "status", label: "状态", type: "select", options: ["未开始", "进行中", "已完成"] }
        ],
        rows: [
          { id: "st1", task: "主推款货盘锁定与备货确认", campaign: "冬季焕新主推大促", phase: "筹备", offsetStart: -25, offsetEnd: -11, start_date: "2026-11-25", end_date: "2026-12-09", status: "已完成" },
          { id: "st2", task: "视觉主图与短视频素材投放", campaign: "冬季焕新主推大促", phase: "蓄水", offsetStart: -10, offsetEnd: -1, start_date: "2026-12-10", end_date: "2026-12-19", status: "进行中" },
          { id: "st3", task: "核心直播间流量承接与秒杀", campaign: "冬季焕新主推大促", phase: "爆发", offsetStart: 0, offsetEnd: 3, start_date: "2026-12-20", end_date: "2026-12-23", status: "未开始" },
          { id: "st4", task: "尾货清仓与老客复购触达", campaign: "冬季焕新主推大促", phase: "返场", offsetStart: 4, offsetEnd: 7, start_date: "2026-12-24", end_date: "2026-12-27", status: "未开始" }
        ]
      }
    ]
  },
  {
    id: "overseas-kol",
    code: "SCN-37",
    title: "海外达人关系管理",
    domain: "营销与电商",
    specBadge: "多表关联 · 跨表引用 · AI 自动定级",
    deliveryTime: "2 小时配置交付",
    guideTip: "试一试：修改达人粉丝数(万)并点击「AI 生成」，系统自动按量级判定 S+/S/A 合作级别。",
    quickDemoLabel: "触发 AI 达人自动分级",
    roles: "海外达人 BD、跨境运营、市场负责人",
    painPoint: "达人线索散在社媒私信里，谁在跟进、寄样进度、月度 GMV 各人一套口径，季度复盘算不清各国 ROI。",
    customPoints: [
      "平台、国家、达人级别（S+/S/A）选项可按品牌出海区域定制",
      "月度销售表通过等值匹配自动带出达人档案的级别与国家标签",
      "可扩展寄样物流单号回填与佣金结算审批流"
    ],
    tables: [
      {
        id: "kol_crm",
        name: "达人档案管理",
        kanbanField: "stage",
        kanbanOrder: ["线索建联", "寄样评测", "排期上线", "复购合作"],
        fields: [
          { key: "name", label: "达人账号", type: "text", primary: true },
          { key: "country", label: "国家", type: "select", options: ["美国", "英国", "德国", "日本"] },
          { key: "fans", label: "粉丝量(万)", type: "number" },
          { key: "tier", label: "AI 自动定级", type: "ai" },
          { key: "stage", label: "合作阶段", type: "select", options: ["线索建联", "寄样评测", "排期上线", "复购合作"] }
        ],
        rows: [
          { id: "k1", name: "@TechHome_Alex", country: "美国", fans: 128, tier: "S+ 头部达人（建议深度专场合作）", stage: "排期上线" },
          { id: "k2", name: "@DailyStyle_Mia", country: "英国", fans: 42, tier: "S 腰部核心（适合高佣带货）", stage: "寄样评测" },
          { id: "k3", name: "@GadgetLab_Ken", country: "日本", fans: 15, tier: "", stage: "线索建联" },
          { id: "k4", name: "@LivingBerlin_Eva", country: "德国", fans: 68, tier: "S 腰部核心（适合高佣带货）", stage: "复购合作" }
        ]
      },
      {
        id: "kol_gmv",
        name: "月度销售统计",
        kanbanField: "country",
        kanbanOrder: ["美国", "英国", "德国", "日本"],
        fields: [
          { key: "name", label: "达人账号", type: "text", primary: true },
          { key: "country", label: "国家(引用)", type: "lookup" },
          { key: "tier", label: "级别(引用)", type: "lookup" },
          { key: "gmv", label: "月度 GMV($)", type: "number" },
          { key: "roi", label: "ROI", type: "number" }
        ],
        rows: [
          { id: "kg1", name: "@TechHome_Alex", country: "美国", tier: "S+ 头部达人", gmv: 48200, roi: 4.6 },
          { id: "kg2", name: "@DailyStyle_Mia", country: "英国", tier: "S 腰部核心", gmv: 16500, roi: 3.8 },
          { id: "kg3", name: "@LivingBerlin_Eva", country: "德国", tier: "S 腰部核心", gmv: 23900, roi: 4.1 }
        ]
      }
    ]
  },
  {
    id: "omni-marketing",
    code: "SCN-42",
    title: "全域营销作战中心",
    domain: "营销与电商",
    specBadge: "多平台统筹 · 选品提报 · 销售看板",
    deliveryTime: "2 小时配置交付",
    guideTip: "试一试：在「选品与平台销售」表调整平台提报状态，观察仪表盘多平台达成结构实时更新。",
    quickDemoLabel: "推进选品提报至已上线",
    roles: "营销负责人、大促 PM、各平台运营",
    painPoint: "大促排期、选品提报、达人资源与各平台销售数据分散在多份表格，跨部门对齐成本高。",
    customPoints: [
      "平台枚举（天猫/抖音/京东/小红书）可按实际渠道裁剪",
      "可接入各平台日报数据导出自动汇总至销售总表"
    ],
    tables: [
      {
        id: "mkt_plans",
        name: "选品与平台销售",
        kanbanField: "status",
        kanbanOrder: ["选品提报", "资源锁定", "已上线", "复盘归档"],
        fields: [
          { key: "sku", label: "主推品/活动", type: "text", primary: true },
          { key: "platform", label: "主阵地平台", type: "select", options: ["天猫", "抖音", "京东", "小红书"] },
          { key: "status", label: "推进状态", type: "select", options: ["选品提报", "资源锁定", "已上线", "复盘归档"] },
          { key: "gmv", label: "当前销售额(万)", type: "number" },
          { key: "target", label: "目标(万)", type: "number" }
        ],
        rows: [
          { id: "m1", sku: "旗舰款智能空气炸锅", platform: "抖音", status: "已上线", gmv: 320, target: 400 },
          { id: "m2", sku: "轻量便携咖啡机套装", platform: "小红书", status: "资源锁定", gmv: 85, target: 150 },
          { id: "m3", sku: "冬季恒温电水壶礼盒", platform: "天猫", status: "选品提报", gmv: 0, target: 260 },
          { id: "m4", sku: "桌面空气净化器 Pro", platform: "京东", status: "复盘归档", gmv: 210, target: 200 }
        ]
      }
    ]
  },
  {
    id: "tech-issue",
    code: "SCN-50",
    title: "产品技术问题管理",
    domain: "项目与研发",
    specBadge: "3 业务表 · 44 字段 · 7 视图 · 7 图仪表盘",
    deliveryTime: "1 小时标准复用",
    guideTip: "试一试：通过「录入表单」新增一条问题自动生成编号，或点击「AI 生成」输出规范的对外客户答复口径。",
    quickDemoLabel: "AI 生成对外客户沟通口径",
    roles: "技术支持、研发负责人、客户成功",
    painPoint: "一线技术问题定位过程与对外给客户的解释口径混在一起，每次回复客户都要重新组织语言且口径不统一。",
    customPoints: [
      "内置「对外摘要表」实现内部定位与对客口径物理隔离",
      "新增记录自动生成连续问题编号，可对接服务群机器人推送"
    ],
    tables: [
      {
        id: "issues",
        name: "问题总表",
        kanbanField: "status",
        kanbanOrder: ["待定位", "分析中", "待验证", "已解决"],
        fields: [
          { key: "code", label: "问题编号", type: "formula" },
          { key: "title", label: "问题现象", type: "text", primary: true },
          { key: "level", label: "影响等级", type: "select", options: ["P0 阻塞", "P1 重要", "P2 一般"] },
          { key: "status", label: "状态", type: "select", options: ["待定位", "分析中", "待验证", "已解决"] },
          { key: "reply", label: "AI 对外沟通口径", type: "ai" }
        ],
        rows: [
          { id: "ti1", code: "ISS-2026-001", title: "私有化环境知识库增量索引延迟", level: "P1 重要", status: "已解决", reply: "已优化增量队列并发参数，当前索引延迟已恢复至 15 秒内，建议客户侧复核。" },
          { id: "ti2", code: "ISS-2026-002", title: "审批回调偶发签名校验失败", level: "P0 阻塞", status: "分析中", reply: "" },
          { id: "ti3", code: "ISS-2026-003", title: "大表导出 CSV 中文编码兼容", level: "P2 一般", status: "待验证", reply: "已补充 UTF-8 BOM 头输出，待客户侧 Excel 验证。" }
        ]
      }
    ]
  },
  {
    id: "patrol-ai",
    code: "SCN-29",
    title: "生产巡检问题闭环",
    domain: "生产与制造",
    specBadge: "3 业务表 · 50 字段 · AI 异常识别",
    deliveryTime: "半天配置交付",
    guideTip: "试一试：在表单录入一条车间异常，或点击「AI 生成」输出规范隐患描述与整改建议，看板按状态分流。",
    quickDemoLabel: "触发 AI 现场异常风险诊断",
    roles: "车间主任、EHS 安全员、厂长",
    painPoint: "车间巡检依赖纸质或微信群发图，问题描述口语化、扣分标准不统一、整改验收经常漏闭环。",
    customPoints: [
      "可配置车间/工段与责任人、扣分标准自动映射表",
      "支持现场手机拍照上传后由 AI 字段自动识别隐患类型与风险等级"
    ],
    tables: [
      {
        id: "patrol_logs",
        name: "巡检问题台账",
        kanbanField: "status",
        kanbanOrder: ["待整改", "待验收", "已通过"],
        fields: [
          { key: "workshop", label: "巡检车间", type: "select", options: ["总装一车间", "焊装车间", "涂装车间", "成品库房"] },
          { key: "raw_desc", label: "现场简述", type: "text", primary: true },
          { key: "risk", label: "风险等级", type: "select", options: ["高风险", "中风险", "低风险"] },
          { key: "status", label: "闭环状态", type: "select", options: ["待整改", "待验收", "已通过"] },
          { key: "ai_diag", label: "AI 风险诊断与整改建议", type: "ai" }
        ],
        rows: [
          { id: "pt1", workshop: "焊装车间", raw_desc: "2 号工位安全光栅旁堆放物料", risk: "高风险", status: "待整改", ai_diag: "【高风险】安全光栅遮挡易引发机械伤害，建议立即清理通道并划线定置管理。" },
          { id: "pt2", workshop: "涂装车间", raw_desc: "烘道温湿度记录超上限 2 度", risk: "中风险", status: "待验收", ai_diag: "" },
          { id: "pt3", workshop: "成品库房", raw_desc: "消防栓前无遮挡但点检卡过期", risk: "低风险", status: "已通过", ai_diag: "已更换本月点检卡并完成复核闭环。" }
        ]
      }
    ]
  },
  {
    id: "sales-crm",
    code: "SCN-06",
    title: "CRM 销售管理与 AI 助手",
    domain: "销售与客户",
    specBadge: "4 业务表 · 47 字段 · 14 视图 · 跨表汇总",
    deliveryTime: "半天配置交付",
    guideTip: "试一试：切到「商机管理」把一条商机改为「赢单」，回「客户管理」看客户阶段跨表自动变更为已赢单。",
    quickDemoLabel: "商机赢单触发客户阶段联动",
    roles: "销售总监、大客户经理、售前顾问",
    painPoint: "客户主档与商机跟进脱节，销售每天花大量时间写拜访纪要，管理层难实时看清本月赢单盘子。",
    customPoints: [
      "客户阶段由关联商机状态自动汇总计算，无需人工重复维护",
      "AI 拜访助手可自动提炼客户核心诉求、预算信号与下一步动作"
    ],
    tables: [
      {
        id: "customers",
        name: "客户管理",
        kanbanField: "stage",
        kanbanOrder: ["线索跟进", "方案报价", "已赢单"],
        fields: [
          { key: "customer", label: "客户名称", type: "text", primary: true },
          { key: "industry", label: "行业", type: "select", options: ["高端制造", "金融财税", "零售消费", "政企服务"] },
          { key: "stage", label: "客户阶段(联动)", type: "formula" },
          { key: "amount", label: "累计商机(万)", type: "number" },
          { key: "ai_summary", label: "AI 客户拜访摘要", type: "ai" }
        ],
        rows: [
          { id: "cs1", customer: "华东精密制造集团", industry: "高端制造", stage: "方案报价", amount: 65, ai_summary: "核心诉求为车间巡检与质量追溯，下周二安排 PoC 演示。" },
          { id: "cs2", customer: "远景财税咨询机构", industry: "金融财税", stage: "已赢单", amount: 42, ai_summary: "已确认 100% 质控红线，进入一期标准模板交付。" },
          { id: "cs3", customer: "新锐国货美妆品牌", industry: "零售消费", stage: "线索跟进", amount: 28, ai_summary: "" }
        ]
      },
      {
        id: "opps",
        name: "商机管理",
        kanbanField: "status",
        kanbanOrder: ["初步接洽", "方案演示", "商务谈判", "赢单"],
        fields: [
          { key: "opp_name", label: "商机名称", type: "text", primary: true },
          { key: "customer", label: "关联客户", type: "text" },
          { key: "status", label: "商机阶段", type: "select", options: ["初步接洽", "方案演示", "商务谈判", "赢单"] },
          { key: "amount", label: "预计金额(万)", type: "number" }
        ],
        rows: [
          { id: "op1", opp_name: "智能工厂巡检与看板一期", customer: "华东精密制造集团", status: "商务谈判", amount: 65 },
          { id: "op2", opp_name: "审计底稿自动化质控台", customer: "远景财税咨询机构", status: "赢单", amount: 42 },
          { id: "op3", opp_name: "全域营销作战中心", customer: "新锐国货美妆品牌", status: "方案演示", amount: 28 }
        ]
      }
    ]
  }
];
