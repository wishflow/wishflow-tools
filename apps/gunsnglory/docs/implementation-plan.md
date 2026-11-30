# 实施计划

本文维护当前发布基线、尚未闭合的用户反馈和下一批可执行步骤。已完成实现的细节留在测试、内容审计和[经验记录](experience-log.md)中。

## 当前发布基线

- 公开版本正式战役为 Level 1–42。当前 Reno 分支已登记并接通 Level 43 的菜单、战斗演出和 replay 导入；本地整批检查已通过，尚待提交静态审计、集成和发布。Level 44–60 尚未实现。
- 最新公开修复处理了资源重试绕过主菜单的问题。发布提交为 `f3b7b74e37779a196cffaea8f34113fbae81eeb8`；GitHub Actions run `45975471202` 的应用测试、共享检查、GitHub Pages 构建及 GitHub/Cloudflare Pages 部署均成功。两个站点根 `build-info.json` 的 `sourceSha` 均匹配该提交。
- Reno 本批 `CI=1 PLAYWRIGHT_PORT=43873 pnpm run test:ci` 全部通过：TypeScript、1533 项单测、生产构建和222项 Playwright E2E；共享 `pnpm run test:catalog` 为20/20，`pnpm run build:site` 通过。无 `CI=1` 的先前 E2E 运行因默认并发出现63项超时；串行整套复验通过。完整地图桥面检查、8条 Reno 车辆分岔轨迹与目录/交叉清单定向测试也已通过。
- 发布比例按 `48/393 = 12.2%` 记录；本批是完整验收的重要缺陷修复。

## 最近反馈状态

| 问题 | 已有证据与本批结论 | 状态 |
| --- | --- | --- |
| 图片重试后自动进入第一关 | 版本化线上曾复现；根因是重试成功回调无条件启动 Cow Gulch。现已限制为显式 `?testBattle=1` 调试入口，并增加正常启动回归用例。 | 已修复、发布并复验。 |
| 分岔时马与马车短暂分开 | 当前规则实现了 APK `EnemyDirector.moveEnemys()` 的前车 `fullX/fullY` 坐标差跟随，五关正式分岔测试已覆盖方向/移动分量；但用户报告的画面差异尚未通过 APK 同场景观察证明，也没有证据证明与原版逐帧一致。 | 本发布批次未改；不能据此说用户观察到的视觉问题已解决。需要可复现的原版与网页场景对照后再决定是否改规则。 |
| 雇佣界面头像、介绍与文字位置 | APK 布局资料和网页坐标映射已有核对；此前版本化截图里头像与文字均可见，但没有覆盖所有角色、长文本、语言和屏幕尺寸。 | 本发布批次未改；已有样例未复现缺失，不等于全覆盖通过。 |
| Play 关卡详情文字对齐 | 已有归一化锚点测试；本次版本化线上 Cow Gulch 截图未见此前描述的偏移。当前检查不是所有关卡、语言与终端的完整视觉对照。 | 本发布批次未改；不宣称全面解决。 |
| Options 排版拥挤 | 游戏内 Options 目前只包含 Help 与 Sound，实验和档案管理放在游戏框外的实验室。本批没有发现选项被挤在上方的画面。 | 本发布批次未改；若具体版本仍能复现，需提供页面状态或截图再定位。 |

## 下一批：Nevada Level 43 Reno（APK map46）

### 当前核对基线

本批只接入正式 Reno 关卡，不顺带重做其他关卡或 UI。目标 APK 为 Guns’n’Glory FREE 1.8.6；静态证据来自 `res/raw/td_map_46.tdm`、`GameDesignWaves.setWaves(i == 43)`、`GameDesignData`、`GameObjectManager.createGameObjectsFromBasicMap`、`WaveManager`、`SpawnPoolManager`、`BackgroundMap` 和 Nevada 渲染子类。代码位置以 Smali/DEX 消费链为准；JADX 输出只作为导航，不能把反编译伪代码当原始源码。

