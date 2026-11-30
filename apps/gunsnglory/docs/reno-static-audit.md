# Reno（Nevada 03）静态审计

## 结论与范围

Reno 是原版战役全局第 43 关，使用地图资源编号 46；地图编号不是战役关卡号。关卡内容已接入网页目录、正式战役、自由游玩、六波演出和 replay。APK 静态数据、独立路线图、真实 `GameSession` 轨迹、完整应用检查及代表性浏览器画面均已核对。

本审计只覆盖 Reno 内容接入与本批验证。REA/JADX 的 Smali/反编译结果是分析视图，不是原作者源码；地图路线图和测试轨迹是从 APK 数据推导的结果。此处不声称逐帧美术一致、完整战役通关，或已解决实施计划中列出的独立 UI 问题。

## 原版内容与网页映射

| 内容 | APK 依据 | 网页实现与核验 |
| --- | --- | --- |
| 地图与选关图 | `res/raw/td_map_46.tdm` 为 32×24 网格；`gng_levelmap_46.png` 是 81×75 菜单缩略图，不是可玩底图 | [TDM](../public/content/maps/td_map_46.tdm)、[派生地图](../src/content/nevada-03.json)、[菜单缩略图](../public/assets/menu/gng_levelmap_46.png)；[地图数据测试](../tests/reno-map-data.test.ts)核对尺寸、格数、绘制命令和菜单资源 |
| 路线 | 4 个出生点、4 个出口、77 个转向 marker；按 APK 方向表展开为85条有向边、18条出生至出口路径 | [路线实现](../src/content/nevada-03-routes.ts)；[独立路线夹具](../tests/fixtures/reno-route-graph.json)和[路线/对象测试](../tests/nevada-03-routes-and-entities.test.ts)核对路径与实体位置。敌方路径依据 TDM 标记，不按贴图折线重画 |
| 地图对象与单位 | Saloon、Fort、Casino、Shack、小 Tipi、Gambler、活动/休眠特殊单位及三组炸药配对由 map46 marker 和对象构造分支确定；地图没有可用 Tipi 玩家池建筑 | [场景对象](../src/content/nevada-03-scene.ts)、[单位](../src/content/nevada-03-units.ts)、[玩家池](../src/content/nevada-03-unit-pool.ts)、[炸药](../src/content/nevada-03-dynamite.ts)；真实会话测试覆盖碰撞和解锁快照 |
| 参数与难度 | Reno 参数原值为 `[50,25,999,25000,3,30000,5,15,65,85,105,89000]`；索引5的 `30000` 消费语义未确认 | [关卡规则](../src/content/nevada-03-campaign-rules.ts)保留未知值，不增加未经证明的计时行为；已知现金、生命、升级上限、宝箱、三档敌人 HP 和 Gambler 冷却有规则测试 |
| 战役波次 | `GameDesignWaves.setWaves(i == 43)` 包含6波、16条 spawn-action 请求；请求向量保留普通单位、Boss 与 Doc 槽位 | [波次定义](../src/content/nevada-03-campaign-waves.ts)和[规则测试](../tests/nevada-03-campaign-rules.test.ts)、[内容测试](../tests/nevada-03-campaign-content.test.ts)逐项检查波次请求、顺序和编号 |
| 文案、头像与音乐 | 六条 `T_CAMPAIGN_43_*` 英文对白及说话者顺序；复用 Nevada 地区音乐 | [双语文案](../src/content/nevada-03-campaign-copy.ts)、[对白与头像](../src/content/nevada-03-wave-intros.ts)、[音乐选择](../src/content/nevada-03-music.ts)；英文对照 APK，中文为项目翻译 |
| 目录、解锁与 replay | Reno 在 Nevada 区为第三关，正式前置是 Level 42；改变地图初始状态的 Salesman 解锁状态需要随 replay 内容版本恢复 | [正式目录](../src/content/official-campaign.ts)、[内容版本](../src/content/nevada-03-content-version.ts)；[正式关卡测试](../tests/nevada-03-formal.test.ts)与[replay E2E](../tests/e2e/t87-nevada-03-replay.spec.ts)覆盖解锁、三档自由游玩、进度隔离和快照恢复 |

## 路线与动态核验

- [车辆路线矩阵](../tests/official-wagon-route-matrix.test.ts)以真实 `GameSession` 按 wave/spawn 隔离 Reno 官方请求，8条 covered-wagon/stagecoach 分岔用例通过；保留 Gambler 单位以满足正式 Casino/Gambler 配对契约。
- [全地图桥面测试](../tests/all-maps-player-bridge.test.ts)对每张已接入地图的真实桥格执行玩家沿桥移动及上下边界探针，包含 Reno 可用桥面；通过。桥面测的是我方单位的碰撞区域，不等同于敌方 TDM 路线。
- Reno 有6组不同 spawn 的同波次运输路线交叉，见[路线交叉测试](../tests/official-transport-route-intersections.test.ts)。清单来自路线图与波次请求的交叉计算；它只标识路线共享格，不代表 APK 中存在额外交通碰撞，也不支持手工移动路线。
- [Reno 菜单/开局 E2E](../tests/e2e/t83-bombington-integration.spec.ts)检查自由游玩、正式解锁、map46 标题、首波对白/头像、资源加载及档案隔离。静音运行不等同于已试听音乐。

## 完整检查与浏览器画面

- `CI=1 PLAYWRIGHT_PORT=43873 pnpm run test:ci`：TypeScript 通过；1533项单测通过；应用构建通过；222项 Playwright E2E 通过。构建有既有大 JS chunk 警告，但未失败。
- `pnpm run test:catalog`：20项通过。
- `pnpm run build:site`：完整导航站和 catalog 中6个应用构建成功。干净工作树最初缺少部分子应用 `node_modules`；用仓库的 `pnpm run install:apps` 按 frozen lockfile 补齐后重建通过，未改 lockfile。
- 内置浏览器的本地窗口模式、静音观察按 Free Play → Nevada → Reno → Play → Medium 进入；地图图层加载，首波 Gambler 对白和头像出现。该次截图用于当场核对，没有作为截图文件归档。没有手动推进完整战役。

## 未覆盖边界

- 浏览器检查是选关、开局及首波代表画面，不证明全部动画、每条路线的逐帧贴图锚点，或动态交叉点的所有交通组合。
- 静态和自动化测试支持 Reno 的路线数据及同组车辆跟随，但用户之前报告的马车与马视觉分离仍按独立问题跟踪；本报告不将其判为已解决。
- 本批未启动 Android、未播放音频、未进行完整战役通关；这些操作不是本次静态数据与测试能够证明的必要条件。
- 雇佣界面角色介绍、Play 详情排版及 Options 页面布局等 UI 反馈未由 Reno 内容批次修改，状态见[实施计划](implementation-plan.md)。
