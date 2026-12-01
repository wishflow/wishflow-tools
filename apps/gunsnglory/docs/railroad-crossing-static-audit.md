# Railroad Crossing 静态内容审计

## 结论与边界

Railroad Crossing 是原版战役全局第 45 关，使用 APK 资源号 48；`td_map_48.tdm` 与 `gng_levelmap_48.png` 中的 48 都不是“第 48 关”。APK 共含 63 个 TDM 文件，而可玩战役为 60 关，文件数量不能替代关卡目录。

本报告依据 Guns’n’Glory Free 1.8.6（包名 `com.hg.gunsandgloryfree`、versionCode 34；本地 APK SHA-256 `49a04818e58a411d90f907a6e4ed2d278484dc38bbfab178302c51b0a3a1fb56`）、原始 TDM、APK Smali/DEX、字符串和图片资源，以及现有网页代码。Smali/JADX 是反汇编或反编译视图，不是原始源码。路线列表是按 APK marker 方向消费者从 TDM 推导的控制点路径，不是单位逐帧轨迹；地图缩略图不是原版战场截图。

证据状态按来源区分：原始 APK 条目和 DEX 明确字段/调用为**已证实**；从 TDM 方向 marker 展开的路径、绘制命令数量和层映射为**推导**；未能从 APK 代码或资源确定作者意图、某次随机运行画面或索引5行为的内容为**未知**。本报告不把推导结果写成设备运行观察。

## 证据来源与网页入口

| 内容 | 原版来源 | 网页入口或状态 |
| --- | --- | --- |
| 关卡身份 | `campaign-catalog.ts`；APK `res/raw/td_map_48.tdm`、`gng_levelmap_48.png`、`T_LEVEL_NAME_48` | [关卡目录](../src/content/campaign-catalog.ts)已有 Level 45；[预览图](../public/assets/menu/gng_levelmap_48.png)和 TDM 派生数据均在应用中；菜单和正式阶段登记尚未接线 |
| 地图网格与绘制 | `td_map_48.tdm` 770 字节；`BackgroundMap.createStreetLayerMap`；Nevada pack 的 `drawBackgroundLayer` 和 `loadIngameImagesPack` | [TDM 数据](../src/content/nevada-05.json)、Nevada 图层、道路与背景碰撞已进入静态场景 builder，并有独立地图/路线测试 |
| 敌方路线 | `EnemyDirector.createEnemyDirectorFieldsFromBasicMap`、`EnemyDirectorField`、`PriorityMap`；TDM marker 40–65 | [Level 45 路线定义](../src/content/nevada-05-routes.ts)已接入场景和波次；独立期望及短会话路线测试通过 |
| 关卡对象 | `GameObjectManager.createGameObjectsFromBasicMap`、`GameObjectDecoration`、`GameObjectSpawnLocation`、`GameObjectUnit.isUnlocked` | [Level 45 builder](../src/content/nevada-05-campaign.ts)已组装 TDM 单位、建筑、碰撞和两列火车；正式菜单入口尚未接线 |
| 波次和参数 | `GameDesignWaves.setWaves(i == 45)`；`GameDesignData.gameDesignData[44]`；`SpawnPoolManager.performActionsForWave` | 独立 rules、8 波/24请求、玩家池与动作数据均已实现；实际 ScenarioContent/GameSession 通过短会话验证，未要求通关 |
| 文案和音画 | `T_LEVEL_NAME_48`、`T_LEVEL_INFO_48`、`T_CAMPAIGN_45_1..8`；Nevada pack 音乐选择；`InGameGeneralMessageDialog.setUpDialog` | 双语说明、对白、头像和 voice 映射已实现；6个头像加入初始预载；`sound_cattle_baron.ogg` 已从 APK 原始条目复制并逐字节比对。未播放或试听音频 |
| 解锁与结果 | `GameObjectUnit.isUnlocked`、campaign/level completion 与战役结算调用链 | [内容版本](../src/content/nevada-05-content-version.ts)记录里程碑和全局 Level 45；正式阶段表、Progress、Free Play 与 replay factory 尚未接线 |

