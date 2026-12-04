// 《寻佛西行》v2 · 多视角动画视觉小说 · 剧本数据
// 六幕：序（洞窟）→ 烽火（为什么西行）→ 甘泉宫（密令）→ 辞汉（持节）→ 大夏（无盟）→ 问佛（归）→ 终章（展签）

export const CHARACTERS = {
  zhangqian: { name: '张骞', color: '#e9cf9a', asset: 'char-zhangqian', side: 'right' },
  keeper: { name: '阿禾', color: '#f0c98d', asset: 'char-keeper', side: 'left' },
  envoy: { name: '韩寄', color: '#c9d6cf', asset: 'char-envoy', side: 'left' },
  guide: { name: '石三', color: '#d8c19a', asset: 'char-guide', side: 'left' },
  monk: { name: '昙摩', color: '#e2b98c', asset: 'char-monk', side: 'left' },
  emperor: { name: '汉武帝', color: '#e6b06a', asset: 'char-emperor', side: 'right' },
  king: { name: '大月氏王', color: '#d9b58a', asset: 'char-king', side: 'right' },
  veteran: { name: '老陈', color: '#b9c4b6', asset: null },
  you: { name: '你', color: '#d8d2c0', asset: null },
  narrator: { name: '', color: '#c8c2ae', asset: null }
};

export const KNOWLEDGE = {
  k323: {
    no: '01', title: '第323窟', tag: '初唐 · 莫高窟',
    body: '第323窟开凿于初唐，覆斗顶，西壁开龛。南北两壁绘佛教史迹画，把印度、西域与中原的传说画在同一面墙上。北壁西侧的《张骞出使西域图》，是中国现存最早描绘张骞的绘画之一。',
    source: '敦煌研究院《莫高窟第323窟》'
  },
  kgreen: {
    no: '02', title: '青绿与土红', tag: '壁画的颜色',
    body: '画工以土红作底，用石青、石绿画山峦，赭石画崖壁，金箔点染殿宇与塔尖。人物衣纹用铁线描，细而不断。矿物颜料经千年氧化，青绿更沉，土红更深——今天看到的颜色，是时间参与过的颜色。',
    source: '敦煌壁画矿物颜料与线描传统'
  },
  kgold: {
    no: '03', title: '甘泉宫的金人', tag: '传说与错位',
    body: '《史记·匈奴列传》记匈奴有「祭天金人」。元狩二年（前121），霍去病击败休屠王，缴获金人，汉武帝将其置于甘泉宫礼拜。而张骞首次出使在公元前138年——金人到甘泉宫时，他还在西域。壁画把两件事缝在了一起，这不是画工疏忽，而是壁画讲故事的方法。',
    source: '《史记·匈奴列传》《汉书·霍去病传》'
  },
  kjie: {
    no: '04', title: '汉节', tag: '使者的信物',
    body: '节以竹为柄，长八尺，顶端饰旄牛尾。使者持节出使，节代表天子；节在，使者的身份就在。苏武被匈奴扣留十九年，牧羊北海，节旄尽落，仍不肯弃节。后世「气节」一词，与这根竹竿有关。',
    source: '《汉书·苏武传》'
  },
  kqian: {
    no: '05', title: '张骞凿空', tag: '前138 — 前126',
    body: '建元二年（前138），张骞应募出使，联络大月氏夹击匈奴。途中被匈奴扣留十余年，娶妻生子，仍持汉节不失。抵达大月氏时，对方已西迁安居，无意东归。前126年，张骞回到长安，出使十三年，随行百余人，归来二人。',
    source: '《史记·大宛列传》'
  },
  kda: {
    no: '06', title: '大月氏西迁', tag: '妫水 · 大夏',
    body: '大月氏原居敦煌、祁连之间，被匈奴击败后西迁，渡妫水（今阿姆河），臣服大夏，在中亚建立新的家园。张骞到来时，他们已有城郭、农田与墓地。后来大月氏的一支建立贵霜帝国，成为佛教东传的重要通道。',
    source: '《史记·大宛列传》《汉书·西域传》'
  },
  kkong: {
    no: '07', title: '凿空西域', tag: '一条路的意义',
    body: '张骞带回的不只是盟约失败的回复，还有西域诸国的位置、物产、道路与风俗。《史记》说他「凿空」——把原本不通的地方凿开。此后汉使往来，丝绸之路渐渐成形。一次失败的外交，成了一条路的开端。',
    source: '《史记·大宛列传》'
  },
  kcaisson: {
    no: '09', title: '覆斗顶与藻井', tag: '窟顶 · 天穹',
    body: '第323窟是覆斗顶：四壁向上收成方形藻井。藻井中心画莲花，层层叠涩向外展开，纹样越靠近中心越精细。它不只是装饰——把光与视线收拢到窟顶，是石窟“从人间走向天穹”的空间语法。',
    source: '敦煌研究院《莫高窟第323窟》'
  },
  ksutra: {
    no: '10', title: '经变画怎么读', tag: '图像 · 叙事',
    body: '经变画先看中央的说法会：佛在中间，弟子、菩萨、天王分列；再看两侧与下方的楼阁、伎乐和故事。画面不是按时间顺序排，而是按“主次”排——中心是经，四周是经的展开。',
    source: '《敦煌石窟全集》'
  },
  kdonor: {
    no: '11', title: '供养人与题记', tag: '功德 · 人名',
    body: '供养人把自己画在佛脚边，旁边写“某某一心供养”。这些题记留下了官职、家族、性别与年代，是断代和还原洞窟营建史的关键证据。壁画里最不起眼的一排小人，往往比佛像更“真实”。',
    source: '敦煌研究院 · 供养人题记'
  },
  klibrary: {
    no: '12', title: '藏经洞与敦煌遗书', tag: '第17窟 · 1900',
    body: '1900年藏经洞被发现，五万余件4—11世纪的写本、绢画与文书重见天日；此后文献散落英、法、俄、日等地。敦煌遗书让中古中国的语言、契约、乐谱、星图、俗文学一起浮出水面。',
    source: '敦煌研究院 · 敦煌遗书'
  },
  kpigment: {
    no: '13', title: '石青、石绿与变色', tag: '矿物颜料 · 时间',
    body: '石青、石绿来自蓝铜矿与孔雀石，朱砂来自辰砂，白粉是铅白或高岭土。铅丹氧化会发黑，石绿会褪成灰绿，金箔会剥落。今天看到的壁画颜色，已经过一千多年的化学变化。',
    source: '敦煌研究院 · 壁画颜料分析'
  },
  kdunhuang: {
    no: '08', title: '敦煌', tag: '华戎所交，一都会也',
    body: '「敦，大也；煌，盛也。」敦煌在河西走廊西端，是丝路咽喉。前秦建元二年（366），乐僔和尚在鸣沙山东麓开凿第一个洞窟。此后千年，莫高窟留下七百余个洞窟、四万五千平方米壁画。第323窟是其中一格。',
    source: '《汉书·地理志》注 · 莫高窟史'
  }
};

