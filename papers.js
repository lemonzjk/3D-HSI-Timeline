/* Paper metadata and summaries. Add new main papers here. */
window.PAPERS = [
  {
    id: 'nerf',
    title: 'NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis',
    shortTitle: 'NeRF',
    year: 2020,
    venue: 'ECCV 2020',
    shortVenue: "ECCV'20",
    affiliation: '加州大学伯克利分校',
    affiliationFull: '加州大学伯克利分校、Google Research、加州大学圣地亚哥分校',
    category: 'foundation',
    authors: 'Ben Mildenhall, Pratul P. Srinivasan, Matthew Tancik, Jonathan T. Barron, Ravi Ramamoorthi, Ren Ng',
    file: 'NeRF-ECCV2020.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2003.08934',
      project: 'https://www.matthewtancik.com/nerf',
      code: 'https://github.com/bmild/nerf'
    },
    figure: 'assets/figures/nerf.webp',
    figureCaption: 'NeRF 整体流程：沿相机光线采样 5D 坐标输入 MLP，再经可微体渲染合成图像并计算重建损失。',
    problem: '如何从稀疏、已知相机位姿的图像中恢复连续的场景表示，并合成未观测视角的高质量图像？',
    context: '传统图像合成方法通常依赖图像混合或显式几何，遇到未重建区域、遮挡和复杂视角相关外观时容易产生伪影。论文希望直接从一组带相机位姿的图像学习一个连续场景函数，避免为每个新视角单独设计几何或纹理。',
    coreIdea: '把静态场景表示成一个输入五维坐标、输出体密度和视角相关颜色的连续神经辐射场，再用可微体渲染重建训练图像。',
    contributions: [
      '用连续的五维函数表示空间位置、观察方向对应的体密度与视角相关颜色。',
      '沿相机光线采样并进行可微体渲染，以输入图像的重建误差端到端优化场景。',
      '通过位置编码和分层采样提升高频细节表达与训练效率，展示复杂场景的新视角合成效果。'
    ]
  },
  {
    id: 'ref-nerf',
    title: 'Ref-NeRF: Structured View-Dependent Appearance for Neural Radiance Fields',
    shortTitle: 'Ref-NeRF',
    year: 2022,
    venue: 'CVPR 2022 · Oral',
    shortVenue: "CVPR'22",
    highlight: 'Oral',
    affiliation: '哈佛大学',
    affiliationFull: '哈佛大学、Google Research',
    category: 'foundation',
    authors: 'Dor Verbin, Peter Hedman, Ben Mildenhall, Todd Zickler, Jonathan T. Barron, Pratul P. Srinivasan',
    file: 'Ref-NeRF-CVPR2022-Oral.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2112.03907',
      project: 'https://dorverbin.github.io/refnerf/',
      code: 'https://github.com/google-research/multinerf'
    },
    figure: 'assets/figures/ref-nerf.webp',
    figureCaption: 'Ref-NeRF 与 Mip-NeRF 架构对比：空间 MLP 显式输出漫反射色、镜面着色、粗糙度与法向量，经反射方向与积分方向编码（IDE）后由方向 MLP 解码镜面辐射。',
    problem: '传统 NeRF 及其扩展（如 mip-NeRF）在高光/反射表面上难以准确插值视角相关外观，容易出现高光闪烁伪影，并倾向用物体内部各向同性发光体“伪造”高光，导致几何表面呈雾状且法向量噪声严重。',
    context: 'NeRF 和 mip-NeRF 直接以观察方向作为方向 MLP 的输入来建模出射辐射，但在高光表面上真实辐射随视角变化极快，新视角插值容易产生高光模糊或闪烁；同时模型常在物体内部放置各向同性发光体来“伪造”高光，造成半透明雾状表面和粗糙含噪的法向量。',
    coreIdea: '将 NeRF 方向 MLP 的输入从观察方向重参数化为关于局部表面法向量的反射方向，并结合空间变化的材质属性与法向量正则化来结构化建模视角相关外观。',
    contributions: [
      '将视角相关出射辐射重参数化为反射方向的函数（而非直接输入观察方向），使高光外观更平滑、易于跨视角插值与共享。',
      '提出积分方向编码（IDE），用 von Mises-Fisher 分布下的球谐期望编码反射方向，并显式分离漫反射色与镜面色，适配连续变化的表面粗糙度。',
      '引入法向量预测与方向正则化（惩罚背向相机的体密度法向），抑制物体内部伪高光，促使体密度紧贴真实表面并显著提升法向量精度。',
      '基于 mip-NeRF 验证了高反射场景的真实感渲染提升，且分解后的漫反射、镜面着色与粗糙度表示具备可解释性并支持场景材质编辑。'
    ]
  },
  {
    id: '3dgs',
    title: '3D Gaussian Splatting for Real-Time Radiance Field Rendering',
    shortTitle: '3DGS',
    year: 2023,
    venue: 'ACM TOG 2023',
    shortVenue: "TOG'23",
    affiliation: '法国国家信息与自动化研究所',
    affiliationFull: '法国国家信息与自动化研究所（Inria）、蔚蓝海岸大学、马克斯·普朗克信息研究所',
    category: 'foundation',
    authors: 'Bernhard Kerbl, Georgios Kopanas, Thomas Leimkühler, George Drettakis',
    file: '3DGS-TOG2023.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2308.04079',
      project: 'https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/',
      code: 'https://github.com/graphdeco-inria/gaussian-splatting'
    },
    figure: 'assets/figures/3dgs.webp',
    figureCaption: '3DGS 训练闭环：从 SfM 稀疏点云初始化三维高斯，经可微分块光栅化与自适应密度控制联合优化。',
    problem: '当时的辐射场方法要么训练和渲染成本较高，要么为了速度牺牲画质，难以在 1080p 分辨率下实现高质量实时新视角渲染。',
    context: 'NeRF 通过连续隐式场和体渲染获得了很高的画质，但需要沿每条光线密集采样，训练和渲染都很慢。Instant-NGP、Plenoxels 等方法加快了优化，却仍难同时达到 Mip-NeRF360 的画质和 1080p 实时显示速度。',
    coreIdea: '用可优化的各向异性三维高斯替代隐式 MLP，并配合可见性感知的实时 splatting，在显式表示上同时获得高画质和高速度。',
    contributions: [
      '以各向异性三维高斯表示辐射场，并从相机标定产生的稀疏点云初始化。',
      '联合优化高斯的位置、不透明度、协方差和球谐系数，并交替进行自适应密度控制。',
      '提出考虑可见性的分块式 GPU splatting 与快速反向传播，实现高质量实时渲染。'
    ]
  },
  {
    id: 'spec-nerf',
    title: 'Spec-NeRF: Multi-Spectral Neural Radiance Fields',
    shortTitle: 'Spec-NeRF',
    year: 2024,
    venue: 'ICASSP 2024',
    shortVenue: "ICASSP'24",
    affiliation: '宁波大学',
    affiliationFull: '宁波大学',
    category: 'spectral',
    authors: 'Jiabao Li, Yuqi Li, Ciliang Sun, Chong Wang, Jinhui Xiang',
    file: 'Spec-NeRF-ICASSP2024.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2310.12987',
      code: 'https://github.com/CPREgroup/SpecNeRF-v2'
    },
    figure: 'assets/figures/spec-nerf.webp',
    figureCaption: 'Spec-NeRF 流程：滤光片采集多视角 RGB 图像，联合估计多光谱辐射场与相机光谱敏感函数并由 RGB 观测监督。',
    problem: '多光谱三维重建通常依赖专用光谱设备或已知相机光谱响应，采集成本较高，也限制了方法的适用性。',
    context: '已有光谱三维方法往往直接使用多光谱相机或预先标定的相机光谱敏感函数，普通相机拍摄的滤光片图像没有被充分利用。这样既增加硬件成本，也使方法难以在未知相机响应的条件下恢复连续光谱。',
    coreIdea: '让 NeRF 同时学习场景的多光谱辐射和相机的光谱敏感函数，并把预测光谱通过真实滤光片成像模型投影回 RGB 观测进行自监督。',
    contributions: [
      '提出 Spec-NeRF，从不同视角、不同廉价滤光片拍摄的 RGB 图像中恢复多光谱场景。',
      '在 NeRF 中联合估计场景光谱辐射与相机光谱敏感函数，并通过滤光片成像过程监督渲染结果。',
      '构建合成和真实多视角多光谱数据，用于评估光谱重建。'
    ]
  },
  {
    id: 'hs-nerf',
    title: 'Hyperspectral Neural Radiance Fields',
    shortTitle: 'HS-NeRF',
    year: 2025,
    venue: 'CVPR Workshops 2025 · Spotlight',
    shortVenue: "CVPRW'25",
    highlight: 'Spotlight',
    affiliation: '佐治亚理工学院',
    affiliationFull: '佐治亚理工学院、佐治亚理工欧洲校区',
    category: 'spectral',
    authors: 'Gerry Chen, Sunil Kumar Narayanan, Thomas Gautier Ottou, Benjamin Missaoui, Harsh Muriki, Cédric Pradalier, Yongsheng Chen',
    file: 'HS-NeRF-CVPRWorkshop2025-Spotlight.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2403.14839',
      project: 'https://gchenfc.github.io/hs-nerf-website/'
    },
    figure: 'assets/figures/hs-nerf.webp',
    figureCaption: 'HS-NeRF 与 RGB 基线对比：引入连续波长 λ 作为输入，将输出扩展为随波长变化的辐射与透射光谱。',
    problem: '传统高光谱三维重建受相机与采集流程限制，难以同时获得场景的空间结构和连续波段信息，也不易处理非朗伯表面等情况。',
    context: '高光谱相机可以提供材料和化学成分信息，但传统三维重建通常只能得到几何或少量波段，难以在任意视角同时恢复空间与光谱。论文将 NeRF 的连续场表示用于高光谱数据，并针对真实采集中的视角相关和透射现象建立评测。',
    coreIdea: '将 NeRF 的颜色输出扩展为随波长变化的辐射与透射光谱，从多视角高光谱图像直接学习连续的三维高光谱场。',
    contributions: [
      '将 NeRF 扩展到高光谱场景，为空间点和观察方向建模随波长变化的辐射与透射。',
      '采集包含 8 个场景、近 2000 张高光谱图像的双相机数据集并开展基线和光谱表示消融比较。',
      '展示该表示在高光谱超分辨率和成像传感器模拟中的应用潜力。'
    ]
  },
  {
    id: 'hypergs',
    title: 'HyperGS: Hyperspectral 3D Gaussian Splatting',
    shortTitle: 'HyperGS',
    year: 2025,
    venue: 'CVPR 2025',
    shortVenue: "CVPR'25",
    affiliation: '萨里大学',
    affiliationFull: '萨里大学（CVSSP）、I3D Robotics',
    category: 'spectral',
    authors: 'Christopher Thirgood, Oscar Mendez, Erin Ling, Jon Storey, Simon Hadfield',
    file: 'HyperGS-CVPR2025.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2412.12849'
    },
    figure: 'assets/figures/hypergs.webp',
    figureCaption: 'HyperGS 系统框图：在潜空间中融合高光谱高斯与视角相关 Hash MLP 进行光栅化，再解码还原完整光谱图像。',
    problem: 'NeRF 类方法可以表示高光谱场景，但训练和渲染开销较大；高维光谱数据也使直接套用 RGB 三维高斯表示变得困难。',
    context: 'HS-NeRF 等隐式方法能够建模高光谱辐射，却继承了 NeRF 的逐光线采样开销。RGB 版 3DGS 速度很快，但每个高斯直接存储完整光谱会带来高维参数、训练不稳定和冗余表示问题。',
    coreIdea: '仅将三维高斯的高光谱外观特征编码进紧凑的学习潜空间，再配合像素自适应密度函数与剪枝保持高效且稳定的新视角渲染。',
    contributions: [
      '提出基于 3DGS 的高光谱新视角合成框架，把高斯的高光谱外观特征映射到紧凑潜空间中进行光栅化与解码。',
      '采用像素自适应密度函数与高斯剪枝策略，改善高维光谱优化的稳定性与效率。',
      '建立高光谱新视角合成基准并比较多种方法，在真实和模拟场景上验证效果。'
    ]
  },
  {
    id: 'multimodal-studio',
    title: 'MultimodalStudio: A Heterogeneous Sensor Dataset and Framework for Neural Rendering across Multiple Imaging Modalities',
    shortTitle: 'MultimodalStudio',
    year: 2025,
    venue: 'CVPR 2025',
    shortVenue: "CVPR'25",
    affiliation: '帕多瓦大学',
    affiliationFull: '帕多瓦大学、索尼欧洲公司',
    category: 'data',
    authors: 'Federico Lincetto, Gianluca Agresti, Mattia Rossi, Pietro Zanuttigh',
    file: 'MultimodalStudio-CVPR2025.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2503.19673',
      project: 'https://lttm.github.io/MultimodalStudio/',
      code: 'https://github.com/LTTM/MultimodalStudio'
    },
    figure: 'assets/figures/multimodal-studio.webp',
    figureCaption: 'MMS-FW 框架概览：融合异构传感器未对齐多模态输入，统一渲染严格对齐的多模态新视角及几何法向/深度。',
    problem: '神经渲染多数依赖 RGB 数据，不同成像模态之间的信息迁移研究受限于多模态、多视角数据不足，以及传感器内参与数据形态不一致。',
    context: '现有 NeRF/GS 工作通常把 RGB 作为唯一输入，近红外、偏振和多光谱等模态往往分别建模。缺少同一场景、同一视点的异构传感器数据，也缺少能处理不同内参、通道数和未对齐帧的统一框架。',
    coreIdea: '用一个模块化的多模态 NeRF 接收异构传感器的原始帧和各自相机参数，学习共享场景表示并分别渲染每种模态。',
    contributions: [
      '发布包含 32 个场景、RGB、单色、近红外、偏振和多光谱五种模态的多视角数据集 MMS-DATA。',
      '提出模块化多模态 NeRF 框架 MMS-FW，支持不同通道数和不同相机参数的传感器数据。',
      '实验展示跨模态信息迁移可改善新视角渲染质量。'
    ]
  },
  {
    id: 'unmix-nerf',
    title: 'UnMix-NeRF: Spectral Unmixing Meets Neural Radiance Fields',
    shortTitle: 'UnMix-NeRF',
    year: 2025,
    venue: 'ICCV 2025',
    shortVenue: "ICCV'25",
    affiliation: '桑坦德工业大学',
    affiliationFull: '桑坦德工业大学、阿卜杜拉国王科技大学（KAUST）',
    category: 'materials',
    authors: 'Fabian Perez, Sara Rojas, Carlos Hinojosa, Hoover Rueda-Chacón, Bernard Ghanem',
    file: 'UnMix-NeRF-ICCV2025.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2506.21884',
      project: 'https://www.factral.co/UnMix-NeRF/',
      code: 'https://github.com/Factral/UnMix-NeRF'
    },
    figure: 'assets/figures/unmix-nerf.webp',
    figureCaption: 'UnMix-NeRF 框架：联合预测密度、材料丰度与缩放因子，并与可学习全局端元字典组合完成体渲染与光谱解混。',
    problem: '仅依靠 RGB 的三维语义分割难以区分颜色相近、光谱特征不同的材料；普通光谱新视角合成也没有充分利用材料混合结构。',
    context: 'RGB 语义分割回答的是“这是什么物体”，却无法可靠区分颜色相近但材料不同的表面。已有高光谱 NeRF 多数只把光谱当作额外输出维度，没有显式利用一个像素由多个材料端元混合而成的结构，因此无法自然得到材料分割或材料级编辑。',
    coreIdea: '在 NeRF 中显式学习全局材料端元字典和每个三维点的材料丰度，让光谱解混同时服务于新视角合成、无监督材料分割和场景编辑。',
    contributions: [
      '把光谱解混融入 NeRF，以全局端元字典表示材料光谱，以空间丰度表示各材料的混合比例。',
      '利用预测丰度实现无需材料标注的材料聚类与三维分割。',
      '通过编辑端元支持按材料控制场景外观，并构建带三维材料标注的合成数据用于评估。'
    ]
  },
  {
    id: 'dd-hgs',
    title: 'Diffusion-Denoised Hyperspectral Gaussian Splatting',
    shortTitle: 'DD-HGS',
    year: 2026,
    venue: '3DV 2026',
    shortVenue: "3DV'26",
    affiliation: '佐治亚理工学院',
    affiliationFull: '佐治亚理工学院',
    category: 'spectral',
    authors: 'Sunil Kumar Narayanan, Lingjun Zhao, Lu Gan, Yongsheng Chen',
    file: 'DD-HGS-3DV2026.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2505.21890',
      project: 'https://dragonpg2000.github.io/DDHGS-website/'
    },
    figure: 'assets/figures/dd-hgs.webp',
    figureCaption: 'DD-HGS 框架：以波长编码预测球谐偏移，结合扩散去噪模块与 KL 散度光谱损失提升高光谱渲染保真度。',
    problem: '高光谱 NeRF 的训练与渲染速度较慢，直接扩展三维高斯溅射又难以保持高光谱细节与光谱保真度。',
    context: '农业高光谱分析需要在三维空间定位作物的光谱和营养信息。NeRF 能表示高光谱场景但训练慢，普通 3DGS 虽快却容易在连续波段上产生噪声和细节缺失，尤其是在真实植物场景中。',
    coreIdea: '把波长感知球谐、KL 散度光谱约束和扩散去噪器组合到高光谱 3DGS 中，用显式表示的速度恢复更平滑、更可信的光谱。',
    contributions: [
      '将三维高斯溅射扩展到高光谱场景，使用波长相关球谐表示外观。',
      '结合基于 KL 散度的光谱损失和扩散去噪器，改善光谱重建质量。',
      '在 Hyper-NeRF 数据集的真实高光谱场景上进行评估，面向农业场景的新视角合成。'
    ]
  },
  {
    id: 'swr',
    title: 'Spectral World Renderer: Unified 3D Hyperspectral Unmixing',
    shortTitle: 'SWR',
    year: 2026,
    venue: 'arXiv 2026',
    shortVenue: "arXiv'26",
    affiliation: '纽约州立大学奥尔巴尼分校',
    affiliationFull: '纽约州立大学奥尔巴尼分校、阳明交通大学、成功大学',
    category: 'materials',
    authors: 'Chia-Ming Lee, Yu-Jou Hsiao, Ming-Ching Chang, Xin Li, Yu-Lun Liu, Chih-Chung Hsu',
    file: 'SWR-Arxiv2610.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2610.19520',
      project: 'https://ming053l.github.io/Spectral-World-Renderer/',
      code: 'https://github.com/ming053l/Spectral-World-Renderer',
      dataset: 'https://huggingface.co/datasets/ming0531/SWR-Bench'
    },
    figure: 'assets/figures/swr.webp',
    figureCaption: 'SWR 重建与解混流程：先用 RGB 拟合高斯骨架，冻结几何后再解码共享端元字典上的材料丰度与混合光谱。',
    problem: '高光谱高斯表示能重建光谱，但材料识别往往留给逐像素后处理；真实数据又缺少像素级材料标签和亚像素比例标注。',
    context: '已有高光谱高斯方法主要追求每个像素的光谱重建，材料解混需要在渲染后逐像素执行，难以保持三维一致性。真实多视角高光谱数据还普遍没有材料类别和亚像素比例标注，限制了材料查询、分割和跨视角分析。',
    coreIdea: '在 RGB 初始化的三维高斯骨架上直接解码共享端元字典的材料丰度，把光谱重建、材料解混和三维查询放进同一个显式表示。',
    contributions: [
      '提出材料感知的显式三维表示，在统一框架中进行光谱重建与光谱解混。',
      '从 RGB 图像拟合高斯场景骨架，再从光线与高斯的交互中解码共享端元字典上的材料丰度。',
      '支持跨视角的材料查询、光谱查询和丰度可视化，并构建合成基准评测材料识别。'
    ]
  },
  {
    id: 'hod',
    title: 'HOD: The Hyperspectral Object Dataset',
    shortTitle: 'HOD',
    year: 2026,
    venue: 'arXiv 2026',
    shortVenue: "arXiv'26",
    affiliation: '萨里大学',
    affiliationFull: '萨里大学',
    category: 'data',
    authors: 'Enis Baty, Christopher Thirgood, Simon Hadfield',
    file: 'HOD-Arxiv2612.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2612.04602'
    },
    figure: 'assets/figures/hod.webp',
    figureCaption: 'HOD 数据集概览：涵盖 54 个日常物体场景，配对多视角 141 波段高光谱快照与高分辨率 RAW RGB 图像。',
    problem: '高光谱图像提供材料光谱信息，RGB 提供高空间细节，但缺少跨视角、准确标定且同时配对高分辨率 RGB 的高光谱数据集。',
    context: '已有高光谱三维数据集数量少、视角有限，很多工作只能从高光谱数据合成伪 RGB，无法测量真实 RGB 与高光谱的互补性。单独的 RGB 数据又缺乏可用于材料识别的光谱身份，跨模态新视角合成因此缺少可靠基准。',
    coreIdea: '采集每个物体场景的多视角 141 波段高光谱快照和 33MP RAW RGB，并提供精确的跨模态标定，让 RGB–高光谱互补性可以被直接测量。',
    contributions: [
      '提出 HOD 数据集，包含 54 个日常物体场景和 4,428 个视点。',
      '每个视点配对 141 波段高光谱快照与 33MP 无损 RAW RGB，并提供跨模态和跨视点标定位姿。',
      '基准测试高光谱与 RGB 新视角合成、联合重建和 RGB 到高光谱预测，分析两种模态的互补性。'
    ]
  },
  {
    id: 'dah-gs',
    title: 'DAH-GS: Degradation-Aware Hyperspectral Gaussian Splatting from Compressive Spectral Measurements',
    shortTitle: 'DAH-GS',
    year: 2026,
    venue: 'arXiv 2026',
    shortVenue: "arXiv'26",
    affiliation: '湖南大学',
    affiliationFull: '湖南大学',
    category: 'spectral',
    authors: 'Yuqiao He, Xiaoyan Liu, Jianxu Mao, Wenbin He, Ating Yin, Caiping Liu, Yaonan Wang, Hui Zhang, Yurong Chen',
    file: 'DAH-GS-Arxiv2612.pdf',
    links: {
      paper: 'https://arxiv.org/abs/2612.08164'
    },
    figure: 'assets/figures/dah-gs.webp',
    figureCaption: 'DAH-GS 框架：将 CASSI 前向退化与逐帧几何修正嵌入低秩高光谱 3DGS 优化，直接在测量域端到端重建。',
    problem: 'CASSI 可快速采集压缩光谱测量，但逐视角恢复高光谱图像是病态问题，且标定误差和采集中的几何扰动会进一步降低重建质量。',
    context: 'CASSI 用一次二维压缩测量替代逐波段扫描，适合快速多视角采集，但每个测量都对应一个病态反演问题。传统做法先逐帧重建高光谱图像再学习三维表示，误差会层层传递，而且固定成像算子无法适应掩模标定误差和逐帧机械扰动。',
    coreIdea: '不再逐视角恢复高光谱图像，而是把 CASSI 前向模型直接嵌入高光谱 3DGS 优化，让共享三维场同时解释多视角测量和变化的成像退化。',
    contributions: [
      '提出 DAH-GS，直接从多视角 CASSI 测量学习共享高光谱三维高斯表示，跳过逐视角高光谱重建。',
      '将 CASSI 前向成像模型纳入优化，在测量域中约束渲染结果。',
      '联合估计全局成像参数与逐帧几何修正，以适应系统失配和采集扰动，并搭建真实 CASSI 系统采集数据。'
    ]
  }
];