| 项目 | 已核实基线 | 接入要求 |
| --- | --- | --- |
| 编号与入口 | 全局第 43 关；Nevada 第 3 关；地图和标题资源后缀 46；波次/对白编号 43。 | `campaign-nevada-03`；正式解锁要求完成 Level 42；自由模式只开放已实现的 Reno。 |
| 地图 | TDM 为 32×24；关卡预览图 `res/drawable-mdpi-v4/gng_levelmap_46.png` 是 81×75 菜单缩略图，不是地图底图。TDM 与派生 JSON 已接入；现有菜单预览图已与 APK 字节核对一致。 | 固定 Java Random seed 只用于稳定网页变体；地图文件与绘制命令由 `reno-map-data.test.ts` 对 APK TDM 和转换参考复核。 |
| 出生与出口 | 出生 `40@(19,0)` 南、`41@(20,0)` 南、`42@(31,7)` 西、`43@(31,8)` 西；出口 `48@(0,15)`、`48@(0,16)`、`48@(8,23)`、`48@(9,23)`。共享方向表生成 18 条出生到出口分支。 | 使用 TDM 路线标记和 `createMississippiRouteDefinitions`；测试全路线边界、出口、路径格及地图尺寸，不按贴图手工改路线。 |
| 场景对象 | `112@(9,5)` Saloon、`113@(23,20)` Fort；没有 Tipi。`116` Shack ×4、`117` 小 Tipi ×4；`132@(21,5)` Gambler；`138` 活动 Pyromaniac ×1；休眠单位 marker `130` ×3、`131` ×1。 | 静态物件使用原版标记、图集和碰撞定义；玩家单位池与敌人路线池分开建模。130/131 的活动/加载语义需按 Smali 条件和 `GameObjectUnit.isUnlocked` 测试。 |
| 解锁 | APK `GameObjectUnit.isUnlocked` 检查当前全局关卡阈值或已完成关卡。Pyromaniac 的阈值为 Level 41/已完成 Level 50；Salesman 为 Level 51/已完成 Level 60；Gambler 在 Level 41 可用。 | Reno 正式关卡达到 Level 43 时，Pyromaniac 与 Gambler 可用；Salesman 仅在现有进度已满足 Level 51/60 门槛时出现。回放版本须保存会改变初始单位的解锁快照。 |
| 关卡参数 | 原始 12 项：`[50,25,999,25000,3,30000,5,15,65,85,105,89000]`。已确认字段依次包括初始现金、生命、奖励箱总数/间隔、升级上限、场上奖励箱上限、Easy/Medium/Hard 敌人 HP%、Gambler 冷却；索引 5 的 `awesomeMessageMin=30000` 消费者尚未确认，索引 6 的 `awesomeMessageUnit=5` 映射现有敌人类型提示阈值。 | 接入初始现金 50、生命 25、最高 3 级、HP 系数 65/85/105%、Gambler 冷却 89 秒；奖励箱总量 999、间隔 25 秒、场上上限 15。原样保留 `awesomeMessageMin=30000`，不新增未经证实的计时行为；只将 `awesomeMessageUnit=5` 传给现有类型阈值消费者。 |
| 玩家单位池 | Wave 1 先清空池；随后设最大值 `[4,4,4,0]`。池型 1 Gunslinger、2 Mexican 从 Saloon 出生；3 Cannon 从 Fort 出生；4 Indian 对应 Tipi，但 Reno 没有 Tipi 且最大值为 0。 | 按原生 `SpawnPoolManager` 的 pool 类型、建筑映射和动作 1/3 实现；不能把它和敌方 wave request 合并。 |
| 六波战役 | 每波均有原版对白/头像；波次间隔、HP%、速度%及 16 条 spawn-action 请求均已从 `GameDesignWaves` 逐条提取。`PathInterpolatorCompat.MAX_NUM_POINTS` 在 APK 中为 3000，Reno 使用它的请求间隔应记为 3000 ms。请求向量保留 10 个槽（8 普通类型、Boss、Doc），不得压掉末两槽。 | 逐值测试下表中的全部 wave、action、间隔和十槽请求；Boss 保持其独立槽位。短 `GameSession` 轨迹验证真实 spawn route 与主要类型，不模拟通关。 |
| 文案与音画 | 标题 `Reno`；简介 “Reno is a beautiful small town which is famous for its casino.”；六条对白依次来自 `T_CAMPAIGN_43_1..6`，头像依次为 Gambler、Gambler、Pedro、Pyromaniac、Gambler、Oregon/Dakota Boss。音轨沿用 Nevada 地区选择。APK 不含中文。 | 新增中译并标为项目翻译；接入六波对白、已有头像和 Nevada 音乐选择；菜单缩略图、标题、简介均指向 map/resource 46。 |