## 地图、道路与路线

### TDM 网格

TDM 头部为宽 32、高 24；其后 768 个字节按 y-major 顺序存放。地图 tile 频次（总计 768）为：

```text
0×330, 16×45, 32×117, 36×65, 40×1, 41×1, 42×1, 43×1,
48×4, 52×9, 53×7, 54×11, 55×10, 56×1, 57×1, 60×1, 61×1,
68×9, 69×4, 70×8, 71×3, 72×1, 73×4, 74×1, 75×1, 76×3, 77×1,
78×24, 80×6, 88×12, 89×14, 90×20, 91×4, 92×2, 93×4, 94×2,
95×2, 96×8, 97×5, 98×4, 99×4, 101×2, 108×1, 112×1, 113×1,
114×1, 116×1, 117×3, 118×1, 130×4, 131×1
```

`BackgroundMap.createStreetLayerMap` 将 raw 80 映射到道路码 64、raw 88 到 76、raw 89 到 80；Nevada pack 的背景和街道绘制再据邻接、图层和随机变体选择图集源矩形。现有 renderer 对地图数据的派生检查得到 768 条背景绘制和 118 条街道层绘制，其中包含纵横铁路、普通道路、桥面和桥墩。该数量是网页派生绘制命令的基准，不宣称是 APK 一次随机启动的逐像素截图。

桥面 raw 80 位于 `(15,7)`、`(16,7)`、`(28,8)`、`(2,14)`、`(15,15)`、`(16,15)`。桥面是道路覆盖层；它与背景地形、我方碰撞区域和敌人路径控制 marker 是不同数据，不能相互代替。

### 出生点、控制点和出口

- 出生 marker：raw 40 `(15,0)`、41 `(16,0)`、42 `(15,23)`、43 `(16,23)`。
- 出口 marker：raw 48 `(0,10)`、`(0,11)`、`(31,11)`、`(31,12)`。
- 路线方向 marker 只使用 raw 52–57、60–61；方向映射为 52=N、53=S、54=W、55=E、56=N/W、57=N/E、60=W/S、61=E/S。
- 从原始地图独立展开得到 49 个路线节点和 49 条有向边；4 个出生点、41 个路线 marker、4 个出口全部可达，形成 8 条出生至出口路径。全部路径内部格落在 raw 32、80、88、89；没有路径经过其他地形码。

8 条完整控制点路径（坐标均为 TDM `(x,y)`）如下：

```text
1) 40(15,0) → 60(15,3) → 53(10,3) → 54(10,4) → 53(9,4) → 54(9,5)
   → 53(7,5) → 54(7,6) → 53(3,6) → 54(3,10) → 48(0,10)
2) 40(15,0) → 60(15,3) → 54(15,11) → 52(8,11) → 54(8,10)
   → 54(3,10) → 48(0,10)
3) 41(16,0) → 61(16,4) → 55(24,4) → 53(25,4) → 55(25,5) → 53(26,5)
   → 55(26,6) → 53(28,6) → 55(28,11) → 48(31,11)
4) 41(16,0) → 61(16,4) → 55(16,11) → 55(28,11) → 48(31,11)
5) 42(15,23) → 56(15,20) → 54(15,12) → 52(7,12) → 54(7,11)
   → 54(2,11) → 48(0,11)
6) 42(15,23) → 56(15,20) → 52(5,20) → 54(5,19) → 52(3,19)
   → 54(3,17) → 52(2,17) → 54(2,11) → 48(0,11)
7) 43(16,23) → 57(16,20) → 55(16,12) → 55(29,12) → 48(31,12)
8) 43(16,23) → 57(16,20) → 52(25,20) → 55(25,19) → 52(26,19)
   → 55(26,18) → 52(28,18) → 55(28,17) → 52(29,17)
   → 55(29,12) → 48(31,12)
```

路径统计按每条完整路径累计、共享路段会重复计数：raw32 经过 132 次、raw80 经过 6 次、raw88 经过 7 次、raw89 经过 8 次。它证明 TDM 控制图的分支与可达性，不证明网页的精灵锚点、逐帧转弯、碰撞或地图截图已经正确；这些仍需正式内容测试。

