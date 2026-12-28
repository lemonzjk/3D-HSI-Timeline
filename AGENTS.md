# AGENTS.md — 3D HSI Paper Timeline 协作与维护规范

本文件沉淀了本项目的视觉基准、布局约束、数据规范、验收方法与 Git 约定。后续接手的 Agent 在修改代码或补充论文前，请先遵守本文件。

## 1. 项目定位与目录边界

- 项目为纯本地静态网页（无构建步骤、无前端框架），直接由浏览器打开或通过 `python3 -m http.server 8000` 访问。
- 文件职责：
  - `index.html`：页面骨架与 `#paper-dialog` 弹窗结构。
  - `styles.css`：全部视觉样式、浅色 macOS Liquid Glass（液态玻璃）圆润组件、移动端响应式规则。
  - `app.js`：动态 SVG+HTML 二维防重叠时间轴引擎、对比表格视图、导出高清 PNG/SVG、筛选/显示管理、图例联动、弹窗渲染、本地个人笔记、前后翻页及 `?paper=<id>` / `?view=table` 深链接。
  - `papers.js`：论文数据源 `window.PAPERS`（唯一数据维护入口）。
  - `reference/图片 1.pdf`：**唯一时间轴构图参考源**。
- **论文 PDF 本地保存原则**：所有 `paper/*.pdf`（含主论文与 `*-supp.pdf`）已通过 `.gitignore` 排除，**仅保留本地供查看和批注，严禁强制提交进 Git（禁用 `git add -f`）**；其中 `paper/*-supp.pdf` 仍按用户要求不收录为时间轴节点、不删除。

## 2. 时间轴视觉与布局硬规范

1. **参考构图基线（严格遵循 `reference/图片 1.pdf`）**
   - 纯白画板 + 中央粗黑横向右箭头主轴，严禁改回固定年份列宽网格或深色仪表盘风。
   - 使用 SVG + HTML 动态测量（`measurePapers`）与二维矩形碰撞检测（`layoutTimeline`）计算每个节点的坐标。
2. **节点几何结构（历史踩坑重点）**
   - **圆点位置**：实心彩色圆点必须位于**色块与竖线交界处**（上方节点在色块下方留白处，下方节点在色块上方留白处），**严禁把圆点画在黑色主轴上**。
   - **机构名位置**：放在色块外侧（上方节点在色块上方，下方节点在色块下方）。
   - **会议标签（venue）位置**：斜体标注，放在**竖线右侧、紧邻圆点**（上方节点在圆点下方，下方节点在圆点上方）。
   - **亮点徽章（`highlight`）**：如 `★ Spotlight`，紧贴 venue 文本下方（移动端放在 venue 左侧），且必须通过 `populateVenueElement` 同步参与宽高测量，防止碰撞。
3. **紧凑度、错层与比例**
   - 色块宽度必须紧贴文字（`width: max-content`），使用简短 `shortTitle`（如 `3DGS`、`SWR`），严禁拉宽留白。
   - 节点按时间顺序上下交替，同侧自动在近层与远层之间错开；右侧箭头自然收尾，避免拉出多余空白尾巴。
4. **取消勾选 / 筛选后的零占位重排**
   - 被取消勾选或被筛选掉的论文**不得保留任何横/纵向占位**，时间轴必须重新紧凑排布并动态收缩上下画板高度。
   - 图例卡（`.timeline-legend` / `.mobile-legend`）**只显示当前可见论文中实际存在的路线**，空路线不占图例空间。
   - 顶部角标论文数（`#total-count`）与副标题年份跨度（`#year-span`）须实时同步当前可见子集。
5. **macOS Liquid Glass 与圆润风格**
   - 详情弹窗 `#paper-dialog` 采用浅色 macOS Tahoe Liquid Glass 风格：大圆角（`26px`）、高模糊高饱和毛玻璃（`blur(28px) saturate(190%)`）、顶部高光内描边与 `::before` 渐变亮边、多层浮影、根据论文路线动态微调光晕色，内部 `A / B / C` 三段内容采用嵌套圆角子卡片，关闭按钮与标签采用圆形或胶囊形。
   - **不提供「打开本地 PDF」按钮**：底部为 `← 上一篇 | 当前/总数 | 下一篇 →` 导航栏（支持键盘左右键）；**个人笔记默认空**，由用户手动添加/编辑并保存在浏览器 `localStorage['timeline-notes']` 中，不向 `papers.js` 写入个人笔记。
   - **交互增强**：支持 `时间轴` ↔ `对比表` 切换、快捷筛选（`有开源代码` / `亮点论文` / `有笔记`）、滚轮横向滚动时间轴、以及纯前端生成独立矢量 SVG 与 3× 高清 PNG 导出。
   - 全局控件（搜索框、筛选芯片、管理按钮、管理抽屉、时间轴色块、亮点徽章、底部居中横向图例胶囊、移动端卡片）保持圆润协调，并保留 `@media (prefers-reduced-transparency: reduce)` 实体白底降级。
6. **移动端（≤640px）**
   - 自动隐藏横向时间轴 `.timeline-scroll`，展示纵向 `.timeline-mobile`。
   - 纵向黑色时间轴线必须挂在 `.mobile-track` 上，**从 `.mobile-legend` 下方起始，严禁穿过图例卡**。

