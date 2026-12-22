# Form & Shade · 形与色

A dental case presentation skill for AI agents. Plan a square case series, compare periodontal views, or illustrate clinician-confirmed canal paths while preserving the original photographs.

为口腔医生制作病例展示。以医生确认的资料为依据，保留牙体形态和原始色彩，区分临床照片与示意图。

## Quick start · 快速开始

1. Download via **Code → Download ZIP**. Extract the folder and rename it to `form-and-shade-dental-visuals`.
2. 将包含 `SKILL.md` 的目录放入支持 Agent Skills 的客户端技能目录，重新加载技能。也可直接阅读 [SKILL.md](SKILL.md) 使用设计流程。
3. Use only de-identified materials you have permission to use. 使用已脱敏且获授权的资料，并由医生核对牙位、方向和治疗阶段。

> 用 $form-and-shade-dental-visuals 将这组前牙修复照片排成一张方图。先列出照片顺序和待确认项，再突出切缘细节，保留同角度的术前术后对照。

![Abstract layout studies · 六种构图示意](assets/layouts.svg)

These abstract diagrams show layout only. 本仓库不含患者照片或个人标志。示意图仅供沟通，不能用于诊断或测量。

## Tools · 工具

- [Series](references/series.md) · [Composition](references/composition.md) · [Photos](references/photos.md) · [Sketch](references/sketch.md)
- [Browser layouts](references/layouts.md) and [canal illustrations](references/canals.md) use JavaScript in a browser environment.
- [Periodontal views](references/perio.md) and proof sheets use Python 3 and Pillow. Run `python scripts/perio_sheet.py --help` or `python scripts/proof_sheet.py --help` for options.

MIT License · See [LICENSE](LICENSE).
