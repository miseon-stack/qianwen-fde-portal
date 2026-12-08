/*
 * 数据质控核心逻辑（配置驱动，无 UI 依赖）
 * 页面（app.js）与自动化测试（tools/run-tests.mjs）共用本文件。
 * 引擎按「字段映射表」四类规则（直接/别名/人工项/子项）处理项目级映射；
 * 配置由 tools/build-mapping.mjs 从素材包 xlsx 生成，真实模板替换后重跑该脚本即可。
 * 校验失败输出四要素：文件名 / 行号 / 列名 / 字段名。
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.QCCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ---------- 通用工具 ---------- */
  function colLetter(n) { // 1-based -> A, B, C...
    var s = "";
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  function norm(v) { return String(v == null ? "" : v).trim(); }

  /* 数字解析：空串 -> null（留空合法）；千分位可解析；「N/A」「—」等返回 NaN 表示类型错误 */
  function parseVal(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return v;
    var s = String(v).trim();
    if (s === "") return null;
    s = s.replace(/[\u3000,]/g, "");
    if (s === "-" || s === "—" || s === "/") return NaN;
    var n = Number(s);
    return isNaN(n) ? NaN : n;
  }

  function err4(file, row, col, field, msg) { // 四要素错误：文件名/行号/列名/字段名
    return { file: file, row: row, col: col, field: field, msg: msg };
  }

  /* 人工项非法状态由值确定性推导，并在 UI 中同步持久保存到 mi.invalid。 */
  function manualValueInvalid(mi) {
    if (!mi || norm(mi.value) === "") return false;
    return isNaN(parseVal(mi.value));
  }

  /* ---------- 索引：映射规则 ---------- */
  function buildIndex(config) {
    var idx = { byProject: Object.create(null), subExact: Object.create(null), manual: [], alias: [] };
    config.rules.forEach(function (r) {
      if (r.mode === config.modes.direct || r.mode === config.modes.alias) {
        idx.byProject[r.aProject] = r;
        if (r.mode === config.modes.alias) idx.alias.push(r);
      } else if (r.mode === config.modes.sub) {
        idx.subExact[r.aProject] = true;
      } else if (r.mode === config.modes.manual) {
        idx.manual.push(r);
      }
    });
    return idx;
  }

  /* ---------- ⓪ 运行时模板/映射表解析（tools/build-mapping.mjs 生成逻辑的浏览器移植版） ----------
 * 输入：基础配置（内置 config/mapping.js）+ 可选 B 表模板工作簿 / 映射表工作簿（XLSX.read 结果）。
 * 输出：{ ok, config, errors, warnings, info }；ok=false 时 config 为 null，原配置保持不变。
 * 版式约束与内置生成脚本一致：B 表数据 Sheet 第 bLayout.headerRow 行（1-based）表头 = 项目｜注释｜期末余额｜年初余额；
 * 映射表为名为「映射表」的工作表，首行 = 序号｜A表区域｜A表项目｜B表Sheet｜B表项目｜匹配方式｜说明。
 */
function sheetRows(wb, name, X) {
  return X.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: "" });
}

/* SheetJS 实例由调用方注入（浏览器 app.js / node 测试共用） */
var XLSXLike = null;
function setXLSX(x) { XLSXLike = x; }

