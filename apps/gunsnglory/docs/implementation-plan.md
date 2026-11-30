# Guns’n’Glory 实施计划

本文只保留尚未关闭的问题和当前可执行步骤。已完成实现的细节与防回归要求见[经验记录](experience-log.md)及 Git 历史。

## 既有问题状态

| 反馈 | 当前结论 | 状态 |
| --- | --- | --- |
| 雇佣界面缺少头像、介绍或排版不对 | 已按 APK 卡片坐标关系修复，并核对桌面、窄屏和中英文布局。 | 已修复并发布；不复开 |
| Play 关卡介绍偏移、Free Play 说明难读 | 已统一到原版关卡卡片坐标系，双语与窄屏检查通过。 | 已修复并发布；不复开 |
| Options 选项挤在中间 | 已收敛为原版风格的 Help/Sound 面板，桌面、手机和双语检查通过。 | 已修复并发布；不复开 |
| 桥面行走范围和地图障碍碰撞错误 | 已修正脚底锚点、悬崖碰撞格、地图物件与未雇佣睡眠角色阻挡。 | 已修复；不复开 |
| Cannon 炮弹贴图 | 已改用 APK 中的独立炮弹资源，并补充来源和回归检查。 | 已修复；不复开 |
| 马车转弯时像是与马分离或缺马 | Fort 前景遮挡和 Railroad Ranch 正式岔路样例符合 APK 绘制与跟随逻辑；最初截图缺少关卡、波次、随机种子和具体帧，无法解释所有复现。 | 尚未对原始截图闭环；复现时按具体场景定点检查 |

## 当前批次：Hoover Valley（第 44 关）

第 44 关的地图路线、实体与碰撞、规则与单位池、对话与资源、战役登记及回放接线均已实现，并已发布到 `master`。该关可以进入正式战役并在 Reno 完成后解锁，也可以从 Free Play 选择三种难度。GitHub Actions 工作流 `46368567142` 已成功，线上 `build-info.json` 的来源 SHA 为 `2c07a52ea0b8d293492b24a55549e11a2595818c`。Codex 内置浏览器的交互验收仍待完成；当前会话未提供 computer-use 控件，打开页面的请求仅返回 queued，不能据此认定已验收。

已完成的验证：

- 相关关卡与目录回归单测 46 项通过；新增第 44 关后的目录、解锁与马车路线覆盖基线已更新。
- `CI=1 PLAYWRIGHT_PORT=4198 pnpm run test:ci` 通过：类型检查、1,561 项单测、生产构建和 227 项 Playwright E2E 均通过。
- 根目录 `pnpm run test:catalog` 的 20 项检查通过；`pnpm run build:site` 已成功构建全部 6 个登记应用并通过共享站点产物校验。
- 发布 workflow 的应用测试、共享检查、Pages 构建和部署均成功；线上构建 SHA 与发布提交一致。
- 生产构建仍报告主 JavaScript chunk 大于 500 kB 的提示；构建成功，该提示不是本批引入的功能失败，暂不扩大范围处理。

### 下一步：内置浏览器交互验收

| 顺序 | 工作 | 验收条件 | 状态 |
| --- | --- | --- | --- |
| 1 | 将发布提交合并回 `gunsnglory`、推送并核对远端分支。 | `master` 与 `origin/master` 均为 `2c07a52`；`gunsnglory` 与 `origin/gunsnglory` 均为 `dba6da9`，且集成分支包含发布提交。 | 已完成 |
| 2 | 使用 Codex 内置浏览器在窗口模式、静音下检查公开页面：Free Play、正式解锁、关卡说明、首波对白和地图。 | 实际页面交互与发布提交一致；不打完整战役。必须通过内置浏览器观察并操作，不能以 `open_in_codex` 返回 queued 代替。 | 等待可用的内置浏览器交互控件 |

### 工作树核对