#### 波次数据基线

下表中的 `req[10]` 对应 APK `Wave.setContentForSpawnPoint` 最终的十个请求计数；缺省重载参数补零。方向 `action` 由同一行的 TDM 出生 action 标记映射到网页 spawn point。所有数值须以该表及源方法断言，不用相邻关卡数值代填。

| Wave | 延迟 / HP / 速度 | action / 间隔 ms → req[10] |
| ---: | --- | --- |
| 1 | 15000 / 125% / 125% | 1 / 2000 → `[1,2,3,5,3,1,0,0,0,0]` |
| 2 | 15000 / 125% / 125% | 2 / 3000 → `[0,2,0,4,3,2,0,0,0,0]`；3 / 3000 → `[1,0,3,0,3,2,1,0,0,0]` |
| 3 | 15000 / 140% / 130% | 0 / 3000 → `[1,2,3,4,1,1,1,0,0,0]`；2 / 3000 → `[1,2,3,4,1,1,1,0,0,0]` |
| 4 | 15000 / 130% / 135% | 0 / 3500 → `[2,1,2,1,1,1,2,0,0,0]`；1 / 3500 → `[2,2,3,1,1,1,1,0,0,0]`；2 / 3500 → `[2,2,3,1,1,1,1,1,0,0]`；3 / 3500 → `[2,1,2,1,1,2,1,0,0,0]` |
| 5 | 15000 / 180% / 140% | 0 / 3000 → `[0,0,1,2,4,1,2,0,0,0]`；1 / 3000 → `[0,0,1,2,4,1,1,1,0,0]`；2 / 3000 → `[0,0,1,2,3,1,1,1,0,0]`；3 / 3000 → `[0,0,1,2,3,2,2,1,0,0]` |
| 6 | 20000 / 160% / 140% | 1 / 3000 → `[0,0,0,0,0,0,0,0,1,0]`；2 / 3000 → `[0,0,0,0,0,0,0,2,0,0]`；3 / 3000 → `[0,0,0,0,3,1,0,0,0,0]` |

### 已执行的静态复核与纠正

- REA/JADX 的 `GameObjectManager.createGameObjectsFromBasicMap()` 将 code 130/131 分支显示为 `if (fromLoadGame) {}` 空块；直接按该伪代码阅读会误判为新局忽略。APK Smali 的 packed-switch 将 130/131 指向单位创建分支：新局时创建 activity 4 单位，读档时跳过 TDM 重建。随后 `GameObjectUnit.create()` 执行解锁门槛。因此本计划按可解锁休眠单位处理，并在经验记录中保留这条反例。
- `BackgroundMap.drawBackgroundLayer` 的基类空实现不是 Nevada 地图缺少底图；LevelPack 注册 Nevada 子类并由 `Nevada.drawBackgroundLayer` 生成实际地形。地图渲染以子类和图层消费者为准。
- 地图预览 PNG 仅作为选关图片，不能拿来替代 32×24 的可玩背景，也不从它推测路线、碰撞或对象锚点。

### 按切片实施

**已关闭：地图原始材料与绘制数据。** `td_map_46.tdm` 已复制到 public 与 test fixture，`nevada-03.json` 由现有 Java Random 渲染参考生成；菜单预览图原已存在且与 APK 字节一致。`tests/reno-map-data.test.ts` 覆盖 770 字节资源、32×24/768 格、全背景/道路命令、反解 collision-code 和预览 PNG 尺寸；2 项定向测试及 TypeScript 检查通过。

**已关闭：路线、静态物件和起始单位。**`nevada-03-routes.ts`、`nevada-03-scene.ts`、`nevada-03-units.ts`、`nevada-03-unit-pool.ts` 和 `nevada-03-dynamite.ts` 已按 map46 TDM 接入；独立路线夹具核对 4 个出生点、77 个转向标记、4 个出口、85 条有向边和 18 条完整路径，中间格均为 raw 32 道路或 raw 80/88 桥面。场景与对象测试核对装饰坐标/素材、碰撞范围、休眠/活动单位、Dynamite 配对，以及 Saloon/Fort 池模板；没有为缺失的 Tipi 创建 Indian 生成模板。真实 `GameSession` 短探针确认可解锁的休眠 Pyromaniac 阻挡我方移动。`tests/reno-map-data.test.ts` 与 `tests/nevada-03-routes-and-entities.test.ts` 共 6 项通过，`pnpm run typecheck` 通过。具体边界见[经验记录](experience-log.md)中“敌军路线与我方移动碰撞必须分开验证”。

