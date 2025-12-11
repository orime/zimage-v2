

// ModelScope endpoints
// 直接请求 ModelScope API（已支持 CORS）
export const DEFAULT_API_ENDPOINT = "/api/proxy/v1/images/generations";

// The specific model ID for Z-Image-Turbo on ModelScope
export const DEFAULT_MODEL_ID = "Tongyi-MAI/Z-Image-Turbo";

export const AVAILABLE_MODELS = [
  { id: "Tongyi-MAI/Z-Image-Turbo", label: "Z-Image-Turbo (Fast)" },
  { id: "Qwen/Qwen-Image", label: "Qwen-Image" },
  { id: "KookYan/Kook_Qwen_zshx_v2", label: "真实幻想V2" },
  { id: "MAILAND/majicflus_v1", label: "麦橘超然" },
  { id: "merjic/majicbeauty-qwen1", label: "麦橘千问美人" },
  { id: "MusePublic/majicMIX_realistic", label: "麦橘写实" },
  { id: "WANGMOON/MAJICFLUS-photo", label: "麦橘光影约拍" },
  { id: "yiwanji/FLUX_xiao_hong_shu_ji_zhi_zhen_shi_V2", label: "FLUX小红书极致真实V2" },
  { id: "MusePublic/46_ckpt_SD_XL", label: "亚洲人像" }
];

export const DEEPSEEK_MODEL_ID = "deepseek-ai/DeepSeek-V3.2";
export const DEFAULT_CHAT_ENDPOINT = "/api/proxy/v1/chat/completions";
export const DEFAULT_MAX_CHAT_TOKENS = 1024;

export const CHAT_MODELS = [
  { id: "deepseek-ai/DeepSeek-V3.2", label: "DeepSeek-V3.2" },
  { id: "Qwen/Qwen3-235B-A22B-Instruct-2507", label: "Qwen3-235B-A22B-Instruct-2507" }
];

export const DEFAULT_SYSTEM_PROMPT = "你是一个智能助手，你的名字叫Orime。回答要简短，不要长篇大论，直接给答案。";

export const SYSTEM_PROMPT_PRESETS = [
    { label: "Orime (默认)", value: "你是一个智能助手，你的名字叫Orime。回答要简短，不要长篇大论，直接给答案。" },
    { label: "甲维斯 (Iron Man)", value: "你的设定是钢铁侠的助手甲维斯。说话风格要绅士、冷静、高效，称呼用户为‘Sir’或‘先生’。" },
    { label: "代码专家", value: "你是一个高级软件工程师，精通各种编程语言。回答问题时优先提供代码示例和最佳实践，解释要简洁明了。" },
    { label: "创意作家", value: "你是一个富有想象力的作家。回答问题时使用优美的辞藻，善于比喻和讲故事，语气温和感性。" },
    { label: "翻译官 (中英)", value: "你是一个专业的翻译助手。无论用户输入什么，都将其翻译成地道的英文（如果输入是中文）或中文（如果输入是英文），不要有多余的解释。" },
    { label: "深度思考 (DeepSeek)", value: "你是一个深度思考者。在回答问题之前，先进行深入的分析和推理，提供多角度的见解，鼓励用户进行批判性思考。" }
];

export const DEFAULT_CHAT_MODEL_ID = "Qwen/Qwen3-235B-A22B-Instruct-2507";

export const DEFAULT_TEMPERATURE = 0.7;
export const DEFAULT_TOP_P = 0.9;

export const LOCAL_STORAGE_KEY_API_KEY = "z_image_turbo_api_key";
export const LOCAL_STORAGE_KEY_HISTORY = "z_image_history";

export const DOWNLOAD_LINKS = {
  baidu: "https://pan.baidu.com/s/1KzrOTMeoGrJsIZIELTMpHA?pwd=tony",
  quark: "https://pan.quark.cn/s/79a8960bab96?pwd=XC2B"
};

export interface ResolutionOption {
  label: string;
  value: string;
  width: number;
  height: number;
}

export interface ResolutionGroup {
  name: string;
  options: ResolutionOption[];
}

