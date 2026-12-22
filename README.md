# 咕噜镇的奇妙修理铺

**[▶ 在线试玩](https://wangxiaoqi329423.github.io/gulu-repair-shop/)**　·　[关卡设计](#关卡设计)　·　[技术实现](#技术实现)　·　[本地运行](#本地运行)　·　[测试与部署](#测试与部署)

一款手机优先的黏土风 H5 解谜冒险游戏。**6 章故事，24 道机关**，支持手机触屏与桌面鼠标操作。

[![咕噜镇的奇妙修理铺。点击信箱，开始在线试玩。](docs/screenshots/shop.png)](https://wangxiaoqi329423.github.io/gulu-repair-shop/)

报时鸟只肯叫一声，烤箱端出了一筒冰淇淋，早餐车已经绕着小镇跑了七圈。作为刚接手修理铺的新人，你得问问镇民，翻翻旧票据，再亲手试试这些奇怪的机器。修着修着，你会遇到一个新问题——哪些地方应该留着不动？

**怎么玩**　打开游戏，点「拆开来信」。放大镜会标出调查点，顶部任务可直接打开当前机关。卡住时可以逐级看提示，或撤销上一步。无需注册，进度自动保存在当前浏览器中。

## 游戏画面

| 找出借书票上的线索 | 安装导轮改变转向 | 接下圆仔的委托 |
| :---: | :---: | :---: |
| ![图书馆里的猫头鹰墨墨和旧手册](docs/screenshots/library.png) | ![钟表店里的可拖动齿轮装置](docs/screenshots/gears.png) | ![玩具工厂里不肯松手的机械爪](docs/screenshots/factory.png) |

## 关卡设计

每章有四道相互关联的谜题。镇民和物件提供线索，玩家动手试机，观察哪里出了差错，再根据反馈调整。所有谜题都支持点按，部分机关还可转动、拖拽或连续滑动。

| 委托 | 核心机制 |
| --- | --- |
| 01　钟表店 · 迟到的第二声 | 齿印比对、时间推理、导轮传动、五拍鼓 |
| 02　面包店 · 今天的吐司有点凉 | 对照试验、孔模叠合、高度联动、订单排序 |
| 03　火车站 · 多出来的一圈 | 货物交换、九站铺轨、镜像印章、规则优先级 |
| 04　玩具工厂 · 不会松手的玩具 | 环形上弦、传送带对齐、弹簧配平、动作编排 |
| 05　图书馆 · 借错的说明书 | 借阅时间、证词交叉验证、拓片复原、抽带顺序 |
| 06　旧修理铺 · 旧修理铺的第一单 | 散页穿线、齿轮联动、信息不全时的判断、翻页时序 |

### 一道题怎样验证

以第三章的「九篮面包」为例。玩家从左上角出发，要走遍九站，每站只送一次，还要按顺序用空罐换水、用水换花、用花换蜂蜜。终点在右下角。

- **设计验证**　[规则测试](tests/commissions.test.mjs) 递归枚举相邻且不重复的路径。能走遍九站并到达终点的路线有两条，满足换货顺序的只有一条。
- **操作反馈**　[路线判定](src/commissions.ts) 返回首次冲突的站点和原因。[沙盘界面](src/puzzles/station.ts) 允许沿原路收回轨道，玩家可以从出错处继续。
- **回归测试**　[浏览器脚本](tests/play.mjs) 故意先走错，再分别用逐格点按和连续滑动跑通路线，检查最后能否正常进入下一题。

## 技术实现

**TypeScript · Phaser 3 · Vite · HTML / CSS / SVG · Web Audio · Playwright**

| 模块 | 设计与代码入口 |
| --- | --- |
| 场景与画面 | [world.ts](src/world.ts) 按横竖屏选择预渲染的黏土场景，用相对坐标定位调查点。Phaser 负责动态指针、蒸汽、微粒和通关演出 |
| 谜题与输入 | [commissions.ts](src/commissions.ts) 统一管理初态、合法性检查与判定。[desk.ts](src/desk.ts) 管理操作历史、复位和可取消的试机动画。[puzzles](src/puzzles) 用 DOM、CSS 和 SVG 实现各个机关 |
| 剧情与进度 | [story.ts](src/story.ts) 集中管理来信、人物台词和回执。[main.ts](src/main.ts) 连接场景、背包、提示和章节流转 |
| 本地存档 | [save.ts](src/save.ts) 用 localStorage 双槽轮换写入，回读校验，支持损坏回退、旧版迁移和中断续玩 |
| 声音与加载 | [audio.ts](src/audio.ts) 在首次交互后用 Web Audio 合成音乐与音效。WebP 场景按需加载，首屏无需下载后续章节的背景 |

## 本地运行

使用 Node.js 24 和 npm。在项目目录运行以下命令，然后打开 Vite 输出的网址。

```bash
git clone https://github.com/wangxiaoqi329423/gulu-repair-shop.git
cd gulu-repair-shop
npm ci
npm run dev
```

## 测试与部署

```bash
npm test
npm run build
npm run preview -- --port 5173 --strictPort
```

上面的命令依次运行规则与存档测试、TypeScript 类型检查和生产构建、本地预览。保留预览服务，在另一个终端运行以下命令进行浏览器回归。

```bash
npx playwright install chromium
npm run test:paths
npm run test:play -- 390x844 844x390 1440x900
```

- **43 项自动化测试**覆盖谜题解法、非法状态、失败反馈、跨章节进度和存档恢复。Playwright 另行从第一封信玩到最终回执，并检查两段剧情回放和重玩。
- 设置环境变量 `GAME_CONTINUOUS=1` 可连续通关，`TEST_GESTURES=1` 可测试拖动和滑动，`GAME_URL` 可指定待测网址。截图输出至 `qa-output/`。
- [GitHub Actions](https://github.com/wangxiaoqi329423/gulu-repair-shop/actions/workflows/pages.yml) 在主分支更新后运行规则测试和构建，将 `dist/` 部署到 GitHub Pages。
- 需要离线试玩时，运行 `npm run portable` 生成独立 HTML。再用 Python 3 运行 `python tools/package_h5.py` 生成静态部署 ZIP。产物都在 `release/`，与线上站点各自保存进度。

[六章验收记录与完整解法（含剧透）](docs/05-六章主线与验收.md) 中列出了各章的验证方法与测试范围。手机操作使用 Chromium 触屏模拟测试，尚未完成 iOS、Android 真机及 TapTap 宿主验收。

## 项目说明

项目开发使用了 AI 编程辅助，黏土场景和角色图像由生成式工具辅助制作。运行时使用的美术资源位于 [public/art](public/art)。

当前公开仓库供浏览和试玩，项目暂未附带开源许可证。第三方依赖的许可声明见 [third-party.txt](public/third-party.txt)。