- 干净的 Guns’n’Glory 集成工作树位于 `/private/tmp/gng-reno-integration-20261130`，HEAD 与 `origin/gunsnglory` 同为 `dba6da9`；发布工作树位于 `/private/tmp/gng-reno-publish-20261130`，HEAD 与 `origin/master` 同为 `2c07a52`。
- 主工作树 `/Users/shiwei/.codex/worktrees/f862/wishflow-tools` 位于旧分支 `codex/gng-ui-fidelity-current`，本地保留18个远端没有的提交，并落后 `origin/gunsnglory` 142个提交；两边代码树有239个文件差异。该工作树包含过时实现，必须保留并单独审计；不得直接合并、重置或作为后续开发基线。
- 本轮 `git fetch origin master gunsnglory` 后确认上述远端指针。内置浏览器控件尚不可用；`open_in_codex` 只能打开页面，返回 queued 不能证明页面已观察或交互。

## 发布边界

- 本批完整检查通过前不集成或发布。
- 地图、规则或单个实现切片通过，不等于第 44 关批次完成。
- 马车缺马问题保持未闭环；没有具体复现条件时不改路线、跟随算法或精灵。

## 后续批次：地图覆盖账本校准至 Level 44

### 现状与范围

当前 `officialCampaignStages` 和关卡目录已包含 Level 42 Bombington、Level 43 Reno、Level 44 Hoover Valley；但地图覆盖矩阵、交通清单和玩家碰撞审计仍把 Level 1–41 写作当前范围。后续不能沿用旧的 41/41 汇总，也不能把新增关卡的专项测试当作完整画面对照。

本批先校准证据台账并核对新增三关的既有测试是否实际覆盖目标，不改地图、规则或渲染代码。只有发现可复现且有 APK/TDM 证据支持的差异，才另开实现切片。

### 按顺序执行

1. **扩展可玩地图矩阵：已完成。**依据 `campaign-catalog.ts`、`official-campaign.ts`、场景数据和 TDM 测试补齐 Level 42–44，校验名称、地图号、32×24 尺寸与测试链接；自动覆盖、结构化路线检查和生产画面分别标注。`map-coverage-matrix.md` 现列出44关；新增三关仍未被描述为逐图目视验收。
2. **复核玩家移动与碰撞汇总：测试完成，审计文档待更新。**确认 `player-collision.test.ts`、`player-unit-anchor.test.ts`、`all-maps-player-bridge.test.ts` 均按 `officialCampaignStages` 遍历，并运行这三项及 42–44 专项测试，38/38 通过。下一切片更新 `player-collision-audit.md` 的当前关卡范围与统计；代表关对象会话和生产画面样本仍单独计数。
3. **复核交通实体清单。**从当前 44 个正式 ScenarioContent 重算静态运输组与波次请求总数；检查 Bombington、Reno、Hoover Valley 的车辆/列车、移动路线和 renderer 测试。更新明细和汇总时，保留动态难度及随机生成边界，不把请求数说成实际出场数。
4. **确定 Level 45 的内容入口。**完成 42–44 账本核对后，检查 `campaign-catalog.ts` 中 Level 45 Railroad Crossing 对应的 APK 静态审计、资源和现有代码；先写可判定的内容接入计划，再实现地图、路线/对象、规则/波次、表现/语言与正式/自由模式接线。若仍缺关键 APK 证据，先补研究，不猜参数。

### 验收与交付

- 矩阵行数与 `officialCampaignStages` 一致，42–44 的地图号、资源来源和测试链接可回溯；未做的生产画面对照明确保留为未核。
- 碰撞和桥面统计由实际测试迭代集合支持；交通统计可从当前正式内容重复计算，并经专项测试校验。
- 每步运行对应定向检查、更新计划并提交；台账批次完成后再运行应用完整检查。此校准批次不单独产品发布。
- 原始马车缺马报告仍需具体关卡/波次或可复现回放，不能以新增三关台账核对替代。
