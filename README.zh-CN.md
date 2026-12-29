# GPT Game 3D Studio 5.1

[English](README.md) · [更新记录](CHANGELOG.md) · [云端邮局制作复盘](references/skypost.md) · [验证记录](references/validation.md)

一个让 GPT 在 Codex 里制作原创 3D 游戏的 Skill。你给出一句创意，GPT 负责剧本、场景、美术参考、代码和迭代。配套工具在本机解关、操作浏览器、检查画面，并用同一构建的实机画面剪出预告。

> 用 $gpt-game-3d-studio 做一款三关空岛解谜。邮差在第一站学会收信，第二站遇到会落下的桥，最后发现收件人就是自己。转折要由一次投递触发。只用程序化模型，不调用付费服务。验证触控和失败恢复，拍 30 秒实机预告。按 9.5 分双评审标准打磨，缺独立复核时保留候选。全部留在本地。

## 从玩家的决定选模板

| 云端邮局 · `sky` | 逐浪航标 · `slalom` |
| --- | --- |
| ![空岛地图与送信路线](docs/sky.jpg) | ![海面航道、礁石与星标](docs/slalom.jpg) |
| 为了取齐信件，什么时候应该踩下开关？ | 这一排应该避开礁石，还是冒险多拿一颗星？ |
| **铸火擂台 · `duel`** | **风车果园 · `garden`** |
| ![对战与蓄力](docs/duel.jpg) | ![果树与风车](docs/garden.jpg) |
| 用格挡积攒力量，还是抓住破绽反击？ | 现在采收，还是等到高价日？ |

以上为通用模板实机截图。后三种按回合推进。实时物理、自由战斗或其他引擎需要 GPT 另写机制、测试与拍摄适配。[玩法设计](references/scenarios.md) · [自定义项目](references/director5.md)

## 安装和试跑

需要 Git、Python 3.9+（含 venv）、Node.js 18+、npm 和支持 WebGL 2 的 Chromium。以下命令用于 macOS 或 Linux。首次安装需联网下载依赖和浏览器。指定 STUDIO_CHROME 可复用现有 Chromium。

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/gpt-game-3d-studio"
git clone --branch main --depth 1 https://github.com/lhlGitHub/gpt-game-3d-studio.git "$S"
mkdir -p "$HOME/game-studio-work"
cd "$HOME/game-studio-work"
python3 "$S/scripts/setup_studio.py" --install
. .studio-runtime/bin/activate
python3 "$S/scripts/factory.py" create ./post --genre sky
```

已有同名 Git 安装时，先确认本地改动已保存，再在该目录执行 `git fetch origin main` 和 `git merge --ff-only FETCH_HEAD`，跳过 clone。重新启动 Codex 后可用上方提示词。在同一工作目录中使用脚本，新终端需重新激活环境。

- **查看候选**　打开 `post/candidate.json` 所指的 `post/builds/<ID>/`。双击 index.html 试玩，查看 game.zip、trailer.mp4、shots.json、pilot.json 和 captures。未提供音轨时预告静音。
- **改做自己的游戏**　用 `init ./mygame --genre garden` 代替上面的 `create ./post --genre sky`，让 GPT 改写 brief.json 和项目 src，再运行 `python3 "$S/scripts/factory.py" run ./mygame`。已有项目也用 run。单独验证玩法可加 `--game-only`。[生产与恢复](references/factory.md)
- **选择模型来源**　可用程序化建模、已授权素材、Blender 或其他工具导出的兼容 GLB。高精度模型也可全程本地制作，Tripo MCP 仅为可选集成。核对来源、面数、纹理、比例与游戏内遮挡。空岛模板有预设模型插槽，其他模板需单独接入。无需云服务即可试跑四种模板。[素材工作流](references/assets5.md)
- **正式交付**　用 `python3 "$S/scripts/review_pack.py" ./post ./peer-packet` 生成不含首评分数的复核材料。按[九项量表](references/quality.md)和[双评审规则](references/gate5.md)完成两份评审，依次执行 approve 和 verify。两人各自加权分都须达到 **9.5/10**，且不能存在阻断。脚本无法证明评审者身份或代替玩家判断。

## 复盘与许可

[《拾迹之旅》的 11 项实验](references/tracebound.md)讲解动作、接触和反馈。[《云端邮局》的 10 条经验](references/skypost.md)从误触开关、撤销丢状态、窄屏按钮消失等问题出发，给出复测路线和镜头检查方法。[工具与 MCP 对照表](references/integrations.md)列出可选集成。

原创代码与文档采用 [MIT](LICENSE)。允许修改和商用，分发时保留版权与许可声明。[Three.js 与 Meshoptimizer 声明](assets/THREE-LICENSE.txt)随包保留。仓库不含私人项目成品、账号素材或原声。外部模型、音乐和服务按各自条款使用。
