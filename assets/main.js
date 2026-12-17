/* ============================================================
   中企云软千问办公 FDE · 门户交互脚本
   主题切换 / 内核切换 / .qwapp 展台 / 灯箱 / 兼容 CSP 的 srcdoc 沙盘
   ============================================================ */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  /* ---------- 1. 深浅色主题切换 ---------- */
  var THEME_KEY = "qw-fde-portal-theme";
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var lbl = $("theme-label");
    if (lbl) lbl.textContent = t === "dark" ? "深色模式" : "浅色模式";
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }
  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme(saved === "light" ? "light" : "dark");
  })();
  $("theme-toggle").addEventListener("click", function () {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
  });

  /* ---------- 2. 移动端导航 ---------- */
  var navLinks = $("nav-links");
  $("menu-btn").addEventListener("click", function () { navLinks.classList.toggle("open"); });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") navLinks.classList.remove("open");
  });

  /* ---------- 3. Hero 三层工程内核切换 ---------- */
  var KERNELS = [
    {
      title: "确定性规则归本地引擎：100% 可复现、零算术幻觉",
      desc: "所有财务基数换算、法定披露万元阈值、固定银行表头映射与 pdf/docx/xlsx 解析全部在本地确定性代码引擎执行，绝不交由大模型“猜测”。"
    },
    {
      title: "非标语义与泛化归千问内置模型：数据不出本机",
      desc: "在千问办公原生 .qwapp 内直接调用内置模型完成制度适用范围判定、缺列银行流水语义对齐与潦草笔迹候选推理，全程不接外部公网 API。"
    },
    {
      title: "高风险终判与签字权归专家：强制复核改判留痕",
      desc: "AI 置信度严格定性为“仅作审计线索”，绝不越权写入最终判定列；所有标红疑难项强制路由至注册会计师复核改判并完整留痕。"
    }
  ];
  document.querySelectorAll(".kernel-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var idx = parseInt(btn.getAttribute("data-kernel") || "0", 10);
      document.querySelectorAll(".kernel-tab").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      $("k-title").textContent = KERNELS[idx].title;
      $("k-desc").textContent = KERNELS[idx].desc;
    });
  });

  /* ---------- 4. 实机工作台 4 视图切换 ---------- */
  var SHOTS = [
    { src: "assets/qwapp/shot-01.png", label: "总览 · 五板块法规风险与动态阈值测算（演示脱敏样本）" },
    { src: "assets/qwapp/shot-02.png", label: "千问内置模型 · AI 综合比对与适用范围判定（演示脱敏样本）" },
    { src: "assets/qwapp/shot-03.png", label: "17 大治理业务模块与临时公告触发标准速查（演示脱敏样本）" },
    { src: "assets/qwapp/shot-04.png", label: "一键导出标准 A4 格式 Word / Excel 审计工作底稿（演示脱敏样本）" }
  ];
  var shotIndex = 0;
  document.querySelectorAll(".qw-nav-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      shotIndex = parseInt(btn.getAttribute("data-shot") || "0", 10);
      document.querySelectorAll(".qw-nav-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      $("shot-main-img").src = SHOTS[shotIndex].src;
      $("shot-main-img").alt = SHOTS[shotIndex].label;
    });
  });
  $("shot-main-btn").addEventListener("click", function () { openLightbox("shots", shotIndex); });

  /* ---------- 5. 全屏高清灯箱（带空值守卫与状态清理） ---------- */
  var SITE_PHOTOS = [
    { src: "assets/xiamen/site-01.jpg", label: "双方项目负责人现场达成深度落地共识" },
    { src: "assets/xiamen/site-02.jpg", label: "厦门站两日驻场圆满收官 · 全员合影" },
    { src: "assets/xiamen/site-03.jpg", label: "系统大屏实操演练与 AI 复核结果核对" },
    { src: "assets/xiamen/site-04.jpg", label: "围桌需求共创与审计业务口径对齐" },
    { src: "assets/xiamen/site-05.jpg", label: "FDE 一对一驻场手把手带教辅导" },
    { src: "assets/xiamen/site-06.jpg", label: "疑难审计样本协同排查与边界攻关" }
  ];
  var ARCH = [
    { src: "assets/arch/arch-dual-scene.png", label: "合同签字与多银行异构流水双场景工程架构图" },
    { src: "assets/arch/arch-boundary.png", label: "审计级人机协同三层边界模型图" }
  ];
  var GROUPS = { shots: SHOTS, site: SITE_PHOTOS, arch: ARCH };
  var lb = $("lightbox"), lbImg = $("lb-img"), lbCap = $("lb-caption"), lbCount = $("lb-counter");
  var lbGroup = null, lbIndex = 0;

  function lbRender() {
    if (!lbGroup || !GROUPS[lbGroup]) return;
    var items = GROUPS[lbGroup];
    var it = items[lbIndex];
    lbImg.src = it.src;
    lbImg.alt = it.label || "";
    lbCap.textContent = it.label || "";
    lbCount.textContent = (lbIndex + 1) + " / " + items.length;
    var single = items.length < 2;
    $("lb-prev").style.display = single ? "none" : "";
    $("lb-next").style.display = single ? "none" : "";
  }
  function openLightbox(group, index) {
    if (!GROUPS[group] || !GROUPS[group].length) return;
    lbGroup = group;
    lbIndex = index || 0;
    lbRender();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $("lb-close").focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    lbImg.removeAttribute("src");
    lbGroup = null;
    document.body.style.overflow = "";
  }
  function lbStep(d) {
    if (!lbGroup || !GROUPS[lbGroup] || !GROUPS[lbGroup].length) return;
    var n = GROUPS[lbGroup].length;
    lbIndex = (lbIndex + d + n) % n;
    lbRender();
  }
  $("lb-close").addEventListener("click", closeLightbox);
  $("lb-prev").addEventListener("click", function () { lbStep(-1); });
  $("lb-next").addEventListener("click", function () { lbStep(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });

  document.querySelectorAll("[data-lightbox]").forEach(function (el) {
    el.addEventListener("click", function () {
      openLightbox(el.getAttribute("data-lightbox"), parseInt(el.getAttribute("data-index") || "0", 10));
    });
  });

  /* ---------- 6. 纯千问办公在线实机沙盘（支持 srcdoc 绕过 CSP） ---------- */
  var SANDBOXES = [
    {
      id: "audit-data-qc",
      tag: "LOCAL WORKBENCH · ZERO-ERROR",
      title: "审计底稿数据质控工作台",
      desc: "支持一键载入 10 份内置脱敏 .xlsx 资产负债表，现场实测四要素前置拦截（通过 8 份 · 拦截 2 份）、科目智能映射与三级人工软门禁复核导出标准试算平衡表。",
      url: "demos/audit-data-qc/index.html"
    },
    {
      id: "sandbox-security",
      tag: "PRIVATE SANDBOX · DATA BOUNDARY",
      title: "千问办公 · 企业数据安全沙箱演示",
      desc: "动态推演敏感业务数据在企业受控沙箱内的物理隔离、字段级脱敏、千问内置模型推理与全链路审计溯源过程。",
      url: "demos/sandbox-security/index.html"
    },
    {
      id: "smart-bidding",
      tag: "SKILL WORKFLOW · COMPLIANCE",
      title: "千问办公 · 智能招投标废标红线合规系统",
      desc: "完整体验百页招标文件解析、核心评分与废标红线提取、六步逐项合规审查及报价偏离重跑校验。",
      url: "demos/smart-bidding/index.html"
    }
  ];

  var sm = $("sandbox-modal"), smFrame = $("sm-frame"), smTitle = $("sm-title"), smOpen = $("sm-open");
  function openSandbox(box) {
    smTitle.textContent = box.title;
    smOpen.href = box.url;
    sm.hidden = false;
    document.body.style.overflow = "hidden";
    $("sm-close").focus();

    if (window.__EMBEDDED_DEMOS__ && window.__EMBEDDED_DEMOS__[box.id]) {
      smFrame.removeAttribute("src");
      smFrame.srcdoc = window.__EMBEDDED_DEMOS__[box.id];
      return;
    }

    var absUrl = new URL(box.url, window.location.href).href;
    fetch(box.url)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (html) {
        var inject = '<base href="' + absUrl + '"><script>window.__DEMO_PARAMS__=' +
          JSON.stringify({ theme: currentTheme() }) + ';<' + '/script>';
        var patched = /<head[^>]*>/i.test(html)
          ? html.replace(/<head[^>]*>/i, function (m) { return m + inject; })
          : inject + html;
        smFrame.removeAttribute("src");
        smFrame.srcdoc = patched;
      })
      .catch(function () {
        smFrame.src = box.url;
      });
  }
  function closeSandbox() {
    sm.hidden = true;
    smFrame.removeAttribute("srcdoc");
    smFrame.src = "about:blank";
    document.body.style.overflow = "";
  }
  $("sm-close").addEventListener("click", closeSandbox);
  sm.addEventListener("click", function (e) { if (e.target === sm) closeSandbox(); });

  var sbList = $("sandbox-list");
  SANDBOXES.forEach(function (box) {
    var card = document.createElement("article");
    card.className = "sb-card";
    card.innerHTML =
      '<span class="tag tag-emerald" style="align-self:flex-start;">' + box.tag + '</span>' +
      '<h3>' + box.title + '</h3>' +
      '<p>' + box.desc + '</p>' +
      '<div class="sb-actions">' +
        '<button type="button" class="btn btn-primary btn-sm sb-open-btn">页内宽屏实机操作</button>' +
        '<a class="btn btn-outline btn-sm" href="' + box.url + '" target="_blank" rel="noopener">独立窗口打开</a>' +
      '</div>';
    card.querySelector(".sb-open-btn").addEventListener("click", function () { openSandbox(box); });
    sbList.appendChild(card);
  });

  /* ---------- 7. 全局键盘 ---------- */
  document.addEventListener("keydown", function (e) {
    if (!lb.hidden) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") lbStep(-1);
      else if (e.key === "ArrowRight") lbStep(1);
      return;
    }
    if (!sm.hidden && e.key === "Escape") closeSandbox();
  });
})();
