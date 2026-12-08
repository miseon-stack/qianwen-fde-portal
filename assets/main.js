(function () {
  "use strict";

  var CATALOG = window.AITABLE_CATALOG || [];
  var state = {
    theme: localStorage.getItem("fde_portal_theme") || "dark",
    domain: "全部",
    query: ""
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function showToast(msg) {
    var t = $("site-toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { t.hidden = true; }, 2400);
  }

  // 1. 双主题切换
  function applyTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("fde_portal_theme", state.theme);
    var lbl = $("theme-label");
    if (lbl) lbl.textContent = state.theme === "dark" ? "浅色模式" : "深色模式";
    var iframe = $("demo-modal-iframe");
    if (iframe && iframe.contentWindow) {
      try { iframe.contentWindow.postMessage({ type: "set-theme", theme: state.theme }, "*"); } catch (e) {}
    }
  }
  applyTheme(state.theme);

  $("theme-toggle").addEventListener("click", function () {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  // 2. Hero 三级门禁沙盘交互
  var PIPELINE_DATA = [
    {
      title: "01 非标业务源输入 · 先收敛格式再谈自动化",
      tag: "源头治理",
      desc: "不盲目承诺“任意非标文件全自动识别”。在一期先锁定高频、固定结构的核心输入源（如标准财务报表、历史标书、巡检表单），确保输入口径一致。",
      gate: "缺少关键四要素直接拦截提示，不带病进入下游。"
    },
    {
      title: "02 企业沙箱隔离推理 · 数据不出边界",
      tag: "安全底座",
      desc: "支持私有化本地部署与专属租户隔离双口径，业务数据在企业沙箱内完成脱敏解析与大模型推理，不回流公网训练。",
      gate: "全链路操作留痕，敏感字段权限按角色隔离。"
    },
    {
      title: "03 确定性规则二次校验 · 守住 100% 红线",
      tag: "规则引擎",
      desc: "不拿大模型硬碰确定性计算。通过字段映射表、行列级冲突检测与公式校验，对大模型输出或搬运结果做二次核对。",
      gate: "发现金额或科目冲突立即红字标出并阻断自动落表。"
    },
    {
      title: "04 人工软门禁与业务落表 · 可追溯交付",
      tag: "准出验收",
      desc: "关键结果保留人工复核确认门禁，确认无误后自动回填至钉钉 AI 表格或导出标准底稿，实现人机协同闭环。",
      gate: "未勾选人工复核确认项前，禁止导出最终正式成果。"
    }
  ];

  $("hero-pipeline-nodes").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-node]");
    if (!btn) return;
    var idx = Number(btn.getAttribute("data-node"));
    var info = PIPELINE_DATA[idx];
    if (!info) return;
    document.querySelectorAll("#hero-pipeline-nodes .p-node").forEach(function (n) {
      n.classList.toggle("active", n === btn);
    });
    $("hs-title").textContent = info.title;
    $("hs-tag").textContent = info.tag;
    $("hs-desc").textContent = info.desc;
    $("hs-gate").textContent = info.gate;
  });

  // 3. 页内沉浸式 Demo 试玩弹窗（兼容多文件模式与单文件 __EMBEDDED_DEMOS__ 模式）
  function buildEmbeddedHtml(url) {
    if (!window.__EMBEDDED_DEMOS__) return null;
    var parts = url.split("?");
    var basePath = parts[0];
    var b64 = window.__EMBEDDED_DEMOS__[basePath];
    if (!b64) return null;
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var html = new TextDecoder("utf-8").decode(bytes);
    var paramsObj = {};
    if (parts[1]) {
      new URLSearchParams(parts[1]).forEach(function (v, k) { paramsObj[k] = v; });
    }
    if (basePath.indexOf("aitable-studio") !== -1) paramsObj.theme = state.theme;
    var inject = "<script>window.__DEMO_PARAMS__ = " + JSON.stringify(paramsObj) + ";<" + "/script>";
    return html.replace(/<head>/i, function () { return "<head>\n" + inject; });
  }

  function openDemoModal(url, title) {
    var finalUrl = url;
    if (url.indexOf("aitable-studio") !== -1) {
      finalUrl += (url.indexOf("?") === -1 ? "?" : "&") + "theme=" + state.theme;
    }
    $("demo-modal-title").textContent = title || "在线交互样板";
    $("demo-modal-ext").setAttribute("data-raw-url", finalUrl);
    $("demo-modal-ext").href = finalUrl;

    var iframe = $("demo-modal-iframe");
    var embeddedHtml = buildEmbeddedHtml(finalUrl);
    if (embeddedHtml) {
      iframe.removeAttribute("src");
      iframe.srcdoc = embeddedHtml;
    } else {
      iframe.removeAttribute("srcdoc");
      iframe.src = finalUrl;
    }
    $("demo-modal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDemoModal() {
    $("demo-modal").hidden = true;
    var iframe = $("demo-modal-iframe");
    iframe.removeAttribute("srcdoc");
    iframe.src = "about:blank";
    document.body.style.overflow = "";
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-open-demo]");
    if (trigger) {
      openDemoModal(trigger.getAttribute("data-open-demo"), trigger.getAttribute("data-demo-title"));
      return;
    }
    if (window.__EMBEDDED_DEMOS__) {
      var extLink = e.target.closest('a[href*="demos/"]');
      if (extLink) {
        var rawUrl = extLink.getAttribute("data-raw-url") || extLink.getAttribute("href");
        var html = buildEmbeddedHtml(rawUrl);
        if (html) {
          e.preventDefault();
          var blob = new Blob([html], { type: "text/html;charset=utf-8" });
          window.open(URL.createObjectURL(blob), "_blank", "noopener");
        }
      }
    }
  });
  $("demo-modal-close").addEventListener("click", closeDemoModal);
  $("demo-modal").addEventListener("click", function (e) {
    if (e.target === $("demo-modal")) closeDemoModal();
  });

  // 4. 42 套 AI 表格系统选型库
  var DOMAINS = ["全部", "支持在线交互", "销售与客户管理", "项目管理与研发协作", "供应链与采购", "生产与制造", "经营分析与决策", "人事与行政", "营销与电商运营"];

  function renderCatalogTabs() {
    var html = DOMAINS.map(function (d) {
      var count = d === "全部" ? CATALOG.length :
                  d === "支持在线交互" ? CATALOG.filter(function (c) { return !!c.liveSceneId; }).length :
                  CATALOG.filter(function (c) { return c.domain === d; }).length;
      var active = d === state.domain ? " active" : "";
      return '<button type="button" class="cat-tab' + active + '" data-domain="' + esc(d) + '">' + esc(d) + ' (' + count + ')</button>';
    }).join("");
    $("catalog-domain-tabs").innerHTML = html;
  }

  function renderCatalogGrid() {
    var q = state.query.toLowerCase();
    var list = CATALOG.filter(function (item) {
      if (state.domain === "支持在线交互" && !item.liveSceneId) return false;
      if (state.domain !== "全部" && state.domain !== "支持在线交互" && item.domain !== state.domain) return false;
      if (q) {
        var text = (item.title + " " + item.domain + " " + item.industry + " " + item.roles + " " + item.painPoint).toLowerCase();
        if (text.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) {
      return (b.liveSceneId ? 1 : 0) - (a.liveSceneId ? 1 : 0);
    });

    if (!list.length) {
      $("catalog-grid").innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">未找到匹配的业务系统，请尝试更换关键词或分类。</div>';
      return;
    }

    $("catalog-grid").innerHTML = list.map(function (item) {
      var badge = item.liveSceneId
        ? '<span class="badge badge-blue">在线交互沙盘</span>'
        : '<span class="badge badge-muted">' + esc(item.domain) + '</span>';
      var actionBtn = item.liveSceneId
        ? '<button type="button" class="btn btn-sm btn-primary" data-open-demo="demos/aitable-studio/index.html?scene=' + esc(item.liveSceneId) + '" data-demo-title="' + esc(item.title) + ' · 在线沙盘">在线试玩</button>'
        : '<button type="button" class="btn btn-sm btn-outline" data-open-bp="' + esc(item.id) + '">架构与定制蓝图</button>';

      return (
        '<article class="cat-card">' +
          '<div class="cat-card-top">' +
            '<span class="cat-code">' + esc(item.code) + ' · ' + esc(item.industry) + '</span>' +
            badge +
          '</div>' +
          '<h3>' + esc(item.title) + '</h3>' +
          '<div class="cat-specs">' + esc(item.specs) + '</div>' +
          '<p class="cat-pain">' + esc(item.painPoint) + '</p>' +
          '<div class="cat-foot">' +
            '<span class="cat-time">' + esc(item.deliveryTime) + '</span>' +
            actionBtn +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  $("catalog-domain-tabs").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-domain]");
    if (!btn) return;
    state.domain = btn.getAttribute("data-domain");
    renderCatalogTabs();
    renderCatalogGrid();
  });

  $("catalog-search-input").addEventListener("input", function (e) {
    state.query = e.target.value.trim();
    renderCatalogGrid();
  });

  // 5. 34 套标准系统《架构蓝图与定制说明书》弹窗
  function openBlueprint(itemId) {
    var item = CATALOG.find(function (c) { return c.id === itemId; });
    if (!item) return;
    $("bp-title").textContent = item.title + " · 架构蓝图";
    $("bp-code").textContent = item.code + " · " + item.domain;

    var tablesHtml = (item.tablesPreview || []).map(function (t) {
      return '<div class="bp-table-card"><strong>' + esc(t.name) + '</strong><span>核心字段：' + esc(t.fields.join(" / ")) + '</span></div>';
    }).join("");

    var stepsHtml = (item.demoScript || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    var customHtml = (item.customPoints || []).map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("");

    $("bp-body").innerHTML =
      '<div class="bp-block"><h4>适用角色与规模</h4><p>' + esc(item.roles) + ' ｜ ' + esc(item.specs) + ' ｜ ' + esc(item.deliveryTime) + '</p></div>' +
      '<div class="bp-block"><h4>业务痛点与钉钉方案</h4><p><strong>痛点：</strong>' + esc(item.painPoint) + '</p><p style="margin-top:6px;"><strong>方案：</strong>' + esc(item.solution) + '</p></div>' +
      '<div class="bp-block"><h4>多表关联结构蓝图</h4><div class="bp-tables">' + tablesHtml + '</div></div>' +
      '<div class="bp-block"><h4>3 分钟业务流转路径</h4><ol>' + stepsHtml + '</ol></div>' +
      '<div class="bp-block"><h4>客户定制开发扩展点</h4><ul>' + customHtml + '</ul></div>';

    $("blueprint-modal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeBlueprint() {
    $("blueprint-modal").hidden = true;
    document.body.style.overflow = "";
  }

  $("catalog-grid").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-open-bp]");
    if (btn) openBlueprint(btn.getAttribute("data-open-bp"));
  });
  $("bp-close").addEventListener("click", closeBlueprint);
  $("blueprint-modal").addEventListener("click", function (e) {
    if (e.target === $("blueprint-modal")) closeBlueprint();
  });
  $("bp-goto-studio").addEventListener("click", function () {
    closeBlueprint();
    openDemoModal("demos/aitable-studio/index.html", "钉钉 AI 表格 · 8 合 1 实战交互沙盘");
  });
  $("bp-goto-sop").addEventListener("click", closeBlueprint);

  // 6. 行业卡片快捷筛选联动至 42 套系统库
  document.addEventListener("click", function (e) {
    var filterBtn = e.target.closest("[data-filter-domain]");
    if (!filterBtn) return;
    state.domain = filterBtn.getAttribute("data-filter-domain");
    state.query = "";
    var searchInput = $("catalog-search-input");
    if (searchInput) searchInput.value = "";
    renderCatalogTabs();
    renderCatalogGrid();
    var catalogEl = $("catalog");
    if (catalogEl) catalogEl.scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!$("demo-modal").hidden) closeDemoModal();
      if (!$("blueprint-modal").hidden) closeBlueprint();
    }
  });

  renderCatalogTabs();
  renderCatalogGrid();
})();
