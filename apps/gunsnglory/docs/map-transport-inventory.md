# 正式关卡交通实体清单

## 范围与结论

本清单覆盖 `officialCampaignStages` 中已接入的正式关卡 Level 1–45。Level 46–60 不在范围内；Level 45 已进入本地正式目录，尚未随当前批次发布。

- 按正式 `GameSession` 初始 `units` 清点，**30/45 关**有地图摆放的火车或蒸汽船，共 **52 个运输组、256 个部件**（火车34组/162件，蒸汽船18组/94件）。Level 44 Hoover Valley 的四节蒸汽船位于 raw120–123 对应的 `S(27–30,10)`；Level 45 Railroad Crossing 有两列五节纵向火车，分别位于 `V(12,14–18)` 与 `V(19,14–18)`。没有静态组不表示关卡没有敌方波次运输车。
- 45/45 关的正式战役波次数据都有至少一种敌方运输组请求。45关原始波次数组合计 **2,171 个 covered-wagon 组请求、1,139 个 stagecoach 组请求、472 个 gold-transport 组请求**。这是 APK 派生波次数组中的请求数，不等于某次动态难度对局实际生成的敌人数或画面帧数。
- M3-A 已覆盖45关；Level 42 的 Bombington 火车、Level 44 的 Hoover Valley 蒸汽船与 Level 45 的两列火车均已纳入正式内容。52/52个静态组均有直接移动断言（火车34/34、蒸汽船18/18）。M3-C3 已覆盖211/211个正式分叉组合的同组跟随短会话；M3-C4 静态端点清单覆盖52组/104个方向，但动态交会样本仍仅覆盖原有6组。M3-D 的生产 `drawGame()` 代表测试范围和边界见下文。

## 判定依据

### 地图摆放的火车与蒸汽船

清点方法是用 `createBrowserGame(officialCampaignStages.map(...))` 创建正式战役内容，再以固定随机种子打开每关 `GameSession`，通过 `observe().units` 按 `movementGroupId` 分组。未推进模拟，不清波次，也没有把敌方波次运输车混入静态地图单位清单。

| 实体 | TDM 与运行时构造 | 组内部件代码 |
| --- | --- | --- |
| 横向火车 | TDM raw `83/84`；[位置解析](../src/content/campaign-map-unit-placements.ts)与[火车单位构造](../src/content/campaign-train-units.ts) | `train-10`、`train-11` 两节机车，后接一个或多个 `train-12` 车厢 |
| 纵向火车 | TDM raw `91/92/93`；[位置解析](../src/content/campaign-map-unit-placements.ts)与[火车单位构造](../src/content/campaign-train-units.ts) | 一个或多个 `train-22` 车厢，接 `train-20`、`train-21` 两节机车 |
| 蒸汽船 | TDM raw `120–123`；以 raw `120` 开始扫描，在地图专属 `*-steamer.ts` / `*-units.ts` 中生成组 | `steamer-30/31/32/33` 分别映射到 `steamboat_1/2/3/4a`（尾段可按位置切换 `4a/4b/4c`）；raw `121/122` 保留 `steamer-32` 的休眠/活动状态 |

坐标均为 TDM 格坐标，范围端点包含在内。`H(x1–x2,y)` 表示位于横向铁轨 y 的组，`V(x,y1–y2)` 表示位于纵向铁轨 x 的组，`S(x1–x2,y)` 表示位于水面横向移动的蒸汽船组。每个范围中的格子对应一个部件；组内实际部件代码按上表展开。

### 战役波次运输请求

波次数组的 `requests[i]` 对应运行时 `poolType = i + 2`。因此 `requests[5]`、`[6]`、`[7]` 分别请求 pool type 7、8、9：代码中的 covered-wagon pair、postcoach pair、gold transport。covered-wagon 组由 `spawnCoveredWagonPair()` 生成 type 8 的 `horse_wagon` / `horse_wagon_white` 牵引马精灵与 type 4 的 wagon 车体；代码入口见 [`game/index.ts`](../src/game/index.ts)。

