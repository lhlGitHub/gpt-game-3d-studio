# GPT Game 3D Studio

**One Idea. One GPT. An Entire 3D Game Studio.**

[中文说明](README.zh-CN.md) · [Skill instructions](SKILL.md) · [Local pipeline](references/factory.md) · [Quality review](references/gate5.md)

**5.0 Beta** · A Codex skill for building original 3D games with GPT. Start with a player action, turn it into a playable scene, test it with real inputs and capture a trailer from the same build.

> Try it in Codex
>
> Use $gpt-game-3d-studio to make a three-island puzzle about delivering lost letters. Teach one switch on the second island. Give the last letter a surprise recipient. Test the game, record a 30-second gameplay trailer and keep everything local. Use procedural assets and no paid services.

## What runs today

| Task | How it works |
| --- | --- |
| Story and art direction | GPT develops the brief, player actions, visual references and acceptance criteria. |
| Playable game | SkyKit includes a Three.js grid puzzle with collectibles, switches, bridges, hints and undo. Other genres need custom code and tests from the agent. |
| Assets | Use procedural models or local GLBs. The optional Tripo MCP workflow tracks budgets, dependencies and asset checks. Cloud calls require a connected host and authorization. |
| QA and trailer | A solver plans routes. Chromium plays them using keyboard inputs. FFmpeg encodes gameplay, and the pipeline checks the resulting frames. |
| Delivery | The agent reviews evidence across nine dimensions. The local gate requires a weighted score of at least 9.5/10 and no open blockers. The rating is subjective. |

The included Sky Post sample is a starting template. The separately polished game, soundtrack and finished trailer are outside this repository. The detailed production guides and default sample text are in Chinese.

## Install

Clone the skill into your personal Codex skills directory. Run the following in a macOS or Linux shell with Git, Python 3.9+, Node.js 18+ and npm installed.

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/gpt-game-3d-studio"
git clone https://github.com/lhlGitHub/gpt-game-3d-studio.git "$S"
```

Open a new Codex session and invoke `$gpt-game-3d-studio`. For the local pipeline, set up dependencies in a dedicated workspace. Run Codex from that workspace with the Python environment active.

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

The Python dependencies include an FFmpeg provider. The browser needs WebGL 2. If detection fails, set `STUDIO_CHROME`, `STUDIO_PLAYWRIGHT` or `STUDIO_FFMPEG` to the corresponding executable or module path. See [setup and troubleshooting](references/factory.md).

## Run the sample

From the same shell, choose a new project directory. The default demo needs no external model or paid generation.

```sh
python3 "$S/scripts/factory.py" init demo
python3 "$S/scripts/factory.py" run demo
python3 "$S/scripts/factory.py" status demo
```

Open the file identified by `demo/candidate.json` in a WebGL 2 browser. The build directory also contains `game.zip`, `trailer.mp4`, screenshots and test results. The sample trailer is silent unless you provide an authorized `demo/score.mp3` before building.

The pipeline pauses at review. Ask the agent to inspect the candidate, fix issues and fill the evidence-based review. After `approve` and `verify` pass, `demo/current.json` identifies the approved build. The CLI's `--idea` option changes the template title and seed. GPT interprets the creative brief in the host session.

## Production notes

- [Story and visual references](references/story-art.md) · [11 lessons from Tracebound](references/tracebound.md)
- [Custom games](references/director5.md) · [Tool integrations](references/integrations.md) · [GLB and Tripo workflow](references/assets5.md)
- [Playtesting and filming](references/playtest-film.md) · [Visual checks](references/vision5.md) · [Scoring rubric](references/quality.md)

Three.js and the Meshoptimizer decoder retain their [third-party license notices](assets/THREE-LICENSE.txt). Those notices apply to the bundled components. Check redistribution rights for any assets you add.