## 3. `papers.js` 数据与摘要写作规范

### 字段表
- `id`：唯一英文短 ID（如 `hs-nerf`）。
- `title`：论文完整英文标题。
- `shortTitle`：时间轴色块内紧凑简称（如 `3DGS`、`SWR`、`HyperGS`）。
- `year`：数字年份；同年份内按数组出现顺序排列。
- `venue`：详情弹窗显示的完整会议/期刊信息。
- `shortVenue`：时间轴斜体简写（如 `CVPR'25`、`CVPRW'25`、`arXiv'26`）。
- `highlight`（可选）：亮点/奖项标注（如 `Spotlight`、`Oral`、`Highlight`、`Best Paper`）。**必须有据可查**（文件名或论文明确标注），禁止臆造。
- `affiliation`：时间轴统一显示**首位作者的第一署名单位**，使用简洁中文机构名。核对论文首页时，共同一作取作者列表中排在首位者；若该作者署名多个单位，按其署名标注顺序取第一个。通讯作者身份、项目负责人身份或实习地点不影响选取。
  - 例如，UnMix-NeRF 的首位作者 Fabian Perez 标注为 1、2，时间轴取单位 1「桑坦德工业大学」。
- `affiliationFull`：详情弹窗按论文署名顺序保留全部机构的中文全称。
- `category`：四条固定路线之一：
  - `foundation`（表示与渲染基础，蓝 `#5b9bd5` / 浅底 `#deebf7`）
  - `spectral`（高光谱三维重建，绿 `#6fa843` / 浅底 `#e2f0d9`）
  - `data`（多模态数据与重建，紫 `#8e6bbf` / 浅底 `#ede4f7`）
  - `materials`（材料分解与理解，金 `#eeb211` / 浅底 `#fff2cc`）
- `authors`、`file`（位于 `paper/` 下的主论文 PDF 文件名）。
- `links`（可选）：资源链接对象，内置图标与标签支持 `paper`（论文）、`project`（主页）、`code`（代码）、`poster`（海报）、`dataset`（数据集）、`video`（视频）、`slides`（幻灯片），渲染在弹窗机构信息下方、A 卡片上方。**只填入已核实的真实链接**（或本地相对路径），禁止臆造未发布的代码/海报 URL；无链接时自动隐藏整栏。
- `figure`（可选）：核心方法框架图相对路径，统一存放为 `assets/figures/<id>.webp`。渲染 PDF 时须使用 `pdftoppm -hide-annotations -png -r 240` 去除个人高亮/便签注释，仅保留图本体（剔除 `Fig. X` 图注、正文与水印），加约 `12px` 白边并压缩为 WebP（最大宽度 `1600px`，`quality=90`）；**弹窗内放在 B 核心思想 与 C 方法细节与贡献之间**，支持点击弹出原生长图 Lightbox（按 `Esc` 仅关闭大图）。无 `figure` 时自动隐藏该卡片。
- `figureCaption`（可选）：一句话中文图注。

### 三层摘要写作标准（禁止空泛套话）
- `context`（任务背景与现有方法）：说明任务背景、已有典型方法怎么做、具体存在什么局限。
- `coreIdea`（核心思想）：用**一句话**点明作者的核心解决方案（尽量贴近论文原文表述）。
- `contributions`（方法细节与贡献）：**3～4 条**短列表，写清具体机制/表示/数据集/约束（例如不要误把 `HyperGS` 说成“所有操作都在隐空间”，准确表述为“高光谱外观特征编码进紧凑潜空间”）。

## 4. 验证与 Git 工作流规范

1. **静态校验**：每次改动 JS 或数据后执行 `node --check app.js && node --check papers.js`，并核对所有 `paper.file` 在 `paper/` 中存在且字段完整。
2. **真实截图验收（必须）**
   - 修改样式或布局后，启动临时服务（如 `python3 -m http.server 8765 --bind 127.0.0.1`），分别验收：
     - 桌面主时间轴（`1420×900`）
     - 展开的详情弹窗（`1420×900`，可访问 `/?paper=hs-nerf`）
     - 移动端纵向布局（`390×844`）
   - **Snap Firefox 沙盒注意**：本机 `firefox` 为 Snap 包，无头截图时 `--profile` 和 `--screenshot` **必须放在 Snap 可写目录**（如 `/home/r2/snap/firefox/common/tmp_verify/`），写到项目目录或 `/home/r2/.gemini/...` 会静默失败且不生成文件。
   - 验收完成后**立即删除临时目录并停止临时 HTTP 服务**，严禁在仓库中残留 `.tmp-profile/` 或临时截图。
3. **Git 提交边界**
   - 仅提交网页源码（`index.html`、`styles.css`、`app.js`、`papers.js`）、文档（`README.md`、`AGENTS.md`）、`.gitignore`、框架图（`assets/figures/*.webp`）与参考图（`reference/图片 1.pdf`）。
   - **严禁提交 `paper/*.pdf`**，提交前运行 `git status -s` 确认无临时文件且工作区干净。
