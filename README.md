# Hyperspectral 3D Vision Paper Timeline

本地静态网页，用于浏览高光谱三维视觉相关论文。页面参考 `reference/图片 1.pdf` 的白底横向时间轴构图，论文节点上下交错，四条研究路线使用不同颜色区分。页面支持关键词搜索、按路线和年份筛选、逐篇控制显示，以及点击论文查看问题描述、方法贡献和本地 PDF。

## 运行

可直接打开 `index.html`。如果浏览器限制本地文件链接，建议在项目目录启动一个静态服务器，例如：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`。

## 添加论文

1. 将主论文 PDF 放入 `paper/`。
2. 在 `papers.js` 的 `window.PAPERS` 数组中添加记录，`file` 填写 PDF 文件名。
3. 填写年份、venue、类别、问题概述和 3 至 4 条方法贡献。可用类别为 `foundation`（表示与渲染基础）、`spectral`（高光谱三维重建）、`data`（多模态数据与重建）、`materials`（材料分解与理解）。

论文是否显示保存在当前浏览器的 localStorage 中，不会改动 `papers.js` 或 PDF 文件。新添加到 `papers.js` 的论文会默认显示。
