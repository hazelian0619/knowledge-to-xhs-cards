# AI 主视觉提示词系统

本文件规定“图像模型负责什么、浏览器排版负责什么”。它适用于任意课程主题，不包含任何固定课程知识。

## 一、职责边界

- **Image V2**：为每一页生成一张无文字的主视觉。它必须让读者先看出空间、方向、对比、因果或取舍；不能把它当成背景装饰。
- **HTML/CSS**：放所有中文标题、结论、术语、公式、箭头、数据、编号和页脚。这样不会出现中文乱码、错位或不可编辑文本。
- **编辑判断**：决定每页要回答的一个问题、关系类型、信息密度、证据边界和图片是否真的解释该关系。

发布版的每一页都必须有一张选中的无文字 AI 主视觉。若一页本来可用纯 SVG 讲清，也仍需将 SVG 的关系转译成具有空间直觉的主视觉；SVG 可以保留作精确叠层，但不能取代主视觉。

## 二、全局风格锁

把下面这段固定在每一页的 `generation_prompt` 开头；之后只替换主题、关系和构图。

```text
Text-free editorial teaching illustration for a vertical 3:4 Chinese knowledge carousel.
Bright quiet editorial magazine art, tactile paper grain and restrained risograph texture,
clean 2D illustrative spatial composition, indigo #0A1F3D and cobalt #315D93 as the
structural colors, muted teal #278B8A for exploration or validated paths, restrained coral
#D7654B for risk, constraint or trap, warm-cool off-white paper field. Crisp silhouettes,
gentle soft shadow, a little physical depth but no glossy 3D. The visual itself must make
the relationship understandable at phone size. Reserve clean negative space in the top 24%
and bottom 18% for browser-set Chinese typography. No text of any language, no letters,
numbers, formulas, code, UI cards, watermark, logo, stock-photo collage, decorative people,
chaotic arrows, neon gradients, or generic business infographic look.
```

**颜色语义不应机械复制。** 若主题不涉及“风险”或“探索”，珊瑚和青绿可以不出现；但同一 deck 内相同概念必须保持相同颜色和空间隐喻。

## 三、每页字段

在 `page-spec.json` 的每个 page 内填写：

```json
{
  "boundary_statement": "本页结论成立的条件、证据范围或不讨论的例外。",
  "ai_visual": {
    "required": true,
    "asset_file": "assets/03-main-visual.png",
    "role": "用同一地形呈现三种搜索策略的空间差异",
    "subject": "同一片多峰山地中的三条不同路线",
    "spatial_relation": "灰色离散点、珊瑚近邻爬升、青绿多点分散覆盖",
    "safe_text_zones": ["top 24%", "bottom 18%"],
    "overlay_plan": "上方标题；下方三条短标签和记忆锚点；不在山峰上压字。",
    "generation_prompt": "完整、可单独复用的已解析提示词",
    "avoid": ["text", "letters", "numbers", "formula", "watermark"]
  }
}
```

| 字段 | 防止的问题 |
| --- | --- |
| `role` | 只有“好看”没有教学任务 |
| `subject` | 模型生成泛泛场景，无法稳定复刻 |
| `spatial_relation` | 元素位置、路径和方向不表达真实关系 |
| `safe_text_zones` + `overlay_plan` | 后续中文压住关键物体，排版失控 |
| `generation_prompt` | 无法追溯图像为什么这样生成 |
| `asset_file` + manifest hash | 无法确认最终渲染的是哪一张 |

## 四、七类关系模板

先选关系，再写提示词；不要从“想画什么装饰”反推知识关系。将下面的 `[方括号]` 替换为该主题事实。

### 1. 地形 / 路径（terrain）

适用：搜索、局部性、状态空间、困难地形、成本或距离。

```text
[STYLE LOCK]
An asymmetric [terrain / map / field] seen from [overhead / oblique] view. [entity A]
starts at [location], while [entity B] reaches [different location]. Make [the critical
barrier / local peak / plateau / route cost] physically obvious through height, distance,
or terrain texture. Use [teal] only for [validated or exploratory route] and [coral] only
for [trap or invalid route]. The reader must infer [one precise relation] before reading labels.
```