// ── 场景：背景 + 前景层 + 默认镜头 ─────────────────────────────
export const SCENES = {
  dark: { bg: null, cam: 'wide' },
  cave: { bg: 'bg-cave', cam: 'cave', ink: 0 },
  caveWide: { bg: 'bg-cave-wide', cam: 'caveWide' },
  mural: { bg: 'bg-mural', cam: 'mural' },
  beacon: { bg: 'bg-beacon', cam: 'beacon' },
  fire: { bg: 'bg-fire', cam: 'fire' },
  riders: { bg: 'bg-riders', cam: 'riders' },
  ash: { bg: 'bg-ash', cam: 'ash' },
  village: { bg: 'bg-village', cam: 'village' },
  court: { bg: 'bg-court', cam: 'court' },
  courtMap: { bg: 'bg-court-map', cam: 'map' },
  ganquan: { bg: 'bg-ganquan', cam: 'slow' },
  ganquanHall: { bg: 'bg-ganquan-hall', cam: 'hall' },
  farewell: { bg: 'bg-farewell', cam: 'farewell' },
  pass: { bg: 'bg-pass', cam: 'pass' },
  mountain: { bg: 'bg-mountain', cam: 'mountain' },
  ferry: { bg: 'bg-ferry', cam: 'ferry' },
  camp: { bg: 'bg-camp', cam: 'camp' },
  daxia: { bg: 'bg-daxia', cam: 'daxia' },
  stupa: { bg: 'bg-stupa', cam: 'stupa' },
  return: { bg: 'bg-return', cam: 'return' },
  desk: { bg: 'bg-desk', cam: 'desk' },
  silk: { bg: 'bg-silk', cam: 'silk' }
};

