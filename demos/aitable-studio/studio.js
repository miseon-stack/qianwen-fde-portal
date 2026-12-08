(function () {
  "use strict";

  var BASE_SCENARIOS = window.AITABLE_SCENARIOS || [];
  var state = {
    scenarios: JSON.parse(JSON.stringify(BASE_SCENARIOS)),
    sceneId: "priority-kanban",
    tableIdx: 0,
    view: "grid",
    search: "",
    filterVal: "",
    flashIds: {}
  };

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function showToast(msg) {
    var t = $("studio-toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function getScene() {
    return state.scenarios.find(function (s) { return s.id === state.sceneId; }) || state.scenarios[0];
  }

  function getTable() {
    var sc = getScene();
    return sc.tables[state.tableIdx] || sc.tables[0];
  }

  function addDays(dateStr, offset) {
    var d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return dateStr;
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  }

  // 特殊业务联动逻辑
  function syncBusinessRules(scene) {
    if (scene.id === "apparel-warroom") {
      var cpTable = scene.tables[0];
      var taskTable = scene.tables[1];
      var mainCp = cpTable.rows[0];
      if (mainCp && mainCp.burst_date) {
        taskTable.rows.forEach(function (r) {
          r.start_date = addDays(mainCp.burst_date, r.offsetStart || 0);
          r.end_date = addDays(mainCp.burst_date, r.offsetEnd || 0);
          state.flashIds[r.id] = true;
        });
      }
    } else if (scene.id === "sales-crm") {
      var custTable = scene.tables[0];
      var oppTable = scene.tables[1];
      custTable.rows.forEach(function (c) {
        var matched = oppTable.rows.filter(function (o) { return o.customer === c.customer; });
        if (matched.length) {
          c.amount = matched.reduce(function (sum, o) { return sum + (Number(o.amount) || 0); }, 0);
          if (matched.some(function (o) { return o.status === "赢单"; })) c.stage = "已赢单";
          else if (matched.some(function (o) { return o.status === "商务谈判" || o.status === "方案演示"; })) c.stage = "方案报价";
          else c.stage = "线索跟进";
          state.flashIds[c.id] = true;
        }
      });
    }
  }

  function generateAiText(sceneId, row) {
    if (sceneId === "req-bug") {
      return "建议拆分为「核心主链路 + 异常兜底」两阶段交付，优先在当前迭代完成" + (row.line || "基础") + "联调。";
    }
    if (sceneId === "overseas-kol") {
      var fans = Number(row.fans) || 0;
      if (fans >= 80) return "S+ 头部达人（建议专场坑位 + 保底佣金谈判）";
      if (fans >= 30) return "S 腰部核心（适合高佣带货与多品测评）";
      return "A 潜力达人（建议免费寄样置换曝光）";
    }
    if (sceneId === "tech-issue") {
      return "已完成根因定位与小范围验证，当前服务运行平稳，建议业务侧按标准手册复核确认。";
    }
    if (sceneId === "patrol-ai") {
      return "【" + (row.risk || "中风险") + "】建议立即设立现场警示标识，责任人 24 小时内完成整改并拍照验收。";
    }
    if (sceneId === "sales-crm") {
      return "客户关注" + (row.industry || "行业") + "落地周期与数据安全，建议下周安排标准沙盘演示。";
    }
    return "已完成智能分析并生成标准处理建议。";
  }

  function runAiForRow(rowId) {
    var sc = getScene();
    var tbl = getTable();
    var aiField = tbl.fields.find(function (f) { return f.type === "ai"; });
    var row = tbl.rows.find(function (r) { return r.id === rowId; });
    if (!aiField || !row) return;
    row[aiField.key] = generateAiText(sc.id, row);
    state.flashIds[row.id] = true;
    renderStage();
    showToast("AI 字段已完成计算并回填");
  }

  function pillClass(val) {
    var v = String(val || "");
    if (/P0|致命|高风险|已赢单|赢单|已解决|已通过|已上线|已完成/.test(v)) return "pill-green";
    if (/P1|严重|中风险|进行中|研发中|测试中|待验收|方案报价|商务谈判/.test(v)) return "pill-blue";
    if (/P2|待整改|待定位|分析中|待评审|寄样评测|资源锁定/.test(v)) return "pill-amber";
    return "pill-gray";
  }

  function renderSidebar() {
    var list = $("scene-list");
    list.innerHTML = state.scenarios.map(function (sc) {
      var active = sc.id === state.sceneId ? " active" : "";
      return (
        '<button type="button" class="scene-item' + active + '" data-scene="' + esc(sc.id) + '">' +
          '<div class="scene-item-top">' +
            '<span class="scene-item-name">' + esc(sc.title) + '</span>' +
            '<span class="scene-item-domain">' + esc(sc.domain) + '</span>' +
          '</div>' +
          '<div class="scene-item-meta">' + esc(sc.code) + ' · ' + esc(sc.deliveryTime) + '</div>' +
        '</button>'
      );
    }).join("");
  }

  function renderHeader() {
    var sc = getScene();
    $("scene-title").textContent = sc.title;
    $("scene-spec-badge").textContent = sc.specBadge;
    $("guide-tip-text").textContent = sc.guideTip;
    var qBtn = $("btn-quick-demo");
    if (qBtn) qBtn.querySelector("span").textContent = sc.quickDemoLabel || "一键演示核心联动";

    // 子表 tabs
    var tTabs = $("table-tabs");
    tTabs.innerHTML = sc.tables.map(function (t, idx) {
      var active = idx === state.tableIdx ? " active" : "";
      return '<button type="button" class="table-tab' + active + '" data-tidx="' + idx + '">' +
        esc(t.name) + ' <span class="tab-count">' + t.rows.length + '</span></button>';
    }).join("");

    // 视图 tabs
    document.querySelectorAll(".view-tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-view") === state.view);
    });

    // 工具栏筛选 & AI 按钮
    var tbl = getTable();
    var hasAi = tbl.fields.some(function (f) { return f.type === "ai"; });
    $("btn-run-all-ai").hidden = !hasAi;

    var fSel = $("grid-filter-select");
    var kField = tbl.fields.find(function (f) { return f.key === tbl.kanbanField; });
    var opts = (kField && kField.options) || tbl.kanbanOrder || [];
    fSel.innerHTML = '<option value="">全部' + (kField ? kField.label : "分组") + '</option>' +
      opts.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join("");
    fSel.value = state.filterVal;
  }

  function getFilteredRows(tbl) {
    return tbl.rows.filter(function (r) {
      if (state.filterVal && String(r[tbl.kanbanField] || "") !== state.filterVal) return false;
      if (state.search) {
        var q = state.search.toLowerCase();
        var hit = tbl.fields.some(function (f) {
          return String(r[f.key] || "").toLowerCase().indexOf(q) !== -1;
        });
        if (!hit) return false;
      }
      return true;
    });
  }

  function renderGrid(tbl) {
    var rows = getFilteredRows(tbl);
    var head = tbl.fields.map(function (f) {
      var tag = f.type === "ai" ? '<span class="th-tag">AI</span>' :
                f.type === "formula" ? '<span class="th-tag">公式</span>' :
                f.type === "lookup" ? '<span class="th-tag">引用</span>' : "";
      return '<th><span class="th-inner">' + esc(f.label) + tag + '</span></th>';
    }).join("");

    var body = rows.map(function (r) {
      var cls = state.flashIds[r.id] ? ' class="cell-flash"' : "";
      var tds = tbl.fields.map(function (f) {
        var val = r[f.key];
        if (f.type === "select") {
          var opts = (f.options || []).map(function (o) {
            return '<option value="' + esc(o) + '"' + (o === val ? " selected" : "") + '>' + esc(o) + '</option>';
          }).join("");
          return '<td><select class="cell-select" data-rid="' + esc(r.id) + '" data-key="' + esc(f.key) + '">' + opts + '</select></td>';
        }
        if (f.type === "date") {
          return '<td><input type="date" class="cell-input" data-rid="' + esc(r.id) + '" data-key="' + esc(f.key) + '" value="' + esc(val || "") + '" /></td>';
        }
        if (f.type === "number") {
          return '<td><input type="number" class="cell-input" style="width:92px" data-rid="' + esc(r.id) + '" data-key="' + esc(f.key) + '" value="' + esc(val == null ? 0 : val) + '" /></td>';
        }
        if (f.type === "ai") {
          var txt = val ? '<span class="ai-text">' + esc(val) + '</span>' : '<span class="ai-text" style="opacity:.6">待生成…</span>';
          return '<td><div class="ai-cell">' + txt + '<button type="button" class="ai-btn" data-ai-rid="' + esc(r.id) + '">AI 生成</button></div></td>';
        }
        if (f.type === "formula" || f.type === "lookup") {
          return '<td><span class="pill ' + pillClass(val) + '">' + esc(val || "—") + '</span></td>';
        }
        return '<td><strong>' + esc(val) + '</strong></td>';
      }).join("");
      return "<tr" + cls + ">" + tds + "</tr>";
    }).join("");

    if (!rows.length) {
      body = '<tr><td colspan="' + tbl.fields.length + '" style="text-align:center;padding:28px;color:var(--text-muted)">暂无匹配记录</td></tr>';
    }

    return '<div class="grid-card"><div class="grid-scroll"><table class="data-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div></div>';
  }

  function renderKanban(tbl) {
    var kKey = tbl.kanbanField;
    var groups = tbl.kanbanOrder || [];
    var primaryField = tbl.fields[0];

    var cols = groups.map(function (g, gIdx) {
      var cards = tbl.rows.filter(function (r) { return String(r[kKey] || "") === g; });
      var cardsHtml = cards.map(function (r) {
        var meta = tbl.fields.slice(1, 4).filter(function (f) { return f.key !== kKey; }).map(function (f) {
          return '<span>' + esc(f.label) + ': ' + esc(r[f.key] || "—") + '</span>';
        }).join("");
        var prevBtn = gIdx > 0 ? '<button type="button" class="k-move-btn" data-move-rid="' + esc(r.id) + '" data-target="' + esc(groups[gIdx - 1]) + '">← ' + esc(groups[gIdx - 1]) + '</button>' : "";
        var nextBtn = gIdx < groups.length - 1 ? '<button type="button" class="k-move-btn" data-move-rid="' + esc(r.id) + '" data-target="' + esc(groups[gIdx + 1]) + '">' + esc(groups[gIdx + 1]) + ' →</button>' : "";
        return (
          '<div class="kanban-card">' +
            '<div class="kanban-card-title">' + esc(r[primaryField.key]) + '</div>' +
            '<div class="kanban-card-meta">' + meta + '</div>' +
            '<div class="kanban-card-actions">' + prevBtn + nextBtn + '</div>' +
          '</div>'
        );
      }).join("");

      return (
        '<div class="kanban-col">' +
          '<div class="kanban-col-head">' +
            '<span class="kanban-col-title">' + esc(g) + '</span>' +
            '<span class="kanban-col-count">' + cards.length + '</span>' +
          '</div>' +
          '<div class="kanban-cards">' + (cardsHtml || '<div style="font-size:12px;color:var(--text-muted);padding:12px 4px;">暂无卡片</div>') + '</div>' +
        '</div>'
      );
    }).join("");

    return '<div class="kanban-board">' + cols + '</div>';
  }

  function renderForm(tbl) {
    var editableFields = tbl.fields.filter(function (f) { return f.type !== "formula" && f.type !== "lookup" && f.type !== "ai"; });
    var inputs = editableFields.map(function (f, i) {
      var full = i === 0 ? " full" : "";
      if (f.type === "select") {
        var opts = (f.options || []).map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join("");
        return '<div class="form-field' + full + '"><label>' + esc(f.label) + '</label><select name="' + esc(f.key) + '">' + opts + '</select></div>';
      }
      var itype = f.type === "number" ? "number" : f.type === "date" ? "date" : "text";
      var defVal = f.type === "date" ? "2026-12-25" : f.type === "number" ? "50" : "";
      return '<div class="form-field' + full + '"><label>' + esc(f.label) + '</label><input type="' + itype + '" name="' + esc(f.key) + '" value="' + esc(defVal) + '" placeholder="请输入' + esc(f.label) + '" required /></div>';
    }).join("");

    return (
      '<form class="form-card" id="record-create-form">' +
        '<div class="form-card-head">' +
          '<h2>新增「' + esc(tbl.name) + '」记录</h2>' +
          '<button type="button" class="btn btn-sm btn-ghost" id="btn-fill-sample">填入示例数据</button>' +
        '</div>' +
        '<div class="form-grid">' + inputs + '</div>' +
        '<div class="form-actions">' +
          '<button type="button" class="btn btn-ghost" id="btn-cancel-form">返回数据表</button>' +
          '<button type="submit" class="btn btn-primary">提交并同步看板与仪表盘</button>' +
        '</div>' +
      '</form>'
    );
  }

  function renderDashboard(tbl) {
    var total = tbl.rows.length;
    var kKey = tbl.kanbanField;
    var groups = tbl.kanbanOrder || [];
    var counts = groups.map(function (g) {
      return {
        label: g,
        count: tbl.rows.filter(function (r) { return String(r[kKey] || "") === g; }).length
      };
    });
    var numField = tbl.fields.find(function (f) { return f.type === "number"; });
    var sumVal = numField ? tbl.rows.reduce(function (acc, r) { return acc + (Number(r[numField.key]) || 0); }, 0) : null;
    var firstCount = counts[0] ? counts[0].count : 0;
    var lastCount = counts[counts.length - 1] ? counts[counts.length - 1].count : 0;

    var kpis =
      '<div class="dash-kpis">' +
        '<div class="kpi-card"><div class="kpi-label">当前表总记录数</div><div class="kpi-value">' + total + '</div><div class="kpi-sub">实时聚合</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">' + esc(groups[0] || "首项") + '数量</div><div class="kpi-value">' + firstCount + '</div><div class="kpi-sub">占比 ' + (total ? Math.round(firstCount / total * 100) : 0) + '%</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">' + esc(groups[groups.length - 1] || "末项") + '数量</div><div class="kpi-value">' + lastCount + '</div><div class="kpi-sub">闭环率 ' + (total ? Math.round(lastCount / total * 100) : 0) + '%</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">' + (numField ? esc(numField.label) + "合计" : "字段规模") + '</div><div class="kpi-value">' + (sumVal !== null ? sumVal : tbl.fields.length) + '</div><div class="kpi-sub">' + (numField ? "自动汇总" : "标准化字段") + '</div></div>' +
      '</div>';

    var bars = counts.map(function (c) {
      var pct = total ? Math.round(c.count / total * 100) : 0;
      return (
        '<div class="bar-row">' +
          '<div class="bar-meta"><span>' + esc(c.label) + '</span><span>' + c.count + ' 条 (' + pct + '%)</span></div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '</div>'
      );
    }).join("");

    var charts =
      '<div class="dash-charts">' +
        '<div class="chart-card"><h3>按「' + esc((tbl.fields.find(function (f) { return f.key === kKey; }) || {}).label || "分组") + '」分布</h3><div class="bar-list">' + bars + '</div></div>' +
        '<div class="chart-card"><h3>系统健康度与联动状态</h3>' +
          '<p style="font-size:13px;color:var(--text-sub);margin:0 0 10px;">当前仪表盘完全基于内存中的多维表记录实时计算。你在表格或看板修改任意字段，此处指标会同步重算。</p>' +
          '<div class="bar-list">' +
            '<div class="bar-row"><div class="bar-meta"><span>多视图同源一致性</span><span>100%</span></div><div class="bar-track"><div class="bar-fill" style="width:100%;background:var(--success)"></div></div></div>' +
            '<div class="bar-row"><div class="bar-meta"><span>数据脱敏合规状态</span><span>已脱敏</span></div><div class="bar-track"><div class="bar-fill" style="width:100%;background:var(--primary)"></div></div></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    return kpis + charts;
  }

  function renderStage() {
    var tbl = getTable();
    var stage = $("view-stage");
    $("toolbar-row").style.display = state.view === "form" ? "none" : "flex";

    if (state.view === "grid") stage.innerHTML = renderGrid(tbl);
    else if (state.view === "kanban") stage.innerHTML = renderKanban(tbl);
    else if (state.view === "form") stage.innerHTML = renderForm(tbl);
    else stage.innerHTML = renderDashboard(tbl);

    state.flashIds = {};
  }

  function renderSpecDrawer() {
    var sc = getScene();
    var pts = (sc.customPoints || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
    $("spec-drawer-body").innerHTML =
      '<div class="spec-block"><h4>适用角色</h4><p>' + esc(sc.roles) + '</p></div>' +
      '<div class="spec-block"><h4>解决的业务痛点</h4><p>' + esc(sc.painPoint) + '</p></div>' +
      '<div class="spec-block"><h4>钉钉实测结构规格</h4><p>' + esc(sc.specBadge) + ' · ' + esc(sc.deliveryTime) + '</p></div>' +
      '<div class="spec-block"><h4>客户定制开发扩展点</h4><ul>' + pts + '</ul></div>';
  }

  function renderAll() {
    renderSidebar();
    renderHeader();
    renderStage();
    renderSpecDrawer();
  }

  // 事件委托
  $("scene-list").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-scene]");
    if (!btn) return;
    state.sceneId = btn.getAttribute("data-scene");
    state.tableIdx = 0;
    state.view = "grid";
    state.search = "";
    state.filterVal = "";
    $("grid-search").value = "";
    renderAll();
  });

  $("table-tabs").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tidx]");
    if (!btn) return;
    state.tableIdx = Number(btn.getAttribute("data-tidx")) || 0;
    state.filterVal = "";
    renderHeader();
    renderStage();
  });

  $("view-tabs").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-view]");
    if (!btn) return;
    state.view = btn.getAttribute("data-view");
    renderHeader();
    renderStage();
  });

  $("grid-search").addEventListener("input", function (e) {
    state.search = e.target.value.trim();
    renderStage();
  });

  $("grid-filter-select").addEventListener("change", function (e) {
    state.filterVal = e.target.value;
    renderStage();
  });

  $("btn-goto-form").addEventListener("click", function () {
    state.view = "form";
    renderHeader();
    renderStage();
  });

  $("btn-run-all-ai").addEventListener("click", function () {
    var sc = getScene();
    var tbl = getTable();
    var aiField = tbl.fields.find(function (f) { return f.type === "ai"; });
    if (!aiField) return;
    tbl.rows.forEach(function (r) {
      r[aiField.key] = generateAiText(sc.id, r);
      state.flashIds[r.id] = true;
    });
    renderStage();
    showToast("已批量运行本表全部 AI 字段");
  });

  $("view-stage").addEventListener("change", function (e) {
    var el = e.target;
    var rid = el.getAttribute("data-rid");
    var key = el.getAttribute("data-key");
    if (!rid || !key) return;
    var tbl = getTable();
    var row = tbl.rows.find(function (r) { return r.id === rid; });
    if (!row) return;
    row[key] = el.type === "number" ? Number(el.value) : el.value;
    state.flashIds[row.id] = true;
    syncBusinessRules(getScene());
    renderStage();
    showToast("已更新「" + key + "」，关联看板与仪表盘已同步");
  });

  $("view-stage").addEventListener("click", function (e) {
    var aiBtn = e.target.closest("[data-ai-rid]");
    if (aiBtn) {
      runAiForRow(aiBtn.getAttribute("data-ai-rid"));
      return;
    }
    var moveBtn = e.target.closest("[data-move-rid]");
    if (moveBtn) {
      var tbl = getTable();
      var row = tbl.rows.find(function (r) { return r.id === moveBtn.getAttribute("data-move-rid"); });
      if (row) {
        row[tbl.kanbanField] = moveBtn.getAttribute("data-target");
        syncBusinessRules(getScene());
        renderStage();
        showToast("卡片已流转至「" + row[tbl.kanbanField] + "」");
      }
      return;
    }
    if (e.target.id === "btn-cancel-form") {
      state.view = "grid";
      renderHeader();
      renderStage();
      return;
    }
    if (e.target.id === "btn-fill-sample") {
      var form = $("record-create-form");
      if (!form) return;
      var firstText = form.querySelector('input[type="text"]');
      if (firstText) firstText.value = "新客户试点需求评估（演示录入）";
      showToast("已填入示例数据，点击提交即可查看联动");
    }
  });

  $("view-stage").addEventListener("submit", function (e) {
    if (e.target.id !== "record-create-form") return;
    e.preventDefault();
    var sc = getScene();
    var tbl = getTable();
    var fd = new FormData(e.target);
    var newRow = { id: "new_" + Date.now() };
    tbl.fields.forEach(function (f) {
      if (f.type === "formula") {
        newRow[f.key] = f.key === "code" ? "ISS-2026-00" + (tbl.rows.length + 1) : "自动计算";
      } else if (f.type === "ai") {
        newRow[f.key] = "";
      } else {
        var v = fd.get(f.key);
        newRow[f.key] = f.type === "number" ? Number(v || 0) : (v || "");
      }
    });
    tbl.rows.unshift(newRow);
    state.flashIds[newRow.id] = true;
    syncBusinessRules(sc);
    state.view = "grid";
    renderHeader();
    renderStage();
    showToast("新记录已写入「" + tbl.name + "」，仪表盘计数 +1");
  });

  $("btn-quick-demo").addEventListener("click", function () {
    var sc = getScene();
    if (sc.id === "priority-kanban") {
      sc.tables[0].rows[0].priority = "P0";
      state.flashIds[sc.tables[0].rows[0].id] = true;
      state.view = "kanban";
      renderHeader();
      renderStage();
      showToast("已将首条需求调为 P0，看板卡片已自动换列");
    } else if (sc.id === "apparel-warroom") {
      sc.tables[0].rows[0].burst_date = "2026-12-28";
      syncBusinessRules(sc);
      state.tableIdx = 1;
      state.view = "grid";
      renderHeader();
      renderStage();
      showToast("大促爆发日已改至 12-28，阶段任务日期已由公式全表重排");
    } else if (sc.id === "sales-crm") {
      sc.tables[1].rows[0].status = "赢单";
      syncBusinessRules(sc);
      state.tableIdx = 0;
      state.view = "grid";
      renderHeader();
      renderStage();
      showToast("商机已改为赢单，客户主表阶段已跨表联动为「已赢单」");
    } else {
      var tbl = getTable();
      var aiField = tbl.fields.find(function (f) { return f.type === "ai"; });
      if (aiField) {
        tbl.rows.forEach(function (r) {
          r[aiField.key] = generateAiText(sc.id, r);
          state.flashIds[r.id] = true;
        });
        state.view = "grid";
        renderHeader();
        renderStage();
        showToast("已触发本表 AI 字段实时生成");
      } else {
        state.view = "dashboard";
        renderHeader();
        renderStage();
        showToast("已切换至实时统计仪表盘");
      }
    }
  });

  $("btn-reset-scene").addEventListener("click", function () {
    var fresh = BASE_SCENARIOS.find(function (s) { return s.id === state.sceneId; });
    var idx = state.scenarios.findIndex(function (s) { return s.id === state.sceneId; });
    if (fresh && idx !== -1) {
      state.scenarios[idx] = JSON.parse(JSON.stringify(fresh));
      state.tableIdx = 0;
      state.filterVal = "";
      state.search = "";
      $("grid-search").value = "";
      renderAll();
      showToast("当前业务系统演示数据已重置");
    }
  });

  $("btn-toggle-sidebar").addEventListener("click", function () {
    $("studio-sidebar").classList.toggle("collapsed");
  });
  $("btn-toggle-spec").addEventListener("click", function () {
    $("spec-drawer").classList.toggle("closed");
  });
  $("btn-close-spec").addEventListener("click", function () {
    $("spec-drawer").classList.add("closed");
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
  }

  $("btn-theme-toggle").addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(cur);
  });

  window.addEventListener("message", function (e) {
    if (e.data && e.data.type === "set-theme") {
      applyTheme(e.data.theme);
    }
  });

  // 初始化 URL 参数（兼容单文件 srcdoc 注入的 __DEMO_PARAMS__）
  var embeddedParams = window.__DEMO_PARAMS__ || {};
  var params = new URLSearchParams(window.location.search);
  var reqScene = embeddedParams.scene || params.get("scene");
  var reqTheme = embeddedParams.theme || params.get("theme");
  if (reqScene && state.scenarios.some(function (s) { return s.id === reqScene; })) {
    state.sceneId = reqScene;
  }
  if (reqTheme === "dark" || reqTheme === "light") {
    applyTheme(reqTheme);
  } else {
    applyTheme("dark");
  }
  if (window.self === window.top) {
    var bb = $("standalone-back-bar");
    if (bb) bb.hidden = false;
  }

  renderAll();
})();
