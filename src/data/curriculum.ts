export type Depth = 'A' | 'A/B' | 'B' | 'B/C' | 'C';

export type ChapterStatus = 'sample' | 'planned' | 'draft' | 'published';

export interface ChapterSection {
  title: string;
  /** 已写入正文的小节，可链接到章节页内的标题锚点。 */
  anchor?: string;
}

export interface Chapter {
  code: string;
  slug: string;
  title: string;
  depth: Depth;
  summary: string;
  status: ChapterStatus;
  sections?: ChapterSection[];
  /** 扩展章可跳过，不影响主线理解。 */
  extended?: boolean;
}

export interface Volume {
  number: number;
  label: string;
  title: string;
  question: string;
  lead: string;
  chapters: Chapter[];
}

export interface ToolboxEntry {
  code: string;
  title: string;
  summary: string;
  serves: string[];
}

export interface SpecialTopic {
  slug: string;
  title: string;
  summary: string;
  /** 入口挂靠的卷；专题本身可以跨卷连接。 */
  volume: number;
  relatedChapters: string[];
  status: ChapterStatus;
  outline: string[];
}

export const volumes: Volume[] = [
  {
    number: 1,
    label: '第一卷',
    title: '量子世界的建立',
    question: '为什么必须放弃经典物理？量子规则是什么？',
    lead: '从黑体辐射、光电效应与双缝实验出发，把「量子化」还原为概率幅；先建立规则，再谈计算。',
    chapters: [
      {
        code: 'L1',
        slug: 'old-physics-cracks',
        title: '旧物理的裂缝',
        depth: 'A',
        summary: '黑体辐射、光电效应、原子稳定性与分立光谱：经典物理为什么无法解释这四类现象。',
        status: 'draft',
        sections: [
          { title: '黑体辐射', anchor: '1-黑体辐射' },
          { title: '光电效应' },
          { title: '原子稳定性与分立光谱' },
          { title: '低温比热' },
          { title: '康普顿散射' },
          { title: '旧量子论的边界' },
        ],
      },
      {
        code: 'L2',
        slug: 'double-slit',
        title: '双缝实验：量子世界的入口',
        depth: 'A',
        summary: '单个粒子的干涉图案，说明相加的不是概率，而是概率幅。',
        status: 'planned',
      },
      {
        code: 'L3',
        slug: 'math-and-dirac-notation',
        title: '数学准备与狄拉克记号',
        depth: 'A',
        summary: '用 bra–ket、内积与算符，建立全书共用的量子语法。',
        status: 'planned',
      },
      {
        code: 'L4',
        slug: 'postulates-measurement-composite-systems',
        title: '公设、测量与复合系统',
        depth: 'A',
        summary: '态、测量、演化与张量积：量子规则的最小完整清单。',
        status: 'planned',
      },
      {
        code: 'L5',
        slug: 'uncertainty-complementarity-classical-limit',
        title: '不确定性、互补性与经典极限',
        depth: 'A',
        summary: '从对易关系推出不确定性，理解量子与经典的分界。',
        status: 'planned',
      },
    ],
  },
  {
    number: 2,
    label: '第二卷',
    title: '波动力学、可解系统与自旋',
    question: '怎样真正解一个量子系统？薛定谔方程在哪里出现？',
    lead: '开始真正计算：从抽象的演化规则写出薛定谔方程，求解势场、谐振子、角动量与氢原子，再进入有限维的自旋系统。',
    chapters: [
      {
        code: 'L6',
        slug: 'schrodinger-equation',
        title: '薛定谔方程：从哈密顿量到波动力学',
        depth: 'A',
        summary: '把抽象演化写成位置表象的微分方程，并用波函数计算。',
        status: 'planned',
      },
      {
        code: 'L7',
        slug: 'one-dimensional-potentials',
        title: '一维势场：束缚、散射与隧穿',
        depth: 'A',
        summary: '从势阱、势垒到隧穿：设定势、解方程、匹配边界条件。',
        status: 'planned',
      },
      {
        code: 'L8',
        slug: 'harmonic-oscillator',
        title: '谐振子：升降算符与场模式的雏形',
        depth: 'A',
        summary: '用升降算符求解谐振子，看见每个场模式的雏形。',
        status: 'planned',
      },
      {
        code: 'L9',
        slug: 'spin-and-qubits',
        title: '自旋与量子比特',
        depth: 'A',
        summary: '二维 Hilbert 空间、布洛赫球、测量与进动。',
        status: 'sample',
      },
      {
        code: 'L10',
        slug: 'angular-momentum-rotations',
        title: '角动量、旋转与对称性',
        depth: 'A/B',
        summary: '从旋转对称性推出角动量代数、多重态与旋量。',
        status: 'planned',
      },
      {
        code: 'L11',
        slug: 'hydrogen-atom',
        title: '氢原子：第一个真正的原子',
        depth: 'A',
        summary: '分离变量解氢原子，分清非相对论能级与精细结构。',
        status: 'planned',
      },
    ],
  },
  {
    number: 3,
    label: '第三卷',
    title: '信息、测量与多种表述',
    question: '测量与信息意味着什么？同一理论为什么有多种写法？',
    lead: '把测量与信息放到中心，回答纠缠为什么不是超光速通信；然后正面处理薛定谔、海森堡、狄拉克与费曼的写法关系。',
    chapters: [
      {
        code: 'L12',
        slug: 'entanglement-and-bell',
        title: '纠缠与贝尔不等式',
        depth: 'A',
        summary: '贝尔态、CHSH 与无信号原理：相关不等于传信。',
        status: 'planned',
      },
      {
        code: 'L13',
        slug: 'mixed-states-decoherence',
        title: '混合态、退相干与开放系统',
        depth: 'B',
        summary: '密度矩阵、偏迹与退相干：宏观经典性如何出现。',
        status: 'planned',
      },
      {
        code: 'L14',
        slug: 'quantum-information-and-technology',
        title: '量子信息与量子技术',
        depth: 'B',
        summary: '量子比特、门、线路、纠错与各平台的技术地图。',
        status: 'planned',
      },
      {
        code: 'L15',
        slug: 'schrodinger-heisenberg-dirac',
        title: '薛定谔、海森堡与狄拉克：同一理论的三种写法',
        depth: 'A',
        summary: '薛定谔图像、海森堡图像与狄拉克变换理论的等价性。',
        status: 'planned',
      },
      {
        code: 'L16',
        slug: 'feynman-path-integral',
        title: '费曼路径积分：第四种写法与等价性',
        depth: 'B',
        summary: '传播子与历史求和：同一理论的第四种计算语言。',
        status: 'planned',
      },
    ],
  },
  {
    number: 4,
    label: '第四卷',
    title: '对称性、多体、统计与近似',
    question: '多电子结构、量子统计与近似如何组织？',
    lead: '进入朗道式的方法传统：先看对称性，再看全同粒子，再在无法精确求解时选择受控近似，并走向多电子结构与有限温度统计。',
    chapters: [
      {
        code: 'L17',
        slug: 'symmetry-conservation-noether',
        title: '对称性、守恒律与诺特定理',
        depth: 'B',
        summary: '对称性、生成元与守恒律；规范对称性的第一个例子。',
        status: 'planned',
      },
      {
        code: 'L18',
        slug: 'identical-particles-second-quantization',
        title: '全同粒子、泡利原理与二次量子化',
        depth: 'A/B',
        summary: '全同粒子、泡利原理与 Fock 空间中的产生/湮灭算符。',
        status: 'planned',
      },
      {
        code: 'L19',
        slug: 'approximation-methods',
        title: '近似方法：微扰、含时跃迁、变分、WKB 与几何相位',
        depth: 'A',
        summary: '微扰、含时跃迁、变分、WKB 与 Berry 相位。',
        status: 'planned',
      },
      {
        code: 'L20',
        slug: 'many-electron-atoms-molecules',
        title: '多电子原子、分子与化学键',
        depth: 'B',
        summary: '从氢原子到多电子原子、分子轨道与化学键。',
        status: 'planned',
      },
      {
        code: 'L21',
        slug: 'scattering-resonance-s-matrix',
        title: '散射、共振与 S 矩阵',
        depth: 'A/B',
        summary: '截面、分波、共振与 S 矩阵：通往 QFT 的桥梁。',
        status: 'planned',
      },
      {
        code: 'L22',
        slug: 'finite-temperature-quantum-statistics',
        title: '有限温度量子统计与热场论初步',
        depth: 'B/C',
        summary: '密度算符、配分函数、量子气体与热场论初步。',
        status: 'planned',
      },
    ],
  },
  {
    number: 5,
    label: '第五卷',
    title: '相对论量子力学、量子场论与量子光学',
    question: '相对论量子力学怎样出现自旋与反粒子？场论如何成为语言？光场如何量子化？',
    lead: '先认真处理相对论性单粒子框架，再看它为什么必须让位于场论；随后以量子光学把场论带回光子、腔与测量。',
    chapters: [
      {
        code: 'L23',
        slug: 'relativistic-quantum-mechanics',
        title: '相对论量子力学：克莱因–戈登与狄拉克方程',
        depth: 'B',
        summary: 'Klein–Gordon、狄拉克方程、自旋与反粒子。',
        status: 'planned',
      },
      {
        code: 'L24',
        slug: 'why-quantum-field-theory',
        title: '为什么需要量子场论',
        depth: 'B',
        summary: '固定粒子数为何失效；场量子化如何给出自洽图像。',
        status: 'planned',
      },
      {
        code: 'L25',
        slug: 'free-quantum-fields-and-particles',
        title: '自由量子场与粒子',
        depth: 'B',
        summary: '标量场、狄拉克场与电磁场的模式展开：粒子是场的激发。',
        status: 'planned',
      },
      {
        code: 'L26',
        slug: 'interactions-s-matrix-feynman',
        title: '相互作用、S 矩阵与费曼图',
        depth: 'B',
        summary: '相互作用绘景、Dyson 级数、费曼规则与微扰计算。',
        status: 'planned',
      },
      {
        code: 'L27',
        slug: 'path-integral-field-theory',
        title: '场论的路径积分',
        depth: 'C',
        summary: '从粒子路径到场构型：场论的路径积分与规范固定。',
        status: 'planned',
      },
      {
        code: 'L28',
        slug: 'gauge-principle-yang-mills',
        title: '规范原理与杨–米尔斯理论',
        depth: 'B',
        summary: '局域对称性如何要求规范场与协变导数。',
        status: 'planned',
      },
      {
        code: 'L29',
        slug: 'renormalization-effective-field-theory',
        title: '重整化、能标与有效场论',
        depth: 'B/C',
        summary: '发散、重整化、跑动耦合与有效场论的组织方式。',
        status: 'planned',
      },
      {
        code: 'L30',
        slug: 'quantum-optics',
        title: '量子光学',
        depth: 'B',
        summary: '光场量子化、相干/压缩态与原子-光相互作用。',
        status: 'planned',
        extended: true,
      },
    ],
  },
  {
    number: 6,
    label: '第六卷',
    title: '标准模型、粒子与宇宙',
    question: '粒子是什么？标准模型如何建立、如何检验？它在早期宇宙中如何被使用？',
    lead: '在已知的 QFT 语言内组装标准模型：规范群、物质内容、希格斯机制与 QCD；再划出它不能回答的问题，把模型放进早期宇宙的热历史。',
    chapters: [
      {
        code: 'L31',
        slug: 'quantum-chromodynamics',
        title: '量子色动力学：颜色与强相互作用',
        depth: 'B',
        summary: '颜色、胶子、渐近自由与禁闭；强子的 QCD 图像。',
        status: 'planned',
      },
      {
        code: 'L32',
        slug: 'electroweak-higgs',
        title: '电弱统一与希格斯机制',
        depth: 'B',
        summary: '电弱对称破缺、希格斯机制与质量的来源。',
        status: 'planned',
      },
      {
        code: 'L33',
        slug: 'particle-spectrum-generations-neutrinos',
        title: '粒子谱、代结构与中微子',
        depth: 'B',
        summary: '标准模型粒子表、CKM/PMNS 混合与中微子。',
        status: 'planned',
      },
      {
        code: 'L34',
        slug: 'testing-the-standard-model',
        title: '如何检验标准模型',
        depth: 'B',
        summary: '加速器、探测器、截面与精密测量如何检验模型。',
        status: 'planned',
      },
      {
        code: 'L35',
        slug: 'standard-model-boundaries',
        title: '标准模型的边界与超越',
        depth: 'B',
        summary: '标准模型解释不了什么，以及候选取证的现状。',
        status: 'planned',
      },
      {
        code: 'L36',
        slug: 'particle-cosmology',
        title: '粒子宇宙学',
        depth: 'B/C',
        summary: '热大爆炸、原初核合成、CMB 与暗物质。',
        status: 'planned',
        extended: true,
      },
    ],
  },
  {
    number: 7,
    label: '第七卷',
    title: '有效世界：核、凝聚态与拓扑',
    question: '朗道式有效描述如何连接原子核、材料、拓扑相与宏观世界？整张地图怎样闭合？',
    lead: '为什么不懂最深的理论也能可靠描述核、金属、超导体与恒星？最后把全书收束成一张可查询、可继续扩展的关系图谱。',
    chapters: [
      {
        code: 'L37',
        slug: 'landau-effective-description',
        title: '朗道式有效描述：准粒子、费米液体与对称破缺',
        depth: 'B',
        summary: '准粒子、费米液体、序参量与朗道式有效描述。',
        status: 'planned',
      },
      {
        code: 'L38',
        slug: 'qcd-to-nuclei',
        title: '从 QCD 到原子核',
        depth: 'B/C',
        summary: '从 QCD 低能到核子、核力、壳模型与中子星。',
        status: 'planned',
      },
      {
        code: 'L39',
        slug: 'band-theory-semiconductors',
        title: '周期势、能带与半导体',
        depth: 'A/B',
        summary: 'Bloch 定理、能带、掺杂与半导体器件。',
        status: 'planned',
      },
      {
        code: 'L40',
        slug: 'superconductivity-superfluidity',
        title: '超导、超流与宏观量子世界',
        depth: 'B',
        summary: 'BCS 配对、约瑟夫森效应与宏观量子现象。',
        status: 'planned',
      },
      {
        code: 'L41',
        slug: 'topological-matter-quantum-hall',
        title: '拓扑物态与量子霍尔',
        depth: 'B/C',
        summary: '能带拓扑、量子霍尔、边缘态与拓扑序。',
        status: 'planned',
        extended: true,
      },
      {
        code: 'L42',
        slug: 'foundations-interpretations',
        title: '基础问题、诠释与开放前沿',
        depth: 'C',
        summary: '测量问题、量子引力的边界，以及事实与诠释的区分。',
        status: 'planned',
      },
      {
        code: 'L43',
        slug: 'full-atlas',
        title: '全书总图：同一理论的多重面孔',
        depth: 'C',
        summary: '用一张关系图收束七卷，并给出下一步阅读入口。',
        status: 'planned',
      },
    ],
  },
];

