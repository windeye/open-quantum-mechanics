# 量子阶梯 · Quantum Ladder

[English](./README.md) | **简体中文**

一个开源的交互式量子物理课程网站——从直觉与正式推导出发，一路连接到现实工程与实验检验，并将视野从非相对论量子力学延伸到相对论量子力学、量子场论、标准模型、原子核与凝聚态物理。

全站采用静态优先架构、零后端，结合公式驱动的 3D/2D 交互实验台与「深色舞台 + 纸面阅读」的原创视觉体系。

## 预览

![量子阶梯桌面首屏预览](docs/previews/m05-hero.png)

[完整桌面截图](docs/previews/m05-full.png) · [移动端截图](docs/previews/m05-mobile.png)

## 特性

- **交互式 3D 布洛赫球（`/`）**：支持拖动旋转、调节极角 $\theta$ 与相对相位 $\phi$、切换测量轴（`z` / `x` / `y`）与拉莫尔进动演示；内置离屏自动暂停、尊重 `prefers-reduced-motion`，并在 WebGL 不可用或上下文丢失时自动降级为 2D SVG 视图。
- **三轨阅读 + 现实连接**：每章区分「直觉 / 推导 / 深入」三种阅读深度，并配有「现实连接」卡片，逐项核对物理机制、数量级与模型边界（例如：自旋-1/2 → 3 T 医院 MRI 的 128 MHz 射频共振）。
- **全书目录与三栏阅读骨架（`/lessons`）**：覆盖七卷 43 章与 T1–T5 工具箱，采用「左侧全书目录 + 中间正文 + 右侧章节信息」的三栏布局，未上线章节清晰标注占位状态。
- **跨卷专题（`/topics/periodic-table`）**：把量子数、泡利原理、构造原理与元素周期表的结构和周期律串起来，连接 L9、L11、L20、L23、L39；不改动 43 章编号。
- **物理核与渲染解耦**：纯 TypeScript 物理计算模块位于 `src/lib/physics/`，由 Vitest 单元测试校验，不与渲染逻辑混写。
- **构建期公式排版**：所有数学公式在构建期由 KaTeX 渲染，正文保持零运行时公式解析开销。

## 课程范围

| 部分 | 主题 | 章节 |
| --- | --- | --- |
| 第一卷 | 量子世界的建立 | L1–L5 |
| 第二卷 | 波动力学、可解系统与自旋 | L6–L11 |
| 第三卷 | 信息、测量与多种表述 | L12–L16 |
| 第四卷 | 对称性、多体、统计与近似 | L17–L22 |
| 第五卷 | 相对论量子力学、量子场论与量子光学 | L23–L30 |
| 第六卷 | 标准模型、粒子与宇宙 | L31–L36 |
| 第七卷 | 有效世界：核、凝聚态与拓扑 | L37–L43 |
| 工具箱 | 数学、分析力学、群论、场论与计算补充 | T1–T5 |

## 快速开始

需要 **Node.js ≥ 22.23.4**（`.nvmrc` 指定为 Node 24）和 **pnpm 10**。

```bash
nvm use
pnpm install
pnpm dev
```

访问 <http://127.0.0.1:4321/>。

### 常用命令

```bash
pnpm dev         # 启动本地开发服务器
pnpm build       # 构建静态站点到 dist/
pnpm preview     # 预览生产构建
pnpm check       # 运行 Astro 与 TypeScript 类型检查
pnpm test        # 运行 Vitest 物理核单元测试
pnpm screenshot  # 使用本机 Chrome 截取桌面/移动端预览（需先运行 dev）
```

## 技术栈

- **框架**：Astro 7 + MDX + React 19 岛
- **3D 与可视化**：Three.js + React Three Fiber + Drei（按需懒加载 + 2D SVG/Canvas 回退）
- **数学排版**：KaTeX（`remark-math` + `rehype-katex`）
- **测试与工程**：TypeScript + Vitest + Playwright Core

## 目录结构

```text
src/
  components/        # 交互舞台、3D 场景、2D 回退、Callout、Math 与导航组件
  data/              # 全书目录数据（七卷 43 章 + T1–T5）
  layouts/           # BaseLayout 与三栏 BookLayout
  lib/physics/       # 纯 TypeScript 物理核与 Vitest 单元测试
  pages/             # 首页样片（/）、全书目录（/lessons）、章节与专题路由
  styles/            # 设计变量与全局样式
scripts/             # 本地预览截图脚本
docs/previews/       # README 预览截图
```

## 路线图

- [x] 交互式布洛赫球舞台（3D + 2D 回退）与 L9 样章
- [x] 七卷 43 章全书目录（`/lessons`）与三栏阅读骨架
- [ ] MDX 内容集合、首批正文（L1–L2）与双缝交互实验台
- [ ] 跨卷专题「元素周期表与量子力学」的完整正文与周期表浏览器
- [ ] 本地学习进度（`localStorage`）与交互式理论关系图谱（`/atlas`）
- [ ] 第一至三卷核心实验台（不确定波包、势阱、谐振子、氢原子轨道云、贝尔实验台、路径积分）
- [ ] 第四至七卷、工具箱 T1–T5、应用地图（`/applications`）与书架（`/bookshelf`）持续推进

## 参与贡献

欢迎任何形式的贡献——包括物理内容审校、交互实验台、可视化图表与无障碍优化。提交 PR 前请先阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 开源协议

- **源代码**：[MIT License](./LICENSE)
- **课程正文与原创图示**：[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