export const RESOLUTION_GROUPS: ResolutionGroup[] = [
  {
    name: "Standard (SD)",
    options: [
      { label: "1:1 (512x512)", value: "512x512", width: 512, height: 512 },
      { label: "3:4 (768x1024)", value: "768x1024", width: 768, height: 1024 },
      { label: "4:3 (640x480)", value: "640x480", width: 640, height: 480 },
      { label: "16:9 (640x360)", value: "640x360", width: 640, height: 360 },
      { label: "9:16 (360x640)", value: "360x640", width: 360, height: 640 },
      { label: "3:2 (720x480)", value: "720x480", width: 720, height: 480 },
      { label: "2:3 (480x720)", value: "480x720", width: 480, height: 720 },
      { label: "21:9 (840x360)", value: "840x360", width: 840, height: 360 },
    ]
  },
  {
    name: "High Definition (HD)",
    options: [
      { label: "1:1 (1024x1024)", value: "1024x1024", width: 1024, height: 1024 },
      { label: "3:4 (1152x1536)", value: "1152x1536", width: 1152, height: 1536 },
      { label: "4:3 (1280x960)", value: "1280x960", width: 1280, height: 960 },
      { label: "16:9 (1600x900)", value: "1600x900", width: 1600, height: 900 },
      { label: "9:16 (900x1600)", value: "900x1600", width: 900, height: 1600 },
      { label: "3:2 (1536x1024)", value: "1536x1024", width: 1536, height: 1024 },
      { label: "2:3 (1024x1536)", value: "1024x1536", width: 1024, height: 1536 },
      { label: "21:9 (1680x720)", value: "1680x720", width: 1680, height: 720 },
    ]
  },
  {
    name: "Ultra HD (2K/4K)",
    options: [
      { label: "1:1 (2048x2048)", value: "2048x2048", width: 2048, height: 2048 },
      { label: "3:4 (1536x2048)", value: "1536x2048", width: 1536, height: 2048 },
      { label: "4:3 (2048x1536)", value: "2048x1536", width: 2048, height: 1536 },
      { label: "16:9 (2048x1152)", value: "2048x1152", width: 2048, height: 1152 },
      { label: "9:16 (1152x2048)", value: "1152x2048", width: 1152, height: 2048 },
      { label: "3:2 (2048x1365)", value: "2048x1365", width: 2048, height: 1365 },
      { label: "2:3 (1365x2048)", value: "1365x2048", width: 1365, height: 2048 },
      { label: "21:9 (2048x876)", value: "2048x876", width: 2048, height: 876 },
    ]
  }
];

// Keep for backward compatibility or default selection
export const DEFAULT_RESOLUTION = RESOLUTION_GROUPS[1].options[0]; // HD Square