### 2. 组成 / 系统（components）

适用：一个机制由若干角色或约束构成。

```text
[STYLE LOCK]
An editorial workbench / cross-section / machine-like scene centered on [core object].
Place [component 1], [component 2], [component 3], [component 4] around it so their
physical roles are different: [filter], [measure], [transform], [store]. Connections are
quiet material flows or spatial adjacency, not diagram arrows. Make [the ordering or gate]
visually undeniable. No labels inside the image.
```

### 3. 同场景对比（comparison）

适用：方法、策略、架构或决策的差异。

```text
[STYLE LOCK]
One continuous shared scene, not separate cards. Show [strategy A], [strategy B], and
[strategy C] reacting to exactly the same [environment]. Their paths, coverage, retained
objects, or stopping points should reveal [comparison dimensions]. Preserve one common
starting condition. The scene should make it clear that the strategies solve the same task
but spend resources differently.
```

### 4. 因果链 / 反馈闭环（causal-loop）

适用：机制、误差放大、循环、积累或坍缩。

```text
[STYLE LOCK]
A single tangible loop: [state] changes into [action], becomes [evidence], enters [memory],
and returns to influence [next state]. Render the loop through objects handed, routed, sorted,
or accumulated in a physical scene. Emphasize [the point at which information is lost /
feedback enters]. Do not draw a generic circular arrow diagram.
```

### 5. 层级 / 分层（hierarchy）

适用：抽象层、依赖、权限、协议栈、树或递归结构。

```text
[STYLE LOCK]
A vertical layered or branching spatial structure for [system]. The base represents
[foundation], the middle represents [transformation], and the top represents [decision/output].
Show dependency through support, nesting, or material flow. The viewer should see that
[higher layer] cannot stand without [lower layer], without needing labels.
```

### 6. 决策分流（decision）

适用：探索/利用、条件分支、资源分配、控制策略。

```text
[STYLE LOCK]
At a clear fork, [limited resource] can move toward [option A] or [option B]. Build a
visible signal source that justifies the choice: [measurement / stability / uncertainty /
constraint]. Make the trade-off physical through distance, remaining supplies, terrain,
or a split route. Do not imply one branch always wins.
```

### 7. 工程证据闭环（evidence-loop）

适用：软件、实验、评估、数据管线、监控或产品迭代。

```text
[STYLE LOCK]
An engineering evidence loop in one coherent physical scene: [proposal] enters a visible
[controlled evaluator], legal results pass into [measurement], and the measured record enters
[archive / selection point] before producing the next proposal. A rejected path must visibly
stop at [hard constraint]. Emphasize that [external evaluator] decides the result, not the
generator. Use no text or code inside the image.
```

## 五、生成、选择和落盘

1. 完成 `teaching-brief.json` 和 `page-spec.json` 后，把“风格锁 + 一类关系模板 + 本页事实”写成**完整**提示词。
2. 使用 Image V2，一张主视觉对应一次独立生成；不要让同一张生成图承担两页不同问题。
3. 目检：有无文字/字母/公式、关系方向是否正确、核心物体有无被裁掉、上/下留白能否放中文、是否像素材拼贴。
4. 将选图放进 deck 的 `assets/`，在 HTML 用 `<img data-ai-visual-page="NN" src="assets/NN-main-visual.png">` 引用。
5. 在 `asset-manifest.json` 中记录每页一项：`page_id`、`file`、`role`、`model_or_provenance`、`prompt`、`crop`、`sha256`。`prompt` 必须等于或包含该页 `generation_prompt`。
6. 浏览器渲染后再次目检：主视觉没有被标题遮挡、裁切没有改变事实关系、文字和图片构成一个阅读动作。

## 六、拒收条件

- 图片里出现可辨认文字、乱码、代码、公式或 UI 截图；
- 主视觉无法回答本页问题，替换成任意装饰图也不影响理解；
- 图中箭头、位置、坡度、层级、颜色把事实关系讲反；
- 图组七页只是在换背景或换图标，没有视觉关系的变化；
- 所有重点都压在图上，或所有解释又退回成代码绘制的线框图；
- 未记录 prompt、裁切和 hash，导致无法复现最终资产。
