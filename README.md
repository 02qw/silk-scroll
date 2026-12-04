# 寻佛西行 · 敦煌绘境

多视角动画视觉小说。以莫高窟第323窟北壁《张骞出使西域图》为引，七幕：洞窟（现在）→ 烽火长安 → 甘泉宫 → 持节出关 → 大夏无盟 → 城门问佛 → 展签。

主角是**壁画修复专业**的学生，在洞窟里校对展签时触壁入画。第一章开场会随独白切换镜头：烽燧全景 → 草原骑兵 → 火堆 → 烧毁的边村 → 灰里的木马。序章的展签草稿沿用文物卡的深色卡片语言：左边是修复台照片，右边是一张纸纹展签，红笔圈住「寻佛」，导师批注用行楷手写体。全程场景里散落着可点击的**细看区**：烽燧、木马、冕冠、舆图、金人、汉节、佛塔、佛像、人物……这些区域平时完全隐形，鼠标移上去才浮起一层极淡的暖光和四角金线；点开是生图 + 着色器动效的文物档案，收录进度在「图录」里查看（31 条：汉代文物 16、敦煌石窟 8、人物 7）。

- **在线形态**：`dist/` 纯静态站点，直接由 GitHub Pages / 任意静态服务器托管。
- **画面**：Doubao-Seedream-5.5 生成的场景与立绘，经 WebGL2 重新编排成 2.5D 多层视差、体积光、浮尘与墨染 / 绢卷 / 壁画裂 / 金扫转场。
- **剧本**：`剧本/寻佛西行-v2-多视角剧本.md`（v1 留作档案）。

## 预览

![标题](docs/screens/01-title.jpg)
![持节出关](docs/screens/02-farewell.jpg)
![选择](docs/screens/03-choice.jpg)
![终章北壁](docs/screens/04-finale.jpg)
![展签草稿](docs/screens/12-draft.jpg)
![烽火开场](docs/screens/10-ch1-fire.jpg)
![灰里的木马](docs/screens/11-ch1-ash.jpg)
![洞窟全景](docs/screens/09-cavewide.jpg)
![文物档案](docs/screens/05-relic.jpg)
![场景热点](docs/screens/06-hotspot.jpg)
![图录](docs/screens/07-archive.jpg)
![移动端档案](docs/screens/08-mobile.jpg)

## 本地运行

```bash
cd dist
python -m http.server 8765
# 打开 http://127.0.0.1:8765
```

需要支持 WebGL 2 的现代浏览器。`file://` 直接打开无法加载模块与纹理，请用本地服务器。

## 目录

```
dist/
  index.html          入口与 UI 结构
  vn.css              视觉样式（宣纸 / 金线 / 朱砂）
  vn/
    engine.js         WebGL2 渲染器：多层平面透视相机、转场、颗粒、体积光
    story.js          剧本数据：场景 / 镜头 / 对白 / 选择 / 知识
    hotspots.js       31 条文物/石窟/人物档案 + 各场景热点坐标
    app.js            流程控制、打字机、选项、终章落笔、热点/图录、存档、音乐与环境声
  assets/
    vn/*.webp         场景 / 立绘 / 材质（Seedream 5.5 生成）
    audio/            Ritual / Nomads / The Desert of Dreams / Solemn War Music（CC BY 3.0）
                      Caravan / Egyptian meditation（CC0）
tools/
  prompts.mjs         生图镜头清单与视觉圣经
  gen-assets.mjs      生图管线（并发 / 重试 / 断点续跑）
  build-assets.py     原图 → webp + contact sheet
剧本/                 剧本与史料边界
```

## 生图管线（本地使用）

API Key 只放在本地环境变量里，**不进入仓库、不进入构建产物**：

```bash
export ARK_API_KEY=...                # 火山方舟 API Key
node tools/gen-assets.mjs --conc 3    # 全部镜头
node tools/gen-assets.mjs --only bg-beacon,char-zhangqian --force
python tools/build-assets.py --sheet  # 转 webp 并出审阅图
```

- 原图落在 `_raw/`（已被 `.gitignore` 忽略）。
- 模型：`doubao-seedream-5-5-261028`；背景 1920×1080，立绘 1280×1920 RGBA 透明底。
- 想改画面：编辑 `tools/prompts.mjs` 后按 id 重跑，再执行 `build-assets.py`。

## 操作

- 点击 / 空格 / 回车 / →：推进对白（打字中则先显示全句）
- 选项：点击选择；不同选择写入「绢」的记录，影响终章展签
- 右上：卷目、图录（31 条）、敦煌小识（13 条）、声音
- 细看：把鼠标停在画面可点区域，浮起微光后点击；关闭档案后剧情原位继续
- Esc：关闭抽屉 / 卷目 / 题记
- 自动存档：每句对白写入 `localStorage`，标题页可「继续上次」

## 制作说明

- 剧本把壁画「寻佛」的传说与《史记》「出使」的史实并置；甘泉宫金人与张骞出使的时间错位，在剧中作为「画工把不同年代缝在一起」的叙事法呈现，而不是当作史实。
- 立绘、掌灯人、执节郎、向导、老僧为虚构角色；张骞、汉武帝、大月氏西迁、汉节、凿空出自史书记载。
- 画面为当代艺术演绎，不是壁画复原。引用见「创作题记」。
