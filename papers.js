/* Paper metadata and summaries. Add new main papers here. */
window.PAPERS = [
  {
    id: '3dgs', title: '3D Gaussian Splatting for Real-Time Radiance Field Rendering', shortTitle: '3D Gaussian Splatting', year: 2023, venue: 'ACM TOG 2023', category: 'foundation', authors: 'Bernhard Kerbl, Georgios Kopanas, Thomas Leimkühler, George Drettakis', file: '3DGS-TOG2023.pdf',
    problem: '当时的辐射场方法要么训练和渲染成本较高，要么为了速度牺牲画质，难以在 1080p 分辨率下实现高质量实时新视角渲染。',
    contributions: ['以各向异性三维高斯表示辐射场，并从相机标定产生的稀疏点云初始化。', '联合优化高斯的位置、不透明度、协方差和球谐系数，并交替进行自适应密度控制。', '提出考虑可见性的分块式 GPU splatting 与快速反向传播，实现高质量实时渲染。']
  },
  {
    id: 'nerf', title: 'NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis', shortTitle: 'NeRF', year: 2020, venue: 'ECCV 2020', category: 'foundation', authors: 'Ben Mildenhall, Pratul P. Srinivasan, Matthew Tancik, Jonathan T. Barron, Ravi Ramamoorthi, Ren Ng', file: 'NeRF-ECCV2020.pdf',
    problem: '如何从稀疏、已知相机位姿的图像中恢复连续的场景表示，并合成未观测视角的高质量图像？',
    contributions: ['用连续的五维函数表示空间位置、观察方向对应的体密度与视角相关颜色。', '沿相机光线采样并进行可微体渲染，以输入图像的重建误差端到端优化场景。', '通过位置编码和分层采样提升高频细节表达与训练效率，展示复杂场景的新视角合成效果。']
  },
  {
    id: 'spec-nerf', title: 'Spec-NeRF: Multi-Spectral Neural Radiance Fields', shortTitle: 'Spec-NeRF', year: 2024, venue: 'ICASSP 2024', category: 'spectral', authors: 'Jiabao Li, Yuqi Li, Ciliang Sun, Chong Wang, Jinhui Xiang', file: 'Spec-NeRF-ICASSP2024.pdf',
    problem: '多光谱三维重建通常依赖专用光谱设备或已知相机光谱响应，采集成本较高，也限制了方法的适用性。',
    contributions: ['提出 Spec-NeRF，从不同视角、不同廉价滤光片拍摄的 RGB 图像中恢复多光谱场景。', '在 NeRF 中联合估计场景光谱辐射与相机光谱敏感函数，并通过滤光片成像过程监督渲染结果。', '构建合成和真实多视角多光谱数据，用于评估光谱重建。']
  },
  {
    id: 'hs-nerf', title: 'Hyperspectral Neural Radiance Fields', shortTitle: 'HS-NeRF', year: 2025, venue: 'CVPR Workshops 2025 · Spotlight', category: 'spectral', authors: 'Gerry Chen, Sunil Kumar Narayanan, Thomas Gautier Ottou, Benjamin Missaoui, Harsh Muriki, Cédric Pradalier, Yongsheng Chen', file: 'HS-NeRF-CVPRWorkshop2025-Spotlight.pdf',
    problem: '传统高光谱三维重建受相机与采集流程限制，难以同时获得场景的空间结构和连续波段信息，也不易处理非朗伯表面等情况。',
    contributions: ['将 NeRF 扩展到高光谱场景，为空间点和观察方向建模随波长变化的辐射与透射。', '采集包含 8 个场景、近 2000 张高光谱图像的双相机数据集并开展基线和光谱表示消融比较。', '展示该表示在高光谱超分辨率和成像传感器模拟中的应用潜力。']
  },
  {
    id: 'hypergs', title: 'HyperGS: Hyperspectral 3D Gaussian Splatting', shortTitle: 'HyperGS', year: 2025, venue: 'CVPR 2025', category: 'spectral', authors: 'Christopher Thirgood, Oscar Mendez, Erin Ling, Jon Storey, Simon Hadfield', file: 'HyperGS-CVPR2025.pdf',
    problem: 'NeRF 类方法可以表示高光谱场景，但训练和渲染开销较大；高维光谱数据也使直接套用 RGB 三维高斯表示变得困难。',
    contributions: ['提出基于三维高斯溅射的高光谱新视角合成框架，在学习的潜空间中进行光谱视图合成。', '采用像素自适应密度函数与高斯剪枝，改善训练稳定性和效率。', '建立高光谱新视角合成基准并比较多种方法，在真实和模拟场景上验证效果。']
  },
  {
    id: 'multimodal-studio', title: 'MultimodalStudio: A Heterogeneous Sensor Dataset and Framework for Neural Rendering across Multiple Imaging Modalities', shortTitle: 'MultimodalStudio', year: 2025, venue: 'CVPR 2025', category: 'data', authors: 'Federico Lincetto, Gianluca Agresti, Mattia Rossi, Pietro Zanuttigh', file: 'MultimodalStudio-CVPR2025.pdf',
    problem: '神经渲染多数依赖 RGB 数据，不同成像模态之间的信息迁移研究受限于多模态、多视角数据不足，以及传感器内参与数据形态不一致。',
    contributions: ['发布包含 32 个场景、RGB、单色、近红外、偏振和多光谱五种模态的多视角数据集 MMS-DATA。', '提出模块化多模态 NeRF 框架 MMS-FW，支持不同通道数和不同相机参数的传感器数据。', '实验展示跨模态信息迁移可改善新视角渲染质量。']
  },
  {
    id: 'unmix-nerf', title: 'UnMix-NeRF: Spectral Unmixing Meets Neural Radiance Fields', shortTitle: 'UnMix-NeRF', year: 2025, venue: 'ICCV 2025', category: 'materials', authors: 'Fabian Perez, Sara Rojas, Carlos Hinojosa, Hoover Rueda-Chacón, Bernard Ghanem', file: 'UnMix-NeRF-ICCV2025.pdf',
    problem: '仅依靠 RGB 的三维语义分割难以区分颜色相近、光谱特征不同的材料；普通光谱新视角合成也没有充分利用材料混合结构。',
    contributions: ['把光谱解混融入 NeRF，以全局端元字典表示材料光谱，以空间丰度表示各材料的混合比例。', '利用预测丰度实现无需材料标注的材料聚类与三维分割。', '通过编辑端元支持按材料控制场景外观，并构建带三维材料标注的合成数据用于评估。']
  },
  {
    id: 'dd-hgs', title: 'Diffusion-Denoised Hyperspectral Gaussian Splatting', shortTitle: 'DD-HGS', year: 2026, venue: '3DV 2026', category: 'spectral', authors: 'Sunil Kumar Narayanan, Lingjun Zhao, Lu Gan, Yongsheng Chen', file: 'DD-HGS-3DV2026.pdf',
    problem: '高光谱 NeRF 的训练与渲染速度较慢，直接扩展三维高斯溅射又难以保持高光谱细节与光谱保真度。',
    contributions: ['将三维高斯溅射扩展到高光谱场景，使用波长相关球谐表示外观。', '结合基于 KL 散度的光谱损失和扩散去噪器，改善光谱重建质量。', '在 Hyper-NeRF 数据集的真实高光谱场景上进行评估，面向农业场景的新视角合成。']
  },
  {
    id: 'swr', title: 'Spectral World Renderer: Unified 3D Hyperspectral Unmixing', shortTitle: 'Spectral World Renderer', year: 2026, venue: 'arXiv 2026', category: 'materials', authors: 'Chia-Ming Lee, Yu-Jou Hsiao, Ming-Ching Chang, Xin Li, Yu-Lun Liu, Chih-Chung Hsu', file: 'SWR-Arxiv2610.pdf',
    problem: '高光谱高斯表示能重建光谱，但材料识别往往留给逐像素后处理；真实数据又缺少像素级材料标签和亚像素比例标注。',
    contributions: ['提出材料感知的显式三维表示，在统一框架中进行光谱重建与光谱解混。', '从 RGB 图像拟合高斯场景骨架，再从光线与高斯的交互中解码共享端元字典上的材料丰度。', '支持跨视角的材料查询、光谱查询和丰度可视化，并构建合成基准评测材料识别。']
  },
  {
    id: 'hod', title: 'HOD: The Hyperspectral Object Dataset', shortTitle: 'HOD', year: 2026, venue: 'arXiv 2026', category: 'data', authors: 'Enis Baty, Christopher Thirgood, Simon Hadfield', file: 'HOD-Arxiv2612.pdf',
    problem: '高光谱图像提供材料光谱信息，RGB 提供高空间细节，但缺少跨视角、准确标定且同时配对高分辨率 RGB 的高光谱数据集。',
    contributions: ['提出 HOD 数据集，包含 54 个日常物体场景和 4,428 个视点。', '每个视点配对 141 波段高光谱快照与 33MP 无损 RAW RGB，并提供跨模态和跨视点标定位姿。', '基准测试高光谱与 RGB 新视角合成、联合重建和 RGB 到高光谱预测，分析两种模态的互补性。']
  },
  {
    id: 'dah-gs', title: 'DAH-GS: Degradation-Aware Hyperspectral Gaussian Splatting from Compressive Spectral Measurements', shortTitle: 'DAH-GS', year: 2026, venue: 'arXiv 2026', category: 'spectral', authors: 'Yuqiao He, Xiaoyan Liu, Jianxu Mao, Wenbin He, Ating Yin, Caiping Liu, Yaonan Wang, Hui Zhang, Yurong Chen', file: 'DAH-GS-Arxiv2612.pdf',
    problem: 'CASSI 可快速采集压缩光谱测量，但逐视角恢复高光谱图像是病态问题，且标定误差和采集中的几何扰动会进一步降低重建质量。',
    contributions: ['提出 DAH-GS，直接从多视角 CASSI 测量学习共享高光谱三维高斯表示，跳过逐视角高光谱重建。', '将 CASSI 前向成像模型纳入优化，在测量域中约束渲染结果。', '联合估计全局成像参数与逐帧几何修正，以适应系统失配和采集扰动，并搭建真实 CASSI 系统采集数据。']
  }
];