下表 `C/P/G` 分别代表 covered-wagon、stagecoach、gold-transport 组请求，是正式波次定义中 `requests[5]/[6]/[7]` 的原始请求总数。游戏会按动态难度缩放运行时请求数；表中数字不承诺每局都会显示相同数量。`地图组移动测试` 的 `n/m` 表示该关 m 个地图摆放运输组中，n 个有直接推进正式地图 `GameSession` 并检查组移动的测试；单位静态摆放、碰撞测试和敌方波次运输测试不计入。`无静态组` 表示初始地图没有火车/蒸汽船。表中“无”仅指没有地图摆放的火车/蒸汽船，波次请求仍独立列出。

## Level 1–45 明细

| Level | 地图摆放的运输组与初始格 | 波次请求 C/P/G | 地图组移动测试 | TDM 与波次来源 |
| ---: | --- | ---: | ---: | --- |
| 1 · Cow Gulch | 无 | 23/0/0 | 无静态组 | [地图](../src/content/cow-gulch.json) · [波次](../src/content/cow-gulch-campaign-waves.ts) |
| 2 · Apache Valley | 无 | 83/0/0 | 无静态组 | [地图](../src/content/new-mexico-02.json) · [波次](../src/content/apache-valley-waves.ts) |
| 3 · Fort Kaboom | 无 | 56/58/0 | 无静态组 | [地图](../src/content/new-mexico-03.json) · [波次](../src/content/fort-kaboom-waves.ts) |
| 4 · Tech Town | H(4–8,12) · 5 件 | 44/30/11 | 1/1 | [地图](../src/content/new-mexico-04.json) · [波次](../src/content/tech-town-campaign-waves.ts) |
| 5 · Billy Hills | H(9–15,22) · 7 件 | 28/32/17 | 1/1 | [地图](../src/content/new-mexico-05.json) · [波次](../src/content/billy-hills-campaign-waves.ts) |
| 6 · Murdock Mountains | 无 | 47/20/11 | 无静态组 | [地图](../src/content/new-mexico-06.json) · [波次](../src/content/murdock-mountains-campaign-waves.ts) |
| 7 · Lucky Lake | V(7,10–16) · 7 件 | 58/31/17 | 1/1 | [地图](../src/content/new-mexico-07.json) · [波次](../src/content/lucky-lake-campaign-waves.ts) |
| 8 · Cactusville | V(11,8–12) · 5 件 | 39/21/13 | 1/1 | [地图](../src/content/new-mexico-08.json) · [波次](../src/content/cactusville-campaign-waves.ts) |
| 9 · Railroad Ranch | H(17–20,3) · 4 件；H(13–17,10) · 5 件；V(2,11–14) · 4 件；V(24,13–16) · 4 件；V(7,14–17) · 4 件；H(16–19,17) · 4 件 | 28/8/3 | 6/6 | [地图](../src/content/new-mexico-09.json) · [波次](../src/content/railroad-ranch-campaign-waves.ts) |
| 10 · Lost City | H(4–8,11) · 5 件；H(21–25,11) · 5 件 | 81/46/31 | 2/2 | [地图](../src/content/new-mexico-10.json) · [波次](../src/content/lost-city-campaign-waves.ts) |
| 11 · Traveller's Town | H(3–6,18) · 4 件；H(26–28,18) · 3 件；S(7–10,22) · 4 件 | 42/22/0 | 3/3 | [地图](../src/content/mississippi-11.json) · [波次](../src/content/mississippi-11-campaign-waves.ts) |
| 12 · Steam Valley | S(15–20,3) · 6 件；S(9–13,4) · 5 件；S(2–6,19) · 5 件；S(20–25,20) · 6 件 | 35/18/0 | 4/4 | [地图](../src/content/mississippi-12.json) · [波次](../src/content/mississippi-12-campaign-waves.ts) |
| 13 · Golden River | S(2–7,11) · 6 件；S(20–25,12) · 6 件 | 0/0/48 | 2/2 | [地图](../src/content/mississippi-13.json) · [波次](../src/content/mississippi-13-campaign-waves.ts) |
| 14 · Riverside Mountains | S(2–6,13) · 5 件；S(22–26,14) · 5 件 | 53/28/12 | 2/2 | [地图](../src/content/mississippi-14.json) · [波次](../src/content/mississippi-14-campaign-waves.ts) |
| 15 · Railroad Canyon | H(3–5,6) · 3 件；V(11,12–17) · 6 件；H(22–27,12) · 6 件；S(19–24,22) · 6 件 | 93/51/18 | 4/4 | [地图](../src/content/mississippi-15.json) · [波次](../src/content/mississippi-15-campaign-waves.ts) |
| 16 · Highpoint Terrace | S(9–15,22) · 7 件 | 85/37/12 | 1/1 | [地图](../src/content/mississippi-16.json) · [波次](../src/content/mississippi-16-campaign-waves.ts) |
| 17 · Dead Rocks | 无 | 75/32/6 | 无静态组 | [地图](../src/content/mississippi-17.json) · [波次](../src/content/mississippi-17-campaign-waves.ts) |
| 18 · Shadow Town | 无 | 96/28/6 | 无静态组 | [地图](../src/content/mississippi-18.json) · [波次](../src/content/mississippi-18-campaign-waves.ts) |
| 19 · Dust Falls | 无 | 63/24/4 | 无静态组 | [地图](../src/content/mississippi-19.json) · [波次](../src/content/mississippi-19-campaign-waves.ts) |
| 20 · Horse Hills | S(12–17,3) · 6 件 | 48/36/6 | 1/1 | [地图](../src/content/mississippi-20.json) · [波次](../src/content/mississippi-20-campaign-waves.ts) |
| 21 · Eastwood Forest | 无 | 32/18/1 | 无静态组 | [地图](../src/content/oregon-01.json) · [波次](../src/content/oregon-01-campaign-waves.ts) |
| 22 · Cashcow Canyon | V(13,16–18) · 3 件 | 35/12/4 | 1/1 | [地图](../src/content/oregon-02.json) · [波次](../src/content/oregon-02-campaign-waves.ts) |
| 23 · Chinook Woods | V(15,3–7) · 5 件 | 21/15/5 | 1/1 | [地图](../src/content/oregon-03.json) · [波次](../src/content/oregon-03-campaign-waves.ts) |
| 24 · Fort Echo | 无 | 40/20/11 | 无静态组 | [地图](../src/content/oregon-04.json) · [波次](../src/content/oregon-04-campaign-waves.ts) |
| 25 · Dynamite Plains | 无 | 10/6/8 | 无静态组 | [地图](../src/content/oregon-05.json) · [波次](../src/content/oregon-05-campaign-waves.ts) |
| 26 · Columbia River | S(2–5,11) · 4 件 | 42/28/13 | 1/1 | [地图](../src/content/oregon-06.json) · [波次](../src/content/oregon-06-campaign-waves.ts) |
| 27 · Mount Hood | H(15–19,7) · 5 件；H(6–10,18) · 5 件 | 51/22/4 | 2/2 | [地图](../src/content/oregon-07.json) · [波次](../src/content/oregon-07-campaign-waves.ts) |
| 28 · Colt City | H(1–4,18) · 4 件 | 45/22/6 | 1/1 | [地图](../src/content/oregon-08.json) · [波次](../src/content/oregon-08-campaign-waves.ts) |
| 29 · Snake River | S(24–27,2) · 4 件 | 20/10/3 | 1/1 | [地图](../src/content/oregon-09.json) · [波次](../src/content/oregon-09-campaign-waves.ts) |
| 30 · Lumber Mill Hills | H(7–11,22) · 5 件 | 51/29/9 | 1/1 | [地图](../src/content/oregon-10.json) · [波次](../src/content/oregon-10-campaign-waves.ts) |
| 31 · Loot Lakes | 无 | 53/30/10 | 无静态组 | [地图](../src/content/oregon-11.json) · [波次](../src/content/oregon-11-campaign-waves.ts) |
| 32 · Six Grandfathers | H(10–15,21) · 6 件 | 32/19/15 | 1/1 | [地图](../src/content/dakota-02.json) · [波次](../src/content/dakota-02-campaign-waves.ts) |
| 33 · Fort Knockout | 无 | 63/38/18 | 无静态组 | [地图](../src/content/dakota-03.json) · [波次](../src/content/dakota-03-campaign-waves.ts) |
| 34 · Badlands | V(2,3–6) · 4 件 | 36/28/17 | 1/1 | [地图](../src/content/dakota-04.json) · [波次](../src/content/dakota-04-campaign-waves.ts) |
| 35 · Ghost Town | H(5–9,1) · 5 件；S(3–7,11) · 5 件 | 61/27/7 | 2/2 | [地图](../src/content/dakota-05.json) · [波次](../src/content/dakota-05-campaign-waves.ts) |
| 36 · Ice Rocks | 无 | 42/19/9 | 无静态组 | [地图](../src/content/dakota-06.json) · [波次](../src/content/dakota-06-campaign-waves.ts) |
| 37 · Frost Station | H(10–14,1) · 5 件；H(6–10,7) · 5 件；H(18–22,13) · 5 件；H(6–10,21) · 5 件 | 57/33/6 | 4/4 | [地图](../src/content/dakota-07.json) · [波次](../src/content/dakota-07-campaign-waves.ts) |
| 38 · Wayne Waters | S(11–15,11) · 5 件 | 51/23/9 | 1/1 | [地图](../src/content/dakota-08.json) · [波次](../src/content/dakota-08-campaign-waves.ts) |
| 39 · Snow Town | H(9–13,6) · 5 件 | 39/21/13 | 1/1 | [地图](../src/content/dakota-09.json) · [波次](../src/content/dakota-09-campaign-waves.ts) |
| 40 · Sioux Falls | S(14–18,20) · 5 件 | 86/64/20 | 1/1 | [地图](../src/content/dakota-10.json) · [波次](../src/content/dakota-10-campaign-waves.ts) |
| 41 · Labyrinth Gulch | 无 | 68/40/15 | 无静态组 | [地图](../src/content/nevada-01.json) · [波次](../src/content/nevada-01-campaign-waves.ts) |
| 42 · Bombington | H(12–15,7) · 4 件 | 63/40/26 | 1/1 | [地图](../src/content/nevada-02.json) · [波次](../src/content/bombington-campaign-waves.ts) |
| 43 · Reno | 无 | 18/14/6 | 无静态组 | [地图](../src/content/nevada-03.json) · [波次](../src/content/nevada-03-campaign-waves.ts) |
| 44 · Hoover Valley | S(27–30,10) · 4 件（TDM raw120–123） | 30/10/10 | 1/1 | [地图](../src/content/nevada-04.json) · [波次](../src/content/nevada-04-campaign-waves.ts) · [实体构造](../src/content/nevada-04-steamer.ts) · [正式场景](../src/content/nevada-04-campaign.ts) |
| 45 · Railroad Crossing | V(12,14–18) · 5 件；V(19,14–18) · 5 件（TDM raw92） | 48/29/12 | 2/2 | [地图](../src/content/nevada-05.json) · [波次](../src/content/nevada-05-campaign-waves.ts) · [实体构造](../src/content/nevada-05-units.ts) · [正式会话](../tests/nevada-05-formal.test.ts) |

