(function () {
  "use strict";

  var SAMPLE_FILES = [
    "A01-星辰科技-资产负债表-演示.xlsx",
    "A02-云帆贸易-资产负债表-演示.xlsx",
    "A03-恒达制造-资产负债表-演示.xlsx",
    "A04-嘉信咨询-资产负债表-演示.xlsx",
    "A05-蓝湾物流-资产负债表-演示.xlsx",
    "A06-远山农业-资产负债表-演示.xlsx",
    "A07-启明电子-资产负债表-演示.xlsx",
    "A08-宏图文创-资产负债表-演示.xlsx",
    "A09-捷诚商贸-资产负债表-演示.xlsx",
    "A10-安泰实业-资产负债表-演示.xlsx"
  ];

  // 独立打开时显示返回部门门户轻导航
  if (window.self === window.top) {
    var backBar = document.getElementById("standalone-back-bar");
    if (backBar) backBar.hidden = false;
  }

  function setStatus(msg, isError) {
    var el = document.getElementById("demo-loader-status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? "#dc2626" : "#007fff";
  }

  async function loadSamples(count) {
    var input = document.getElementById("file-input");
    if (!input) return;

    var targets = SAMPLE_FILES.slice(0, count);
    setStatus("正在载入 " + targets.length + " 份脱敏演示报表…", false);

    try {
      var dt = new DataTransfer();
      var embedded = window.__EMBEDDED_XLSX_SAMPLES__;
      var loaded = await Promise.all(
        targets.map(async function (name) {
          if (embedded && embedded[name]) {
            var bin = atob(embedded[name]);
            var bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return new File([bytes], name, {
              type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            });
          }
          var url = "./samples/" + encodeURIComponent(name);
          var resp = await fetch(url);
          if (!resp.ok) throw new Error("HTTP " + resp.status);
          var buf = await resp.arrayBuffer();
          return new File([buf], name, {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          });
        })
      );
      loaded.forEach(function (file) {
        dt.items.add(file);
      });
      input.files = dt.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      setStatus("已自动载入 " + loaded.length + " 份脱敏报表并触发校验流水线。", false);
    } catch (err) {
      setStatus(
        "当前本地文件协议限制自动读取，请点击上方上传区手动选择 demos/audit-data-qc/samples/ 下的 .xlsx 样本。",
        true
      );
    }
  }

  var btn10 = document.getElementById("btn-load-10");
  var btn3 = document.getElementById("btn-load-3");
  if (btn10) btn10.addEventListener("click", function () { loadSamples(10); });
  if (btn3) btn3.addEventListener("click", function () { loadSamples(3); });
})();