function buildConfigFromWorkbook(base, bWb, mapWb, X) {
  X = X || XLSXLike;
  if (!X) throw new Error("buildConfigFromWorkbook 需要传入 SheetJS 实例（第 4 个参数），或先用 setXLSX() 注入。");
  var errors = [], warnings = [];
  var info = { sheets: [], ruleCount: 0, modeCounts: null, orphanRules: 0 };
  var config = JSON.parse(JSON.stringify(base));
  delete config._source;
  var B = config.bLayout;

  /* 1. B 表模板：逐 Sheet 嵌入原样行，校验表头版式 */
  if (bWb) {
    if (!bWb.SheetNames || !bWb.SheetNames.length) {
      errors.push("B 表模板解析失败：工作簿中没有任何工作表，请确认为有效的 .xlsx 文件。");
    } else {
      var bTemplateRows = {}, badSheets = [], preservedSheets = [], hi = B.headerRow - 1;
      bWb.SheetNames.forEach(function (n) {
        var rows;
        try { rows = sheetRows(bWb, n, X); } catch (e) { badSheets.push(n + "（无法读取）"); return; }
        if (!rows.length || !rows[hi]) { badSheets.push(n + "（第 " + B.headerRow + " 行不是表头，行数不足）"); return; }
        var head = rows[hi];
        var proj = norm(head[B.projectCol]), endH = norm(head[B.endCol]), beginH = norm(head[B.beginCol]);
        if (proj.indexOf("项") !== 0) {
          badSheets.push(n + "（第 " + B.headerRow + " 行 A 列表头应为「项目」开头，实际为「" + (norm(head[0]) || "（空）") + "」）");
          return;
        }
        if (endH !== B.endHeader || beginH !== B.beginHeader) {
          /* 如「利润（未审）」等非 TB 版式 Sheet：表头列位不同，不参与回填，仅原样保留 */
          bTemplateRows[n] = rows;
          preservedSheets.push(n + "（表头「" + [norm(head[0]), norm(head[1]), norm(head[2]), norm(head[3])].join("｜") + "」，非 " + B.endHeader + "/" + B.beginHeader + " 版式）");
          return;
        }
        bTemplateRows[n] = rows;
      });
      if (!Object.keys(bTemplateRows).length) {
        errors.push("B 表模板格式异常：没有可识别的数据工作表。要求每张数据表第 " + B.headerRow + " 行为表头「项目｜注释｜" +
          B.endHeader + "｜" + B.beginHeader + "」（A 列=项目、C 列=" + B.endHeader + "、D 列=" + B.beginHeader + "）。" +
          (badSheets.length ? "以下工作表不符合：" + badSheets.join("；") + "。" : ""));
      } else {
        if (badSheets.length) warnings.push("以下工作表不符合 B 表模板版式，未纳入模板：" + badSheets.join("；") + "。");
        if (preservedSheets.length) warnings.push("以下非 TB 版式工作表原样保留、不参与回填：" + preservedSheets.join("；") + "。");
        config.bTemplateRows = bTemplateRows;
        info.sheets = Object.keys(bTemplateRows);
      }
    }
  }

  /* 2. 字段映射表：解析四类规则 */
  if (mapWb) {
    if (mapWb.SheetNames.indexOf("映射表") === -1) {
      errors.push("映射表格式异常：找不到名为「映射表」的工作表（当前工作簿包含：" + mapWb.SheetNames.join("、") + "）。请使用「序号｜A表区域｜A表项目｜B表Sheet｜B表项目｜匹配方式｜说明」结构的映射表。");
    } else {
      var mapRows = sheetRows(mapWb, "映射表", X);
      if (!mapRows.length || norm(mapRows[0][0]) !== "序号") {
        errors.push("映射表格式异常：首行表头应为「序号｜A表区域｜A表项目｜B表Sheet｜B表项目｜匹配方式｜说明」，实际首行：" +
          JSON.stringify((mapRows[0] || []).slice(0, 7)) + "。");
      } else {
        var validModes = {};
        Object.keys(config.modes).forEach(function (k) { validModes[config.modes[k]] = true; });
        var rules = [], ruleErrors = [];
        mapRows.slice(1).forEach(function (r, i) {
          if (!r.some(function (c) { return String(c).trim() !== ""; })) return;
          var rule = { no: r[0], aArea: norm(r[1]), aProject: norm(r[2]), bSheet: norm(r[3]), bProject: norm(r[4]), mode: norm(r[5]), note: norm(r[6]) };
          var rowNo = i + 2; // 1-based 行号（含表头行）
          if (!validModes[rule.mode]) { ruleErrors.push("映射表第 " + rowNo + " 行：匹配方式「" + rule.mode + "」无效，应为 直接／别名／人工项／子项。"); return; }
          if ((rule.mode === config.modes.direct || rule.mode === config.modes.alias || rule.mode === config.modes.sub) && (!rule.aProject || !rule.bSheet || !rule.bProject)) {
            ruleErrors.push("映射表第 " + rowNo + " 行（" + (rule.aProject || "项目为空") + "）：" + rule.mode + "规则必须填写 A表项目、B表Sheet、B表项目。");
            return;
          }
          if (rule.mode === config.modes.manual && (!rule.bSheet || !rule.bProject)) {
            ruleErrors.push("映射表第 " + rowNo + " 行：人工项规则必须填写 B表Sheet、B表项目。");
            return;
          }
          rules.push(rule);
        });
        if (ruleErrors.length) {
          errors = errors.concat(ruleErrors.slice(0, 10));
          if (ruleErrors.length > 10) errors.push("……另有 " + (ruleErrors.length - 10) + " 条映射规则问题未逐一列出。");
        } else if (!rules.length) {
          errors.push("映射表格式异常：除表头外没有任何规则行。");
        } else {
          config.rules = rules;
          info.ruleCount = rules.length;
          info.modeCounts = ["直接", "别名", "人工项", "子项"].map(function (m) { return m + " " + rules.filter(function (r) { return r.mode === m; }).length + " 条"; }).join("，");
        }
      }
    }
  }

  if (errors.length) return { ok: false, config: null, errors: errors, warnings: warnings, info: info };

  /* 3. 兜底提示：映射规则指向的 B 表 Sheet/项目在新模板中不存在时，提前告知（回填时将跳过，不阻断） */
  if (bWb && info.sheets.length) {
    var orphans = config.rules.filter(function (r) { return r.mode !== config.modes.sub && info.sheets.indexOf(r.bSheet) === -1; });
    if (orphans.length) {
      info.orphanRules = orphans.length;
      warnings.push("现有映射表有 " + orphans.length + " 条规则的 B 表 Sheet（如「" + orphans.slice(0, 3).map(function (r) { return r.bSheet; }).join("」「") +
        "」）在新模板中不存在，回填时将跳过；如需保留请在新模板中补建对应 Sheet 或更新映射表。");
    }
  }

  config.configVersion = "runtime-upload @ " + new Date().toLocaleString("zh-CN");
  return { ok: true, config: config, errors: [], warnings: warnings, info: info };
}