## 静态单位、建筑和交通对象

`GameObjectManager.createGameObjectsFromBasicMap` 的 APKSmali 显示 raw 96–101、104–109、130–131 的新局对象仅在 `fromLoadGame == false` 分支创建；JADX 对部分条件的伪代码重建会把真假方向写反，涉及对象生成时以 Smali 条件跳转为准。项目的未完成关卡按产品约定从初态开始，因此正式 builder 必须保留这些新局对象。

| TDM 标记 | 数量及坐标 | 原版对象/网页要求 |
| --- | --- | --- |
| 96 | 8：`(7,7),(25,8),(5,14),(27,14),(8,15),(23,16),(28,21),(13,23)` | type 1 Gunslinger，activity 4 招募单位 |
| 97 | 5：`(13,1),(31,5),(13,8),(1,15),(18,15)` | type 2 Mexican，activity 4 招募单位 |
| 98 | 4：`(18,1),(26,1),(30,9),(1,22)` | type 3 Cannon，activity 4 招募单位 |
| 99 | 4：`(3,1),(6,2),(1,5),(18,22)` | type 4 Indian，activity 4 招募单位 |
| 100 | 无 | type 5 Sniper；本图没有 marker |
| 101 | 2：`(27,2),(1,19)` | type 6 Grandpa，activity 4 招募单位 |
| 108 | 1：`(22,7)` | type 5 Sniper，activity 5 开局已激活单位 |
| 130 | 4：`(14,5),(18,7),(25,16),(7,17)` | type 35 Pyromaniac，activity 4 招募单位 |
| 131 | 1：`(13,15)` | type 36 Salesman，activity 4 招募单位 |
| 68–77 | 各类石块、仙人掌、树、木桩、风车、水塔、灌木及骨骸；按 TDM 表中原始坐标出现 | 通过 `GameObjectDecoration` 创建，使用对应 Nevada 图集并参与静态碰撞；不能只绘制缩略图替代对象 |
| 112、113、114 | 各 1 个：Saloon `(30,21)`、Fort `(29,2)`、Tipi `(1,2)` | `GameObjectSpawnLocation` 建筑对象，含对象碰撞和招募/生成语义 |
| 116、117、118 | Shack `(5,22)`、small Tipi `(6,0),(4,3),(0,4)`、tree stump `(7,23)` | Decoration 类型 12、13、51；保留 APK 对应图层、锚点及碰撞 |
| 94、95 | raw94 位于 x12/x19 的 y0，raw95 位于 x12/x19 的 y23 | 铁路缓冲器；属于铁路装饰/对象层，不是路线控制 marker |

装饰 marker 的原始坐标如下，顺序为 raw code 后列出的 `(x,y)`：

```text
68: (8,0),(24,1),(29,7),(10,9),(10,14),(13,18),(24,18),(9,22),(23,23)
69: (14,0),(27,0),(31,3),(31,19)
70: (27,1),(22,6),(0,12),(4,13),(23,14),(30,15),(9,18),(27,23)
71: (13,7),(5,16),(18,17)              72: (2,1)
73: (4,8),(18,9),(31,13),(24,14)       74: (31,23)
75: (31,1)                              76: (25,6),(1,20),(2,23)
77: (17,1)
```

raw 78 出现 24 格，但 `GameObjectManager` 中没有对应实体分支，已查的 Nevada 背景/街道映射也没有给它单独行为；它进入默认背景塑形。作者放置这些格子的意图未知，网页保留原始码，不凭地表外观创建装饰或碰撞框。该未知不影响路径和场景安全实现。

map48 包含两列纵向列车对象：x=12 一组 raw93 在 y14/15、raw92 在 y16、raw91 机车在 y17/18；x=19 一组 raw92 在 y14、raw93 在 y15/16、raw91 机车在 y17/18。网页必须调用正式列车构造与移动/绘制实现，不能把各 raw 格当成独立静态图块。

原始地图没有 raw132 Gambler 或 raw150 Casino marker；尽管关卡参数末项非零，也不因此创建 Gambler/Casino。

