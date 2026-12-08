# 中企云软千问办公FDE · 企业 AI 解决方案与交付门户

纯静态零后端、零外部 CDN 依赖的部门级企业 AI 解决方案与在线样板门户，支持内部汇报演示与外部客户在线体验。

## 目录结构

- `index.html`：部门门户主页面（53 个场景 / 51 套 AI 表格家底看板、重点攻坚项目、11 套在线交互样板中心、4 大行业地图与 Before/After 提效对照表、42 套实测系统选型库、企业 AI 转型六层方法论、FDE 五步标准交付 SOP）
- `assets/style.css` & `assets/main.js`：浅/深双主题样式与交互逻辑
- `assets/catalog-data.js`：7 大业务域 · 42 套钉钉实测 AI 表格系统元数据
- `demos/aitable-studio/`：钉钉 AI 表格 · 8 合 1 企业业务系统实战交互沙盘
- `demos/audit-data-qc/`：审计底稿 100% 准确率数据质控工作台（内置 10 份脱敏演示报表一键载入）
- `demos/sandbox-security/`：企业大模型「数据不出沙箱」动态安全架构演示
- `demos/smart-bidding/`：智能招投标规则提取与六步合规检查系统演示

## 本地预览

```bash
cd /Users/mac/.gemini/antigravity/scratch/personal-website
python3 -m http.server 8790
```

浏览器访问 `http://127.0.0.1:8790/`。