export const toolbox: ToolboxEntry[] = [
  {
    code: 'T1',
    title: '数学基础',
    summary: '复数与相位、线性代数、Hilbert 空间、算符、傅里叶与 δ 函数。',
    serves: ['L3', 'L15–L16', 'L18–L19'],
  },
  {
    code: 'T2',
    title: '分析力学与作用量',
    summary: '最小作用量、拉格朗日量与哈密顿量、泊松括号、诺特定理。',
    serves: ['L16', 'L17', 'L23–L29'],
  },
  {
    code: 'T3',
    title: '群论、表示与旋量',
    summary: '群与李代数、SU(2)/SU(3)、Lorentz 群与旋量表示。',
    serves: ['L9–L10', 'L17–L18', 'L23', 'L28–L33'],
  },
  {
    code: 'T4',
    title: '场论数学',
    summary: '泛函积分、高斯积分、Grassmann 数、正规化与 Euclidean 转动。',
    serves: ['L27', 'L29'],
  },
  {
    code: 'T5',
    title: '计算量子物理与数值方法',
    summary: '对角化、变分、量子蒙特卡洛、张量网络、误差与收敛。',
    serves: ['L20', 'L22', 'L27', 'L30', 'L36', 'L39', 'L41'],
  },
];

export const specialTopics: SpecialTopic[] = [
  {
    slug: 'periodic-table',
    title: '元素周期表与量子力学',
    summary:
      '从四条量子规则与能级填充，解释周期表为什么长这样，以及周期律怎样从电子排布中出现。',
    volume: 4,
    relatedChapters: ['L9', 'L11', 'L20', 'L23', 'L39'],
    status: 'planned',
    outline: [
      '周期表不是经验排序，而是多电子原子量子结构的可视化。',
      '四个量子数、泡利原理与构造原理如何决定壳层和亚壳层容量。',
      '周期长度 2、8、8、18、18、32 从哪里来。',
      '族与周期律：原子半径、电离能与电负性如何随电子排布变化。',
      '例外与边界：4s/3d 填充顺序、电子关联与重元素的相对论效应。',
      '交互实验：点击元素查看电子排布、轨道填充与周期趋势。',
    ],
  },
];

export const chapters = volumes.flatMap((volume) =>
  volume.chapters.map((chapter) => ({ ...chapter, volume })),
);

export const statusLabels: Record<ChapterStatus, string> = {
  sample: '样片',
  planned: '即将上线',
  draft: '写作中',
  published: '已上线',
};

export function findChapter(slug: string) {
  return chapters.find((chapter) => chapter.slug === slug);
}

export function findVolume(number: number) {
  return volumes.find((volume) => volume.number === number);
}

export function findTopic(slug: string) {
  return specialTopics.find((topic) => topic.slug === slug);
}

export function adjacentChapters(slug: string) {
  const index = chapters.findIndex((chapter) => chapter.slug === slug);

  return {
    previous: index > 0 ? chapters[index - 1] : undefined,
    next: index >= 0 && index < chapters.length - 1 ? chapters[index + 1] : undefined,
  };
}