**已关闭：规则、奖励箱、六波、Gambler。**`nevada-03-campaign-rules.ts`、`nevada-03-campaign-waves.ts` 和 `nevada-03-gambler.ts` 已接入 Level 43 原始参数、难度 HP 系数、奖励箱、确认过的敌人类型提示阈值、6 波/16 条请求及 Gambler 奖励表。参数索引 5 的 `30000` 仅保留原值，不添加未证实的时间行为。独立波次期望、真实 `GameSession` 普通敌人/Boss/Gambler/升级短轨迹与关卡规则测试均通过；包含路线/地图数据的 Reno 定向测试共 12 项通过，`pnpm run typecheck` 通过。

**已关闭：文案、头像与音乐资源包。**新增 Reno 中英文标题/简介、APK `T_CAMPAIGN_43_1..6` 英文对白及项目中译、说话者和头像顺序，并复用 Nevada ambient/battle 音轨。REA APK 资源解码证据 `ev_52e0d9edcaa5f1db93f82716b33ca87cc017673fce5ea13a439433afe6995203` 提供原始英文值；四种所需头像和四条 Nevada 音轨均已离线存在。`nevada-03-presentation.test.ts` 的2项定向测试与 `pnpm run typecheck` 通过，未播放声音或接入页面目录。

**已关闭：关卡内容工厂与回放身份。**新增 Reno 正式 `ScenarioContent` 工厂和规范 content version。核对 map46 解锁行为后，版本只保存能改变地图单位/Gambler 奖项的 Salesman 状态；其余 Level 43 已可用单位不造成内容分歧。版本解析拒绝缺失、未知和非规范值。两档快照均通过真实 `GameSession` 开局，并确认 map46、资源、波次、Dynamite、Gambler 奖池及 Salesman 起始单位一致。当前 Reno 全部定向测试共17项通过，`pnpm run typecheck` 通过。

**已关闭：正式目录与浏览器场景/replay 工厂。**`campaign-nevada-03` 已登记为 Level 43，前置为 Level 42；browser content version 与 replay factory 按记录恢复 Salesman 快照，未知版本保持场景不可用。`nevada-03-formal.test.ts` 验证进度锁定/开放、三档 Free Play 与结算隔离、replay 重建；同步更新了36处固定阶段总数断言和完整 Progress 快照。相关定向检查共36项通过，`pnpm run typecheck` 通过。主菜单和战斗呈现路径仍未接入，因此本切片不代表用户入口完整。

**已关闭：菜单、战斗演出与 E2E 接线。**Reno 已接入 Level 43 菜单内容工厂、双语标题/简介、map46 缩略图、Free Play 三档开局、正式解锁/地区标签、六波对白、头像和完整场景图预载、Nevada 环境/战斗音轨选择，以及回放导入的 Salesman 快照工厂。生产 E2E 首次发现菜单虽显示 Reno、缩略图内容却退回 Oregon 07；补入 Level 43 内容分支后，菜单和正式开局均断言 `campaign-nevada-03`。进一步检查还发现完整 Reno `ScenarioContent` 没有进入启动图片收集器，因此补入包含 Salesman 解锁态的完整场景资源并添加预载回归断言。`t83-bombington-integration.spec.ts` 3 项、`t87-nevada-03-replay.spec.ts` 1 项、进度相关 `t20/t22/t25` 共 9 项 Playwright 用例通过；Reno 内容版本/正式入口/表现资源定向单测共 9 项通过，`pnpm run typecheck` 通过。静音时 E2E 观察到 Nevada 环境音轨资源请求，不播放音频。共享进度摘要断言已从 42 更新为 43。该切片尚不代表整批收尾。