// 镜头预设（数值是相机世界坐标，z 向负方向推进）
export const CAMS = {
  wide: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, fov: 38, dur: 2.4 },
  cave: { x: 0.02, y: -0.02, z: 0, yaw: 0.01, pitch: 0.0, roll: 0.006, fov: 44, dur: 6 },
  caveWide: { x: 0, y: 0.01, z: -0.02, yaw: 0, pitch: 0.03, roll: 0, fov: 52, dur: 8 },
  mural: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, fov: 38, dur: 5 },
  beacon: { x: 0.04, y: 0.02, z: -0.05, yaw: -0.02, pitch: 0.02, roll: 0.004, fov: 46, dur: 7 },
  fire: { x: 0.01, y: -0.02, z: -0.12, yaw: 0.0, pitch: 0.03, roll: 0.006, fov: 40, dur: 7 },
  riders: { x: 0, y: 0.01, z: -0.03, yaw: 0.02, pitch: 0.0, roll: 0, fov: 50, dur: 10 },
  ash: { x: 0, y: -0.03, z: -0.2, yaw: 0, pitch: -0.05, roll: -0.006, fov: 38, dur: 6 },
  village: { x: -0.03, y: -0.02, z: -0.12, yaw: 0.02, pitch: -0.12, roll: -0.004, fov: 42, dur: 8 },
  court: { x: -0.02, y: 0.03, z: -0.1, yaw: 0.015, pitch: 0.035, roll: 0, fov: 40, dur: 8 },
  map: { x: 0.02, y: 0.01, z: -0.22, yaw: 0, pitch: 0.06, roll: -0.01, fov: 40, dur: 6 },
  slow: { x: 0, y: 0, z: -0.04, yaw: 0, pitch: 0, roll: 0, fov: 42, dur: 8 },
  hall: { x: 0.02, y: -0.01, z: -0.1, yaw: 0.02, pitch: 0, roll: 0, fov: 40, dur: 7 },
  farewell: { x: -0.02, y: 0.02, z: -0.08, yaw: 0.01, pitch: 0.015, roll: 0, fov: 40, dur: 7 },
  pass: { x: 0.02, y: 0.0, z: -0.06, yaw: 0.02, pitch: 0, roll: 0, fov: 38, dur: 8 },
  mountain: { x: 0.0, y: -0.02, z: -0.05, yaw: 0.0, pitch: 0.01, roll: 0, fov: 44, dur: 9 },
  ferry: { x: -0.03, y: -0.02, z: -0.08, yaw: 0.01, pitch: -0.01, roll: 0, fov: 42, dur: 8 },
  camp: { x: 0.03, y: 0.01, z: -0.04, yaw: -0.01, pitch: 0.02, roll: 0, fov: 46, dur: 9 },
  daxia: { x: 0.0, y: 0.0, z: -0.04, yaw: 0.0, pitch: 0.0, roll: 0, fov: 40, dur: 8 },
  stupa: { x: 0.0, y: -0.02, z: -0.12, yaw: 0, pitch: -0.01, roll: 0, fov: 42, dur: 7 },
  return: { x: 0.02, y: 0.02, z: -0.02, yaw: 0, pitch: 0, roll: 0, fov: 40, dur: 8 },
  desk: { x: 0, y: -0.02, z: -0.16, yaw: 0, pitch: 0.04, roll: 0, fov: 40, dur: 6 },
  silk: { x: 0, y: -0.01, z: -0.2, yaw: 0, pitch: 0.02, roll: 0, fov: 40, dur: 5 },
  close: { x: 0.02, y: 0.02, z: -0.24, yaw: 0.01, pitch: 0.012, roll: 0, fov: 37, dur: 5.5 },
  push: { x: 0, y: 0, z: -0.34, yaw: 0, pitch: 0, roll: 0, fov: 35, dur: 7 },
  low: { x: 0, y: -0.10, z: -0.18, yaw: 0, pitch: -0.05, roll: -0.01, fov: 45, dur: 6 },
  rise: { x: 0, y: 0.06, z: 0.16, yaw: 0, pitch: 0.03, roll: 0, fov: 41, dur: 6 }
};