## 地图组移动行为测试覆盖

本节按测试断言列当前覆盖范围；M3-B 建立的 Level1–41 原始覆盖基线是18/48。Level42 的 Bombington 火车、Level44 的船组和 Level45 的两列火车均由正式短会话覆盖。Hoover Valley 修复前，实体构造测试与合成渲染测试没有触及正式内容调用点，导致正式场景漏船；现已补正式场景断言、移动和绘制回归。

| 关卡 | 直接移动测试 | 覆盖范围 |
| --- | --- | --- |
| Level 4 · Tech Town | [tech-town-train](../tests/tech-town-train.test.ts) | 1/1 火车组；验证组内同速移动和两端缓冲停止 |
| Level 5 · Billy Hills | [billy-hills-map](../tests/billy-hills-map.test.ts) | 1/1 火车组；验证七节列车保持原始组距 |
| Level 7 · Lucky Lake | [lucky-lake-vertical-train](../tests/lucky-lake-vertical-train.test.ts) | 1/1 火车组；验证纵向移动、阻挡格和地图边界停止 |
| Level 8 · Cactusville | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 1/1 火车组；验证正式地图移动、轨道轴、组内同步和组距 |
| Level 9 · Railroad Ranch | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 6/6 火车组；逐组验证正式地图移动、轨道轴、组内同步和组距 |
| Level 10 · Lost City | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 2/2 火车组；逐组验证正式地图移动、轨道轴、组内同步和组距 |
| Level 11 · Traveller's Town | [mississippi-11-trains](../tests/mississippi-11-trains.test.ts)、[mississippi-11-steamer](../tests/mississippi-11-steamer.test.ts) | 2/2 火车组、1/1 蒸汽船组；包括火车独立移动、列车缓冲和蒸汽船水路移动 |
| Level 12 · Steam Valley | [mississippi-12-steamer](../tests/mississippi-12-steamer.test.ts) | 4/4 蒸汽船组；逐组验证横向移动 |
| Level 13 · Golden River | [official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts) | 2/2 蒸汽船组；逐组验证水面移动、航道、组内同步和组距 |
| Level 14 · Riverside Mountains | [mississippi-14-entities](../tests/mississippi-14-entities.test.ts) | 2/2 蒸汽船组；逐组验证水路移动 |
| Level 15 · Railroad Canyon | [official-static-train-movement](../tests/official-static-train-movement.test.ts)、[official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts) | 4/4 运输组；3 个火车组、1 个蒸汽船组均有直接移动断言 |
| Level 16 · Highpoint Terrace | [official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts) | 1/1 蒸汽船组；验证水面移动、航道、组内同步和组距 |
| Level 20 · Horse Hills | [official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts) | 1/1 蒸汽船组；验证水面移动、航道、组内同步和组距 |
| Level 22 · Cashcow Canyon | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 1/1 火车组；验证正式地图移动、轨道轴、组内同步和组距 |
| Level 23 · Chinook Woods | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 1/1 火车组；验证正式地图移动、轨道轴、组内同步和组距 |
| Level 26 · Columbia River | [official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts) | 1/1 蒸汽船组；验证水面移动、航道、组内同步和组距 |
| Level 27 · Mount Hood | [oregon-07-map-entities](../tests/oregon-07-map-entities.test.ts)、[official-static-train-movement](../tests/official-static-train-movement.test.ts) | 2/2 火车组；两组均有直接移动断言，并验证独立控制与组距 |
| Level 28 · Colt City | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 1/1 火车组；验证正式地图移动、轨道轴、组内同步和组距 |
| Level 29 · Snake River | [official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts) | 1/1 蒸汽船组；验证水面移动、航道、组内同步和组距 |
| Level 30 · Lumber Mill Hills | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 1/1 火车组；验证正式地图移动、轨道轴、组内同步和组距 |
| Level 32 · Six Grandfathers | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 1/1 火车组；验证正式地图移动、轨道轴、组内同步和组距 |
| Level 34 · Badlands | [official-static-train-movement](../tests/official-static-train-movement.test.ts) | 1/1 火车组；验证正式地图移动、轨道轴、组内同步和组距 |
| Level 35 · Ghost Town | [dakota-05-trains](../tests/dakota-05-trains.test.ts)、[dakota-05-steamer](../tests/dakota-05-steamer.test.ts) | 1/1 火车组、1/1 蒸汽船组；列车右缓冲、船体从 raw126 岸岩旁通过。旧船测目标 x=30，不是边界停靠；西/东地图边界由 C4-B 定点测试单独覆盖 |
| Level 37 · Frost Station | [dakota-07-trains](../tests/dakota-07-trains.test.ts)、[official-static-train-movement](../tests/official-static-train-movement.test.ts) | 4/4 火车组；逐组直接检查移动，另有第一组 raw87 端部阻挡断言 |
| Level 38 · Wayne Waters | [dakota-08-steamer](../tests/dakota-08-steamer.test.ts) | 1/1 蒸汽船组；验证水路移动 |
| Level 39 · Snow Town | [dakota-09-units](../tests/dakota-09-units.test.ts) | 1/1 火车组；验证组移动和原始右端缓冲 |
| Level 40 · Sioux Falls | [official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts) | 1/1 蒸汽船组；验证水面移动、航道、组内同步和组距 |
| Level 42 · Bombington | [bombington-transport](../tests/bombington-transport.test.ts) | 1/1 火车组；正式地图会话验证可选中、同组移动、保持间距并停在 APK 右侧 raw87 缓冲前 |
| Level 44 · Hoover Valley | [nevada-04-entities](../tests/nevada-04-entities.test.ts)、[official-static-steamer-movement](../tests/official-static-steamer-movement.test.ts)、[official-static-transport-renderer](../tests/official-static-transport-renderer.test.ts)、[t90-hoover-valley-map-render](../tests/e2e/t90-hoover-valley-map-render.spec.ts) | 正式会话验证四部件坐标、选中与水面组移动；正式 `GameView` 进入生产 renderer；T90 在浏览器用正式内容生成地图画面 |
| Level 45 · Railroad Crossing | [nevada-05-formal](../tests/nevada-05-formal.test.ts)、[official-static-train-movement](../tests/official-static-train-movement.test.ts)、[official-static-transport-renderer](../tests/official-static-transport-renderer.test.ts)、[t91-railroad-crossing-integration](../tests/e2e/t91-railroad-crossing-integration.spec.ts) | 正式会话验证两列五部件火车的 TDM 位置、沿轨移动和生产绘制调用；T91 检查正式解锁与浏览器开局 |

