# 根充影像与手工走行示意

## 最后确认的构图

- 独立设计 Apical Curve 一张画面。左侧展示完整目标牙的真实影像，右侧放同方向的走行示意。只有影像时使用居中主图，不虚构示意线。保留原有病例集中的影像排列。
- 建立 1600 × 1920 母版。1600 × 1600 方图只裁上下各 160 像素。标题、牙冠至根尖、管尾及注释均在中间安全区。左片约占 52%，右侧柔雾层位于 x852、y325、宽681、高1190。背景 #18222C、#0B1016、#0C1117。以浅蓝灰和银白分层。标题可用斜体 Apical 和花体 Curve。若片中无相应特点，按实际情况换标题。
- 默认不写原片、同片局部、长段病情说明或重复的中文标题。底部可留低对比度标志和疏排 ENDODONTICS。半透明渐细线仅示意路径，粗细不表示真实管径。

## 从当前片子得到路径

1. 从未遮罩的原片检查朝向与根尖范围。先在原图像素坐标上标注，再将整组路径等比映射至示意层。只把已确认的结构画入图中。授权的修订须来自该片或操作者的明确说明。双侧投影重合、末端不清时，保留不确定性。不要由片面直接判定台阶、器械事件、治疗质量或三维情况。
2. 每条走行用一串从冠方向根尖的 [x,y] 像素点表示。直段少取点，急弯密取点。需要平滑时，用通过控制点、无外插的局部曲线采样后逐处叠回原片验证。分支和弯曲不可凭平滑算法补出。只在空白背景做渐隐。把所有线叠回无遮罩图，核查末端、方向与逐条对应关系后，才导出左右版。
3. 原四根管示例的特殊之处仅供设计参考。操作者指定画面左侧那组靠右的一条急弯下方有短小下凸。另一路淡白末梢保留到尽头。溢出影不纳入模拟走行的管腔宽度，线尾保持纤细。只在用户已指明时，用一根纤细斜引线把“台阶”放到空白侧。不要用金色、高亮圆圈或拥挤箭头。**新病例重新确认根管数量、牙位、方向、台阶与角度。**

## 角度与接口

仅当作者要求且同一可见边缘足够清晰时，才提供二维外缘交角示意。依要求沿同侧根充投影外缘取冠侧直段 A→B 和根尖末段 C→D，方向均朝根尖。使用原始等比例像素平面。设 u=B−A，v=D−C，计算 atan2(|ux·vy−uy·vx|, ux·vx+uy·vy) 并换算为度。延长两线至交点，在夹角内画短小圆弧，文字用约数，默认取最近 5°。检查取点轻微移动时读数是否稳定。若边缘不可见、投影重叠、像素比例不明、交点远离有效区域或读数不稳，省略数值。不要把二维投影外缘交角称为实测根管壁角度、临床标准曲度或三维弯曲角。说明局限放在交付消息中。

调用 scripts/visuals.js，所有坐标基于标准化朝向后的原片。下例变量必须来自本次证据，未知项省略。

```js
function canalView(film, paths, review = {}) {
  const options = {layout:'canals', photos:{film}, paths}
  if (review.focusIndex != null) options.hero = review.focusIndex
  if (review.confirmedTip) {
    options.ledge = review.confirmedTip
    if (review.stepPath) options.stepPath = review.stepPath
  }
  if (review.verifiedEdges) options.angle = review.verifiedEdges
  return [false,true].map(square =>
    dentalVisual(document.createElement('canvas'), {...options,square}))
}
```

paths 是多条坐标串，hero 为从零开始的高亮路径索引。ledge 是经确认的点，stepPath 是沿实际小凸起至该点的坐标串。angle 是 [A,B,C,D]。只有角度和侧注文字位置 angleLabel、ledgeLabel 使用母版画布坐标。检查标注与管线的间距，优先移动文字。无 paths 时用 [] 输出纯影像版。两个成图都要查看，尤其是方图顶部的花体字和下缘的标志。

## 可选立体示意与转动

先做上面的二维复核，再在本地 HTML 载入 `scripts/canal3d.js`。以未经遮罩的真实影像作对照，右侧为独立的透明模型层。单张投照只约束正面走行，所有纵深、截面、坡度和镜头运动仅服务展示。标明“3D ILLUSTRATION”，交付时说明依据二维影像绘制，深度为示意。角标始终表示同一前视投影的外缘交角。

```js
// paths 与二维画法共用。review 内只放本例已核对的信息，未确认的键留空。
function makeScene(paths, review = {}) {
  const model = dental3D.create({
    paths, profiles: review.profiles, hero: review.focusIndex,
    shelf: review.shelf, angle: review.verifiedEdges
  })
  return function paint(ctx, rect, seconds = 0) {
    // 先重绘底图。rect 为目标层在最终画布中的 [x,y,宽,高]。
    const result = model.render(ctx, rect, {
      ...dental3D.motion(seconds), aa: 3,
      angleLabel: review.angleLabel, ledgeLabel: review.ledgeLabel
    })
    if (result.cropped) throw Error('请缩小模型或调整取景框，再看一遍全程')
    return result
  }
}
```

- 从冠方到根尖给出任意数量的 `paths`，每条至少两个不同的原片像素坐标。按曲线转折取点，先去掉重复点。每条路径生成一张连续管壁网格。默认深度为零，半径沿投影长度逐渐收细。需调整时，为每条路径每个原片点依次配一对 `[示意深度, 正半径]` 作为 `profiles`，单位与原片像素相同，保持第一视角对齐。不可从示例推断新片的根管数量、直径、角度或台阶。
- 仅当操作者指认具体小角，才传 `shelf: {path, index, tip}`。前两项分别是从 0 起算的路径序号与其内部中心点序号。把中心点设在凸起处的管内，`tip` 是同片确认的外侧尖端 `[x,y]`。网格沿壁渐出后迅速收拢，保留细尾，不生成分支。尖端与侧壁不匹配时，回看原片或只在二维指示，勿为通过检查捏造位置。
- 角标仍取 `[A,B,C,D]`，未要求时省略。可用 `dental3D.outerAngle(points).degrees` 比较四点微移前后的读数。标注位置 `angleLabel` 和 `ledgeLabel` 是模型框左上角起算的局部像素坐标，与二维母版标签不同。留出侧边空白再给出台阶标签位置，否则仅显示壁面小角。按实际转动检查引线和文字，避免穿过其他管线。返回的 `mark` 给出当前小角局部位置，`angleVisible` 给出角标是否显示。
- 先调用 `create` 一次并复用模型。静帧可导出 2000 像素方图。用实际像素且无额外变换的画布，令 `aa` 为 2 至 3 倍超采样，经高质量缩小消除锯齿。若超出图层内存限额，先缩小渲染框或降低采样倍率。交互拖动允许用 `draft: true` 构建低精度副本，松手时切回精细模型。
- 视频以 1080 方图、25 fps、10 秒为起点。依次调用 `paint(ctx, rect, i/25)` 生成第 0 至 249 帧，逐帧送入本地编码器并释放，切勿累积原始画布。脚本负责网格与镜头绘制，编码需另行完成。首尾正面停留，中段缓慢转动，角标在离开正面前淡出，回正后淡入。在确有必要时令 `view.zoom` 从 1 缓动放大，`view.focus` 从 `model.mid` 向 `model.tip` 过渡，仅在主动选择特写的时段允许裁切。导出后回放并检查起止帧、最大旋角、特写及所有管尾。
