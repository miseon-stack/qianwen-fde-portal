window.AITABLE_CATALOG = [
  // 一、销售与客户管理（6 套）
  {
    id: "cat-01", code: "SCN-06", title: "销售管理系统", domain: "销售与客户管理",
    industry: "通用 / ToB", roles: "销售总监、大客户经理、售前顾问",
    specs: "4 表 · 47 字段 · 14 视图 · 2 看板", deliveryTime: "半天配置交付",
    painPoint: "客户主档与商机跟进脱节，管理层难实时看清本月赢单盘子与漏斗分布。",
    solution: "客户管理与商机管理跨表联动，商机赢单自动更新客户阶段，配地区与阶段看板。",
    demoScript: ["打开客户管理看板看本月盘子", "新增商机并关联客户", "客户阶段自动更新为跟进中/已赢单"],
    customPoints: ["可对接企业微信/钉钉外勤打卡", "可按行业重写客户分级规则"],
    tablesPreview: [
      { name: "客户管理", fields: ["客户名称", "地区", "行业", "客户阶段(联动)"] },
      { name: "商机管理", fields: ["商机名称", "关联客户", "预计金额", "商机阶段"] }
    ],
    liveSceneId: "sales-crm"
  },
  {
    id: "cat-02", code: "SCN-18", title: "CRM 销售管理", domain: "销售与客户管理",
    industry: "通用", roles: "销售经理、运营支持",
    specs: "3 表 · 32 字段 · 9 视图 · 1 仪表盘", deliveryTime: "2 小时配置交付",
    painPoint: "线索来源多、跟进记录散落，撞单与超期未跟进难及时发现。",
    solution: "统一线索池与跟进阶段漏斗，支持超期未跟进提醒与赢单归因分析。",
    demoScript: ["在线索池录入新线索", "分配跟进人并推进阶段", "仪表盘查看转化漏斗"],
    customPoints: ["支持按区域/团队配置数据隔离视图", "可接入表单自动分配线索"],
    tablesPreview: [
      { name: "线索客户池", fields: ["客户名", "来源渠道", "跟进阶段", "负责人"] },
      { name: "跟进记录", fields: ["跟进日期", "沟通纪要", "下次跟进"] }
    ]
  },
  {
    id: "cat-03", code: "SCN-11", title: "CRM 底表", domain: "销售与客户管理",
    industry: "通用", roles: "销售运营、数据分析师",
    specs: "2 表 · 24 字段 · 6 视图", deliveryTime: "1 小时标准复用",
    painPoint: "多业务系统需要一份口径统一的客户主数据底表作为引用源。",
    solution: "轻量标准化客户主数据表，提供行业、规模、状态等标准枚举供其他系统引用。",
    demoScript: ["查看标准化客户主档", "按行业筛选目标客群", "作为其他 AI 表格引用源"],
    customPoints: ["可扩展工商信息自动补全字段", "可作为财务回款表的主数据底表"],
    tablesPreview: [
      { name: "客户主数据", fields: ["客户编号", "客户全称", "行业分类", "合作状态"] }
    ]
  },
  {
    id: "cat-04", code: "SCN-17", title: "AI 销售助手·客户拜访记录", domain: "销售与客户管理",
    industry: "通用 / 大客户", roles: "大客户销售、售前架构师",
    specs: "2 表 · 26 字段 · 7 视图 · AI 提炼", deliveryTime: "1 小时标准复用",
    painPoint: "拜访后手写纪要耗时，关键痛点与下一步行动容易遗漏。",
    solution: "语音/文本录入拜访流水，AI 字段自动提炼核心诉求、预算信号与待办。",
    demoScript: ["表单录入拜访原始记录", "触发 AI 提炼核心诉求", "生成待办跟进清单"],
    customPoints: ["可对接钉钉 AI 听记自动写入纪要", "可定制行业痛点提取模板"],
    tablesPreview: [
      { name: "拜访记录", fields: ["客户名称", "拜访时间", "沟通原文", "AI 纪要提炼"] }
    ]
  },
  {
    id: "cat-05", code: "SCN-09", title: "招投标管理", domain: "销售与客户管理",
    industry: "政企 / 工程服务", roles: "投标专员、售前经理、商务",
    specs: "3 表 · 38 字段 · 8 视图 · 1 仪表盘", deliveryTime: "2 小时配置交付",
    painPoint: "投标项目多、截标时间紧，资质文件准备与保证金退还状态容易漏跟。",
    solution: "标讯登记、投标任务拆解、保证金台账一表统筹，截标前自动预警。",
    demoScript: ["登记新招标项目", "查看截标倒计时视图", "核对保证金收退状态"],
    customPoints: ["可与智能标书合规检查工作流联动", "支持到期前 3 天群内自动提醒"],
    tablesPreview: [
      { name: "投标项目台账", fields: ["项目名称", "截标日期", "投标状态", "负责人"] },
      { name: "保证金台账", fields: ["关联项目", "金额", "退还状态"] }
    ]
  },
  {
    id: "cat-06", code: "SCN-51", title: "客户来访登记与重要客户通知", domain: "销售与客户管理",
    industry: "通用 / 制造业", roles: "行政前台、销售接待、高管",
    specs: "2 表 · 18 字段 · 5 视图", deliveryTime: "30 分钟标准复用",
    painPoint: "重要客户来访信息靠微信群接龙，接待准备与高管知会不及时。",
    solution: "来访表单登记后按客户级别自动触发通知与接待物料准备清单。",
    demoScript: ["扫码填写来访登记表单", "系统识别重要客户等级", "自动触发接待准备视图"],
    customPoints: ["可接入钉钉群机器人自动播报", "可对接门禁或会议室预约"],
    tablesPreview: [
      { name: "来访登记表", fields: ["来访单位", "客户等级", "到访时间", "接待人"] }
    ]
  },

  // 二、项目管理与研发协作（9 套）
  {
    id: "cat-07", code: "SCN-34", title: "需求及 Bug 管理", domain: "项目管理与研发协作",
    industry: "电商 / 互联网研发", roles: "产品负责人、研发负责人、测试",
    specs: "2 业务表 · 24 字段 · 6 视图 · AI 建议", deliveryTime: "1 小时标准复用",
    painPoint: "需求池与缺陷工单分散在聊天记录，迭代上线前难以核对未闭环项。",
    solution: "双表联动统一迭代口径，表单收 Bug、看板推状态，AI 字段生成跟进建议。",
    demoScript: ["需求池按迭代分组", "提交 Bug 表单", "运行 AI 智能跟进建议"],
    customPoints: ["可按客户迭代号重设分组", "可接入代码仓库或工单群通知"],
    tablesPreview: [
      { name: "需求管理", fields: ["需求名称", "产品线", "状态", "AI 智能跟进建议"] },
      { name: "Bug 工单", fields: ["Bug 标题", "终端", "严重程度", "修复版本"] }
    ],
    liveSceneId: "req-bug"
  },
  {
    id: "cat-08", code: "SCN-50", title: "产品技术问题管理", domain: "项目管理与研发协作",
    industry: "通用 / 交付售后", roles: "技术支持、研发、客户成功",
    specs: "3 业务表 · 44 字段 · 7 视图 · 7 图仪表盘", deliveryTime: "1 小时标准复用",
    painPoint: "内部定位过程与对外客户答复口径混杂，每次汇报需重新组织话术。",
    solution: "问题总表自动编号流转，对外摘要表物理隔离生成统一客户沟通口径。",
    demoScript: ["新增问题自动生成编号", "看板拖拽推进状态", "查看对外摘要表口径"],
    customPoints: ["可对接服务群自动推送进度", "支持自定义问题分类枚举"],
    tablesPreview: [
      { name: "问题总表", fields: ["问题编号", "问题现象", "影响等级", "状态"] },
      { name: "对外摘要表", fields: ["关联问题", "对客统一口径", "更新日期"] }
    ],
    liveSceneId: "tech-issue"
  },
  {
    id: "cat-09", code: "SCN-53", title: "需求优先级看板", domain: "项目管理与研发协作",
    industry: "通用", roles: "产品经理、项目经理、交付负责人",
    specs: "1 表 · 9 字段 · 2 视图 · 1 仪表盘", deliveryTime: "30 分钟标准复用",
    painPoint: "多方需求汇聚导致优先级口径不统一，周会难看清各档位积压结构。",
    solution: "极简单表收拢需求、负责人与 P0–P3 优先级，看板拖拽与仪表盘占比联动。",
    demoScript: ["表格修改需求优先级", "看板卡片实时换列", "仪表盘占比同步重算"],
    customPoints: ["优先级档位可改为紧急/高/中/低", "可增加正式评审结论列"],
    tablesPreview: [
      { name: "需求清单", fields: ["需求名称", "需求方", "优先级", "状态", "风险点"] }
    ],
    liveSceneId: "priority-kanban"
  },
  {
    id: "cat-10", code: "SCN-01", title: "项目卡点管理", domain: "项目管理与研发协作",
    industry: "通用 / ToB 交付", roles: "项目经理、交付总监",
    specs: "3 表 · 36 字段 · 9 视图 · 1 仪表盘", deliveryTime: "1 小时标准复用",
    painPoint: "项目风险与阻塞卡点散落在周报里，跨部门协调事项容易长期挂起。",
    solution: "建立项目卡点三表联动，按阻塞天数自动标红并汇总至周度督办看板。",
    demoScript: ["登记阻塞卡点", "自动计算阻塞天数", "按责任部门分列督办"],
    customPoints: ["可接入项目进度巡检哨兵自动扫描", "支持高风险卡点自动推群"],
    tablesPreview: [
      { name: "卡点台账", fields: ["卡点描述", "所属项目", "阻塞天数", "解决状态"] }
    ]
  },
  {
    id: "cat-11", code: "SCN-07", title: "项目管理全流程示例", domain: "项目管理与研发协作",
    industry: "通用", roles: "PMO、项目经理",
    specs: "7 表 · 95 字段 · 30 视图 · 1 仪表盘", deliveryTime: "半天配置交付",
    painPoint: "立项、任务拆解、预算支出与逾期预警各自独立，项目健康度难量化。",
    solution: "覆盖立项申请、任务看板、已逾期自动视图与预算汇总的全流程底座。",
    demoScript: ["表单立项新建项目", "拆解任务并设截止日", "查看已逾期视图与完成度汇总"],
    customPoints: ["可按行业裁剪预算与里程碑字段", "支持对接财务报销或工时表"],
    tablesPreview: [
      { name: "项目主表", fields: ["项目名称", "项目经理", "完成度", "费用支出"] },
      { name: "任务表", fields: ["任务名", "关联项目", "截止日期", "延期天数"] }
    ]
  },
  {
    id: "cat-12", code: "SCN-12", title: "瀑布式项目管理工作台", domain: "项目管理与研发协作",
    industry: "工程 / 传统软件", roles: "项目经理、实施顾问",
    specs: "4 表 · 42 字段 · 10 视图", deliveryTime: "2 小时配置交付",
    painPoint: "阶段门禁严格的项目需要清晰的甘特排期与交付物验收台账。",
    solution: "围绕需求、设计、开发、测试、上线五大阶段构建甘特图与交付物清单。",
    demoScript: ["查看阶段甘特图", "核对里程碑交付物", "更新阶段验收状态"],
    customPoints: ["可按 PMP 五大过程组定制阶段模板", "支持里程碑偏差预警"],
    tablesPreview: [
      { name: "里程碑阶段", fields: ["阶段名", "计划完成", "实际完成", "验收结论"] }
    ]
  },
  {
    id: "cat-13", code: "SCN-13", title: "敏捷项目管理系统", domain: "项目管理与研发协作",
    industry: "软件研发", roles: "Scrum Master、研发团队",
    specs: "3 表 · 34 字段 · 8 视图", deliveryTime: "1.5 小时配置交付",
    painPoint: "迭代故事点估算、冲刺燃尽与每日站会阻塞缺少轻量统一看板。",
    solution: "以 Sprint 为核心组织用户故事、故事点汇总与每日站会状态流转。",
    demoScript: ["规划当前 Sprint 故事", "站会拖动任务卡片", "查看迭代完成率"],
    customPoints: ["可定制故事点估算枚举", "支持自动化生成迭代复盘摘要"],
    tablesPreview: [
      { name: "迭代故事池", fields: ["用户故事", "所属 Sprint", "故事点", "状态"] }
    ]
  },
  {
    id: "cat-14", code: "SCN-14", title: "新品开发项目管理", domain: "项目管理与研发协作",
    industry: "消费品 / 制造研发", roles: "产品企划、研发、供应链",
    specs: "4 表 · 48 字段 · 12 视图", deliveryTime: "2 小时配置交付",
    painPoint: "新品从立项、打样、试产到上市跨部门环节多，打样进度常脱节。",
    solution: "打通企划、打样次数、成本核算与上市倒计时看板。",
    demoScript: ["新建新品立项", "记录打样与送检结果", "看板追踪上市节点"],
    customPoints: ["可关联供应商打样台账", "支持成本超标自动标红"],
    tablesPreview: [
      { name: "新品档案", fields: ["产品名称", "研发阶段", "目标上市日", "负责人"] }
    ]
  },
  {
    id: "cat-15", code: "SCN-16", title: "统一任务督办平台", domain: "项目管理与研发协作",
    industry: "通用 / 集团管理", roles: "总经办、部门负责人",
    specs: "2 表 · 22 字段 · 7 视图 · 1 仪表盘", deliveryTime: "1 小时标准复用",
    painPoint: "高管交办事项与会议决议缺乏统一闭环追踪，容易只部署不落地。",
    solution: "集中登记交办任务、责任人、截止日与超期亮灯机制，周例会一屏过数。",
    demoScript: ["录入交办事项", "按责任部门分组查看", "筛选即将到期与超期项"],
    customPoints: ["可对接会议 AI 听记行动项自动入表", "支持高管只读驾驶舱"],
    tablesPreview: [
      { name: "督办台账", fields: ["事项内容", "来源会议", "责任人", "截止日", "状态"] }
    ]
  },

  // 三、供应链与采购（6 套）
  {
    id: "cat-16", code: "SCN-03", title: "供应商管理 SRM-lite", domain: "供应链与采购",
    industry: "制造业 / 贸易", roles: "采购经理、SQE、供应链总监",
    specs: "3 表 · 35 字段 · 9 视图 · 1 仪表盘", deliveryTime: "2 小时配置交付",
    painPoint: "供应商准入资质、历史报价与交期异常分散在文件夹，考评无依据。",
    solution: "供应商主档、询比价记录与到货准时率/合格率自动评分一表管全。",
    demoScript: ["查看供应商分级档案", "录入到货异常记录", "查看季度绩效评分看板"],
    customPoints: ["可定制质量/交期/价格权重公式", "支持资质到期前 30 天提醒"],
    tablesPreview: [
      { name: "供应商档案", fields: ["供应商名称", "品类", "合作等级", "综合评分"] },
      { name: "异常扣分记录", fields: ["关联供应商", "异常类型", "扣分"] }
    ]
  },
  {
    id: "cat-17", code: "SCN-19", title: "物品领用管理", domain: "供应链与采购",
    industry: "制造业 / 行政", roles: "行政、仓管、各部门员工",
    specs: "2 表 · 34 字段 · 6 视图 · 1 看板", deliveryTime: "30 分钟标准复用",
    painPoint: "办公与车间劳保物料领用靠纸质登记，库存余量与消耗去向算不清。",
    solution: "物品台账与领用记录关联，扫码填单自动带出品类并实时扣减可用库存。",
    demoScript: ["查看物料台账库存", "提交一条领用记录", "看板按品类汇总消耗"],
    customPoints: ["可扩展低于安全库存自动预警", "支持按部门汇总月度领用成本"],
    tablesPreview: [
      { name: "物品清单", fields: ["物品名称", "品类", "当前库存", "上下架状态"] },
      { name: "领用记录", fields: ["领用物品", "数量", "领用人", "领用日期"] }
    ]
  },
  {
    id: "cat-18", code: "SCN-20", title: "进销存全流程示例", domain: "供应链与采购",
    industry: "贸易 / 制造业", roles: "采购、销售、库管、财务",
    specs: "5 表 · 58 字段 · 12 视图 · 1 仪表盘", deliveryTime: "半天配置交付",
    painPoint: "采购入库、销售出库与实时库存各自记账，月末盘点经常对不上数。",
    solution: "商品主档关联采购入库与销售出库流水，公式实时计算当前结存与毛利。",
    demoScript: ["录入采购入库单", "录入销售出库单", "查看实时结存与毛利看板"],
    customPoints: ["可按多仓库维度扩展库存流水", "支持对接现有财务或 ERP 导出表"],
    tablesPreview: [
      { name: "商品主档", fields: ["SKU 编码", "品名", "实时库存", "安全库存"] },
      { name: "出入库流水", fields: ["单据类型", "商品", "数量", "金额"] }
    ]
  },
  {
    id: "cat-19", code: "SCN-21", title: "供应链管理·进销存演示版", domain: "供应链与采购",
    industry: "零售 / 供应链", roles: "供应链运营、采购专员",
    specs: "4 表 · 44 字段 · 10 视图", deliveryTime: "2 小时配置交付",
    painPoint: "多 SKU 补货周期长短不一，缺货与积压并存。",
    solution: "结合在途数量、日均销量与安全库存阈值，自动标出建议补货 SKU。",
    demoScript: ["查看库存预警视图", "核对在途采购单", "生成本周补货清单"],
    customPoints: ["补货安全天数可按季节动态调整", "支持导出采购申请单"],
    tablesPreview: [
      { name: "库存监控表", fields: ["商品", "现有库存", "在途数量", "补货建议"] }
    ]
  },
  {
    id: "cat-20", code: "SCN-26", title: "供采销运业务一表管公司", domain: "供应链与采购",
    industry: "工贸一体企业", roles: "总经理、供应链负责人",
    specs: "6 表 · 68 字段 · 15 视图 · 1 驾驶舱", deliveryTime: "1 天定制交付",
    painPoint: "销售接单、采购备料、生产排程与物流发运信息割裂，老板看不到全局。",
    solution: "以订单为主线串联供、采、销、运四环节状态，一屏掌握资金与交付进度。",
    demoScript: ["查看订单全链路状态", "追踪物料齐套情况", "驾驶舱看交付准时率"],
    customPoints: ["可按企业实际单据流裁剪子表", "支持对接钉钉审批与群播报"],
    tablesPreview: [
      { name: "总控订单表", fields: ["订单号", "客户", "齐套状态", "发运状态"] }
    ]
  },
  {
    id: "cat-21", code: "SCN-27", title: "制造企业订单流转", domain: "供应链与采购",
    industry: "制造业", roles: "跟单员、计划员、生产主管",
    specs: "3 表 · 39 字段 · 8 视图", deliveryTime: "2 小时配置交付",
    painPoint: "客户催单时跟单员要逐个问计划、车间和仓库，响应慢。",
    solution: "订单拆解为排产、完工、质检、发货四个节点，状态实时更新可查。",
    demoScript: ["录入新客户订单", "更新车间完工进度", "按交期筛选临期订单"],
    customPoints: ["支持交期前 3 天自动亮黄灯", "可生成客户进度查询视图"],
    tablesPreview: [
      { name: "订单流转台账", fields: ["订单号", "产品型号", "交期", "当前工序"] }
    ]
  },

  // 四、生产与制造（7 套）
  {
    id: "cat-22", code: "SCN-29", title: "生产巡检问题闭环", domain: "生产与制造",
    industry: "制造业", roles: "车间主任、EHS 安全员、厂长",
    specs: "3 表 · 50 字段 · 11 视图 · AI 识别", deliveryTime: "半天配置交付",
    painPoint: "现场巡检靠微信发图，问题描述不规范、整改验收经常漏闭环。",
    solution: "表单拍照上报，AI 字段自动识别隐患与风险等级，按待整改/待验收分流。",
    demoScript: ["表单上报车间异常", "触发 AI 现场风险诊断", "按责任人推进整改验收"],
    customPoints: ["支持车间与责任人自动映射", "可接入每日早会异常播报"],
    tablesPreview: [
      { name: "巡检问题台账", fields: ["巡检车间", "现场简述", "风险等级", "AI 风险诊断"] }
    ],
    liveSceneId: "patrol-ai"
  },
  {
    id: "cat-23", code: "SCN-22", title: "数字化智能工厂看板", domain: "生产与制造",
    industry: "制造业", roles: "厂长、生产总监、班组长",
    specs: "4 表 · 46 字段 · 10 视图 · 1 大屏", deliveryTime: "半天配置交付",
    painPoint: "各产线日产量、不良率与设备停机数据滞后，班前会缺乏实时抓手。",
    solution: "汇总各车间班组日报与良率指标，直接投屏会议室或车间电视大屏。",
    demoScript: ["录入班组日产出", "自动计算良率与达成率", "查看工厂大屏看板"],
    customPoints: ["可适配会议室 Android TV 大屏常驻刷新", "支持良率低于阈值自动标红"],
    tablesPreview: [
      { name: "产线日产出表", fields: ["产线", "计划产量", "实际产量", "一次良率"] }
    ]
  },
  {
    id: "cat-24", code: "SCN-23", title: "现场巡检问题管理·报事处理", domain: "生产与制造",
    industry: "制造业 / 物业工厂", roles: "现场班组、维修工程师",
    specs: "2 表 · 28 字段 · 6 视图", deliveryTime: "1 小时标准复用",
    painPoint: "设备或现场环境报事响应慢，维修耗时与反复故障缺少统计。",
    solution: "扫码报事自动派单，记录响应时间与处理结果，沉淀常见故障库。",
    demoScript: ["扫码提交现场报事", "看板按紧急程度接单", "统计平均修复耗时"],
    customPoints: ["可按区域自动指派对应维修组", "支持超时未接单提醒"],
    tablesPreview: [
      { name: "报事工单表", fields: ["报事区域", "故障现象", "紧急程度", "处理状态"] }
    ]
  },
  {
    id: "cat-25", code: "SCN-24", title: "生产研发助手", domain: "生产与制造",
    industry: "制造业", roles: "工艺工程师、IE、生产技术",
    specs: "3 表 · 36 字段 · 8 视图", deliveryTime: "2 小时配置交付",
    painPoint: "工艺变更单（ECN）与试产问题跟踪分散，车间容易用错旧版工艺。",
    solution: "集中管理工艺变更申请、影响批次与车间确认状态，确保版本一致。",
    demoScript: ["发起工艺变更单", "关联受影响产线", "追踪各车间确认签收"],
    customPoints: ["可对接文档知识库存放最新 SOP", "支持变更生效自动通知班组长"],
    tablesPreview: [
      { name: "工艺变更台账", fields: ["变更单号", "产品型号", "变更摘要", "生效状态"] }
    ]
  },
  {
    id: "cat-26", code: "SCN-30", title: "制造业一张表管公司", domain: "生产与制造",
    industry: "中小型制造企业", roles: "总经理、运营副总",
    specs: "5 表 · 52 字段 · 12 视图 · 1 驾驶舱", deliveryTime: "半天配置交付",
    painPoint: "老板每天要看销售接单、车间产出、采购支出与回款，需翻四五张 Excel。",
    solution: "将经营核心四张表浓缩进一个 Base，配高管一屏驾驶舱。",
    demoScript: ["查看高管经营驾驶舱", "下钻异常订单或产线", "核对月度现金流概览"],
    customPoints: ["指标口径可按企业财务习惯定制", "支持每周五自动推送经营简报"],
    tablesPreview: [
      { name: "经营总览表", fields: ["月份", "接单额", "产值", "回款额"] }
    ]
  },
  {
    id: "cat-27", code: "SCN-32", title: "设备管理", domain: "生产与制造",
    industry: "制造业", roles: "设备科长、点检员、维修工",
    specs: "3 表 · 38 字段 · 9 视图", deliveryTime: "1.5 小时配置交付",
    painPoint: "设备台账、定期保养计划与维修备件消耗脱节，易出现漏保停机。",
    solution: "一机一码建立设备档案，自动推算下次保养日期并关联维修履历。",
    demoScript: ["查看设备台账档案", "筛选本月待保养设备", "登记维修与备件消耗"],
    customPoints: ["支持设备二维码标签打印", "保养到期前 7 天自动提醒"],
    tablesPreview: [
      { name: "设备主档", fields: ["设备编号", "设备名称", "所在车间", "下次保养日"] }
    ]
  },
  {
    id: "cat-28", code: "SCN-52", title: "研发 / 生产进度管理", domain: "生产与制造",
    industry: "通用 / 制造研发", roles: "项目经理、生管计划",
    specs: "2 表 · 26 字段 · 6 视图", deliveryTime: "1 小时标准复用",
    painPoint: "研发样机与小批试产进度在两个表里，衔接节点容易延误。",
    solution: "打通研发设计、BOM 冻结、试产排期与首件检验全节点进度。",
    demoScript: ["查看试产项目甘特图", "更新 BOM 冻结状态", "追踪首件检验结论"],
    customPoints: ["可按客户阶段门禁增减节点", "支持延误自动标红预警"],
    tablesPreview: [
      { name: "试产进度表", fields: ["项目代号", "当前阶段", "计划完成", "风险状态"] }
    ]
  },

  // 五、经营分析与决策（5 套）
  {
    id: "cat-29", code: "SCN-25", title: "业务管理驾驶舱", domain: "经营分析与决策",
    industry: "通用", roles: "CEO、业务副总裁、运营总监",
    specs: "4 表 · 42 字段 · 10 视图 · 1 驾驶舱", deliveryTime: "2 小时配置交付",
    painPoint: "各部门汇报口径不一，管理层难在一个界面横向对比目标达成率。",
    solution: "统一各部门核心 KPI 填报口径，自动生成目标达成率与趋势对比仪表盘。",
    demoScript: ["查看年度目标达成率", "按部门筛选月度进度", "识别落后指标项"],
    customPoints: ["可对接业务明细表自动汇总", "支持高管移动端随时查看"],
    tablesPreview: [
      { name: "部门 KPI 汇总", fields: ["部门", "核心指标", "目标值", "实际值", "达成率"] }
    ]
  },
  {
    id: "cat-30", code: "SCN-31", title: "经营分析底表", domain: "经营分析与决策",
    industry: "通用 / 制造业", roles: "财务 BP、经营分析专员",
    specs: "3 表 · 34 字段 · 8 视图", deliveryTime: "1.5 小时配置交付",
    painPoint: "每月做经营分析会都要手工合并多张表，公式容易拉错。",
    solution: "固化收入、成本、费用、毛利标准计算口径，一键生成月度对比视图。",
    demoScript: ["导入本月财务流水", "自动归集费用科目", "查看月度毛利趋势"],
    customPoints: ["科目枚举可按企业会计准则调整", "可叠加同比环比公式"],
    tablesPreview: [
      { name: "月度损益底表", fields: ["会计期间", "业务线", "营业收入", "毛利率"] }
    ]
  },
  {
    id: "cat-31", code: "SCN-39", title: "跨境电商店铺绩效", domain: "经营分析与决策",
    industry: "跨境电商", roles: "店长、运营总监、财务",
    specs: "3 表 · 40 字段 · 9 视图 · 1 仪表盘", deliveryTime: "2 小时配置交付",
    painPoint: "多站点多店铺汇率、广告费与退货率混杂，算不清真实净利润。",
    solution: "按店铺与站点归集销售额、广告占比与退款率，自动核算单店净利。",
    demoScript: ["录入各店铺月度数据", "按站点筛选对比 ROI", "查看店铺绩效排行"],
    customPoints: ["支持多币种汇率自动换算", "可扩展运营人员提成核算"],
    tablesPreview: [
      { name: "店铺绩效表", fields: ["店铺名称", "站点", "销售额", "广告占比", "净利率"] }
    ]
  },
  {
    id: "cat-32", code: "SCN-40", title: "跨境电商数据看板", domain: "经营分析与决策",
    industry: "跨境电商", roles: "直播负责人、运营主管",
    specs: "3 表 · 36 字段 · 8 视图", deliveryTime: "1.5 小时配置交付",
    painPoint: "海外直播场次多，主播表现、在线峰值与转化率缺乏统一复盘看板。",
    solution: "记录每场直播核心指标，按主播与时段自动汇总场均 GMV。",
    demoScript: ["登记单场直播数据", "按主播分组看产出", "复盘高转化时段"],
    customPoints: ["可关联主播排班表", "支持按周自动生成复盘摘要"],
    tablesPreview: [
      { name: "直播场次复盘", fields: ["场次日期", "主播", "观看人次", "成交 GMV"] }
    ]
  },
  {
    id: "cat-33", code: "SCN-41", title: "电商与新消费「一张表管公司」", domain: "经营分析与决策",
    industry: "电商 / 新消费", roles: "创始人、运营合伙人",
    specs: "5 表 · 54 字段 · 12 视图 · 1 驾驶舱", deliveryTime: "半天配置交付",
    painPoint: "品牌方同时管产品、达人、店铺与库存，缺乏全局经营视图。",
    solution: "整合全渠道销售、库存周转与营销费用，一屏掌握品牌健康度。",
    demoScript: ["查看全渠道销售看板", "核对爆品库存天数", "追踪营销费效比"],
    customPoints: ["可按品牌多店结构扩展", "支持每日经营早报推送"],
    tablesPreview: [
      { name: "品牌经营总表", fields: ["日期", "渠道", "GMV", "营销费用", "费效比"] }
    ]
  },

  // 六、人事与行政（5 套）
  {
    id: "cat-34", code: "SCN-02", title: "AI 日报周报汇总", domain: "人事与行政",
    industry: "通用", roles: "团队负责人、HRBP、项目经理",
    specs: "4 表 · 38 字段 · 10 视图 · AI 汇总", deliveryTime: "1 小时标准复用",
    painPoint: "员工每天发长段日报，管理者根本看不过来，周会还要重新整理。",
    solution: "员工表单提交日报，AI 字段自动按项目归类提炼进展与风险，一键出周报。",
    demoScript: ["提交今日工作日报", "AI 自动提取项目进展与卡点", "周报视图一键汇总"],
    customPoints: ["可对接企业钉钉汇报数据", "支持按项目维度自动分发汇总"],
    tablesPreview: [
      { name: "日报明细表", fields: ["提交人", "日期", "工作内容", "AI 提炼要点"] }
    ]
  },
  {
    id: "cat-35", code: "SCN-08", title: "团队工作日报", domain: "人事与行政",
    industry: "通用", roles: "部门主管、一线员工",
    specs: "2 表 · 18 字段 · 5 视图", deliveryTime: "30 分钟标准复用",
    painPoint: "轻量团队只需要看清每个人今天做了什么、明天计划与需要协助什么。",
    solution: "极简日报表 + 日历/人员分组视图，30 秒完成填报与晨会过数。",
    demoScript: ["填写今日完成与明日计划", "按日期筛选团队动态", "标记需要协助事项"],
    customPoints: ["可设置未提交自动提醒", "支持导出周度工作清单"],
    tablesPreview: [
      { name: "团队日报", fields: ["成员", "日期", "今日完成", "需协助项"] }
    ]
  },
  {
    id: "cat-36", code: "SCN-10", title: "新人成长地图", domain: "人事与行政",
    industry: "通用", roles: "HR、部门导师、新员工",
    specs: "3 表 · 28 字段 · 7 视图", deliveryTime: "1 小时标准复用",
    painPoint: "新人入职培训资料分散，试用期各阶段目标与导师辅导缺少可视化追踪。",
    solution: "按 7 天/30 天/90 天拆解学习任务与考核节点，导师在线打卡评价。",
    demoScript: ["查看新人入职阶段任务", "勾选已完成学习项", "导师填写阶段评语"],
    customPoints: ["可按不同岗位配置专属任务包", "支持试用期转正评估汇总"],
    tablesPreview: [
      { name: "成长任务包", fields: ["阶段", "学习任务", "完成状态", "导师确认"] }
    ]
  },
  {
    id: "cat-37", code: "SCN-15", title: "个人绩效与 KPI 考核", domain: "人事与行政",
    industry: "通用", roles: "HR、部门负责人、员工",
    specs: "3 表 · 32 字段 · 8 视图", deliveryTime: "1.5 小时配置交付",
    painPoint: "季度 KPI 设定、自评与主管评分用多个 Word/Excel 传来传去，难汇总。",
    solution: "在线设定目标权重、员工自评与主管打分，公式自动算出绩效等级。",
    demoScript: ["填报季度 KPI 目标", "完成自评与主管打分", "自动汇总绩效分布"],
    customPoints: ["权重与等级分布比例可按制度配置", "支持按人隔离只看本人记录"],
    tablesPreview: [
      { name: "绩效考核表", fields: ["姓名", "考核周期", "自评分", "主管评分", "等级"] }
    ]
  },
  {
    id: "cat-38", code: "SCN-47", title: "AI 智能排班表", domain: "人事与行政",
    industry: "零售 / 直播 / 服务业", roles: "店长、排班主管、运营",
    specs: "5 表 · 52 字段 · 9 视图 · 1 看板", deliveryTime: "2 小时配置交付",
    painPoint: "请假需求多、班次规则复杂，人工排班极易出现时间冲突或人力不足。",
    solution: "收集员工请假需求，排班日历视图直观呈现，自动标出冲突班次。",
    demoScript: ["提交本周请假需求", "切换排班日历视图", "核对并调整冲突班次"],
    customPoints: ["可按门店或直播间拆分子表", "支持班次变更群内通知"],
    tablesPreview: [
      { name: "排班日历表", fields: ["日期", "班次", "值班人员", "冲突校验"] }
    ]
  },

  // 七、营销与电商运营（4 套）
  {
    id: "cat-39", code: "SCN-37", title: "海外达人关系管理", domain: "营销与电商运营",
    industry: "跨境电商", roles: "海外达人 BD、跨境运营、市场负责人",
    specs: "7 表 · 175 字段 · 17 视图 · AI 分级", deliveryTime: "2 小时配置交付",
    painPoint: "达人线索散落私信，寄样、排期、GMV 各人一套口径，难算各国 ROI。",
    solution: "达人档案与月度销售跨表引用，AI 自动按粉丝量定级，一屏看各国产出。",
    demoScript: ["录入达人并触发 AI 定级", "查看跨表引用的国家与级别", "仪表盘看分级占比"],
    customPoints: ["支持自定义 S+/S/A 分级阈值", "可扩展寄样物流与佣金结算"],
    tablesPreview: [
      { name: "达人档案管理", fields: ["达人账号", "国家", "粉丝量", "AI 自动定级"] },
      { name: "月度销售统计", fields: ["达人账号", "国家(引用)", "月度 GMV", "ROI"] }
    ],
    liveSceneId: "overseas-kol"
  },
  {
    id: "cat-40", code: "SCN-42", title: "全域营销作战中心", domain: "营销与电商运营",
    industry: "电商", roles: "营销负责人、大促 PM、平台运营",
    specs: "4 表 · 48 字段 · 11 视图 · 1 仪表盘", deliveryTime: "2 小时配置交付",
    painPoint: "大促排期、选品提报、达人资源与多平台销售分散，跨部门对齐慢。",
    solution: "多平台选品提报与目标达成率一屏统筹，实时追踪各阵地销售进度。",
    demoScript: ["提交主推选品", "更新平台资源锁定状态", "查看各平台达成结构"],
    customPoints: ["平台枚举可按实际渠道裁剪", "可对接平台日报自动汇总"],
    tablesPreview: [
      { name: "选品与平台销售", fields: ["主推品", "主阵地平台", "推进状态", "销售额"] }
    ],
    liveSceneId: "omni-marketing"
  },
  {
    id: "cat-41", code: "SCN-44", title: "品牌女装作战指挥室", domain: "营销与电商运营",
    industry: "电商 / 服饰", roles: "大促总指挥、各阶段负责人",
    specs: "2 表 · 21 字段 · 9 视图 · 公式排期", deliveryTime: "30 分钟标准复用",
    painPoint: "大促改期后几十条阶段任务需人工逐条改截止日，极易漏改错改。",
    solution: "修改战役爆发日，全部筹备/蓄水/爆发/返场任务日期由公式自动重排。",
    demoScript: ["修改战役爆发日", "任务全览日期自动重排", "按阶段推进执行"],
    customPoints: ["各阶段偏移天数可按品牌自定义", "可绑定到期前自动催办"],
    tablesPreview: [
      { name: "战役全览", fields: ["战役名称", "大促爆发日", "当前阶段", "目标 GMV"] },
      { name: "阶段任务全览", fields: ["阶段任务", "自动开始日", "自动结束日", "状态"] }
    ],
    liveSceneId: "apparel-warroom"
  },
  {
    id: "cat-42", code: "SCN-38", title: "跨境电商 AI 文案与视频生成", domain: "营销与电商运营",
    industry: "跨境电商", roles: "内容运营、短视频编导",
    specs: "2 表 · 24 字段 · 6 视图 · AI 生成", deliveryTime: "1 小时标准复用",
    painPoint: "多语种商品卖点文案与短视频口播脚本批量产出慢、风格不统一。",
    solution: "录入产品核心卖点与目标市场，AI 字段批量生成多语种标题与分镜脚本。",
    demoScript: ["录入商品卖点参数", "批量运行 AI 多语种文案", "审核并导出脚本清单"],
    customPoints: ["提示词可按品牌调性与平台规则定制", "支持多语种一键并行生成"],
    tablesPreview: [
      { name: "商品内容工坊", fields: ["商品名称", "目标市场", "核心卖点", "AI 脚本输出"] }
    ]
  }
];