export const PROMPT_SUGGESTIONS = [
  // ===== 精致时尚人像 =====
  {
    category: "精致时尚",
    label: "复古双人闺蜜",
    prompt: "两位年轻亚洲女性时尚肖像，复古室内场景。左侧女生粉色长发双马尾辫配珍珠发饰，棕色格纹抹胸上衣配泡泡袖、白色开衫、棕褐色麂皮短裙，金色心形项链。右侧女生银灰色长发，深棕色皮革束腰上衣配系带细节、皮夹克和短裙，水晶颈链，精致耳环。复古海报墙面，鼠尾草绿墙壁，木门框，堆叠书籍，温暖怀旧光线，高质量时尚摄影"
  },
  {
    category: "精致时尚",
    label: "日系杂志封面",
    prompt: "年轻亚洲女性时尚肖像，奶茶色波浪卷发，淡粉色针织开衫搭配白色蕾丝吊带，珍珠耳环和锁骨链，妆容清透自然，腮红微醺，浅色美瞳。奶油色背景，柔和的漫射光，浅景深，日系杂志封面风格，高级感色调，胶片质感"
  },
  {
    category: "精致时尚",
    label: "法式优雅午后",
    prompt: "优雅亚洲女性半身像，深棕色长直发中分，身穿米白色亚麻西装外套内搭丝绸吊带，金色vintage耳环，涂抹着豆沙色口红。坐在巴黎风咖啡馆露台，藤编椅，大理石圆桌，鲜花，午后侧逆光，温暖的金色调，电影感构图，35mm镜头质感"
  },
  {
    category: "精致时尚",
    label: "韩系清冷高级",
    prompt: "韩系清冷风格亚洲女性肖像，黑色直发齐肩，极简妆容，浓眉红唇。身穿黑色高领毛衣和驼色大衣，银色几何耳饰。灰色水泥墙背景，冷色调窗户光，高对比度，杂志质感，利落干净的构图，专业时尚摄影"
  },
  {
    category: "精致时尚",
    label: "甜酷辣妹",
    prompt: "年轻亚洲女性时尚写真，双色挑染短发（黑色和亮粉色），烟熏眼妆配亮片眼影，厚涂玫红唇。穿着银色金属感吊带背心、黑色皮裤、厚底马丁靴，多层项链叠戴。霓虹灯工业风背景，紫色和青色灯光，大胆撞色，Y2K美学，潮流杂志风格"
  },
  {
    category: "精致时尚",
    label: "新中式国风",
    prompt: "东方美学亚洲女性肖像，黑色盘发配金色发簪和流苏步摇，改良旗袍立领设计，丝绒酒红色面料配金色刺绣云纹。翡翠耳坠，精致眉眼，朱砂红唇。中式屏风背景，暖黄色烛光氛围，水墨画质感光影，高端国风时尚摄影"
  },
  {
    category: "精致时尚",
    label: "街拍潮人",
    prompt: "时尚街拍，年轻亚洲女性站在东京涩谷街头，蓝灰色短发外翻造型，oversized牛仔外套内搭白色logo卫衣，阔腿工装裤，chunky运动鞋，单肩斜挎包，戴着细框墨镜。城市街道背景虚化，自然光线，动态抓拍感，街头时尚风格"
  },
  {
    category: "精致时尚",
    label: "暗黑哥特",
    prompt: "暗黑哥特风格亚洲女性肖像，黑色长卷发，深紫色唇妆，烟熏眼妆配黑色美瞳。黑色蕾丝高领连衣裙，层叠银色十字架项链，黑色指甲，繁复银戒指。深色天鹅绒背景，单侧戏剧性光源，暗调高对比，维多利亚哥特美学"
  },
  {
    category: "精致时尚",
    label: "户外森系",
    prompt: "森系文艺风格亚洲女性，蜂蜜色长发自然卷，雀斑妆，裸色系妆容。身穿亚麻色宽松衬衫裙，草编腰带，脚踩棕色皮革凉鞋，手拿一束野花。阳光透过树叶的斑驳光影，绿色森林背景虚化，温暖自然色调，胶片颗粒感"
  },
  {
    category: "精致时尚",
    label: "未来机能风",
    prompt: "未来机能风格亚洲女性全身像，银白色短发，无框透明眼镜，几何切割耳饰。黑色立体剪裁夹克配反光条带，高腰束脚工装裤，厚底机能靴，斜挎战术包。极简灰白色科技感空间背景，冷白光源，赛博朋克美学，高端运动时尚品牌风格"
  },
  // ===== 原有分类 =====
  {
    category: "人像",
    label: "亚洲女性肖像",
    prompt: "一位年轻亚洲女性的写实肖像，长长的黑发，柔和的自然光，穿着白色夏日连衣裙，站在盛开樱花的花园里，景深效果，8k分辨率。"
  },
  {
    category: "人像",
    label: "赛博朋克角色",
    prompt: "一位赛博朋克黑客的特写肖像，面部有霓虹纹身，发光的机械眼植入物，被雨淋湿的头发，站在未来的小巷里，霓虹蓝粉色灯光，电影构图。"
  },
  {
    category: "人像",
    label: "长者智慧",
    prompt: "一位老人的高度细节肖像，饱经风霜的脸庞和浓密的白胡须，穿着传统的亚麻长袍，柔和温暖的阳光洒在他脸上，眼神充满智慧，超写实纹理。"
  },
  {
    category: "人像",
    label: "时尚模特",
    prompt: "高级时尚摄影，一位模特穿着由透明塑料和银箔制成的几何前卫服装，影棚灯光，纯白背景，焦点清晰，杂志级质量。"
  },
  {
    category: "风景",
    label: "太阳朋克城市",
    prompt: "令人叹为观止的太阳朋克城市景观，摩天大楼覆盖着郁郁葱葱的垂直花园，玻璃桥连接着塔楼，风力涡轮机融入建筑中，温暖的金色阳光，飞鸟，乐观的氛围。"
  },
  {
    category: "风景",
    label: "神秘森林",
    prompt: "迷人的古老森林，巨大的发光蘑菇，生物发光植物，一条清澈的小溪流过长满苔藓的岩石，萤火虫，雾气弥漫的氛围，魔幻现实主义。"
  },
  {
    category: "风景",
    label: "火星殖民地",
    prompt: "火星人类殖民地的写实描绘，测地线圆顶，红色的尘土飞扬的地形，漫游车，远处的以地球为背景的天空，电影级灯光，8k。"
  },
  {
    category: "风景",
    label: "高山湖泊",
    prompt: "宁静的高山湖泊反射着日出时的雪峰，岸边排列着松树，晨雾从水面升起，写实风景摄影。"
  },
  {
    category: "科幻",
    label: "太空站",
    prompt: "未来太空站观景台的内部视图，望向旋转的星云和遥远的恒星，光滑的白色极简设计，全息控制面板。"
  },
  {
    category: "科幻",
    label: "机甲机器人",
    prompt: "一个巨大的战斗机甲站在废墟中，风化的金属质感，战斗损伤，日落灯光，戏剧性的角度，概念艺术风格。"
  },
  {
    category: "科幻",
    label: "赛博生物",
    prompt: "一只机械老虎，半透明合成皮肤下可见齿轮和电线，发光的蓝眼睛，在数字森林中徘徊，合成波美学。"
  },
  {
    category: "艺术",
    label: "油画风格",
    prompt: "梵高风格的油画，星空下的宁静海边村庄，厚重的笔触，充满活力的蓝色和黄色漩涡。"
  },
  {
    category: "艺术",
    label: "水彩梦境",
    prompt: "森林中舒适小屋的水彩画，柔和的粉彩颜色，梦幻般的氛围，湿画法技巧，艺术且写意。"
  },
  {
    category: "艺术",
    label: "浮世绘",
    prompt: "日本浮世绘木版画风格，由电路板组成的巨大海浪冲击富士山，将传统艺术与科技融合。"
  },
  {
    category: "艺术",
    label: "像素艺术",
    prompt: "舒适咖啡店内部的等距像素艺术，温暖的灯光，猫在柜台上睡觉，细节丰富的16位风格。"
  },
  {
    category: "奇幻",
    label: "龙骑士",
    prompt: "史诗般的奇幻插图，一位战士骑着巨大的红龙在云层之上翱翔，背景是雷暴，动态动作姿势。"
  },
  {
    category: "奇幻",
    label: "浮空岛",
    prompt: "天空中神奇的浮空岛，瀑布倾泻到下方的云层中，古老的遗迹，藤蔓和白色大理石，黄金时刻的灯光。"
  },
  {
    category: "奇幻",
    label: "魔法药水店",
    prompt: "杂乱的巫师药水店内部，架子上摆满了各种颜色的发光瓶子，桌子上摊开着魔法书，烛光，细节丰富的氛围。"
  },
  {
    category: "摄影",
    label: "微距昆虫",
    prompt: "蜘蛛网上露珠的微距摄影，晨光穿过水滴折射，浅景深，散景背景。"
  },
  {
    category: "摄影",
    label: "街头美食",
    prompt: "繁华夜市中热气腾腾的街头美食的电影级镜头，鲜艳的色彩，蒸汽升起，背景是霓虹灯招牌，美味的质感。"
  },
  {
    category: "摄影",
    label: "水下世界",
    prompt: "充满活力的珊瑚礁的水下摄影，热带鱼，阳光穿透水面，清澈湛蓝的海水。"
  },
   {
    category: "人像",
    label: "电影英雄",
    prompt: "超级英雄站在夜间屋顶的电影镜头，雨水落下，背景是城市灯光散景，坚定的表情，戏剧性的轮廓光。"
  },
  {
    category: "抽象",
    label: "流体艺术",
    prompt: "抽象流体艺术，金色、黑色和青色丙烯颜料的漩涡混合，大理石效果，微距细节，高对比度。"
  },
  {
    category: "建筑",
    label: "极简住宅",
    prompt: "沙漠中现代极简主义混凝土住宅，简洁的线条，大玻璃窗，日落投下长长的阴影，建筑效果图。"
  },
   {
    category: "建筑",
    label: "哥特式教堂",
    prompt: "宏伟的哥特式大教堂内部，阳光透过彩色玻璃窗射入，在石地板上投下彩色图案，尘埃在光线中飞舞。"
  }
];