### 招募单位解锁差异

APK `GameObjectUnit.isUnlocked(type)` 的判定为：全单位解锁、没有该类型解锁记录、当前所选全局关卡达到 availability threshold、或完成其 milestone 关卡，满足任一条件即解锁。已查到 type 35 Pyromaniac 为 `[41,50]`、type 36 Salesman 为 `[51,60]`、type 5 Sniper 为 `[31,40]`、type 6 Grandpa 为 `[21,30]`（前一项是 availability threshold，后一项是完成里程碑）。

现有网页 `mississippiUnitUnlocked()` 快照只表达完成 30/40/50/60 关，没有表达当前所选关卡阈值。Level 45 的 4 个 Pyromaniac marker 因此不能直接按该快照省略：即使玩家尚未完成 Level 50，所选关卡为 45 时 APK 仍判定 Pyromaniac 已解锁。此差异可能影响已接入的 Level 41–44；Level 45 内容步骤必须修正或提供有版本兼容的阶段级解锁输入，并覆盖旧 replay 重建，不能只给新地图绕过 helper。

## 关卡规则与波次

APK `GameDesignData.gameDesignData[44]` 原始行：

```text
[350, 25, 999, 25000, 3, 30000, 5, 15, 75, 100, 115, 118000]
```

| 索引 | 值 | 已证实语义 |
| --- | ---: | --- |
| 0–4 | `350, 25, 999, 25000, 3` | 初始现金、初始生命、奖励箱总数上限、箱生成间隔毫秒、最大升级数 |
| 5 | `30000` | 数值存在；当前 DEX 调用点未发现对该索引的读取，语义未知。保留原值，不实现按时间触发的特殊行为 |
| 6 | `5` | `GunsAndGloryThread` 赋给 `triggerMessageMinEnemy`；`EnemyDirector` 用敌人 type 比较该阈值，参与特殊击败反馈分支；不是敌人数 |
| 7 | `15` | 场上奖励箱数量上限 |
| 8–10 | `75, 100, 115` | Easy / Medium / Hard 敌人 HP 百分比 |
| 11 | `118000` | Gambler 最大武器冷却字段；因地图无 Gambler/Casino marker 不创建赌博对象 |

波次定义在 `GameDesignWaves.setWaves(i == 45)` 中，共 8 个 `newWave` 和 24 个 `addToWave` 请求；每波间隔 15,000ms。请求中 `PathInterpolatorCompat.MAX_NUM_POINTS` 是反编译调用参数符号，静态常量解析值为 3,000ms；仍保留该原调用关系作为来源。类型向量顺序为 `[Settler1, Settler2, Settler3, Settler4, Rider, CoveredWagon, PostCoach, GoldTransport, Boss, Doc]`。

| 波 | 肖像/演出 | 敌人 HP / 速度 | 出生动作与请求（间隔 ms；后接 10 槽类型计数向量） |
| ---: | --- | --- | --- |
| 1 | Settlers | 115% / 120% | `0@2500 [2,3,4,5,3,2,0,0,0,0]` |
| 2 | Engineer | 120% / 125% | `0@3000 [2,3,3,3,3,2,1,0,0,0]`; `2@3000 [0,2,3,4,3,2,0,0,0,0]` |
| 3 | Settlers | 125% / 130% | `0@3000 [2,3,4,5,3,2,0,0,0,0]`; `2@3000 [2,3,4,5,3,2,1,0,0,0]`; `1@3000 [0,2,3,4,3,1,0,0,0,0]` |
| 4 | Gunslinger | 135% / 135% | `0@3000 [2,3,4,5,3,2,1,0,0,0]`; `1@3000 [2,3,4,5,3,2,1,0,0,0]`; `2@3000 [2,3,4,5,3,2,1,1,0,0]`; `3@3000 [0,2,3,4,3,2,1,0,0,0]` |
| 5 | Pedro | 145% / 130% | `0@3000 [2,3,4,5,3,2,2,0,0,0]`; `1@3000 [2,3,4,5,3,2,1,1,0,0]`; `2@3000 [2,3,4,5,3,2,1,1,0,0]`; `3@3000 [2,3,4,5,3,2,2,0,0,0]` |
| 6 | Calamity | 145% / 135% | `0@3000 [2,3,4,5,3,2,2,1,0,0]`; `1@3000 [2,3,4,5,3,2,2,0,0,0]`; `2@3000 [2,3,4,5,3,2,2,0,0,0]`; `3@3000 [2,3,4,5,3,2,2,1,0,0]` |
| 7 | Engineer | 165% / 140% | `0@3000 [2,3,4,5,3,3,2,2,0,0]`; `1@3000 [2,3,4,5,3,3,2,1,0,0]`; `2@3000 [2,3,4,5,3,3,2,1,0,0]`; `3@3000 [2,3,4,5,3,3,2,2,0,0]` |
| 8 | Boss | 190% / 125% | `1@3000 [0,0,0,0,0,0,0,0,1,0]`; `2@3000 [0,0,0,0,5,1,1,1,0,0]` |