// ── 正片 ───────────────────────────────────────────────────────
export const CHAPTERS = [
  {
    id: 'prologue', no: '序', title: '一行被划掉的字', sub: '莫高窟 · 第323窟 · 现在', pov: '你',
    beats: [
      { scene: 'cave', cam: 'cave', trans: 'ink', narration: '第323窟。北壁。手电只剩一格电。' },
      { narration: '我是学壁画修复的。毕业前，导师把我塞进这座洞窟，让我校一行展签。' },
      { narration: '洞窟里很干，颜料的味道像旧纸。展签草稿在我口袋里，导师用红笔划掉了两个字。' },
      { narration: '展签草稿上写着：西汉，张骞奉命到西域寻佛。' },
      { narration: '「寻佛」两个字被导师用红笔圈住，旁边批了两个字：证据？' },
      { narration: '我抬起头。四组画面在光里铺开，像一条被折叠起来的路。' },
      { scene: 'caveWide', cam: 'caveWide', trans: 'silk', narration: '洞窟不大。覆斗顶，西壁一龛彩塑，南北两壁满画。' },
      { knowledge: 'kcaisson', narration: '抬头是藻井：莲花在中心，火焰纹一圈圈收拢。' },
      { knowledge: 'ksutra', narration: '南北壁的经变画，把经文铺成了楼阁、说法会和伎乐。' },
      { knowledge: 'kdonor', narration: '墙根一排供养人，比神佛小，却把自己的名字留在了旁边。' },
      { scene: 'mural', cam: 'mural', trans: 'silk', knowledge: 'k323', narration: '甘泉宫。送行。行旅。佛塔。四格，一条路。' },
      { narration: '「寻佛」两个字，是壁画说的。「出使」两个字，是史书说的。它们为什么会长在同一面墙上？' },
      { narration: '我伸手，想把那行红字擦掉。' },
      { narration: '墙是软的。' },
      { narration: '像一层湿绢。' },
      { chapter: { no: '壹', title: '烽火照长安', sub: '为什么往西走', pov: '烽燧卒' }, trans: 'push' }
    ]
  },
  {
    id: 'ch1', no: '壹', title: '烽火照长安', sub: '为什么往西走', pov: '烽燧卒',
    beats: [
      { scene: 'beacon', cam: 'beacon', trans: 'ink', narration: '你醒来时，风正从垛口灌进来。手底下是夯土，粗得像砂纸。' },
      { narration: '你叫不出自己的名字。但你记得怎么点火——这大概是这具身体留给你的唯一本事。', cam: 'push' },
      { who: 'veteran', text: '别站那么直。风大，会把你吹下去。' },
      { who: 'you', text: '火，点不点？' },
      { who: 'veteran', text: '等看清。看清了再点，省柴。' },
      { scene: 'riders', cam: 'riders', trans: 'cut', narration: '远处草原上，三十余骑正贴着地平线移动。更后头，还有一条更暗的线。' },
      { who: 'you', text: '看清了。三十骑，后面还跟着。' },
      { who: 'veteran', text: '……点。' },
      { scene: 'fire', cam: 'fire', trans: 'cut', narration: '火堆轰地一下立起来，热浪扑到脸上，火星被风卷向村子的方向。' },
      { scene: 'village', cam: 'village', trans: 'ink', narration: '李家庄正烧到第三间房。' },
      { who: 'you', text: '那是李家庄？' },
      { who: 'veteran', text: '上月还去换过盐。' },
      { who: 'veteran', text: '我儿子在李家庒。' },
      { who: 'you', text: '……' },
      { who: 'veteran', text: '他娘让他去换盐。换盐的，一个都没回来。' },
      { who: 'you', text: '朝廷知道吗？' },
      { who: 'veteran', text: '朝廷在长安。六百里。信使跑死三匹马，就为告诉陛下：我们今晚没睡。' },
      { scene: 'ash', cam: 'ash', trans: 'cut', narration: '他蹲下去，从灰里捡起一只烧黑的木马。看了很久，又放回原处。' },
      { who: 'veteran', text: '走吧。风大了。' },
      { scene: 'beacon', cam: 'beacon', trans: 'cut', narration: '第二日，羽檄到了。传令兵的马口吐白沫，人却站得笔直。' },
      { who: 'you', text: '往西？往西是匈奴王庭。' },
      { who: 'veteran', text: '所以才要找人。' },
      { who: 'you', text: '找谁？' },
      { who: 'veteran', text: '找不怕死的。' },
      { narration: '你听见自己开口。声音比想象中稳。' },
      { who: 'you', text: '我去。' },
      { who: 'veteran', text: '你连马都不会骑。' },
      { who: 'you', text: '我会走路。' },
      { who: 'veteran', text: '……行。记住，到了那边，先看人家的刀挂哪边。' },
      { who: 'veteran', text: '挂右边，是想跟你说话。挂左边——' },
      { who: 'you', text: '跑。' },
      { who: 'veteran', text: '聪明。' },
      { narration: '你还没来得及问他叫什么。一阵风过来，火苗歪了一下。' },
      { narration: '再睁眼时，风停了。你跪在石阶上，身上是一套新衣裳。' },
      { narration: '你不知道自己是谁。但殿里有人叫了一个名字。' },
      { scene: 'court', cam: 'court', trans: 'gold', pov: '张骞', narration: '殿门开的时候，光从背后推着你走进去。' },
      { who: 'you', text: '臣张骞，应募。' },
      { who: 'emperor', text: '抬头。' },
      { narration: '御座上的人比想象中年轻。他没有看你，在看殿心那张舆图。' },
      { who: 'emperor', text: '知道大月氏在哪儿？' },
      { who: 'zhangqian', text: '不知道。' },
      { who: 'emperor', text: '知道匈奴人怎么招待汉使？' },
      { who: 'zhangqian', text: '不知道。' },
      { narration: '殿里有人笑了一声，又赶紧收住。' },
      { who: 'emperor', text: '那你知道什么？' },
      { who: 'zhangqian', text: '臣知道，陛下需要一个人去。' },
      { who: 'emperor', text: '……朕喜欢不知道还肯去的人。', cam: 'close' },
      { who: 'emperor', text: '张骞。朕给你两件事。' },
      { mission: { primary: '找到大月氏，说动他们，与汉夹击匈奴。', secret: '问清甘泉宫两尊金人的名字。' } },
      { who: 'emperor', text: '第一，找到大月氏。告诉他们，匈奴的刀已经架在我们两家门口。' },
      { who: 'emperor', text: '第二，朕在甘泉宫得了两尊金人。你替朕问一句：他们叫什么。' },
      { who: 'zhangqian', text: '……陛下信这个？' },
      { who: 'emperor', text: '朕信用得上的东西。金人也好，佛也好，能让人跪下，就有用。' },
      { who: 'emperor', text: '你记什么？' },
      { who: 'zhangqian', text: '两件事。第一件是国事，第二件是陛下的私事。臣都记着。' },
      { who: 'emperor', text: '去吧。别死在半路上。' },
      { who: 'zhangqian', text: '臣尽量。' },
      { scene: 'courtMap', cam: 'map', trans: 'silk', pov: '张骞', narration: '出殿前，你回头看了一眼那张舆图。' },
      { narration: '长安在图的右下角，往西一大片空白，只写了两个字：未知。' },
      { knowledge: 'kqian', narration: '你伸手，在「未知」旁边点了一下。' },
      { narration: '从今天起，那两个字得有人去填。' },
      { chapter: { no: '贰', title: '甘泉宫的金人', sub: '第二个问题', pov: '张骞' }, trans: 'ink' }
    ]
  },
  {
    id: 'ch2', no: '贰', title: '甘泉宫的金人', sub: '第二个问题', pov: '张骞',
    beats: [
      { scene: 'ganquan', cam: 'slow', trans: 'ink', narration: '甘泉宫在长安西北。你到的时候，雪刚停。' },
      { narration: '开门的侍女提着一盏雁鱼灯，灯罩上的云纹被火照得发亮。' },
      { who: 'keeper', text: '灯给我。你手抖。' },
      { who: 'zhangqian', text: '冻的。' },
      { who: 'keeper', text: '殿里不冷。你怕。' },
      { who: 'zhangqian', text: '……两尊金人在哪？' },
      { who: 'keeper', text: '跟着灯。别踩影子。' },
      { scene: 'ganquanHall', cam: 'hall', trans: 'gold', narration: '偏殿没有匾。也没有史官。只有两尊比人还高的金人，并立在殿心。' },
      { narration: '他们的脸铸得很模糊，像故意不让人认出来。' },
      { who: 'zhangqian', text: '他们……比我想的高。' },
      { who: 'keeper', text: '匈奴人做的。听说打仗的时候，抬在军前。' },
      { who: 'zhangqian', text: '陛下信他们是神？' },
      { who: 'keeper', text: '陛下信他们有用。' },
      { who: 'zhangqian', text: '你呢？' },
      { who: 'keeper', text: '我信灯油快没了。' },
      { narration: '她把灯放在供桌上，殿里亮了一点。金人的影子在墙上晃了一下，像要说话。' },
      { who: 'zhangqian', text: '我要把他们描下来。到了西边，找人问。' },
      { who: 'keeper', text: '问谁？' },
      { who: 'zhangqian', text: '问见过的人。' },
      { who: 'keeper', text: '我天天见。你问我。' },
      { who: 'zhangqian', text: '他们叫什么？' },
      { who: 'keeper', text: '……不知道。我一天添三次油。我知道灯什么时候灭，不知道他们叫什么。', cam: 'close' },
      { who: 'zhangqian', text: '你叫什么？' },
      { who: 'keeper', text: '阿禾。禾苗的禾。' },
      { who: 'zhangqian', text: '阿禾。' },
      { who: 'keeper', text: '你问这个做什么？' },
      { who: 'zhangqian', text: '陛下让我问的。' },
      { who: 'keeper', text: '那你自己想知道吗？' },
      { narration: '你没有立刻回答。' },
      { scene: 'silk', cam: 'silk', trans: 'silk', narration: '你铺开随身带的窄绢。绢面空着，只有淡淡的经纬。' },
      {
        choice: {
          prompt: '你决定怎么记下这两尊金人？',
          options: [
            {
              label: '描下他们的轮廓',
              note: '把看见的带走',
              set: { trace: true },
              reply: [
                { who: 'zhangqian', text: '我只描轮廓。名字先空着。' },
                { who: 'keeper', text: '底下这一团也画？' },
                { narration: '她伸手把灯挪开。墙上的影子跟着退了下去。' },
                { who: 'zhangqian', text: '……原来是你的灯影。' },
                { who: 'keeper', text: '画错了，回来可别赖我。' },
                { who: 'zhangqian', text: '赖你。就说甘泉宫的影子，比金人还高。' }
              ]
            },
            {
              label: '记下她的话',
              note: '把听见的带走',
              set: { trace: false },
              reply: [
                { who: 'zhangqian', text: '甘泉宫，金人两尊。掌灯人阿禾述。' },
                { who: 'keeper', text: '你把我写进去？' },
                { who: 'zhangqian', text: '你比我更认得他们。' },
                { who: 'keeper', text: '……那我也算去过西边了？' },
                { who: 'zhangqian', text: '算。等我回来，给你带一句西边的话。' },
                { who: 'keeper', text: '别带话。带点能吃的。' }
              ]
            }
          ]
        }
      },
      { narration: '绢的下端还空着很宽一段。' },
      { who: 'keeper', text: '底下留这么宽，写什么？' },
      { who: 'zhangqian', text: '名字。' },
      { who: 'keeper', text: '问不到呢？' },
      { who: 'zhangqian', text: '就空着。空着，也比写错强。' },
      { who: 'keeper', text: '那你可别空着回来。' },
      { who: 'zhangqian', text: '……我尽量。' },
      { knowledge: 'kgold', narration: '雪又下起来。你走出甘泉宫的时候，回头看了一眼那座偏殿。' },
      { narration: '两尊金人站在黑暗里，像两个还没被回答的问题。' },
      { chapter: { no: '叁', title: '持节出关', sub: '一根竹竿的分量', pov: '执节郎' }, trans: 'ink' }
    ]
  },
  {
    id: 'ch3', no: '叁', title: '持节出关', sub: '一根竹竿的分量', pov: '执节郎',
    beats: [
      { scene: 'farewell', cam: 'farewell', trans: 'ink', narration: '送行那天，你站在最边上。' },
      { narration: '你叫韩寄，执节郎。你的差事，是把一根竹竿交到要远行的人手里。' },
      { who: 'envoy', text: '节拿反了。', cam: 'close' },
      { who: 'zhangqian', text: '……哪边是正？' },
      { who: 'envoy', text: '有毛的朝前。匈奴人看见毛，会先想一想。' },
      { who: 'zhangqian', text: '想了再动手，和不动手，差很远？' },
      { who: 'envoy', text: '差一口气。' },
      { narration: '远处，曲柄华盖下的人一直没有下来。张骞看了一会儿，收回目光。' },
      { who: 'envoy', text: '别看了。陛下不会下来。' },
      { who: 'zhangqian', text: '我知道。' },
      { who: 'envoy', text: '我送过七个使者出这道门。回来三个。' },
      { who: 'zhangqian', text: '另外四个呢？' },
      { who: 'envoy', text: '没回来。回来的三个里，两个没带回话。' },
      { who: 'zhangqian', text: '还有一个？' },
      { who: 'envoy', text: '带回了话。人疯了。' },
      { narration: '风把旌旗吹得啪啪响。你把手里的节递过去。' },
      { who: 'envoy', text: '节在，人在。节没了，你就当自己已经死了。别想着回来。', cam: 'close' },
      { who: 'zhangqian', text: '我要是能回来呢？' },
      { who: 'envoy', text: '……那就把这根竹竿带回来。它比你值钱。' },
      {
        choice: {
          prompt: '你看着他。这个人和你送走的另外七个，没什么不同。',
          options: [
            {
              label: '「我会回来。」',
              set: { oath: 'return' },
              reply: [
                { who: 'envoy', text: '我听过太多人这么说。' },
                { who: 'zhangqian', text: '那你就多记一个。' },
                { who: 'envoy', text: '……行。第九个。' }
              ]
            },
            {
              label: '「回不来，就把话带回来。」',
              set: { oath: 'word' },
              reply: [
                { who: 'envoy', text: '这话像个使节说的。' },
                { who: 'zhangqian', text: '那什么话像人说的？' },
                { who: 'envoy', text: '……不知道。我也很多年没说了。' }
              ]
            }
          ]
        }
      },
      { knowledge: 'kjie', narration: '张骞上马。节上的旄牛尾被风扯直，像一面很小的旗。' },
      { who: 'zhangqian', text: '韩寄。' },
      { who: 'envoy', text: '嗯？' },
      { who: 'zhangqian', text: '你儿子在雁门？' },
      { who: 'envoy', text: '……你怎么知道？' },
      { who: 'zhangqian', text: '你每次说「回来」的时候，会往东看。' },
      { narration: '你没有再说话。' },
      { narration: '你没有告诉他，你在他这个年纪，也说过「我会回来」。' },
      { scene: 'pass', cam: 'pass', trans: 'push', narration: '出关那天下雪。' },
      { narration: '长城在身后越退越远。它没有看你。' },
      { narration: '张骞回头看了一眼，把节换到另一只手上。' },
      { who: 'zhangqian', text: '走。' },
      { chapter: { no: '肆', title: '大夏无盟', sub: '一条谈不成的路', pov: '向导' }, trans: 'ink' }
    ]
  },
  {
    id: 'ch4', no: '肆', title: '大夏无盟', sub: '一条谈不成的路', pov: '向导',
    beats: [
      { scene: 'camp', cam: 'camp', trans: 'fade', pov: '张骞', narration: '出关不久，你被匈奴扣住。一扣，就是十年。' },
      { narration: '十年里，你学会了他们的语言，也学会了在夜里听风。' },
      { narration: '第十年，一个换马的夜里，你带着甘父和几个人，往西走了。' },
      { narration: '身后追骑的火把，亮了一夜。' },
      { scene: 'mountain', cam: 'mountain', trans: 'ink', pov: '向导', narration: '你叫石三。你爹数石头数到三就不数了，所以你叫石三。' },
      { narration: '你给汉使带路。只带到山口。山口那边，是别人的地。' },
      { who: 'guide', text: '马蹄该包布了。前面是碎石。' },
      { who: 'zhangqian', text: '还有多远？' },
      { who: 'guide', text: '你问第三遍了。' },
      { who: 'zhangqian', text: '每次你答的都不一样。' },
      { who: 'guide', text: '因为我也没走全。我只送到山口。' },
      { who: 'zhangqian', text: '那你怎么知道大月氏在哪？' },
      { who: 'guide', text: '我不知道。但我知道哪儿有水。有水就有人，有人就有消息。' },
      { who: 'zhangqian', text: '……你倒实在。' },
      { who: 'guide', text: '实在人活得久。' },
      { scene: 'ferry', cam: 'ferry', trans: 'silk', narration: '渡口的风比山上软。水声盖过了马铃。' },
      { who: 'guide', text: '过一次，就知道哪块石头会晃。' },
      { who: 'zhangqian', text: '你数过？' },
      { who: 'guide', text: '我爹数石头数到三，就不数了。所以我叫石三。' },
      { who: 'zhangqian', text: '……那你数过多少块？' },
      { who: 'guide', text: '三块。剩下的，用脚记。' },
      {
        choice: {
          prompt: '你要把这一程怎么记进绢里？',
          options: [
            {
              label: '蹲下来，摸一遍踏石',
              set: { route: 'ford' },
              reply: [
                { who: 'zhangqian', text: '这一处，写你我的名。城门留给见过的人。' },
                { who: 'guide', text: '名字不用写。你下次来，石头记得你。' }
              ]
            },
            {
              label: '爬上山口，看清城门',
              set: { route: 'ridge' },
              reply: [
                { narration: '你们爬上山口。极远处只露出一点塔尖。' },
                { who: 'zhangqian', text: '我看见塔了。门在哪一边？' },
                { who: 'guide', text: '你站得比我高，你说呢？' },
                { who: 'zhangqian', text: '……那便只画一个塔尖。' }
              ]
            }
          ]
        }
      },
      { scene: 'camp', cam: 'camp', trans: 'fade', narration: '夜里，你们在戈壁扎营。银河低得像是伸手就能碰灭。' },
      { who: 'guide', text: '你带的那些人，为什么都听你的？' },
      { who: 'zhangqian', text: '因为我有这个。' },
      { narration: '他举了举节。' },
      { who: 'guide', text: '一根竹竿。' },
      { who: 'zhangqian', text: '一根竹竿。' },
      { who: 'guide', text: '我们这边，认的是水井和刀子。' },
      { who: 'zhangqian', text: '我们那边，认这个。' },
      { who: 'guide', text: '……那你们的人，一定很好骗。' },
      { narration: '张骞笑了。这是你第一次见他笑。' },
      { scene: 'stupa', cam: 'stupa', trans: 'silk', narration: '很多天后，你们路过一座塔。塔前有僧人，赤脚，扫地。' },
      { who: 'guide', text: '到了。前面就是大夏。' },
      { who: 'zhangqian', text: '你不进去？' },
      { who: 'guide', text: '我只送到山口。' },
      { who: 'zhangqian', text: '……保重。' },
      { who: 'guide', text: '你也是。记住，水比路重要。' },
      { scene: 'daxia', cam: 'daxia', trans: 'gold', pov: '张骞', narration: '大月氏的王比你想的年轻。他听完，没有立刻回答，先给你倒了一碗酒。' },
      { who: 'king', text: '汉天子要和我们一起打匈奴？' },
      { who: 'zhangqian', text: '是。' },
      { who: 'king', text: '匈奴杀我先王。我记着。' },
      { who: 'zhangqian', text: '那便一起。' },
      { who: 'king', text: '可我们在这里，有城，有田，有坟。你让我们回去打一场三十年前的仗？' },
      { who: 'zhangqian', text: '匈奴不会只停在东边。' },
      { who: 'king', text: '等他们来，再说。' },
      { who: 'zhangqian', text: '等他们来，就晚了。' },
      { who: 'king', text: '那是你们的边关。不是我们的城门。', cam: 'close' },
      { narration: '殿里安静下来。风从窗缝里进来，把灯芯吹得一歪。' },
      {
        choice: {
          prompt: '话说到这里。你还能说什么？',
          options: [
            {
              label: '「盟约不成，见闻也要带走。」',
              set: { talk: 'record' },
              reply: [
                { who: 'zhangqian', text: '那就请王上让我把这城看一遍。' },
                { who: 'king', text: '看什么？' },
                { who: 'zhangqian', text: '看你们的田、你们的井、你们的塔。回去好说给陛下听。' },
                { who: 'king', text: '……你倒不像个说客。' },
                { who: 'zhangqian', text: '说客的嘴会骗人。眼睛不会。' }
              ]
            },
            {
              label: '「我留下住一阵。」',
              set: { talk: 'stay' },
              reply: [
                { who: 'zhangqian', text: '我留下。看看你们的孩子怎么长大。' },
                { who: 'king', text: '然后呢？' },
                { who: 'zhangqian', text: '然后再劝你一次。' },
                { who: 'king', text: '……你这个人，真麻烦。' },
                { who: 'zhangqian', text: '我们那边管这叫「有耐心」。' }
              ]
            }
          ]
        }
      },
      { narration: '你在妫水边住了一年。学会了他们的话，喝了他们的酒，看了他们的塔。' },
      { narration: '盟约，没有谈成。' },
      { who: 'zhangqian', text: '我该回去了。' },
      { who: 'king', text: '回去说什么？' },
      { who: 'zhangqian', text: '说你们不愿打仗。说你们有城、有田、有经书。' },
      { who: 'king', text: '还有佛。' },
      { who: 'zhangqian', text: '佛是什么？' },
      { who: 'king', text: '去问城门那个老僧。他比我会讲。' },
      { knowledge: 'kda', narration: '你离开大夏那天，王没有送你。马车上多了一袋葡萄干和一卷经。' },
      { narration: '你不知道那卷经有什么用。你还是把它收进了行囊。' },
      { chapter: { no: '伍', title: '城门问佛', sub: '带回去的那句话', pov: '老僧' }, trans: 'silk' }
    ]
  },
  {
    id: 'ch5', no: '伍', title: '城门问佛', sub: '带回去的那句话', pov: '老僧',
    beats: [
      { scene: 'daxia', cam: 'daxia', trans: 'ink', narration: '你在这座城门外扫了四十年地。' },
      { narration: '你见过商队、使节、逃兵、疯子。今天来了个汉人，站在门外，不肯进来。' },
      { who: 'monk', text: '施主，门开着。' },
      { who: 'zhangqian', text: '我在等人替我开门。' },
      { who: 'monk', text: '门开着，就是开着。' },
      { narration: '他愣了一下，抬脚跨过门槛。' },
      { narration: '他把一幅窄绢递过来。上面画着两尊模糊的人形，底下一大片空白。' },
      { who: 'zhangqian', text: '我从东边来。走了很久。想问你一件事。' },
      { who: 'monk', text: '问。' },
      { who: 'zhangqian', text: '你们拜的这位，叫什么？' },
      { who: 'monk', text: '你问的是名字，还是问他是什么？' },
      { who: 'zhangqian', text: '有区别？' },
      { who: 'monk', text: '名字是别人叫的。他是什么，得你自己看。', cam: 'close' },
      { who: 'zhangqian', text: '那大师怎么称呼？' },
      { who: 'monk', text: '昙摩。你记不住也不要紧，我扫了几十年地，也没几个人记得。' },
      { scene: 'stupa', cam: 'stupa', trans: 'silk', narration: '他跟着你走进塔里。塔很暗，只有一排灯。' },
      { narration: '佛像低着头。像在看地，又像在看每一个人。' },
      { who: 'zhangqian', text: '甘泉宫有两尊金人。陛下让我问他们的名字。' },
      { who: 'monk', text: '金人不会说话。会说话的，是人。' },
      { who: 'zhangqian', text: '那我回去该说什么？' },
      { who: 'monk', text: '你说：你在城门外，遇见一个扫地的和尚。他请你喝了一碗水。水是凉的。' },
      { who: 'zhangqian', text: '……这也算回答？' },
      { who: 'monk', text: '陛下要的是名字。你带回去的，是一条路。哪个更值钱？' },
      { narration: '张骞看着佛像，看了很久。' },
      {
        choice: {
          prompt: '他好像还有话。',
          options: [
            {
              label: '「我要问到底。」',
              set: { ask: 'deep' },
              reply: [
                { who: 'monk', text: '问到底，也问不到底。' },
                { who: 'zhangqian', text: '那我就把问过的话带回去。' },
                { who: 'monk', text: '……你已经问到一半了。' }
              ]
            },
            {
              label: '「我想留下来看看。」',
              set: { ask: 'stay' },
              reply: [
                { who: 'monk', text: '看。但别太久。你家里也有人等一句话。' },
                { who: 'zhangqian', text: '……我没有家。' },
                { who: 'monk', text: '那就更该回去。' }
              ]
            }
          ]
        }
      },
      { who: 'monk', text: '施主，你的绢还空着一行。' },
      { who: 'zhangqian', text: '留给我自己。' },
      { who: 'monk', text: '留给你自己，还是留给后来的人？' },
      { narration: '张骞没有回答。他把绢卷起来，卷得很慢。' },
      { narration: '你在门口坐下，继续扫你的地。' },
      { narration: '他走出十几步，忽然回头。' },
      { who: 'zhangqian', text: '大师。' },
      { who: 'monk', text: '嗯？' },
      { who: 'zhangqian', text: '那碗水，是凉的。' },
      { who: 'monk', text: '……是凉的。' },
      { scene: 'return', cam: 'return', trans: 'push', pov: '张骞', narration: '你回到长安，用了十三年。' },
      { narration: '城门口的旗换了颜色。守门的还是韩寄，头发白了一半。' },
      { who: 'envoy', text: '……节呢？' },
      { narration: '张骞举起那根掉了牦牛尾的竹杖。' },
      { who: 'zhangqian', text: '在。' },
      { who: 'envoy', text: '人呢？' },
      { who: 'zhangqian', text: '也在。' },
      { narration: '韩寄接过节，摸了很久。像在确认一个很久以前说过的话。' },
      { who: 'envoy', text: '回来就好。' },
      { scene: 'court', cam: 'court', trans: 'gold', pov: '张骞', narration: '未央宫还是那间未央宫。御座上的人添了白头发。' },
      { who: 'emperor', text: '大月氏呢？' },
      { who: 'zhangqian', text: '不肯。' },
      { who: 'emperor', text: '金人的名字呢？' },
      { who: 'zhangqian', text: '没问到。' },
      { narration: '殿里很安静。你听见自己心跳。' },
      { who: 'emperor', text: '那你带回了什么？' },
      { narration: '张骞展开那幅窄绢。绢已经磨得发亮，下端写满了小字。' },
      { who: 'zhangqian', text: '一条路。还有，一些人。' },
      { narration: '汉武帝看着那幅绢，看了很久。' },
      { who: 'emperor', text: '……说下去。' },
      { knowledge: 'kkong', narration: '那天，张骞从午后一直说到点灯。' },
      { narration: '他说大宛的汗血马，说康居的毡帐，说大夏的市集和塔。' },
      { narration: '他说，西边并不是一片空白。' },
      { chapter: { no: '终', title: '留一行空白', sub: '展签怎么写', pov: '你' }, trans: 'ink' }
    ]
  },
  {
    id: 'finale', no: '终', title: '留一行空白', sub: '展签怎么写', pov: '你',
    beats: [
      { scene: 'caveWide', cam: 'caveWide', trans: 'silk', narration: '手电的光晃了一下。我又站在洞窟里。' },
      { narration: '像只过了一分钟。又像过了一千三百年。' },
      { narration: '展签草稿还在口袋里。红笔划掉的那两个字，还在。' },
      { knowledge: 'klibrary', narration: '左手边那扇低矮的小门，是藏经洞。' },
      { knowledge: 'kpigment', narration: '灯光扫过壁面，石青还亮着，铅丹已经发黑。' },
      { scene: 'desk', cam: 'desk', trans: 'fade', narration: '我坐回案前，重新摊开那张纸。' },
      { knowledge: 'kdunhuang', narration: '窗外是敦煌的夜。鸣沙山那边，一点灯都没有。' },
      { finalLabel: true },
      { narration: '我把展签放回玻璃下，退后两步。' },
      { scene: 'mural', cam: 'mural', trans: 'silk', knowledge: 'kgreen', narration: '四组画面在灯下安静地展开：甘泉宫、送行、行旅、佛塔。' },
      { narration: '画工把不同年代的事缝在同一条路上。' },
      { narration: '而这条路，今天还在被人走。' },
      { narration: '第323窟，北壁。一千三百年后，还有人站在这里。' },
      { end: true }
    ]
  }
];

export const TOTAL_KNOWLEDGE = Object.keys(KNOWLEDGE).length;
