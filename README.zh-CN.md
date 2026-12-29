# GPT Game 3D Studio 6.0 · Cinematic Edition

[English](README.md)　·　[安装](#安装和试跑)　·　[制作手册](SKILL.md)　·　[版本记录](CHANGELOG.md)

用 GPT 和 Codex 制作原创 3D 游戏。从剧本、概念图和建模，到实机操作、逐帧复查和预告片，围绕玩家亲手完成的一个动作打磨体验。

## 拾迹之旅 · 湖底的回声

**[▶ 立即试玩](https://tracebound.world/)**　　[tracebound.world](https://tracebound.world/)　　[《乘浪》12 秒无声预览 · MP4](https://raw.githubusercontent.com/lhlGitHub/gpt-game-3d-studio/main/docs/tracebound/opening.mp4)

[![拾迹之旅实机画面。红衣女孩划着罐头小船，从巨大的花朵下穿过。点击试玩。](docs/tracebound/creek.jpg)](https://tracebound.world/)

银鱼从倒木边跃起，白浪随后涌来。你会在什么时候下桨？从花溪划向湖底灯街，留意一路上听到的两声轻响。

| 借浪前行 | 潜入灯街 | 黄昏归航 |
|:---:|:---:|:---:|
| ![小船与银鱼](docs/tracebound/shoal.jpg) | ![潜水者和玻璃球舱](docs/tracebound/depths.jpg) | ![暖光中的水上小镇](docs/tracebound/town.jpg) |

画面取自《拾迹之旅》40.9.1 的实机宣传片。该独立项目为 Skill 提供品质参考，仓库仅收录选帧、短片节选和[11 项制作实验](references/tracebound.md)。试玩请直接进入官网。

## 一块悬空岩石怎么修

| 修改前 | 修改后 |
|:---:|:---:|
| ![左岸岩石边缘悬在水面上](docs/tracebound/before.jpg) | ![岩脚贴合岸坡，近水区域有湿痕](docs/tracebound/after.jpg) |

看船的左侧。早期版本里，岩石像一块插进水面的薄板。固定镜头和时间，逐组隐藏岸边物件，找到有问题的岩石实例。沿岸坡重新放置岩脚，再依据水位处理湿痕。复测时沿河岸靠近、转向、划过，检查背面和接缝。

## 用这套方法做自己的游戏

> 用 $gpt-game-3d-studio 做一款原创 3D 探索游戏。玩家驾驶小船穿过雾港，只有停桨后，倒影才会显出正确的航道。先做一张玩家视角的概念图，再做十几秒能划船、停桨和走错路的场景。试玩后对照概念图修正水面与镜头，拍一支实机预告。全程本地制作，不使用付费建模。

1. **先验证一个动作。** 剧本转折要能由玩家触发。确定第一次看懂规则、第一次犯错和第二次尝试的时刻。
2. **确定美术目标。** 将允许评审查看的概念图保存为项目的 `art-target.png`。可用程序化模型、Blender、授权素材或其他工具。Tripo MCP 可选。[模型来源](references/assets5.md)
3. **比较实机结果。** 内置生产线在 Chromium 回放输入，生成目标图、开场和操作后画面的并排对照图。其他引擎和自由移动玩法需要专用实现和测试。[自定义项目](references/director5.md)
4. **独立验收。** 两位评审各自的加权总分，以及风格、模型、材质、光照、层次、动作、生命感七个分项，均须达到 **9.5/10**。任何阻断都会暂停交付。分数来自实际评审。[六项观察](references/cinematic.md) · [验收规则](references/gate5.md)

## 安装和试跑

需要 Git、Python 3.9+（含 venv）、Node.js 18+、npm 和支持 WebGL 2 的 Chromium。以下命令用于 macOS 或 Linux。首次安装需联网下载依赖和浏览器。指定 STUDIO_CHROME 可复用现有 Chromium。

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/gpt-game-3d-studio"
git clone --branch main --depth 1 https://github.com/lhlGitHub/gpt-game-3d-studio.git "$S"
mkdir -p "$HOME/game-studio-work"
cd "$HOME/game-studio-work"
python3 "$S/scripts/setup_studio.py" --install
. .studio-runtime/bin/activate
python3 "$S/scripts/factory.py" create ./demo --genre garden
```

这条命令运行一个小型回合制技术示例。按 `demo/candidate.json` 找到离线游戏、实机截图和预告。未提供音轨时预告静音。制作新游戏时用 `init` 建立项目，改写简报和代码，加入目标图，再执行 `run`。详见[技术示例](references/scenarios.md)、[构建与恢复](references/factory.md)和[验证记录](references/validation.md)。

已有 Git 安装时，保存本地修改，在安装目录运行 `git pull --ff-only origin main`。重新启动 Codex 加载新版 Skill。

## 许可

原创 Skill 代码与文档采用 [MIT](LICENSE)，请保留[第三方声明](assets/THREE-LICENSE.txt)。游戏、影片和实机截图的权利单独保留，Skill 的许可不涵盖这些媒体的再使用。