第一波玩家单位池动作：波次 1 action 1 将 type 1–4 设置为 0；action 3 将 type 1–4 的上限设置为 4。`SpawnPoolManager.performActionsForWave` 的动作码为 0=ADD、1=SET、2=ADD_MAX、3=SET_MAX；需照该实现顺序进入网页正式玩家单位池，不能把敌方 `addToWave` 请求误读为玩家招募池。

## 文案、头像、音频与解锁

APK 关卡详情标题为 `Railroad Crossing`，说明为：`Settlers travelling by train often make a short stop at Railroad Crossing before continuing their journey.`

| 顺序 | APK 英文对白 | 头像/静态语音调用 |
| ---: | --- | --- |
| 1 | Quick, my love. We can still catch the train to Las Vegas if we hurry. | settlers / `sound_siedler` |
| 2 | All aboard! The train to California is departing soon. | engineer / 未发现专属语音分支 |
| 3 | We have to go to a different platform. Hurry up, or we will miss the train. | settlers / `sound_siedler` |
| 4 | Come on, guys! We still need tickets if we don't wanna be stuck here. | gunslinger / `sound_desperado_yihaa` |
| 5 | No problem. We can hold up the train as soon as it leaves the city. | Pedro / `sound_pedro` |
| 6 | Gotcha! I can get to the next city with your ticket. | Calamity / `sound_sniper_laughing` |
| 7 | I'll take you to the next city without a ticket... if you pay up. | engineer / 未发现专属语音分支 |
| 8 | Hey, mommy, look at me! I'm on my way to the promised land! | Boss / `sound_cattle_baron`（网页资产缺失） |

APK strings 中第二、第四条包含字面引号或尾随空格；网页文案测试应校对可见内容，不把资源标记字符显示到 UI。APK 没有中文资源，中文为项目翻译。静态调用只证明音频资源被选择，不代表已经播放或试听；默认测试静音。

Nevada pack 的环境循环为 `music_atmo_nevada`，战斗循环为 `[music_nevada, music_loop3, music_loop4]`，按 wave `% 3` 选择。资源存在性已核对；缺失的 `sound_cattle_baron.ogg` 已从 APK 原始条目复制到应用资源目录并逐字节比对。只验证了音频选择与资源映射，未播放或试听音频；不通过 Android 重复启动来补静态文件。

## 仍需保留的边界与未知

| 项目 | 现状 | 实施门槛 |
| --- | --- | --- |
| 参数索引 5 | 值 30,000 已确认，未找到 DEX 消费者 | 内容保留原始值；不得将其扩展为 timer、对白延迟或命中效果 |
| 视觉逐帧 | 当前证据未建立 APK 原版地图运行截图、固定 seed 或共同帧 | 可验证地图层和贴图位置映射；不得声称像素级逐帧一致 |

地图、路线、对象、波次、参数、对白和主要音画选择均有静态来源，Level 45 的网页内容 builder 与资源也已建立。剩余工作是正式菜单/Free Play/Progress/replay 接线；无需完整通关或为已知静态行为重复启动 Android。索引5的语义和原版随机运行画面仍未知，按上表边界处理。