统计结果为52/52个静态地图组，其中火车34/34、蒸汽船18/18。已覆盖组的移动断言限于至少一个无阻挡方向上的组移动、组内同步及构件间距；特定端点与交会等待由 M3-C4 的静态来源和有限会话覆盖，生产绘制由 M3-D 代表测试覆盖，适用边界分别列于后文。

## M3-D 生产绘制代表覆盖

本节区分生产 renderer 的可调用性/几何断言与实际浏览器画面观察。所有测试都使用正式 `GameView` 和生产 `drawGame()`，以最终资源键、render 目标框及 `GameView.drawOrder` 关联每个实体；该类断言不等于 APK 同帧像素比较。

| 类别 | 正式样本 | 检查结果 | 尚未证明 |
| --- | --- | --- | --- |
| 牵引马 + covered wagon | Fort Kaboom Level 3、Wave 1、medium、seed 6，frame 643/651/658；[`fort-kaboom-wagon-route.test.ts`](../tests/fort-kaboom-wagon-route.test.ts) | type 8 马和 type 4 wagon 均有匹配实际位置的资源绘制调用，转向资源、脚底和相对层级按正式 view 检查 | 不证明 APK 同 seed 运行像素逐帧一致；frame 643/651 的透明边缘间隔不要求两对象视觉粘连 |
| Covered wagon / stagecoach / gold transport | Billy Hills Level 5、Wave 1、easy、seed 1、frame 732；[`official-transport-renderer.test.ts`](../tests/official-transport-renderer.test.ts) | 正式单位 type 4/5/6 的 `wagon`、`stagecoach`、`goldtransport` 资源与实体坐标一一对应，draw order 通过 | 不推断其他 seed 的实体数量、到达时刻或视觉像素 |
| 静态火车 | Railroad Ranch Level 9 六组正式初始列车；[`official-static-transport-renderer.test.ts`](../tests/official-static-transport-renderer.test.ts) | 六组横/纵列车的最终资源、render 目标框及排序均匹配；本地内置浏览器窗口模式画面可见列车位于轨道上 | 浏览器截图只作视觉 smoke；不是逐像素 APK 对照或45图完整画面检查 |
| 静态蒸汽船 | Mississippi Level 11 正式初始 steamer 组；[`official-static-transport-renderer.test.ts`](../tests/official-static-transport-renderer.test.ts) | 完整 steamer 部件均有唯一绘制框；尾段按 fine-X 位置序列解析为 `steamboat_4c` | 普通 UI 无固定 seed/frame 入口，未把此次浏览器画面与 Fort seed 6 对应；没有 APK 同帧对照 |
| Hoover Valley 蒸汽船 | Level44 正式初始 `GameView`；[`official-static-transport-renderer.test.ts`](../tests/official-static-transport-renderer.test.ts) 与 [`t90-hoover-valley-map-render.spec.ts`](../tests/e2e/t90-hoover-valley-map-render.spec.ts) | 正式场景含 raw120–123 派生的四部件组，正式 `drawGame()` 断言每个资源键和矩形唯一；T90 在浏览器以正式内容生成全地图图像 | 画面是网页 Canvas 渲染，不是 APK 同帧像素对照；仍未逐图目视全部45张地图 |
| Railroad Crossing 火车 | Level45 正式初始 `GameView`；[`official-static-transport-renderer.test.ts`](../tests/official-static-transport-renderer.test.ts) | 两列 TDM raw92 纵向火车均含五个部件；正式会话覆盖最终资源与目标框，移动测试检查沿轨位移和组距 | 自动绘制断言不等同于 APK 同帧像素比较；未逐图目视地图 |

