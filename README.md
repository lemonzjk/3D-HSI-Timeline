# Hyperspectral 3D Vision Paper Timeline

本地静态网页，用于浏览高光谱三维视觉相关论文。页面严格参考 `reference/图片 1.pdf` 的白底横向时间轴构图：中央粗黑横向箭头时间轴、论文节点上下交错且分近/远两层动态排布、实心圆点位于色块与竖线交界处、斜体 venue 标注在竖线右侧、机构名紧贴色块外侧、底部居中为横向液态玻璃路线图例胶囊。

支持关键词搜索、按研究路线（含图例点击）/年份及快捷条件（有开源代码、亮点论文、有笔记）筛选、逐篇控制显示、**时间轴 ↔ 可排序对比表视图切换**、**一键导出高清 PNG（3×）与矢量 SVG**、**浏览器本地个人笔记编辑**、弹窗内 **`←` / `→` 前后切换论文**、窄屏自动切换纵向时间轴，以及点击论文弹出三层摘要与方法框架图（支持点击放大预览）。

## 运行

可直接打开 `index.html`，或在项目目录启动静态服务器后访问 `http://localhost:8000`：

```bash
python3 -m http.server 8000
```

## 添加论文

1. 将主论文 PDF 放入 `paper/`（`paper/*.pdf` 已加入 `.gitignore`，仅保留本地供打开和批注，不进入 Git 仓库）。
2. 在 `papers.js` 的 `window.PAPERS` 数组中添加记录（同年份内按数组顺序排列）。字段说明：
   - `id`：唯一英文标识
   - `title`：论文完整英文标题
   - `shortTitle`：时间轴色块内显示的简短名称（如 `3DGS`、`SWR`）
   - `year`：发表年份（数字）
   - `venue`：详情弹窗显示的完整会议/期刊信息
   - `shortVenue`：时间轴竖线旁显示的简短斜体标注（如 `CVPR'25`、`arXiv'26`）
   - `highlight`（可选）：亮点/奖项标注（如 `Spotlight`、`Oral`、`Highlight`、`Best Paper`），会以徽章形式显示在时间轴、移动端卡片及详情弹窗中
   - `affiliation`：时间轴显示的简称机构
   - `affiliationFull`：详情弹窗显示的完整机构名称
   - `category`：研究路线，`foundation`（表示与渲染基础）、`spectral`（高光谱三维重建）、`data`（多模态数据与重建）、`materials`（材料分解与理解）
   - `authors`：作者列表
   - `file`：`paper/` 目录下的 PDF 文件名
   - `links`（可选）：相关链接对象，支持 `paper`（论文）、`project`（主页）、`code`（代码）、`poster`（海报）、`dataset`（数据集）、`video`（视频）、`slides`（幻灯片），展示在弹窗标题下方胶囊栏中
   - `figure`（可选）：方法框架图相对路径，统一放在 `assets/figures/<id>.webp`（展示在弹窗「B 核心思想」与「C 方法细节与贡献」之间，支持点击放大预览）
   - `figureCaption`（可选）：一句话说明框架图内容
   - `context`：任务背景、已有方法与现有问题
   - `coreIdea`：一句话核心思想
   - `contributions`：3 至 4 条方法细节与贡献列表

论文显示状态保存在浏览器 `localStorage` 中；新添加到 `papers.js` 的论文会默认显示。