1. **集成发布与来源核验。**Reno 静态审计已完成，见[审计报告](reno-static-audit.md)。检查功能分支、`gunsnglory`、`master` 与远端的差异，按 Guns’n’Glory 分支流程集成并发布；等待 Actions 成功，核对公开 `build-info.json` 来源 SHA 与发布提交一致，再用内置浏览器在公开版本验证 Reno 选关、开局地图及首波对白。全程窗口模式和静音，不做完整通关或 Android 重复观察；若部署或视觉检查失败，则建立有证据的后续修复步骤。

### 本批通过门槛

- APK TDM 原始字节、map JSON 的 32×24 尺寸、背景/道路渲染、场景对象、路线和碰撞均有测试；路线期望独立于生产 route helper，避免同一个错误同时写进实现和期望值。
- 六波的延迟、HP/速度倍率、全部 16 行 action/间隔/十槽请求、单位池、开局参数和对白/头像顺序均逐项与 APK 静态记录比对。
- 关卡正式解锁、自由游玩、结算隔离、战役进度和 replay 内容版本闭环；难度数据按三档验证，无需完整通关。
- 浏览器通过正式菜单选择 Reno、进入关卡并显示第一波；验证是当前代码构建，不用旧线上版本证明新代码。
- 任一关键结论仍依赖猜测、生产路线和独立 trace 不一致，或内容状态/replay 无法闭环时，暂停该切片并记录具体阻塞，不通过弱化断言来关闭门槛。

## 稳定交付门槛

- 每个切片先跑针对性测试并提交；批次结束再运行应用完整检查与相关共享检查。
- 默认窗口模式、静音测试；仅在验收对应行为时使用全屏或声音。无需完整通关。
- 普通公开发布比例目标不高于20%；修复批次按完整验收结果如实记录，不拆分或延后工作美化比例。
- 每个已复现并关闭的问题更新[经验记录](experience-log.md)，记录复现条件、证据支持的根因、漏测点、修复和防回归要求。
- 修改 Markdown 后检查链接和 `git diff --check`，并按仓库规则复制到 `/tmp/var/wishflow-tools/`。

## Reno 发布后的未关闭 UI 反馈

以下问题未由 Reno 内容接入解决。完成发布与 SHA 核验后，按一个 UI/UX 修复批次推进；每个子项先核对现有代码和 APK 布局资料，再实现对应切片，不重复重做已有路线和碰撞修复。

| 优先项 | 已知状态 | 实现前证据核对 | 验收条件 |
| --- | --- | --- | --- |
| 分岔时马与马车视觉分离 | 路线矩阵验证同组车辆按 APK 坐标差跟随，但用户报告的画面差异仍未证明解决；Reno 路线还包含6组同波交叉 | 对照 `EnemyDirector.moveEnemys()` 与当前车辆绘制锚点/插值，在可复现的分岔帧记录 horse、wagon 的 group、路由及屏幕坐标；区分逻辑分路、帧间距和贴图锚点 | 所有现存路线分岔探针中 horse 与 wagon 属于同一组且保持原版相对锚点；实际画面不再出现角色与马车分开。不得用改路线或跳过冲突关来通过 |
| 招募弹窗缺头像或介绍 | 已有一份布局对照，但没有覆盖全部招募类别、长文案、双语与屏幕尺寸 | 按 APK 招募弹窗逐类核对头像资源、名称/描述、文本框、按钮和锚点；列出网页已有资源与缺口 | 已实现的每种可招募单位都有正确头像和说明；窗口/窄屏、中文/英文下均清晰完整、不裁切、不重叠，整体沿用原版木牌/羊皮纸视觉 |
| Play 关卡详情排版 | 个别页面有归一化锚点测试；未覆盖所有长标题、简介和语言 | 核对原版 Play 面板层级与文字对齐锚点，并检查当前 Canvas/DOM 的定位和字号缩放逻辑 | 标题、简介和难度选择相对原版对齐；桌面、手机横竖屏及中英文无偏移、溢出或遮挡 |
| Options 内容过度挤在顶部 | 界面曾经被用户指出挤成一小块；Reno 批次未改 Options | 复核 APK Options 面板行列和留白，确认网页实际画布容器、可用区域和布局断点 | 所有原版选项按原有分组和间距铺开，适配不同游戏框尺寸，不挤在上方，不改变控制语义或多语言状态 |