本轮本地内置浏览器静音、窗口模式检查了 Fort Kaboom Level 3 的活动战斗和 Railroad Ranch Level 9 的静态列车场景；没有完整游玩，也未保存随机运行截图作为证据附件。浏览器开局 seed 来自 `crypto.getRandomValues()`，无法通过普通菜单复现 Fort 固定逻辑帧；马车代表帧以固定正式 `GameView` 自动回归和已有锚点/透明边界测量核对。未逐图做浏览器目视的关卡，交通实体行仍保持“未逐图核对”。

## 敌方车马分叉覆盖审计

枚举45个正式关卡的 `campaignWaves`、出生点和 `previewWave.routes`：848个波次/出生点请求池行去重后为 **329个关卡/出生点/车辆类型组合**；其中 **211个组合**至少一条官方路线经过 TDM 多向字段（raw56–65）。此处车辆类型区分 covered-wagon 与 stagecoach；不含 gold-transport。该枚举由[覆盖审计测试](../tests/official-wagon-route-coverage.test.ts)及[测试辅助器](../tests/helpers/official-wagon-route-coverage.ts)固化，测试期望值覆盖45关。各地区数据如下。

| 地区 | 全部关卡/出生点/车辆类型组合 | 路线含多向字段 | 当前计划 |
| --- | ---: | ---: | --- |
| New Mexico · Levels 1–10 | 50 | 24 | M3-C3-B |
| Mississippi · Levels 11–20 | 84 | 68 | M3-C3-C |
| Oregon · Levels 21–31 | 86 | 48 | M3-C3-D |
| Dakota/Nevada · Levels 32–45 | 109 | 71 | 已覆盖 |
| **合计** | **329** | **211** | 45关正式矩阵 |

