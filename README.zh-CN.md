# GPT Game 3D Studio

**一个创意，一个 GPT，一整座 3D 游戏工作室。**

[English](README.md) · [Skill 入口](SKILL.md) · [本地生产线](references/factory.md) · [交付评审](references/gate5.md)

**5.0 测试版**，面向 Codex 的原创 3D 游戏制作 Skill。GPT 负责剧本、关卡、美术方向与代码，配套工具负责路线求解、实机测试、画面检查、宣传片录制和本地打包。

## 从一句话开始

安装后在新的 Codex 会话里试试这段提示词。

> 用 $gpt-game-3d-studio 制作一款三座浮岛的送信解谜游戏。第二关教会玩家使用铜开关，最后一封信的收件人要出人意料。用程序化模型，实测全部关卡，录制 30 秒实机预告。只在本地制作，不使用付费服务。

## 安装

准备 Git、Python 3.9 及以上版本、Node.js 18 及以上版本和 npm。以下命令适用于 macOS 或 Linux 终端。

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/gpt-game-3d-studio"
git clone https://github.com/lhlGitHub/gpt-game-3d-studio.git "$S"
```

在单独的工作目录安装本地制作工具。启动 Codex 时使用已激活的 Python 环境。

```sh
mkdir -p "$HOME/skypost-work"
cd "$HOME/skypost-work"
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r "$S/requirements.txt"
npm install --no-save playwright
npx playwright install chromium
python3 "$S/scripts/studio.py" doctor
```

浏览器需要支持 WebGL 2。Python 依赖中已包含 FFmpeg 提供程序。环境检查有误时，可用 `STUDIO_CHROME`、`STUDIO_PLAYWRIGHT`、`STUDIO_FFMPEG` 指定本机浏览器、模块入口或编码器路径。

## 验证安装

在同一终端执行以下命令。首次运行时请让脚本创建新的 `demo` 目录。

```sh
python3 "$S/scripts/factory.py" init demo
python3 "$S/scripts/factory.py" run demo
python3 "$S/scripts/factory.py" status demo
```

打开 `demo/candidate.json` 指向的游戏。对应构建目录中还有离线包、实机宣传片、操作截图和测试记录。默认示例无需云端生成服务。要让预告有声，请在构建前提供有权分发的 `demo/score.mp3`。

## 这个版本有哪些能力

- **可运行的示例**　SkyKit 收录《云端邮局》的基础模板，含收集、机关、升降桥、寻路提示、撤销和最短路线挑战。独立打磨的最终游戏、配乐及宣传片未随 Skill 发布。
- **玩法适配**　GPT 在会话中理解创意并编写项目。命令行的 `--idea` 只提取标题和生成种子。动作、赛车等其他玩法需要补充专用实现和测试。
- **工具接入**　可以使用程序化模型或导入本地 GLB。Tripo MCP、参考图生成和 Sound 需要宿主提供工具及相应授权。本地资产队列管理预算与验收，云端调用由宿主执行。
- **质量门槛**　完成测试后停在候选状态。GPT 查看证据并填写九项评审，综合分达到 9.5/10 且无阻断，才能通过 `approve` 和 `verify`。以 `demo/current.json` 指向的构建为准。审美与趣味性包含主观判断。

## 继续阅读

[剧本与参考图](references/story-art.md) · [《拾迹之旅》11 项实战经验](references/tracebound.md) · [其他玩法](references/director5.md) · [Tripo 与 GLB](references/assets5.md) · [实测与拍片](references/playtest-film.md) · [九项评分](references/quality.md)

内置 Three.js 与 Meshoptimizer 解码器保留[第三方许可声明](assets/THREE-LICENSE.txt)。该声明适用于相应组件。使用自备模型、图片和音乐前，请确认其分发权限。
