# GPT Game 3D Studio

## 5.1.0 · 2026-12-29

### 中文

- 增加快艇绕礁、回合对战和果园经营。四种模板都能生成操作路线，使用 Chromium 回放、检查结果并录制预告。新模板覆盖失败与恢复，支持 1 至 9 关。超过三关时需另设计关卡，避免重复基础布局。
- 将[《云端邮局》制作经验](references/skypost.md)落实到路径选择、机关撤销、拾取缩放、触屏布局、邮戳结算和回归测试。增加完整的桌面鼠标及移动触屏点选路线。
- 按实际输入计划生成镜头表，记录事件、预估接触帧和各镜头的相机参数。支持 720p 与 1080p、游戏音乐和预告独立混音。
- 增加隔离安装脚本及 Tripo 生成、导出与 GLB 文件交接检查。外部服务由宿主调用，保留费用和授权确认。
- 正式交付采用双评审。九项评分取两份加权总分的较低值，至少 9.5 分且无阻断。新增独立复核材料与对照图流程。旧的已批准构建仍按原证书复验。
- 补充中英文使用说明、实机截图、[复现步骤与限制](references/validation.md)。原创代码与文档采用 MIT 许可。

### English

- Added turn-based slalom, arena and orchard starters with independent route planning, failure recovery tests and gameplay capture.
- Carried Sky Post findings into switch routing, undo, touch controls, imported item scale, progress and end-to-end pointer tests.
- Tied camera parameters and estimated contact frames to the action timeline. Added workspace setup, Tripo handoff validation and evidence packets for independent review.
- New candidates need two reviews, both at least 9.5/10 with no blockers. Existing 5.0 approvals keep their original certificate checks.
- Added bilingual installation guides, sample captures, reproducible tests and an MIT license for the original code and documentation.

## 5.0.0-beta.1

First public beta with the Sky Post puzzle starter, local builds, route replay, trailer recording and evidence-based review.