这里按“关卡、出生点、车辆类型”去重，不把每个波次或每种路径排列重复计数。动态短会话将挑选每个组合最早出现该请求类型的正式波次，隔离其余无关请求，并以固定 seed 检查对应车体在至少一个多向字段处跟随同组前车；这不等于播放完整战役，也不声称每个随机分支排列都已动态跑过。全部 TDM 分支和路线是否成立仍由静态地图/路线证据判定。

New Mexico Levels1–10、Mississippi Levels11–20、Oregon Levels21–31、Dakota/Nevada Levels32–45 的[正式马车路线矩阵](../tests/official-wagon-route-matrix.test.ts)由覆盖审计动态生成并覆盖全部211个多向关卡/出生点/车辆类型组合（24/24、68/68、48/48、71/71）。测试保留正式地图、TDM、路线、出生点、目标波次和车辆请求，隔离其他波次/出生池及我方防御单位/招募池，只验证车马实际到达多向字段后的同组跟随。初次运行中 Lost City 的4例被防御单位在抵达分岔前击毁；这是测试夹具隔离不足，不是路线错误证据。地区测试隔离后会改变完整战役随机消耗，也不评价单位生存结果。交会区域碰撞来源、等待机制与其有限行为样本已在 M3-C4 核对；不穷举所有随机序列。