/* ---------- ① A 表解析（双栏：资产 左 / 负债及权益 右） ---------- */
  function parseA(rows, fileName, config) {
    var L = config.aLayout;
    var res = { records: [], errors: [], warnings: [], headerRow: -1, headerIssues: [] };
    var halves = [L.left, L.right];

    /* 1. 定位表头行：任一半含项目头 + 行次头 */
    var headerRow = -1;
    for (var r = 0; r < Math.min(L.headerRowScanMax, rows.length); r++) {
      var row = rows[r] || [];
      var hit = halves.some(function (h) { return norm(row[h.projectCol]) === norm(L.headerExpected.project); });
      if (hit) { headerRow = r; break; }
    }
    if (headerRow === -1) {
      res.errors.push(err4(fileName, null, null, "表头", "未找到可识别的表头行：在前 " + L.headerRowScanMax + " 行内没有找到「" +
        L.headerExpected.project + "」表头。请确认文件为双栏资产负债表版式。"));
      return res;
    }
    res.headerRow = headerRow;
    var head = rows[headerRow] || [];

    /* 2. 表头列名校验（期末数/期初数）；变体（如「期末余额」）报错但仍按实际列位继续解析 */
    halves.forEach(function (h) {
      var endH = norm(head[h.endCol]), beginH = norm(head[h.beginCol]);
      var endColName = colLetter(h.endCol + 1) + " 列", beginColName = colLetter(h.beginCol + 1) + " 列";
      if (endH !== norm(L.headerExpected.end)) {
        res.errors.push(err4(fileName, headerRow + 1, endColName, L.headerExpected.end,
          "表头列名冲突：" + endColName + "实际为「" + (endH || "（空）") + "」，与模板要求的「" + L.headerExpected.end + "」不符（区域：" + h.area + "）。"));
        res.headerIssues.push({ area: h.area, kind: "end", actual: endH });
      }
      if (beginH !== norm(L.headerExpected.begin)) {
        res.errors.push(err4(fileName, headerRow + 1, beginColName, L.headerExpected.begin,
          "表头列名冲突：" + beginColName + "实际为「" + (beginH || "（空）") + "」，与模板要求的「" + L.headerExpected.begin + "」不符（区域：" + h.area + "）。"));
        res.headerIssues.push({ area: h.area, kind: "begin", actual: beginH });
      }
    });

    /* 3. 逐行解析两侧记录 */
    for (var r2 = headerRow + 1; r2 < rows.length; r2++) {
      var row2 = rows[r2] || [];
      halves.forEach(function (h) {
        var project = norm(row2[h.projectCol]);
        if (project === "") return;
        if (L.sectionTitleSuffix && project.slice(-1) === L.sectionTitleSuffix) return; // 节标题
        if (L.notePrefix && project.indexOf(L.notePrefix) === 0) return; // 表尾说明行
        var projectColName = colLetter(h.projectCol + 1) + " 列";
        var endColName2 = colLetter(h.endCol + 1) + " 列";
        var beginColName2 = colLetter(h.beginCol + 1) + " 列";
        var isSub = (L.subItemPrefixes || [L.subItemPrefix]).some(function (p) { return p && project.indexOf(p) === 0; });
        var endV = parseVal(row2[h.endCol]);
        var beginV = parseVal(row2[h.beginCol]);
        if (typeof endV === "number" && isNaN(endV)) {
          res.errors.push(err4(fileName, r2 + 1, endColName2, L.headerExpected.end + "（" + project + "）",
            "金额类型错误：" + endColName2 + "「" + project + "」行的值不是有效数字。"));
          endV = null;
        }
        if (typeof beginV === "number" && isNaN(beginV)) {
          res.errors.push(err4(fileName, r2 + 1, beginColName2, L.headerExpected.begin + "（" + project + "）",
            "金额类型错误：" + beginColName2 + "「" + project + "」行的值不是有效数字。"));
          beginV = null;
        }
        res.records.push({
          area: h.area, project: project, isSub: isSub,
          endVal: typeof endV === "number" ? endV : null,
          beginVal: typeof beginV === "number" ? beginV : null,
          row: r2 + 1, projectColName: projectColName, endColName: endColName2, beginColName: beginColName2
        });
      });
    }
    return res;
  }

  /* 规则目标（Sheet+项目行）是否在当前 B 表模板中存在 */
  function ruleRowExists(config, bSheet, bProject) {
    var rows = config.bTemplateRows[bSheet];
    if (!rows) return false;
    var B = config.bLayout;
    for (var r = B.headerRow; r < rows.length; r++) {
      if (norm(rows[r][B.projectCol]) === bProject) return true;
    }
    return false;
  }

  /* ---------- ② 字段匹配校验：逐记录查映射表（四类规则） ---------- */
  function validateFile(rows, fileName, config) {
    var parsed = parseA(rows, fileName, config);
    var idx = buildIndex(config);
    var f = {
      fileName: fileName, records: parsed.records, errors: parsed.errors, warnings: parsed.warnings,
      headerRow: parsed.headerRow, status: "failed", manualItems: [], matched: [], missingSources: [], skippedRules: []
    };

    parsed.records.forEach(function (rec) {
      if (rec.isSub) return;                                     /* 通用子项规则：其中：xxx 一律跳过 */
      if (idx.subExact[rec.project]) return;                     /* 映射表显式子项：跳过 */
      var rule = idx.byProject[rec.project];
      if (!rule) {
        /* 同名兑底：映射表未收录，但 B 表模板存在同名项目行 → 按同名直接规则搬运（warning 提示补映射表） */
        var bLoc = findSameNameRow(rec.project, config);
        if (bLoc) {
          f.warnings.push("项目「" + rec.project + "」未在字段映射表收录，但 B 表模板存在同名项目行（" + bLoc + "），已按同名规则搬运；建议在映射表中补充为「直接」规则。");
          f.matched.push({ record: rec, rule: { aArea: rec.area, aProject: rec.project, bSheet: bLoc, bProject: rec.project, mode: "直接" } });
          return;
        }
        f.errors.push(err4(fileName, rec.row, rec.projectColName, rec.project,
          "A 表项目「" + rec.project + "」（" + rec.area + "区域）未在字段映射表中找到匹配规则（直接/别名/子项均未命中，B 表模板亦无同名行），无法搬运。"));
        return;
      }
      f.matched.push({ record: rec, rule: rule });
    });

    /* 规则目标解析：已有规则指向的 B 表 Sheet/项目在当前模板中缺失时，
     * 先尝试同名兑底；无法兑底的从 matched 移入 skippedRules 并逐项目警告——
     * 非零金额项目会被门禁阻止下载（不静默排除），零值/空值项目仅提示。 */
    var resolved = [];
    f.matched.forEach(function (m) {
      var rule = m.rule;
      if (ruleRowExists(config, rule.bSheet, rule.bProject)) { resolved.push(m); return; }
      /* 兑底链：① B 项目行在其他数据 Sheet 中存在（Sheet 改名场景）② A 项目同名行存在（项目改名/异名场景） */
      var locByProject = findSameNameRow(rule.bProject, config);
      var locByAProject = locByProject ? null : findSameNameRow(rule.aProject, config);
      var loc = locByProject || locByAProject;
      if (loc) {
        var newProject = locByProject ? rule.bProject : rule.aProject;
        f.warnings.push("映射规则目标「" + rule.bSheet + "／" + rule.bProject + "」在当前 B 表模板中不存在，已按同名兑底改搬运到「" + loc + "／" + newProject + "」；建议更新映射表。");
        resolved.push({ record: m.record, rule: { aArea: rule.aArea, aProject: rule.aProject, bSheet: loc, bProject: newProject, mode: "直接", note: rule.note } });
        return;
      }
      var loss = (m.record.endVal !== null && m.record.endVal !== 0) || (m.record.beginVal !== null && m.record.beginVal !== 0);
      f.skippedRules.push({ aProject: rule.aProject, bSheet: rule.bSheet, bProject: rule.bProject, loss: loss, row: m.record.row, col: m.record.projectColName, file: fileName, area: m.record.area });
      f.warnings.push("项目「" + rule.aProject + "」（" + m.record.area + "区域，第 " + m.record.row + " 行）的映射目标「" + rule.bSheet + "／" + rule.bProject +
        "」在当前 B 表模板中不存在，同名兑底也未命中，该项目不搬运" +
        (loss ? "；A 表该行含非零金额，将被阻止下载，请更新映射表或模板。" : "；A 表该行金额为零/空，不影响金额合计。"));
    });
    f.matched = resolved;

    /* 人工项（无 A 表来源，留空待人工补录/确认）；目标缺失时先同名兑底，仍缺失则标记 missing，禁止进入可下载状态 */
    var missingManual = 0;
    idx.manual.forEach(function (r) {
      var rr = { bSheet: r.bSheet, bProject: r.bProject, note: r.note };
      if (!ruleRowExists(config, rr.bSheet, rr.bProject)) {
        var loc = findSameNameRow(rr.bProject, config);
        if (loc) {
          f.warnings.push("人工项「" + rr.bProject + "」的目标「" + rr.bSheet + "／" + rr.bProject + "」在当前 B 表模板中不存在，已按同名兑底改到「" + loc + "／" + rr.bProject + "」；建议更新映射表。");
          rr.bSheet = loc;
        }
      }
      var missing = !ruleRowExists(config, rr.bSheet, rr.bProject);
      if (missing) {
        missingManual++;
        f.warnings.push("人工项「" + rr.bProject + "」的目标「" + rr.bSheet + "／" + rr.bProject + "」在当前 B 表模板中无对应行，不可补录，且将阻止该文件下载。");
      }
      f.manualItems.push({ bSheet: rr.bSheet, bProject: rr.bProject, note: rr.note, value: "", confirmed: false, missing: missing });
    });

    /* 反向检查：映射表直接/别名项目在 A 表中缺失 -> 警告（留空，不阻断） */
    config.rules.forEach(function (r) {
      if (r.mode !== config.modes.direct && r.mode !== config.modes.alias) return;
      var has = parsed.records.some(function (rec) { return !rec.isSub && rec.project === r.aProject; });
      if (!has) f.missingSources.push(r);
    });
    if (f.missingSources.length) {
      f.warnings.push("映射表中 " + f.missingSources.length + " 个项目在 A 表中无对应数据行（如「" +
        f.missingSources.slice(0, 3).map(function (r) { return r.aProject; }).join("」「") + "」等），对应 B 表单元格留空。");
    }

    f.status = f.errors.length ? "failed" : "passed";
    return f;
  }

  /* 在 B 表模板各数据 Sheet（除利润 Sheet）中查找同名项目行，返回 Sheet 名或 null */
  function findSameNameRow(project, config) {
    var B = config.bLayout;
    var names = Object.keys(config.bTemplateRows).filter(function (n) { return n !== config.profitSheet; });
    for (var i = 0; i < names.length; i++) {
      var rows = config.bTemplateRows[names[i]];
      for (var r = B.headerRow; r < rows.length; r++) {
        if (norm(rows[r][B.projectCol]) === project) return names[i];
      }
    }
    return null;
  }

  /* ---------- ④ 取数回填：在 B 表模板副本上写入（人工项留空/补录值，子项跳过，利润 Sheet 不动） ----------
   * 映射规则在 B 表模板中无对应项目行时（映射表与模板不一致）记入 skipped 跳过，不阻断。
   */
  function backfill(f, config) {
    var B = config.bLayout;
    var bRows = {};
    Object.keys(config.bTemplateRows).forEach(function (n) { bRows[n] = config.bTemplateRows[n].map(function (r) { return r.slice(); }); });
    var result = { bRows: bRows, filledCells: 0, manualItems: f.manualItems || [], skipped: [], filled: [] };

    (f.matched || []).forEach(function (m) {
      var rule = m.rule, rec = m.record;
      var sheet = bRows[rule.bSheet];
      if (!sheet) { result.skipped.push({ bSheet: rule.bSheet, bProject: rule.bProject, reason: "Sheet 不存在" }); return; }
      var rowIdx = -1;
      for (var r = B.headerRow; r < sheet.length; r++) {
        if (norm(sheet[r][B.projectCol]) === rule.bProject) { rowIdx = r; break; }
      }
      if (rowIdx === -1) { result.skipped.push({ bSheet: rule.bSheet, bProject: rule.bProject, reason: "B 表模板无对应项目行" }); return; }
      sheet[rowIdx][B.endCol] = rec.endVal === null ? "" : rec.endVal;
      sheet[rowIdx][B.beginCol] = rec.beginVal === null ? "" : rec.beginVal;
      result.filledCells += 2;
      result.filled.push({ bSheet: rule.bSheet, bProject: rule.bProject, end: rec.endVal, begin: rec.beginVal, mode: rule.mode });
    });

    /* 人工项补录值写入（UI 输入为字符串，统一转数字；空/非法留空；目标 Sheet 缺失时记入 skipped，不抛异常） */
    result.manualItems.forEach(function (mi) {
      var mv = parseVal(mi.value);
      if (mv === null || isNaN(mv)) return;
      var sheet = bRows[mi.bSheet];
      if (!sheet) { result.skipped.push({ bSheet: mi.bSheet, bProject: mi.bProject, reason: "Sheet 不存在（人工项）" }); return; }
      for (var r = B.headerRow; r < sheet.length; r++) {
        if (norm(sheet[r][B.projectCol]) === mi.bProject) {
          sheet[r][B.endCol] = mv;
          result.filledCells++;
          break;
        }
      }
    });
    return result;
  }

  /* ---------- ⑤ 二次核对预期值（独立重算，不与回填共用代码路径） ----------
   * expected = Map("bSheet|bProject" -> { end, begin })：直接/别名按规则查 A 源；人工项 = 补录值；
   * B 表模板中无对应项目行的规则排除在外（与回填的跳过逻辑各自独立实现）。
   */
  function expectedCells(f, config) {
    var B = config.bLayout;
    function bRowExists(bSheet, bProject) {
      var rows = config.bTemplateRows[bSheet];
      if (!rows) return false;
      for (var r = B.headerRow; r < rows.length; r++) { if (norm(rows[r][B.projectCol]) === bProject) return true; }
      return false;
    }
    var exp = new Map();
    (f.matched || []).forEach(function (m) {
      if (!bRowExists(m.rule.bSheet, m.rule.bProject)) return;
      exp.set(m.rule.bSheet + "|" + m.rule.bProject, { end: m.record.endVal, begin: m.record.beginVal, project: m.rule.bProject, sheet: m.rule.bSheet });
    });
    (f.manualItems || []).forEach(function (mi) {
      if (!bRowExists(mi.bSheet, mi.bProject)) return;
      var mv = parseVal(mi.value); // UI 输入为字符串，统一转数字；空/非法 → null（留空）
      exp.set(mi.bSheet + "|" + mi.bProject, { end: mv === null || isNaN(mv) ? null : mv, begin: null, project: mi.bProject, sheet: mi.bSheet, manual: true });
    });
    return exp;
  }

  /* ---------- ⑤ 二次核对：读回下载缓冲逐格比对 ---------- */
  function recheckFile(f, config, XLSX) {
    var B = config.bLayout;
    var rep = { cellChecked: 0, mismatches: [], rowCheck: null, totals: [], pass: false };
    var exp = expectedCells(f, config); // 独立重算
    var TOTAL_RE = /合计|小计|总计/; // 合计/小计行识别（仅用于汇总展示，口径见下方说明）
    (f.manualItems || []).forEach(function (mi) {
      if (manualValueInvalid(mi)) {
        rep.mismatches.push("人工项金额无效：" + mi.bSheet + "「" + mi.bProject + "」补录值「" + norm(mi.value) + "」不是有效数字，不能按空值通过。请修正或清空后重新确认。");
      }
    });

    var wb = XLSX.read(f.backfillBuf, { type: "array" });
    var dataSheets = wb.SheetNames.filter(function (n) { return n !== "说明"; });

    var checkedKeys = 0;
    dataSheets.forEach(function (sheetName) {
      var tplName = sheetName.replace(/^[^—]*—/, ""); // 合并下载时 sheet 名前缀为「公司名—」
      var base = config.bTemplateRows[tplName] ? tplName : sheetName;
      var back = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: "" });
      exp.forEach(function (e, key) {
        var parts = key.split("|");
        var bSheet = parts[0], bProject = parts.slice(1).join("|");
        if (bSheet !== base) return;
        var rowIdx = -1;
        for (var r = B.headerRow; r < back.length; r++) {
          if (norm(back[r][B.projectCol]) === bProject) { rowIdx = r; break; }
        }
        if (rowIdx === -1) {
          rep.mismatches.push("核对异常：B 表「" + bSheet + "」中找不到项目行「" + bProject + "」。");
          return;
        }
        var isTotalRow = TOTAL_RE.test(bProject);
        [[B.endCol, "end", config.bLayout.endHeader], [B.beginCol, "begin", config.bLayout.beginHeader]].forEach(function (pair) {
          rep.cellChecked++;
          var expectedV = e[pair[1]];
          var gotV = back[rowIdx][pair[0]];
          var gotN = typeof gotV === "number" ? gotV : parseVal(gotV);
          var expN = typeof expectedV === "number" ? expectedV : parseVal(expectedV);
          var same = (expectedV === null || expectedV === "") ? (gotV === "" || gotV === null || gotV === undefined)
            : (typeof expN === "number" && !isNaN(expN) && !isNaN(gotN) ? Math.abs(expN - gotN) < 1e-6 : norm(gotV) === norm(expectedV));
          if (!same) {
            rep.mismatches.push("单元格不一致：" + sheetName + "「" + bProject + "」" + pair[2] + "列预期「" + (expectedV === null ? "（空）" : expectedV) + "」实际「" + (gotV === "" ? "（空）" : gotV) + "」（行 " + (rowIdx + 1) + "）。");
          }
          if (isTotalRow) {
            // 合计行逐行比对结果同步进 totals（两边都存在、且映射表已收录才比对）
            rep.totals.push({ field: bSheet + "·" + bProject + "·" + pair[2], expected: expectedV, got: gotV, ok: same });
          }
        });
        checkedKeys++;
      });
    });
    if (checkedKeys < exp.size) {
      rep.mismatches.push("核对覆盖不足：预期 " + exp.size + " 个项目，仅核对了 " + checkedKeys + " 个（Sheet 缺失或名不匹配）。");
    }
    rep.rowCheck = { expected: exp.size, got: checkedKeys };

    /* 合计核对（口径修复）：不再对 B 表整列求和。旧逻辑 sumEndB 会把模板中未映射行的
     * 预置数值（合计/小计行以外的任何数字）一并计入，而 A 源口径（expectedCells）只有映射已收录项目 +
     * 人工项，两边口径不一致导致恒报「合计不一致」误报。现改为：仅对映射已收录的合计/小计行逐行
     * 读回比对（在上方逐格循环中完成，结果记入 rep.totals），此处只汇总不一致项。 */
    rep.totals.forEach(function (t) {
      if (!t.ok) rep.mismatches.push("合计行不一致：「" + t.field + "」预期「" + (t.expected === null || t.expected === "" ? "（空）" : t.expected) + "」实际「" + (t.got === "" || t.got === null || t.got === undefined ? "（空）" : t.got) + "」。");
    });

    rep.pass = rep.mismatches.length === 0;
    return rep;
  }

  /* ---------- 构建 B 表下载文件（含「说明」页，演示角标） ----------
   * files: [{ company, bRows }]; merged=true 时 sheet 名加公司前缀。
   */
  function buildBWorkbook(entries, config, XLSX, merged) {
    var wb = XLSX.utils.book_new();
    var noteAoA = [
      [config.demoNote],
      ["生成时间：" + new Date().toLocaleString("zh-CN")],
      ["映射配置：" + config.configVersion],
      ["来源 A 表与人工补录："],
      ...entries.map(function (e) {
        var manual = (e.manualItems || []).filter(function (mi) { return mi.value !== "" && mi.value !== undefined; });
        return ["  · " + (e.company || e.fileName || "") + "（人工项补录 " + manual.length + " 项" +
          (manual.length ? "：" + manual.map(function (mi) { return mi.bProject + "=" + mi.value; }).join("、") : "") + "）"];
      })
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(noteAoA), "说明");
    entries.forEach(function (e) {
      Object.keys(e.bRows).forEach(function (sheetName) {
        var outName = merged ? ((e.company || "公司") + "—" + sheetName) : sheetName;
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(e.bRows[sheetName]), outName.slice(0, 31));
      });
    });
    return new Uint8Array(XLSX.write(wb, { bookType: "xlsx", type: "array" }));
  }

  /* ---------- ⑦ 下载门禁：人工项确认与合法金额均纳入单文件/合并判定 ---------- */
  function fileDownloadGate(f) {
    if (!f || f.status !== "passed") return { ready: false, reason: "文件未通过筛选。" };
    var manual = f.manualItems || [];
    if (manual.some(manualValueInvalid)) return { ready: false, reason: "存在无效人工项金额，请修正或清空后重新核对。" };
    var lost = (f.skippedRules || []).some(function (s) { return s.loss; });
    if (lost) return { ready: false, reason: "存在无法搬运的非零金额项目，为避免数据丢失已阻止下载；请更新映射表或模板后重新校验。" };
    if (manual.some(function (mi) { return mi.missing; })) return { ready: false, reason: "存在无对应模板行的人工项，非法配置不能下载；请更新模板或映射表。" };
    if (!(f.checkReport && f.checkReport.pass)) return { ready: false, reason: "二次核对未通过，需先处理。" };
    // 软门禁：「已核对」「确认无误」为建议性标记，不再阻断下载。
    return { ready: true };
  }

  function mergeGate(files) {
    var passed = files.filter(function (f) { return f.status === "passed"; });
    if (!passed.length) return { ready: false, reason: "没有通过筛选的文件。" };
    var invalidManual = passed.filter(function (f) { return (f.manualItems || []).some(manualValueInvalid); });
    if (invalidManual.length) return { ready: false, reason: "有 " + invalidManual.length + " 份文件含无效人工项金额，请修正或清空后重新核对。" };
    var lost = passed.filter(function (f) { return (f.skippedRules || []).some(function (s) { return s.loss; }); });
    if (lost.length) {
      var items = [];
      lost.forEach(function (f) { f.skippedRules.forEach(function (s) { if (s.loss) items.push((f.fileName || f.name || "文件") + "「" + s.aProject + "」"); }); });
      return { ready: false, reason: "有 " + lost.length + " 份文件存在无法搬运的非零金额项目（" + items.slice(0, 3).join("、") + (items.length > 3 ? " 等" : "") + "），为避免数据丢失已阻止下载；请更新映射表或模板后重新校验。" };
    }
    var missingManual = passed.filter(function (f) { return (f.manualItems || []).some(function (mi) { return mi.missing; }); });
    if (missingManual.length) return { ready: false, reason: "有 " + missingManual.length + " 份文件的人工项在当前 B 模板中无对应行，非法配置不能下载；请更新模板或映射表。" };
    var failedCheck = passed.filter(function (f) { return !(f.checkReport && f.checkReport.pass); });
    if (failedCheck.length) return { ready: false, reason: "有 " + failedCheck.length + " 份文件二次核对未通过，需先处理。" };
    // 软门禁：人工项「已核对」与整文件「确认无误」为建议性标记，不再阻断合并下载。
    return { ready: true, files: passed };
  }

  return {
    colLetter: colLetter,
    norm: norm,
    parseVal: parseVal,
    manualValueInvalid: manualValueInvalid,
    setXLSX: setXLSX,
    buildConfigFromWorkbook: buildConfigFromWorkbook,
    buildIndex: buildIndex,
    parseA: parseA,
    validateFile: validateFile,
    backfill: backfill,
    expectedCells: expectedCells,
    recheckFile: recheckFile,
    buildBWorkbook: buildBWorkbook,
    fileDownloadGate: fileDownloadGate,
    mergeGate: mergeGate
  };
});
