# GPT Game 3D Studio 6.0 · Cinematic Edition

[中文说明](README.zh-CN.md)　·　[Install](#install-and-try-a-build)　·　[Skill guide](SKILL.md)　·　[Changelog](CHANGELOG.md)

Build original 3D games with GPT in Codex. Take one player action from a story beat and a concept frame to a playable scene, a browser replay and a gameplay trailer.

## TRACEBOUND · 拾迹之旅

**[▶ Play in your browser](https://tracebound.world/)**　　[tracebound.world](https://tracebound.world/)　　[12-second trailer excerpt · silent MP4](https://raw.githubusercontent.com/lhlGitHub/gpt-game-3d-studio/main/docs/tracebound/opening.mp4)

[![Play Tracebound. A girl in a tin boat rows beneath giant blossoms.](docs/tracebound/creek.jpg)](https://tracebound.world/)

Silver fish leap beside a fallen tree. A wave follows. When do you dip the oar? On the way to the submerged city, listen for two soft knocks.

| Catch a wave | Explore the depths | Return at dusk |
|:---:|:---:|:---:|
| ![Fish alongside the boat](docs/tracebound/shoal.jpg) | ![A diver beside a glass cabin](docs/tracebound/depths.jpg) | ![Lanterns on the waterfront](docs/tracebound/town.jpg) |

These frames come from the gameplay trailer for Tracebound 40.9.1. This independently developed game is the creative reference for the skill. The repository includes selected footage and [11 production studies](references/tracebound.md). Play the full game on its own site.

## Fixing a floating riverbank

| Before | After |
|:---:|:---:|
| ![A thin rock ledge hangs over the water](docs/tracebound/before.jpg) | ![The rock follows the bank down to the waterline](docs/tracebound/after.jpg) |

Look to the left of the boat. In an early build, a slab hung over the water. With the camera and simulation time fixed, hiding groups of rocks isolated the faulty instance. The fix followed the bank slope and added wet shading at the waterline. The final check was to paddle past the ledge and inspect it from behind.

## Start with one action

> Use $gpt-game-3d-studio to make an original 3D exploration game in a foggy harbor. A reflection reveals the route only when the player stops rowing. Create a concept frame from the player's viewpoint, then build a short scene where I can row, stop and take a wrong turn. Compare the water and camera against the concept, refine the scene and film a gameplay trailer. Keep it local and use no paid modeling services.

1. **Test a choice.** Give the player a chance to discover the rule, make a mistake and try again.
2. **Set an art target.** Save a reviewable concept frame as `art-target.png` in your project. Use procedural geometry, Blender, licensed assets or another workflow. Tripo MCP is optional. [Asset guide](references/assets5.md)
3. **Compare real frames.** The bundled pipeline replays inputs in Chromium and places the target, opening frame and post-input frame side by side. Free movement and other engines need custom implementation and tests. [Custom projects](references/director5.md)
4. **Review independently.** Both reviewers must score the weighted total and each of seven dimensions at least **9.5/10**. These cover style, models, materials, lighting, depth, motion and environmental life. Any blocker stops delivery. Scores require human or independent model judgment. [Six observations](references/cinematic.md) · [Review rules](references/gate5.md)

## Install and try a build

Use Git, Python 3.9+ with venv, Node.js 18+, npm and a WebGL 2 capable browser. These commands target macOS and Linux. Setup downloads dependencies and Chromium. Set STUDIO_CHROME to reuse an existing Chromium executable.

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/gpt-game-3d-studio"
git clone --branch main --depth 1 https://github.com/lhlGitHub/gpt-game-3d-studio.git "$S"
mkdir -p "$HOME/game-studio-work"
cd "$HOME/game-studio-work"
python3 "$S/scripts/setup_studio.py" --install
. .studio-runtime/bin/activate
python3 "$S/scripts/factory.py" create ./demo --genre garden
```

This command runs a small turn-based technical example. It does not build Tracebound. Follow `demo/candidate.json` to the offline game, QA captures and trailer. No audio is included by default. For your own game, use `init` in a new directory, edit the brief and code, add the target image and use `run`. See [technical examples](references/scenarios.md), [build instructions](references/factory.md) and [validation](references/validation.md). Detailed guides are in Chinese.

To update an existing clone, save any local work and run `git pull --ff-only origin main` there. Restart Codex to load the updated skill.

## License

Original skill code and documentation use the [MIT license](LICENSE). Keep the [third-party notices](assets/THREE-LICENSE.txt). The game, footage and stills remain subject to their own rights. The skill license grants no rights to reuse them in another project.