[Fort Kaboom 回归](../tests/fort-kaboom-wagon-route.test.ts)保留 seed6完整正式波次分叉时序；曾加入的 Wave3 `(9,3)/(13,4)` 隔离位置测试因清空前序波次会改变随机消耗、位置前置条件不稳定而删除。[enemy-animation](../tests/enemy-animation.test.ts)还验证 Billy Hills 的正式首个分叉及合成分叉组。通用 [post-coach](../tests/post-coach.test.ts) 和 [gold-transport](../tests/gold-transport.test.ts) 覆盖车辆组移动/生成机制，不增加正式地图分叉组合数。211项矩阵确认马匹与车体在已触达的正式分支处按同一组位移；生产绘制资源、锚点和层级由 M3-D 的正式场景检查补充。frame643、651、658显示马与wagon是APK中两个独立对象，前车在分叉处可能短时走过不同步长、并在后续重新并行；这不能单靠截图判为贴图丢失或永久选错路线。

[正式路线交叉审计](../tests/official-transport-route-intersections.test.ts)在45关目录中仍找到22组可能发生同波次交会的出生路线：旧6组分布于 Level11、14、17、31；Level42 Bombington新增10组，Level43 Reno新增6组。Level45 未增加静态交会候选。静态枚举由对应测试完整断言。现有[正式交会区域会话测试](../tests/official-transport-crossing-behavior.test.ts)仍只验证旧6组：保留目标波次原始车辆请求数量和间隔，固定隔离波次seed，6组中5组观察到两个出生池同帧进入交会区域，6组都未见附近跨池碰撞框重叠。Level42/43新增16组尚无动态会话核对。Level17 spawn3/5的seed40中两边车辆各自经过但未同帧进入；seed1–40的临时隔离扫描也未见同帧进入。这不是对完整战役随机序列或所有可能分支的证明。自动测试只检查同帧靠近和物理框重叠，不把静止直接归因于车辆碰撞。

