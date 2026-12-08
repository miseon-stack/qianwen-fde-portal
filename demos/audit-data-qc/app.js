/*
 * 数据质控工作台（演示版）主逻辑
 * 9 步流程：①上传 → ②TB 内部模板（B 表，运行时可上传替换） → ③字段匹配校验 → ④区分筛选 → ⑤取数回填 → ⑥二次核对 → ⑦人工核对（含人工项补录） → ⑧下载；⑨为全程可视化。
 * 核心逻辑在 core.js（按字段映射表四类规则引擎：解析/校验/回填/核对/门禁）；本文件只做 UI 渲染与事件。
 * 全部在浏览器本地执行，无任何网络请求。
 */
(function () {
  "use strict";

  var CFG = window.DEMO_MAPPING_CONFIG;   // 当前生效配置（内置或运行时上传替换后的副本）
  var BASE_CFG = window.DEMO_MAPPING_CONFIG; // 内置演示配置
  var C = window.QCCore;

  /* ---------- 状态 ---------- */
  var state = {
    files: [],          // { id, name, company, rows, status, errors(四要素), warnings, headerRow, records, matched, manualItems, backfillResult, backfillBuf, checkReport, confirmed, downloaded }
    backfilled: false,
    downloadCount: 0,
    tplSource: { bTemplate: "内置演示" }, // 当前 B 表模板来源（② 面板展示：内置 / 已上传）
    tplResult: null     // 最近一次模板/映射表解析结果 { ok, name, kind, errors, warnings, info }
  };
  var nextId = 1;

  /* ---------- 展示层折叠状态（不改任何业务口径） ---------- */
  var FOLD_KEYS = ["flow", "validate", "filter", "backfill", "recheck", "confirm", "download"];
  var ui = {
    open: {},     // 面板折叠态：key = FOLD_KEYS，默认全部收起（只显示摘要）
    showAll: {}   // 表格/列表「查看全部 N 条」展开态：key = 表标识
  };
  var ROW_CAP = 5; // 表格/列表默认展示行数

  /* ---------- 工具 ---------- */
  function $(sel) { return document.querySelector(sel); }

  function fmtNum(n) {
    if (n === null || n === undefined || n === "") return "—";
    var v = typeof n === "number" ? n : C.parseVal(n);
    if (v === null || isNaN(v)) return "—";
    return Number(v).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function companyOf(name) {
    var parts = String(name).replace(/\.[^.]+$/, "").split("-");
    return parts.length > 1 ? parts[1] : parts[0];
  }

  /* ---------- 渲染 ---------- */
  function renderAll() {
    renderPipeline();
    renderFlowMatrix();
    renderTemplatePanel();
    renderUploadList();
    renderValidateList();
    renderFilter();
    renderBackfill();
    renderRecheck();
    renderConfirm();
    renderDownload();
    renderSummaries();
    applyFold();
  }

  /* 各阶段面板摘要：只写关键结论（数量/通过/拦截/状态），不改业务判定 */
  function renderSummaries() {
    var fs = state.files;
    var passed = fs.filter(function (f) { return f.status === "passed"; }).length;
    var failed = fs.filter(function (f) { return f.status === "failed"; }).length;
    var validated = fs.filter(function (f) { return f.status !== "pending"; }).length;
    var backfilled = fs.filter(function (f) { return f.backfillResult; }).length;
    var rechecked = fs.filter(function (f) { return f.checkReport; }).length;
    var confirmed = fs.filter(function (f) { return f.confirmed; }).length;
    var downloaded = fs.filter(function (f) { return f.downloaded; }).length;
    function set(id, txt) { var el = $(id); if (el) el.textContent = txt; }

    if (!fs.length) set("#sum-flow", "尚无文件。请先在「① A 表上传」中添加文件。");
    else set("#sum-flow", "共 " + fs.length + " 份：通过 " + passed + " · 拦截 " + failed + " · 已回填 " + backfilled + " · 已确认 " + confirmed + " · 已下载 " + downloaded);

    if (!fs.length) set("#sum-validate", "等待上传文件。");
    else if (!validated) set("#sum-validate", "解析中…（共 " + fs.length + " 份）");
    else set("#sum-validate", "已校验 " + validated + " 份：通过 " + passed + " · 失败 " + failed + (failed ? "（可展开查看定位明细）" : ""));

    set("#sum-filter", fs.length ? "进入正式流程 " + passed + " 份 · 已拦截 " + failed + " 份" : "尚无文件。");

    var done = fs.filter(function (f) { return f.backfillResult; });
    if (!done.length) set("#sum-backfill", "尚未回填。");
    else {
      var cells = 0, manual = 0;
      done.forEach(function (f) { cells += f.backfillResult.filledCells; manual += f.manualItems.length; });
      set("#sum-backfill", "已回填 " + done.length + " 份 · 写入单元格 " + cells + " · 人工项留空 " + manual + " 项");
    }

    var reps = fs.filter(function (f) { return f.checkReport; });
    if (!reps.length) set("#sum-recheck", "尚未核对。");
    else {
      var rpass = reps.filter(function (f) { return f.checkReport.pass; }).length;
      set("#sum-recheck", "已核对 " + reps.length + " 份：通过 " + rpass + " · 未通过 " + (reps.length - rpass));
    }
    /* ⑦⑧ 的摘要由 renderConfirm / renderDownload 写入（confirm-state / gate-hint） */
  }

  /* 折叠态应用：收起时只留面板头（标题 + 摘要 + 操作按钮） */
  function applyFold() {
    FOLD_KEYS.forEach(function (k) {
      var detail = $("#detail-" + k);
      var btn = $('[data-toggle="' + k + '"]');
      if (!detail || !btn) return;
      var open = !!ui.open[k];
      detail.hidden = !open;
      btn.textContent = open ? "收起" : "展开";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      $("#panel-" + k).classList.toggle("folded", !open);
    });
  }

  /* 表格/列表截断展示：默认前 ROW_CAP 行，点「查看全部 N 条」展开、可收起 */
  function showAllRow(key, total) {
    if (ui.showAll[key]) {
      return '<p class="showall-row"><button type="button" class="link-btn" data-expand="' + esc(key) + '">收起，仅显示前 ' + ROW_CAP + ' 条</button></p>';
    }
    return '<p class="showall-row"><button type="button" class="link-btn" data-expand="' + esc(key) + '">查看全部 ' + total + ' 条</button></p>';
  }

  function cappedList(key, items, renderItem) {
    if (!items.length) return "";
    if (items.length <= ROW_CAP) return "<ul>" + items.map(renderItem).join("") + "</ul>";
    var shown = ui.showAll[key] ? items : items.slice(0, ROW_CAP);
    return "<ul>" + shown.map(renderItem).join("") + "</ul>" + showAllRow(key, items.length);
  }

  function renderPipeline() {
    var fs = state.files;
    var uploaded = fs.length;
    var validated = fs.filter(function (f) { return f.status !== "pending"; }).length;
    var passed = fs.filter(function (f) { return f.status === "passed"; }).length;
    var backfilled = fs.filter(function (f) { return f.backfillResult; }).length;
    var rechecked = fs.filter(function (f) { return f.checkReport; }).length;
    var confirmed = fs.filter(function (f) { return f.confirmed; }).length;
    var downloaded = fs.filter(function (f) { return f.downloaded; }).length;

    function set(id, n) { $(id).textContent = n; }
    set("#cnt-upload", uploaded); set("#cnt-validated", validated);
    set("#cnt-filtered", passed); set("#cnt-backfilled", backfilled);
    set("#cnt-rechecked", rechecked); set("#cnt-confirmed", confirmed);
    set("#cnt-downloaded", downloaded);

    var nodes = { upload: uploaded > 0, validate: validated > 0, filter: validated > 0, backfill: backfilled > 0, recheck: rechecked > 0, confirm: confirmed > 0, download: downloaded > 0 };
    Object.keys(nodes).forEach(function (k) {
      var el = $('.pipe-node[data-stage="' + k + '"]');
      el.classList.toggle("active", nodes[k] && k !== "download");
      el.classList.toggle("done", nodes[k]);
    });
    var customTpl = state.tplSource.bTemplate !== "内置演示";
    var tplEl = $("#pipe-template");
    if (tplEl) {
      tplEl.classList.toggle("active", customTpl);
      tplEl.classList.toggle("done", customTpl);
    }
    $("#cnt-template").textContent = customTpl ? "已上传" : "内置";
    var anyFailed = fs.some(function (f) { return f.status === "failed"; });
    $('.pipe-node[data-stage="validate"]').classList.toggle("blocked", anyFailed);
    $('.pipe-node[data-stage="recheck"]').classList.toggle("blocked", rechecked > 0 && fs.some(function (f) { return f.checkReport && !f.checkReport.pass; }));
  }

  function renderFlowMatrix() {
    var box = $("#flow-matrix");
    if (!state.files.length) { box.innerHTML = '<p class="empty-hint">尚无文件。请先在「① A 表上传」中添加文件。</p>'; return; }
    var stages = ["①上传", "③校验", "④筛选", "⑤回填", "⑥二核", "⑦确认", "⑧下载"];
    var html = '<table class="sheet"><thead><tr><th>文件</th>' + stages.map(function (s) { return "<th>" + s + "</th>"; }).join("") + "</tr></thead><tbody>";
    var files = state.files.length > ROW_CAP && !ui.showAll.flow ? state.files.slice(0, ROW_CAP) : state.files;
    files.forEach(function (f) {
      html += "<tr><td>" + esc(f.name) + "</td>" + stageCells(f).map(function (c) {
        return '<td class="flow-cell ' + c[1] + '">' + c[0] + "</td>";
      }).join("") + "</tr>";
    });
    if (state.files.length > ROW_CAP) {
      html += '<tr><td class="showall-cell" colspan="' + (stages.length + 1) + '">' +
        (ui.showAll.flow
          ? '<button type="button" class="link-btn" data-expand="flow">收起，仅显示前 ' + ROW_CAP + " 份</button>"
          : '<button type="button" class="link-btn" data-expand="flow">查看全部 ' + state.files.length + " 份</button>") +
        "</td></tr>";
    }
    html += "</tbody></table>";
    box.innerHTML = html;
  }

  function stageCells(f) {
    var ok = '<span>✓</span>', no = '<span>✗</span>', dot = '<span>·</span>';
    var uploaded = ["✓", "ok"];
    var validated = f.status === "pending" ? [dot, "wait"] : (f.status === "passed" ? [ok, "ok"] : [no, "no"]);
    var backfill = f.backfillResult ? [ok, "ok"] : (f.status === "failed" ? [no, "no"] : [dot, "wait"]);
    var rechk = f.checkReport ? (f.checkReport.pass ? [ok, "ok"] : [no, "no"]) : (f.backfillResult ? [dot, "wait"] : [no, "no"]);
    var confirm = f.confirmed ? [ok, "ok"] : [dot, "wait"];
    var dl = f.downloaded ? [ok, "ok"] : [dot, "wait"];
    return [uploaded, validated, validated, backfill, rechk, confirm, dl];
  }

  function renderUploadList() {
    var box = $("#upload-list");
    if (!state.files.length) { box.innerHTML = ""; return; }
    box.innerHTML = "<p class='panel-note'>已添加 " + state.files.length + " 份文件。</p>";
  }

  /* ---------- ② 内部模板（B 表）上传/管理 ---------- */
  function renderTemplatePanel() {
    var custom = state.tplSource.bTemplate !== "内置演示";
    $("#tpl-source").innerHTML = "<span class='tag " + (custom ? "pass" : "wait") + "'>当前模板：" +
      (custom ? "已上传（" + esc(state.tplSource.bTemplate) + "）" : "内置") + "</span>";

    var box = $("#tpl-result");
    var r = state.tplResult;
    if (!r) { box.innerHTML = ""; return; }
    var html = "<div class='file-block " + (r.ok ? "passed" : "failed") + "' style='margin-top:8px'><div class='file-head'><span class='file-name'>" + esc(r.name) +
      "</span>" + (r.ok ? '<span class="tag pass">已生效</span>' : '<span class="tag fail">解析失败 · 未生效</span>') +
      '</div><div class="file-body">';
    if (r.ok && r.info && r.info.sheets && r.info.sheets.length) {
      html += "<p class='panel-note' style='margin:2px 0'>已嵌入 B 表模板 Sheet：" + esc(r.info.sheets.join("、")) + "。</p>";
    }
    if (r.warnings && r.warnings.length) {
      html += "<ul class='warnlist'>" + r.warnings.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>";
    }
    if (r.errors && r.errors.length) {
      html += "<ul class='errlist'>" + r.errors.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul>";
      html += "<p class='panel-note' style='margin:2px 0'>当前配置保持不变，可修正后重新上传。</p>";
    }
    html += "</div></div>";
    box.innerHTML = html;
  }

  /* 模板/映射表替换后：清空已上传 A 表与全部下游状态，全链路用新配置重跑 */
  function resetForConfigChange() {
    state.files = [];
    state.backfilled = false;
    state.downloadCount = 0;
    $("#download-log").textContent = "";
  }

  function applyTemplateWorkbook(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var r;
      try {
        var wb = window.XLSX.read(fr.result, { type: "array" });
        r = C.buildConfigFromWorkbook(CFG, wb, null, window.XLSX);
      } catch (err) {
        r = { ok: false, errors: ["文件解析失败：" + err.message + "。请确认为有效的 .xlsx 文件。"], warnings: [] };
      }
      r.name = file.name;
      if (r.ok) {
        CFG = r.config;
        state.tplSource.bTemplate = file.name;
        resetForConfigChange();
      }
      state.tplResult = r;
      renderAll();
    };
    fr.readAsArrayBuffer(file);
  }

  function fourTags(e) {
    return "<span class='tag fail'>文件 " + esc(e.file || "—") + "</span> " +
      "<span class='tag warn'>行 " + esc(e.row == null ? "—" : e.row) + "</span> " +
      "<span class='tag warn'>" + esc(e.col || "列 —") + "</span> " +
      "<span class='tag fail'>字段 " + esc(e.field || "—") + "</span>";
  }

  function renderValidateList() {
    var box = $("#validate-list");
    if (!state.files.length) { box.innerHTML = "<p class=\"empty-hint\">等待上传文件。</p>"; return; }
    var html = "";
    state.files.forEach(function (f) {
      var cls = f.status === "failed" ? "failed" : (f.status === "passed" ? "passed" : "");
      var tag = f.status === "pending" ? '<span class="tag wait">解析中…</span>' :
        (f.status === "passed" ? '<span class="tag pass">校验通过</span>' : '<span class="tag fail">校验失败 · 已停止</span>');
      html += '<div class="file-block ' + cls + '"><div class="file-head"><span class="file-name">' + esc(f.name) +
        "</span>" + tag +
        (f.headerRow >= 0 ? '<span class="file-meta">表头第 ' + (f.headerRow + 1) + " 行 · 匹配规则 " + f.matched.length + " 条 · 人工项 " + f.manualItems.length + " 项</span>" : "") +
        "</div><div class=\"file-body\">";
      if (f.errors.length) {
        html += "<details" + (f.status === "failed" ? " open" : "") + ' class="errbox"><summary>问题明细（' + f.errors.length +
          " 条）——四要素定位：文件名 / 行号 / 列名 / 字段名</summary><ul class=\"errlist\">" +
          f.errors.map(function (e) { return "<li>" + fourTags(e) + "<br>" + esc(e.msg) + "</li>"; }).join("") + "</ul></details>";
      }
      if (f.warnings.length) {
        html += "<ul class=\"warnlist\">" + f.warnings.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>";
      }
      if (f.skippedRules && f.skippedRules.length) {
        html += "<details class=\"errbox\"><summary>未搬运项目明细（" + f.skippedRules.length +
          " 条）——映射目标在当前 B 模板中缺失且同名兑底未命中</summary><ul class=\"warnlist\">" +
          f.skippedRules.map(function (sr) {
            return "<li>项目「" + esc(sr.aProject) + "」（" + esc(sr.area || "—") + "区域，第 " + esc(sr.row) + " 行）：目标「" +
              esc(sr.bSheet + "／" + sr.bProject) + "」不存在" +
              (sr.loss ? " —— <span style='color:var(--stamp-red)'>含非零金额，下载已被阻止</span>" : " —— 金额为零/空，仅提示") + "</li>";
          }).join("") + "</ul></details>";
      }
      if (f.status === "passed" && !f.errors.length && !f.warnings.length) {
        html += "<p class='panel-note' style='margin:0'>映射表比对通过：全部项目命中直接/别名规则，子项已跳过。</p>";
      }
      html += "</div></div>";
    });
    box.innerHTML = html;
  }

  function renderFilter() {
    var passList = $("#filter-pass-list"), blockList = $("#filter-blocked-list");
    var passed = state.files.filter(function (f) { return f.status === "passed"; });
    var blocked = state.files.filter(function (f) { return f.status === "failed"; });
    passList.innerHTML = passed.length ?
      cappedList("filter-pass", passed, function (f) { return "<li>" + esc(f.name) + "（匹配规则 " + f.matched.length + " 条）</li>"; }) :
      "<p class=\"empty-hint\">—</p>";
    blockList.innerHTML = blocked.length ?
      cappedList("filter-blocked", blocked, function (f) {
        return "<li>" + esc(f.name) + "<br><span style='font-size:12px;color:var(--stamp-red)'>" + esc(f.errors[0] ? f.errors[0].msg.slice(0, 70) + "…" : "") + "</span></li>";
      }) :
      "<p class=\"empty-hint\">—</p>";
  }

  function renderBackfill() {
    $("#btn-backfill").disabled = !(state.files.some(function (f) { return f.status === "passed"; }));
    var box = $("#backfill-list");
    var done = state.files.filter(function (f) { return f.backfillResult; });
    if (!done.length) { box.innerHTML = ""; return; }
    var html = "<p class='panel-note'>已回填 " + done.length + " 份文件的 B 表（直接/别名规则搬运；人工项留空；子项跳过；无对应模板行/Sheet 的规则跳过并在校验区提示）。</p>";
    done.forEach(function (f) {
      html += '<div class="file-block passed"><div class="file-head"><span class="file-name">' + esc(f.name) +
        '</span><span class="tag pass">回填完成</span><span class="file-meta">写入单元格 ' + f.backfillResult.filledCells +
        " · 人工项留空 " + f.manualItems.length + " 项</span></div><div class=\"file-body\">" +
        bPreviewTable(f) + "</div></div>";
    });
    box.innerHTML = html;
  }

  /* B 表预览：按模板 Sheet 结构展示 项目|注释|期末余额|年初余额，标注回填来源；默认只展示前 5 行 */
  function bPreviewTable(f) {
    var B = CFG.bLayout;
    var filledByProject = {};
    f.backfillResult.filled.forEach(function (x) { filledByProject[x.bSheet + "|" + x.bProject] = x; });
    var manualByProject = {};
    f.manualItems.forEach(function (mi) { manualByProject[mi.bSheet + "|" + mi.bProject] = mi; });

    var html = "";
    var sheetNames = Object.keys(f.backfillResult.bRows);
    sheetNames.forEach(function (sheetName, si) {
      if (sheetName === CFG.profitSheet) {
        html += "<p class='panel-note'>Sheet「" + esc(sheetName) + "」：第一阶段不搬运，原样保留。</p>";
        return;
      }
      var rows = f.backfillResult.bRows[sheetName];
      var idxs = [];
      for (var r = B.headerRow; r < rows.length; r++) {
        if (C.norm(rows[r][B.projectCol]) !== "") idxs.push(r);
      }
      var key = "backfill:" + f.id + ":" + si;
      var show = (idxs.length > ROW_CAP && !ui.showAll[key]) ? idxs.slice(0, ROW_CAP) : idxs;
      html += "<p class='panel-note' style='margin:6px 0 0'>Sheet「" + esc(sheetName) + "」</p>";
      html += '<table class="sheet"><thead><tr><th>项目</th><th>期末余额</th><th>年初余额</th><th>来源</th></tr></thead><tbody>';
      show.forEach(function (r) {
        var proj = rows[r][B.projectCol];
        var key2 = sheetName + "|" + C.norm(proj);
        var src = filledByProject[key2] ? (filledByProject[key2].mode === CFG.modes.alias ? "别名" : "直接") :
          (manualByProject[key2] ? "人工项·待补录" : "");
        html += "<tr><td>" + esc(proj) + "</td><td class='num'>" + fmtNum(rows[r][B.endCol]) + "</td><td class='num'>" +
          fmtNum(rows[r][B.beginCol]) + "</td><td>" + (src ? "<span class='tag " + (src === "人工项·待补录" ? "warn" : "pass") + "'>" + esc(src) + "</span>" : "") + "</td></tr>";
      });
      html += "</tbody></table>";
      if (idxs.length > ROW_CAP) html += showAllRow(key, idxs.length);
    });
    return html;
  }

  function renderRecheck() {
    $("#btn-recheck").disabled = !state.backfilled;
    var box = $("#recheck-list");
    var done = state.files.filter(function (f) { return f.checkReport; });
    if (!done.length) { box.innerHTML = ""; return; }
    var html = "";
    done.forEach(function (f) {
      var rep = f.checkReport;
      html += '<div class="file-block ' + (rep.pass ? "passed" : "failed") + '"><div class="file-head"><span class="file-name">' + esc(f.name) +
        (rep.pass ? '<span class="tag pass">二次核对通过</span>' : '<span class="tag fail">二次核对未通过</span>') +
        '</span><span class="file-meta">核对项目 ' + rep.rowCheck.expected + " · 比对单元格 " + rep.cellChecked + "</span></div><div class=\"file-body\">";
      html += "<p class='panel-note' style='margin:2px 0'>合计核对：" +
        rep.totals.map(function (t) { return esc(t.field) + " " + (t.ok ? "✓" : "✗"); }).join("、") + "</p>";
      if (!rep.pass) {
        html += '<ul class="errlist">' + rep.mismatches.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
      }
      html += "</div></div>";
    });
    box.innerHTML = html;
  }

  function renderConfirm() {
    var box = $("#confirm-list");
    var ready = state.files.filter(function (f) { return f.checkReport; });
    if (!ready.length) { box.innerHTML = "<p class=\"empty-hint\">等待二次核对完成。</p>"; $("#confirm-state").textContent = ""; return; }
    var html = "";
    ready.forEach(function (f) {
      html += '<div class="confirm-block"><div class="confirm-title"><label><input type="checkbox" data-confirm="' + f.id + '"' +
        (f.confirmed ? " checked" : "") + (f.checkReport.pass ? "" : " disabled") + ">确认无误</label>" +
        "<span style='font-size:13px'>" + esc(f.name) + "</span></div>";
      if (f.manualItems.length) {
        html += '<div class="manual-list"><p class="panel-note" style="margin:4px 0">人工项（映射表标记无 A 表来源，请补录或确认为空）：</p>';
        f.manualItems.forEach(function (mi, i) {
          mi.invalid = C.manualValueInvalid(mi);
          html += '<div class="confirm-row"><label style="min-width:150px">' + esc(mi.bProject) + '</label>' +
            '<input type="text" placeholder="补录值（可留空）" data-manual="' + f.id + ":" + i + '" value="' + esc(mi.value) + '"' +
            (mi.missing ? " disabled" : "") +
            (mi.invalid ? ' style="border-color:var(--stamp-red)" aria-invalid="true"' : ' aria-invalid="false"') + '>' +
            '<label><input type="checkbox" data-manual-ok="' + f.id + ":" + i + '"' + (mi.confirmed ? " checked" : "") + (mi.missing ? " disabled" : "") + '>已核对</label>' +
            (mi.missing ? '<span style="color:var(--stamp-red);font-size:12px">当前 B 模板中无对应行，不可补录；已停止下载。</span>' :
              (mi.invalid ? '<span style="color:var(--stamp-red);font-size:12px">金额无效，请修正或清空；当前已停止核对与下载。</span>' : "")) + '</div>';
        });
        html += "</div>";
      }
      html += "</div>";
    });
    box.innerHTML = html;

    box.querySelectorAll("input[data-confirm]").forEach(function (el) {
      el.addEventListener("change", function () {
        var f = state.files.find(function (x) { return String(x.id) === el.getAttribute("data-confirm"); });
        f.confirmed = el.checked;
        renderAll();
      });
    });
    box.querySelectorAll("input[data-manual]").forEach(function (el) {
      el.addEventListener("change", function () {
        var ids = el.getAttribute("data-manual").split(":");
        var f = state.files.find(function (x) { return String(x.id) === ids[0]; });
        var mi = f.manualItems[Number(ids[1])];
        mi.value = el.value.trim();
        mi.invalid = C.manualValueInvalid(mi);
        mi.confirmed = false;       // 值变更后必须重新确认该人工项
        f.confirmed = false;        // 人工项变更后撤销整文件确认
        rebuildAfterManual(f);      // 补录/非法值均重建并重新核对
        renderAll();
      });
    });
    box.querySelectorAll("input[data-manual-ok]").forEach(function (el) {
      el.addEventListener("change", function () {
        var ids = el.getAttribute("data-manual-ok").split(":");
        var f = state.files.find(function (x) { return String(x.id) === ids[0]; });
        var mi = f.manualItems[Number(ids[1])];
        mi.invalid = C.manualValueInvalid(mi);
        mi.confirmed = el.checked && !mi.invalid; // 非法值不允许确认
        f.confirmed = false;                     // 人工项确认变化后重新确认整文件
        renderAll();
      });
    });

    var gate = C.mergeGate(state.files);
    var st = $("#confirm-state");
    if (gate.ready) { st.textContent = "✓ 第三次人工核对完成，可进入第 ⑧ 步下载。"; st.className = "panel-summary confirm-state ok"; }
    else { st.textContent = gate.reason; st.className = "panel-summary confirm-state no"; }
  }

  /* 补录值变更后：重建回填缓冲并重新核对（人工项值参与核对） */
  function rebuildAfterManual(f) {
    if (!f.backfillResult) return;
    f.backfillResult = C.backfill(f, CFG);
    f.backfillBuf = C.buildBWorkbook([{ company: f.company, bRows: f.backfillResult.bRows, manualItems: f.manualItems }], CFG, window.XLSX, false);
    f.checkReport = C.recheckFile(f, CFG, window.XLSX);
  }

  function renderDownload() {
    var gate = C.mergeGate(state.files);
    $("#btn-download-all").disabled = !gate.ready;
    var hint = $("#gate-hint");
    hint.textContent = gate.ready ? "✓ 门禁已开启，可下载合并 B 表。" : gate.reason;
    hint.className = "panel-summary " + (gate.ready ? "ok" : "no");

    var single = $("#download-single");
    var singleReady = state.files.filter(function (f) { return C.fileDownloadGate(f).ready; });
    single.innerHTML = singleReady.length ?
      singleReady.map(function (f) { return '<button class="btn small" data-dl="' + f.id + '">下载「' + esc(f.company) + "」B 表</button>"; }).join(" ") : "";
    single.querySelectorAll("button[data-dl]").forEach(function (el) {
      el.addEventListener("click", function () {
        var f = state.files.find(function (x) { return String(x.id) === el.getAttribute("data-dl"); });
        if (!C.fileDownloadGate(f).ready) { renderAll(); return; }
        doDownload([f], f.company + "_B表_试算平衡表_演示数据.xlsx", false);
      });
    });
  }

  function doDownload(files, fileName, merged) {
    var entries = files.map(function (f) {
      return { company: f.company, fileName: f.name, bRows: f.backfillResult.bRows, manualItems: f.manualItems };
    });
    var buf = C.buildBWorkbook(entries, CFG, window.XLSX, merged);
    var blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = fileName;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    files.forEach(function (f) { f.downloaded = true; });
    state.downloadCount++;
    $("#download-log").textContent = "已生成并下载「" + fileName + "」（" + (buf.length / 1024).toFixed(1) + " KB），含「说明」页 + " +
      files.map(function (f) { return f.company; }).join("、") + " 的 B 表（利润 Sheet 原样保留）。文件为演示数据·脱敏。";
    renderAll();
  }

  /* ---------- 展示层交互：面板折叠 + 表格「查看全部」（事件委托，重渲染不丢失） ---------- */
  document.addEventListener("click", function (e) {
    var tgl = e.target.closest("[data-toggle]");
    if (tgl) {
      var k = tgl.getAttribute("data-toggle");
      ui.open[k] = !ui.open[k];
      applyFold();
      return;
    }
    var exp = e.target.closest("[data-expand]");
    if (exp) {
      var k2 = exp.getAttribute("data-expand");
      ui.showAll[k2] = !ui.showAll[k2];
      renderAll();
    }
  });

  /* ---------- 事件 ---------- */
  $("#tpl-b-input").addEventListener("change", function (e) { if (e.target.files[0]) applyTemplateWorkbook(e.target.files[0]); e.target.value = ""; });

  $("#dropzone").addEventListener("click", function () { $("#file-input").click(); });
  $("#dropzone").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#file-input").click(); } });
  $("#file-input").addEventListener("change", function (e) { addFiles(Array.prototype.slice.call(e.target.files)); e.target.value = ""; });

  var dz = $("#dropzone");
  ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("dragover"); }); });
  ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("dragover"); }); });
  dz.addEventListener("drop", function (e) { addFiles(Array.prototype.slice.call(e.dataTransfer.files)); });

  function addFiles(fileList) {
    var pending = fileList.length;
    fileList.forEach(function (file) {
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var X = window.XLSX;
          var wb = X.read(fr.result, { type: "array" });
          var rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
          var v = C.validateFile(rows, file.name, CFG);
          state.files.push({
            id: nextId++, name: file.name, company: companyOf(file.name),
            rows: rows, status: v.status, errors: v.errors, warnings: v.warnings,
            headerRow: v.headerRow, records: v.records, matched: v.matched,
            manualItems: v.manualItems, missingSources: v.missingSources, skippedRules: v.skippedRules
          });
        } catch (err) {
          state.files.push({
            id: nextId++, name: file.name, company: companyOf(file.name), status: "failed",
            errors: [{ file: file.name, row: null, col: null, field: "文件", msg: "文件解析失败：" + err.message + "。请确认为有效的 .xlsx / .xls / .csv 文件。" }],
            warnings: [], headerRow: -1, records: [], matched: [], manualItems: [], skippedRules: []
          });
        }
        if (--pending === 0) renderAll();
      };
      fr.readAsArrayBuffer(file);
    });
  }

  $("#btn-backfill").addEventListener("click", function () {
    state.files.filter(function (f) { return f.status === "passed"; }).forEach(function (f) {
      f.backfillResult = C.backfill(f, CFG);
      f.backfillBuf = C.buildBWorkbook([{ company: f.company, bRows: f.backfillResult.bRows, manualItems: f.manualItems }], CFG, window.XLSX, false);
    });
    state.backfilled = true;
    renderAll();
  });

  $("#btn-recheck").addEventListener("click", function () {
    state.files.filter(function (f) { return f.backfillResult; }).forEach(function (f) {
      f.checkReport = C.recheckFile(f, CFG, window.XLSX);
      if (!f.checkReport.pass) f.confirmed = false;
    });
    renderAll();
  });

  $("#btn-download-all").addEventListener("click", function () {
    var gate = C.mergeGate(state.files);
    if (!gate.ready) return;
    doDownload(gate.files, "B表_试算平衡表_合并_演示数据.xlsx", true);
  });

  renderAll();
})();
