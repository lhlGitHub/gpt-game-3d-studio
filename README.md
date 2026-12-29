# GPT Game 3D Studio 5.1

[中文说明](README.zh-CN.md) · [What's new](CHANGELOG.md) · [Sky Post field notes](references/skypost.md) · [Validation](references/validation.md)

A Codex skill for creating original 3D games with GPT. Start with one decision the player has to make. GPT develops the story, art direction, mechanics and code. Local tools solve levels, replay inputs in Chromium, collect evidence and capture a trailer from the playable build.

> Use $gpt-game-3d-studio to make a three-island puzzle about delivering lost letters. Teach collection on the first island and introduce a retractable bridge on the second. Reveal the courier as the final recipient through an actual delivery. Use procedural assets and no paid services. Test touch controls and failure recovery. Record a 30-second gameplay trailer. Keep the build local and pending until both reviewers score it at least 9.5/10.

## Choose a player decision

| Sky Post · `sky` | Reef Run · `slalom` |
| --- | --- |
| ![Floating islands and a delivery route](docs/sky.jpg) | ![Reefs, lanes and stars](docs/slalom.jpg) |
| Which letter should you collect before flipping the bridge switch? | Is the extra star worth risking a collision? |
| **Forge Arena · `duel`** | **Windmill Orchard · `garden`** |
| ![Fighters in the arena](docs/duel.jpg) | ![Orchard with a windmill](docs/garden.jpg) |
| Build charge by blocking or counter now? | Harvest today or wait for a better market? |

Captured from the included starters. The three new games advance one turn per choice. Real-time driving, free combat and other engines need custom mechanics, test adapters and capture logic. The production guides and sample dialogue are in Chinese.

## Install and try a build

Use Git, Python 3.9+ with venv, Node.js 18+, npm and a WebGL 2 capable browser. These commands target macOS and Linux. Setup downloads dependencies and Chromium. Set STUDIO_CHROME to reuse an existing Chromium executable.

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/gpt-game-3d-studio"
git clone --branch main --depth 1 https://github.com/lhlGitHub/gpt-game-3d-studio.git "$S"
mkdir -p "$HOME/game-studio-work"
cd "$HOME/game-studio-work"
python3 "$S/scripts/setup_studio.py" --install
. .studio-runtime/bin/activate
python3 "$S/scripts/factory.py" create ./post --genre sky
```

Already cloned? Save local changes, then run `git fetch origin main` and `git merge --ff-only FETCH_HEAD` inside the clone and skip the clone step. Restart Codex to pick up the skill. Run the scripts from the same work directory and activate the environment again in new shells.

- **Play the candidate.** Follow `post/candidate.json` to `post/builds/<ID>/`. Open index.html locally. Find game.zip, trailer.mp4, shots.json, pilot.json and captures there. Trailers are silent unless you supply audio.
- **Write a different game.** Replace `create ./post --genre sky` with `init ./mygame --genre garden`. Have GPT edit brief.json and project src, then use `python3 "$S/scripts/factory.py" run ./mygame`. Reuse run for existing projects. Add `--game-only` to skip filming. [Starters](references/scenarios.md) · [Build guide](references/factory.md) · [Custom games](references/director5.md)
- **Bring in a hero model.** Use procedural geometry, a licensed asset, a Blender export or a compatible GLB from a tool you choose. Tripo MCP is optional, even for high-detail models. Check scale and occlusion in play. Sky Post has preset model slots. Other games need integration code. All four starters work without cloud generation. [Asset guide](references/assets5.md)
- **Review before delivery.** Run `python3 "$S/scripts/review_pack.py" ./post ./peer-packet` to prepare a second review without disclosing the first score. Complete [both reviews](references/gate5.md) against the [nine criteria](references/quality.md), then run approve and verify. Each weighted score must reach **9.5/10** with no blockers. The scores are subjective. Software cannot establish reviewer independence.

## Production notes and license

[Tracebound](references/tracebound.md) documents 11 experiments on motion and feedback. [Sky Post](references/skypost.md) turns ten production lessons into checks for routing, undo, small screens and camera cuts. See [integrations](references/integrations.md) for optional tools.

Original code and documentation are [MIT licensed](LICENSE). Keep copyright and license notices, including the [Three.js and Meshoptimizer notices](assets/THREE-LICENSE.txt). Private game deliverables, account assets and original soundtrack are excluded. External models, music and services have separate terms.