**端点静态源格审计**已由[正式运输端点测试](../tests/official-static-transport-endpoint-audit.test.ts)覆盖当前正式内容的52组/104个方向，首个沿轴阻挡来源分类如下。统计包括 Level42 火车、Level44 蒸汽船和 Level45 两列火车。该扫描用正式 `GameView` TDM、背景碰撞码与 APK 对象碰撞框表定位来源，不等于车辆已在该端点实测停靠。

| 首个源格类别 | 端数 | 来源说明 |
| --- | ---: | --- |
| raw86 / raw87 水平轨道缓冲 | 23 / 23 | 两种 TDM 缓冲对象均登记 APK 静态碰撞框 |
| raw94 / raw95 垂直轨道缓冲 | 11 / 11 | 端部 TDM 对象，逐格核对对象碰撞框来源 |
| 背景水岸码107 / 109 / 110 / 119 / 127 | 1 / 1 / 2 / 3 / 3 | 读取场景派生背景碰撞码；普通 raw126 岸岩不计入此类 |
| 地图边界 | 25 | 轨道/航道扫描抵达 TDM 网格边缘 |

Ghost Town 的 raw126 岸岩碰撞框没有与船体框相交；旧 `dakota-05-steamer.test.ts` 只将选中船的目标设为 x=30，虽测试文本称“stays within the map”，这不是地图边界停靠证据。正式边缘行为由[运输端点移动测试](../tests/official-static-transport-endpoint-movement.test.ts)分别向西、向东下达越界目标，验证全船停止、保持间距并能收到反向移动指令。该测试还覆盖 raw94/raw95、五种水岸码的实际停靠；不把 raw126 岸岩算作水岸阻挡。原临时扫描把 raw68 错当作地形碰撞并漏掉 raw94/95；原因是把简化的碰撞码范围直接套在原始 TDM 上。正式审计已按运行时 raw→背景碰撞码转换及对象碰撞表更正。静态首个阻挡来源只负责定位候选，敌方组间等待仍待 M3-C4 后续行为测试补证。

## 后续验证边界

- 现有正式敌方马车岔路测试覆盖45关的211个分叉组合，不代表每个随机分支排列均动态运行。交会行为会话仅覆盖六个旧样例；Level42/43新增16个静态候选仍待定点会话。
- 当前52个静态地图运输组均有至少一个方向的直接移动会话断言；端点、交会等待与来源碰撞由M3-C4静态方法和有限场景测试覆盖，不穷举所有随机序列。
- 生产 Canvas 的代表绘制覆盖见 M3-D 表格；它验证最终资源、目标框和 draw order，但不能证明所有关卡全帧像素都与 APK 一致。Hoover T90 现以正式 Level44 内容构造场景；普通 UI 未提供seed/frame注入，Fort固定帧以正式 `GameView` 自动回归核对。
- 不对“无地图摆放运输组”的关卡推断整关不含运输车；这些关的正式波次数据仍含敌方运输请求。也不把波次原始请求总数当成截图中应同时出现的实体数量。
