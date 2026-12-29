# 6.0.1 技术验证

[《拾迹之旅》](https://tracebound.world/)是此前独立制作的参考作品。以下结果验证 Skill 的技术能力，未给游戏补打分数。

## 本地复现

按[安装说明](../README.zh-CN.md)设置 S、准备依赖并激活环境。在同一工作目录执行以下命令。

```sh
OUT="$(mktemp -d)"
python3 -m unittest discover -s "$S/tests"
python3 "$S/tests/smoke.py" "$OUT" --genres slalom duel --game-only
python3 "$S/tests/smoke.py" "$OUT" --genres garden
python3 "$S/scripts/review_pack.py" "$OUT/garden" "$OUT/peer"
```

## 验证结果

- 12 项测试覆盖镜头时序、三种场景规则、GLB 插槽、文本与音轨、可选 Tripo 交接、评分边界、目标图缺失与变化、复核材料隔离和重复观察。评分样本为临时合成数据。
- macOS 本地 Chromium 的回放记录如下。每种玩法使用独立 Python 规则检查成功、失败、撤销、重试、触屏和重新开始。所有未评审的示例均被阻止进入正式交付。

| 机制 | 关卡 | 回放步数 | 断言 |
|---|---:|---:|---:|
| slalom | 3 | 56 | 83 |
| duel | 3 | 62 | 89 |
| garden | 3 | 81 | 108 |

- 果园的实机短片为 1920×1080，24 fps，共 432 帧。另用本地生成的静态 GLB 替换 mill 插槽，单关完成 21 步回放与目标图对照，未调用外部建模服务。
- 若要检查对照图，在 init 之后、run 之前将允许评审查看的基准图保存为项目的 art-target.png，再用 review_pack.py 检查 review/art-review.jpg。该对照图只供本地复核，游戏 ZIP 不含目标图。

模拟视口无法涵盖真机性能，技术检查不能代替玩家体验、美术评审或外部资产授权核验。
