// Single source of truth for Bakabase bilingual website copy (aligned with Product Facts GEO v0.3).
// Every claim stays within verified documentation boundaries; 2.5 Beta capabilities are labeled explicitly.

const SITE_ORIGIN = "https://www.bakabase.com";
const REPO = "https://github.com/anobaka/Bakabase";

const homeCopy = {
  cn: {
    title: "Bakabase · 面向 ACG 收藏的开源本地媒体管理工具",
    description:
      "面向 ACG 人群的开源（GNU GPL v3）本地媒体管理工具。整理电脑、多硬盘与 NAS 上的动画、漫画、图集、音声、小说及本地与 Steam 游戏，原文件留在原处；也适用于粉丝圈物料归档与自媒体复杂影音素材管理。",
    eyebrow: "开源（GNU GPL v3）· 原文件留在原处",
    h1Top: "收藏再多，",
    heroLines: ["把电脑和 NAS 上的电影、漫画、音乐和游戏，", "收进同一个媒体库。文件留在原处。"],
    h1Em: "一搜就找到。",
    lead: "用开源的 Bakabase 把电脑、多块硬盘和 NAS 上的动画、漫画、图集、音声、小说以及本地与 Steam 游戏整理成统一媒体库。原文件留在原处，不复制、不锁死目录。",
    ctaPrimary: "下载 Bakabase",
    ctaSecondary: "探索功能",
    artAlt: "山坡上的像素收藏店，屋顶有绿色 B 字招牌",
    platforms: [
      ["windows", "Windows x64"],
      ["mac", "macOS (Apple / Intel)"],
      ["docker", "Linux / NAS Docker"],
      ["mobile", "Android / iOS"],
    ],
    howTitle: "同一批文件，按你想要的粒度建库",
    howLead:
      "收录不移动也不复制磁盘文件。整部作品一张卡、按季按卷收录，还是逐文件精细建档，都可以先看结果再保存。",
    howNote: "图示来自新版「收录与归类」交互示例（2.5 测试版界面）；按文件或按目录灵活建库在 2.4 正式版已可用。",
    featuresTitle: "看看 Bakabase 能做什么",
    audiencesTitle: "谁在用 Bakabase",
    audiencesLead: "无论你在整理动画漫画与游戏，管理剪辑素材包，还是归档直拍与写真，Bakabase 都能按你的目录习惯把文件变成可搜索的资料库。",
    storiesTitle: "从追更到归档",
    betaTitle: "2.5 测试版正在打磨的新体验",
    betaLead: "以下特性已在 2.5.0-beta 通道持续更新；正式版入口目前仍为 2.4.0，使用前请核对所装通道。",
    faqTitle: "常见问题",
    recentTitle: "最近更新",
    viewChangelog: "查看更新日志",
    compareHeading: "正在对比选型？",
    compareLead: "看看不同工具各自擅长什么，按自己的使用习惯做选择。",
  },
  en: {
    title: "Bakabase · Open-Source Local Media Manager for ACG Collections",
    description:
      "Open-source (GNU GPL v3) local media manager built for ACG collectors. Organize anime, manga, artwork, audio works, ebooks, and local or Steam games across PCs, drives, and NAS while keeping files in place—also adaptable for fan archives and creator asset libraries.",
    eyebrow: "Open Source (GNU GPL v3) · Files stay in place",
    h1Top: "Your collection,",
    heroLines: ["Bring movies, comics, music and games from your PC and NAS into one searchable library. Your files stay where they are."],
    h1Em: "one search away.",
    lead: "Bring anime, manga, artwork, audio works, ebooks, and local or Steam games across PCs, drives, and NAS into one searchable library. Your original files stay untouched.",
    ctaPrimary: "Download Bakabase",
    ctaSecondary: "Explore features",
    artAlt: "A pixel-art media shop on a hill with a lime B on its roof",
    platforms: [
      ["windows", "Windows x64"],
      ["mac", "macOS (Apple / Intel)"],
      ["docker", "Linux / NAS Docker"],
      ["mobile", "Android / iOS"],
    ],
    howTitle: "One folder on disk, indexed your way",
    howLead:
      "Indexing never copies or moves your files. Group a whole work into one card, split by season or volume, or index each file individually—preview before saving.",
    howNote: "Interactive example from the redesigned Add & Organize flow (2.5 Beta UI); flexible file/folder indexing is available in 2.4 Stable.",
    featuresTitle: "Explore what Bakabase can do",
    audiencesTitle: "Who uses Bakabase",
    audiencesLead: "Whether you collect anime, manga, and games, organize editing assets, or archive fancams and photo sets, Bakabase adapts to your folders and fields.",
    storiesTitle: "From new issues to neatly filed seasons",
    betaTitle: "What’s new in 2.5 Beta",
    betaLead: "These capabilities are actively rolling out on the 2.5.0-beta channel while 2.4.0 remains the stable release.",
    faqTitle: "Frequently asked questions",
    recentTitle: "Recent updates",
    viewChangelog: "View changelog",
    compareHeading: "Comparing your options?",
    compareLead: "See where each tool shines—or how to pair them cleanly.",
  },
};

// Core homepage features — grounded in verified capabilities; UI badge notes where screenshot shows 2.5 Beta UI.
const features = [
  {
    key: "layers",
    caption: ["补全资料，选择来源", "Covers and source priority"],
    label: ["元数据与属性", "Metadata & Fields"],
    title: ["补全作品资料，自己定来源优先级", "Enrich metadata and control every source"],
    desc: [
      "从 Bangumi、TMDB、DLsite 等支持的来源获取封面、标签与简介，也可添加自定义属性。2.5 测试版还支持按全局或单部作品排定来源优先级与空值回退。",
      "Fetch covers, tags, and descriptions from sources like Bangumi, TMDB, and DLsite alongside your own custom fields. In 2.5 Beta, set source priorities and empty-value fallback per library or per title.",
    ],
    img: ["v25/priority.png", "v25/priority.png"],
    badge: ["2.4 支持增强 · 2.5 Beta 优先级界面", "2.4 Enhancers · 2.5 Beta Priority UI"],
  },
  {
    key: "search",
    caption: ["按标签、语言、片长查找", "Tags, languages and runtime"],
    label: ["嵌套组合筛选", "Nested Filters"],
    title: ["按作者、字幕、状态或可用秒数精准筛", "Filter by creator, subtitles, status, or duration"],
    desc: [
      "用“全部满足 / 任一满足”嵌套条件组，在动画、漫画、音声、游戏或视频镜头里快速找回目标。2.5 测试版支持给常用搜索标签页配色并拖拽排序。",
      "Combine nested AND/OR condition groups across anime, manga, audio, games, or video footage. In 2.5 Beta, color-code and reorder your saved search tabs.",
    ],
    img: ["v25/resource-tabs-color-filter-cn.png", "v25/resource-tabs-color-filter-cn.png"],
    badge: ["2.4 支持组合筛选 · 2.5 Beta 彩色标签页", "2.4 Filters · 2.5 Beta Colored Tabs"],
  },
  {
    key: "video",
    caption: ["看详情，排片单", "Metadata and watchlists"],
    label: ["详情与播放列表", "Details & Playlists"],
    title: ["每部作品都有资料页，片单随时排好队", "A tailored page for every title and playlist"],
    desc: [
      "把封面、简介、评分、自定义字段和媒体库归属收在一页；内置浏览器与外部播放器按后缀分工打开。2.5 测试版新增三套宽屏预设、窄屏适配与双栏播放列表管理。",
      "Keep cover art, ratings, custom fields, and library memberships in one place, opening files in the built-in viewer or your local apps. 2.5 Beta adds three desktop presets, responsive mobile layout, and a dual-pane playlist manager.",
    ],
    img: ["v25/resource-detail-hero-cn.png", "v25/resource-detail-hero-cn.png"],
    badge: ["2.4 核心能力 · 2.5 Beta 预设布局", "2.4 Core · 2.5 Beta Layout Presets"],
  },
  {
    key: "devices",
    caption: ["跨设备搜索与播放", "Search and play across devices"],
    label: ["多硬盘与 NAS", "Drives & NAS"],
    title: ["文件放在不同设备，也能一起找、本地播", "Search across drives and NAS, play locally"],
    desc: [
      "把电脑与 NAS Docker 配对，在同一列表统一搜索多处收藏。配置本机路径映射后，可用电脑上的播放器直接打开 NAS 原文件与同目录外挂字幕，原件留在原处。",
      "Pair your desktop with a NAS Docker server to search libraries together. Map network paths so your local player opens NAS originals with companion subtitles while files stay where they are.",
    ],
    img: ["v24/multi-device-map-cn.jpg", "v24/multi-device-map-en.jpg"],
    badge: ["2.4 正式版", "2.4 Stable"],
  },
];

const audienceCards = [
  {
    slug: "acg",
    tag: ["动画 · 漫画 · 音声 · 游戏", "Anime · Manga · Audio · Games"],
    title: ["ACG 全形态收藏", "ACG Collections"],
    summary: [
      "把动画番剧、漫画、同人图集、音声广播剧、轻小说，以及本地多版本游戏和 Steam 游戏库装进同一个本地库。支持 Bangumi/TMDB/DLsite 补全、作者与声优跨库检索、动画分季预览和缺口检查。",
      "Unify anime, manga, artwork, voice dramas, light novels, local multi-version games, and your synced Steam library in one place—with Bangumi/TMDB/DLsite enrichment, creator lookup, season previews, and gap tracking.",
    ],
    cta: ["查看 ACG 场景方案", "Explore ACG workflow"],
  },
  {
    slug: "creator-assets",
    tag: ["镜头 · 音效 · 配乐 · 工程包", "Footage · SFX · Music · Templates"],
    title: ["需要复杂素材的自媒体人", "Complex Creator Asset Libraries"],
    summary: [
      "视频镜头、RAW+JPEG 摄影、音效、配乐（BPM/情绪）与带源文件的工程模板包混合建库：点工程包直接播片头预览，用嵌套条件筛出可用镜头，用集合跨项目复用而不复制文件。",
      "Index footage clips, RAW+JPEG shoots, SFX, music by BPM/mood, and project template packs together. Preview template intros on click, run nested AND/OR filters, and reuse assets across projects without duplicating files.",
    ],
    cta: ["查看自媒体素材方案", "Explore creator workflow"],
  },
  {
    slug: "fan-archive",
    tag: ["直拍 · 舞台 · 采访 · 写真", "Fancams · Stages · Photos"],
    title: ["粉丝圈物料归档", "Fan Archive Organization"],
    summary: [
      "原文件夹不用动、不占双倍硬盘空间。按人物/成员、活动场次、时期、内容类型和 4K/中字版本建档，用数据卡片一键聚合同一人物的直拍、舞台、采访和写真。",
      "Keep original folders intact with zero file duplication. Tag fancams, stages, interviews, and photo sets by member, event, era, and quality/subtitle version, and group favorites into multiple collections.",
    ],
    cta: ["查看粉丝圈整理方案", "Explore fan archive guide"],
  },
];

const compareCards = [
  {
    slug: "jellyfin-emby",
    title: ["Bakabase vs Jellyfin / Emby / Plex", "Bakabase vs Jellyfin / Emby / Plex"],
    desc: [
      "影视流媒体服务器 vs 多形态 ACG 混合建库、文件整理与本机直读 NAS 原文件。",
      "Streaming media servers vs multi-format ACG organization, file workflows, and local playback of NAS originals.",
    ],
  },
  {
    slug: "eagle-billfish",
    title: ["Bakabase vs Eagle / Billfish", "Bakabase vs Eagle / Billfish"],
    desc: [
      "封闭素材库视觉采集 vs 开源、原文件留原处、支持多硬盘与 NAS 的音视频/工程包管理。",
      "Closed visual asset libraries vs open-source, in-place indexing across multiple drives and NAS for video, audio, and project packs.",
    ],
  },
];

const stories = [
  {
    id: "collection",
    label: ["补齐连载", "Missing issues"],
    title: ["还差哪一期？看一眼时间条", "Spot the missing issue"],
    intro: [
      "《风标岛图志》收到了八月和十月，中间空着的九月就是待补的一期。找到新的帖子后，可以先核对解析出来的正文和附件。",
      "The collection has August and October, with a gap in September. When the next post arrives, check its extracted text and attachments.",
    ],
    steps: [
      ["给每条连载记下已收集的月份。", "Record the months you have."],
      ["补齐缺期后，把前后的时间段合并。", "Join the ranges after filling the gap."],
    ],
    gallery: [
      ["collection-memo.png", "收集备忘录", "Collection memo"],
      ["post-parser.png", "帖子解析", "Post parser"],
    ],
  },
  {
    id: "downloads",
    label: ["管理下载", "Downloads"],
    title: ["下载停了，先找卡在哪一步", "See what stopped a download"],
    intro: [
      "同一批任务里，有的还在下载，有的需要密码。先看任务状态，再选出需要继续处理的项目。",
      "Some tasks are downloading, while others need a password. Check each status and resume only the tasks that need attention.",
    ],
    steps: [
      ["在下载中心查看不同来源的进度和速度。", "Compare progress and speed in the download center."],
      ["核对文件和预计大小，再继续处理。", "Review the files and sizes before resuming."],
    ],
    gallery: [
      ["acquisition-tasks-cn.png", "获取任务", "Acquisition tasks"],
      ["download-center.webp", "下载中心", "Download center"],
      ["acquisition-plan-cn.png", "继续处理", "Resume tasks"],
    ],
  },
  {
    id: "organize",
    label: ["分季整理", "Organize"],
    title: ["移动之前，先看字幕会跟去哪", "Check where subtitles will end up"],
    intro: [
      "一个目录里混着多季动画、字幕和特典。先看每组文件的新位置，遇到同名冲突就停下来检查。",
      "A folder can hold several seasons, subtitles and extras. Check each destination and review name conflicts before moving anything.",
    ],
    steps: [
      ["扫描目录，核对每一季对应的目标文件夹。", "Scan the folder and review each season’s destination."],
      ["只勾选确认无误的分组，保留原文件名。", "Choose the confirmed groups and keep the original filenames."],
    ],
    gallery: [["resource-folder-naming.png", "分季预览", "Season preview"]],
  },
];

const betaHighlights = [
  {
    version: "2.5.0-beta.36",
    title: ["三套详情预设与窄屏适配", "Three detail presets & responsive layout"],
    desc: [
      "宽屏头图、影库双栏、三栏工作台一键切换；窄屏（<880px）自动适配并可按区块独立定制。",
      "Switch between Hero, Split, and Three-column desktop layouts; narrow viewports (<880px) adapt automatically with per-block overrides.",
    ],
  },
  {
    version: "2.5.0-beta.43",
    title: ["彩色标签页与双栏播放列表", "Colored search tabs & dual-pane playlists"],
    desc: [
      "搜索标签页支持配色、拖拽排序与悬浮交/并逻辑切换；播放列表新增快捷面板与批量添加抽屉。",
      "Color-code and reorder search tabs, toggle AND/OR inline between filters, and manage playlists with batch-add drawers.",
    ],
  },
  {
    version: "2.5.0-beta.54",
    title: ["4 级来源优先级与空值回退", "4-scope source priority & empty fallback"],
    desc: [
      "按全局或单部作品、全部属性或单字段排定来源顺序，移出不用的来源并决定空值是否继续查找。",
      "Order metadata sources globally or per title, exclude unwanted providers, and control whether empty values fall through.",
    ],
  },
  {
    version: "2.5.0-beta.71",
    title: ["新版「收录与归类」、MCP 与访问密码", "Add & Organize guide, MCP & access lock"],
    desc: [
      "内置按文件/按文件夹交互示例、成组复制路径标记、双语 MCP Server 与可选实例访问密码。",
      "Includes interactive file-vs-folder examples, batch rule copying, a bilingual MCP Server for AI clients, and optional instance password lock.",
    ],
  },
];

const homeFaqs = [
  {
    q: ["Bakabase 是什么，主要适合哪些人？", "What is Bakabase and who is it built for?"],
    a: [
      "Bakabase 是面向 ACG 人群的开源（GNU GPL v3）本地媒体管理工具，用于把分散在电脑、多块硬盘和 NAS 上的动画、漫画、图集、音声、小说以及本地与 Steam 游戏整理成可搜索的媒体库。粉丝圈也可以用自定义属性与数据卡片按人物、活动和版本整理直拍与写真；需要管理复杂素材的自媒体人也能用它组织视频镜头、摄影、音效、配乐与工程素材包。",
      "Bakabase is an open-source (GNU GPL v3) local media manager built primarily for ACG collectors to organize anime, manga, artwork, audio works, ebooks, and local or Steam games across PCs, drives, and NAS. Fan communities can also organize fancams, stages, and photo sets with custom properties, while creators can manage footage, photos, SFX, music, and project template packs.",
    ],
  },
  {
    q: ["Bakabase 可以同时管理动画、漫画、音声、小说和游戏吗？", "Can Bakabase manage anime, manga, audio works, ebooks, and games together?"],
    a: [
      "可以。你可以为不同目录设置不同收录粒度（如动画按季、漫画按卷、音声按专辑、小说按书或章节、游戏按作品目录），再复用统一属性跨库查找。不同格式的预览与播放可按内置播放器或本机外部播放器/阅读器配置。",
      "Yes. You can choose a different indexing granularity per folder—by season for anime, by volume for manga, by album for audio, by book or chapter for ebooks, or by title folder for games—and search across all of them using shared properties.",
    ],
  },
  {
    q: ["Bakabase 支持管理本地游戏和 Steam 游戏库吗？", "Does Bakabase support local games and Steam library sync?"],
    a: [
      "支持。本地游戏可按作品或多版本收录，并通过可播放文件正则匹配启动程序、跳过卸载程序；Steam 游戏库可通过填写个人 API Key 与 64 位 Steam ID 同步游戏列表、游玩时间、安装状态与开发商等元数据，并与本地游戏共用自定义“游玩状态”和待玩清单、在本机通过 Steam 启动。注意：同步结果可能含玩过的免费游戏（不等于购买记录），无桌面 Docker 无法读取另一台游戏电脑的安装目录，且不含 Mod 管理功能。",
      "Yes. Local games can be indexed per title or version with regex rules to target the game launcher instead of uninstallers. With your Steam API Key and 64-bit Steam ID, Bakabase syncs your Steam library, playtime, install status, and developers so local and Steam games share one backlog. Note: synced entries may include free games you played (not a purchase receipt), headless Docker cannot inspect another PC’s Steam folder, and mod management is not included.",
    ],
  },
  {
    q: ["Bakabase 会自动复制或移动我的媒体文件吗？", "Will Bakabase copy or move my original media files?"],
    a: [
      "收录、多库归类、跨项目集合引用与多设备统一搜索都会保留原文件位置，不会自动复制或移动媒体。只有当你主动执行动画分季整理、文件清洗改名、批量移动或获取交付等操作时，才会按确认后的预览计划改动磁盘文件。",
      "No. Indexing, assigning items to multiple libraries or collections, and cross-device search all keep original files in place. Files are only renamed or moved when you explicitly preview and confirm an organization, rename, or acquisition delivery task.",
    ],
  },
  {
    q: ["使用 Bakabase 必须有 NAS 吗？", "Do I need a NAS to use Bakabase?"],
    a: [
      "不需要。Windows 或 macOS 桌面一体版自带服务端，单台电脑就能建库、整理和播放，也可以直接读取已挂载的 NAS 共享目录。只有在希望关掉日常电脑后仍能从其他设备访问媒体库时，才需要在 NAS 或常开服务器上部署 Docker。",
      "No. The Windows and macOS all-in-one desktop app runs its own local server and can also index mounted NAS shares directly. Docker on a NAS or always-on server is only needed when you want access while your desktop PC is turned off.",
    ],
  },
  {
    q: ["粉丝圈和需要复杂素材的自媒体人怎么用 Bakabase？", "How do fan archives and content creators use Bakabase?"],
    a: [
      "粉丝圈可在不移动原文件的前提下，配置人物/成员、活动场次、内容类型和画质/字幕版本等字段来管理直拍、舞台与写真；自媒体人可按文件收录视频镜头、摄影、音效和配乐，按目录收录工程包并配置播放时直达预览片头，用嵌套条件筛出可用素材并通过集合跨项目复用。需要注意的是：暂不支持自动人脸/画面识别或剪辑软件时间线联动，给 JPEG 评分不会回写 RAW/XMP。",
      "Fans organize fancams, stages, and photo sets in place using custom member, event, type, and version fields. Creators index video clips, photos, SFX, music (BPM/mood), and project template packs—setting rules so clicking a template folder plays Preview.mp4—and reuse assets via collections. Note: automatic facial/visual recognition and NLE timeline sync are not built in, and rating JPEGs does not modify RAW/XMP files.",
    ],
  },
  {
    q: ["Bakabase 是否完全离线？官网和软件会收集数据吗？", "Is Bakabase completely offline, and what data does the website collect?"],
    a: [
      "Bakabase 围绕本地媒体与自托管服务运行，不强制上传媒体文件，但元数据增强（Bangumi/TMDB/DLsite）、站点/网盘下载、Steam 授权与组件安装需要联网，AI 功能的数据流向取决于所配模型。官方网站的匿名统计采用 PostHog（欧盟区）且默认关闭，仅在用户主动同意后记录页面类别、语言、版本与下载选项，无录屏与完整网址。",
      "Bakabase runs locally or self-hosted without forcing cloud uploads of your media, though metadata enhancers, downloads, Steam sync, and component installs use the network, and AI data flow depends on your configured model. Website analytics use PostHog (EU), stay off by default (opt-in only), and never record sessions or full URLs.",
    ],
  },
  {
    q: ["2.4 正式版和 2.5 测试版有什么区别？", "What is the difference between 2.4 Stable and 2.5 Beta?"],
    a: [
      "当前正式版为 2.4.0，包含灵活建库、元数据增强、嵌套筛选、健康度检查、去重对比、获取与下载中心、动画分季整理、本地与 Steam 游戏管理、多设备搜索及 NAS 本机播放等完整核心能力。2.5.0-beta 在测试通道持续新增三套详情布局预设与窄屏适配、彩色搜索标签页、双栏播放列表、4 级属性来源优先级、成组复制路径标记、双语 MCP Server 与可选实例访问密码等体验。",
      "2.4.0 Stable includes flexible indexing, metadata enhancers, nested filters, health checks, duplicate comparison, download/acquisition flows, anime season organization, local & Steam game management, and multi-device NAS playback. 2.5.0-beta adds detail layout presets and responsive mobile view, colored search tabs, redesigned playlists, 4-scope source priorities, batch rule copy, a bilingual MCP Server, and optional instance password lock.",
    ],
  },
];

// Dedicated static pages (3 audience use-case pages + 2 objective comparison pages).
const pages = {
  "use-cases/acg": {
    pageType: "use-case",
    slug: "acg",
    cn: {
      title: "ACG 本地媒体库整理方案 · 动画、漫画、图集、音声、轻小说与游戏 · Bakabase",
      description:
        "用开源本地媒体管理工具 Bakabase 统一管理电脑与 NAS 上的动画、漫画、图集、音声、轻小说与本地/Steam 游戏：支持 Bangumi/TMDB/DLsite 补全、作者与声优跨库检索、健康度排查与动画分季预览。",
      badge: "使用场景 · ACG 收藏",
      h1: "把动画、漫画、图集、音声、小说与游戏装进同一个 ACG 本地库",
      lead: "不再在五六个互不互通的软件之间来回切换。原文件留在硬盘与 NAS 原处，按作品、季、卷或单文件灵活收录，按作者、声优、标签和状态统一检索。",
      heroImg: "imgs/v24/multi-device-map-cn.jpg",
      heroImgAlt: "多设备 ACG 媒体库互联与原文件播放示意图",
      sections: [
        {
          heading: "1. 不同 ACG 形态，各自按最顺手的粒度收录",
          lead: "在 Bakabase 里，同一批文件可以按你想搜索、打分或播放的单位定义为“资源”。",
          table: {
            headers: ["ACG 媒体类型", "常见目录形态", "推荐收录粒度", "关键能力"],
            rows: [
              ["动画 / 剧集", "按季度目录、多季合辑、散集视频+外挂字幕", "按整部、按季或按集收录", "播出季度/季号路径提取；动画分季预览并保留原文件名；Bangumi 系列订阅发现续集/外传"],
              ["漫画 / 同人图集", "散图目录、CBZ/ZIP 压缩卷、按作者归档", "按整部或按卷收录（目录 + .cbz 并存）", "路径或正则提取作者/系列；作者数据卡片跨库找作品；本机指定漫画阅读器打开压缩包"],
              ["音声 / 广播剧 / 原声", "专辑目录含编号音轨、试听曲与封面", "按作品目录或单曲文件收录", "可播放文件正则跳过试听与封面；复用「声优」多选属性跨社团找同声优作品"],
              ["轻小说 / 电子书", "同卷含 EPUB/PDF，或一章一个 TXT", "按整书、分卷或按章收录", "内置文本预览（上限 512 KiB，可切 GB18030 等编码）；Bangumi 增强器支持选「书籍」优先类别"],
              ["本地游戏与 Steam", "单机多版本目录（含启动器/卸载器）+ Steam 账号库", "按游戏目录或分版本收录 + Steam API 同步", "正则精准匹配启动程序跳过卸载器；同步 Steam 游玩时间/开发商，与本地游戏共用“待玩”集合并本机启动"],
            ],
          },
        },
        {
          heading: "2. 跨库找作者、补全资料与排查缺口",
          cards: [
            ["Bangumi / TMDB / DLsite 元数据补全", "按媒体库配置增强器获取封面、标签和简介；Bangumi 增强器可设置书籍、游戏等优先类别。2.5 测试版支持 4 级来源优先级与空值回退，保留手写简介。"],
            ["作者与声优数据卡片", "在漫画、画集、音声间复用同一「作者」或「声优」属性，建立数据卡片名录，点开卡片即可一键搜出全库匹配作品，也可建条件集合持续自动归集。"],
            ["健康度检查与缺口追踪", "用健康度评分档批量查出缺封面或未匹配到外挂字幕的目录；用集合登记“尚未拥有的卷目”，用收集备忘录时间条记录连载缺期。"],
            ["帖子解析、下载中心与动画分季", "从帖子提取网盘链接、提取码与解压密码，在下载中心统一查看直链、磁链、种子与支持网盘进度；动画合辑可先预览分季与字幕/特典归属，只勾选确认分组应用。"],
          ],
        },
        {
          heading: "3. NAS 存大库，电脑用本机播放器直读原文件",
          lead: "日常单机使用直接安装 Windows / macOS 桌面一体版即可；需要关机后仍能访问时，在 NAS 或常开服务器用 Docker 部署 Bakabase，再与桌面端配对并配置本机路径映射，就能直接用电脑上的播放器读取 NAS 原文件与同目录外挂字幕，避免网页强转码。",
          shots: [
            ["imgs/v24/resource-folder-naming.png", "动画分季预览与字幕归属核对"],
            ["imgs/v24/collection-memo.png", "收集备忘录时间条与缺期合并"],
            ["imgs/v25/priority.png", "Bangumi / DLsite / TMDB 来源优先级（2.5 Beta 界面）"],
          ],
        },
      ],
      boundaries: [
        "Steam 游戏库同步依赖个人 Steam API Key 与 64 位 Steam ID，同步结果可能含玩过的免费游戏（不等于购买记录）；无桌面 Docker 无法读取另一台游戏电脑的安装目录或弹窗安装；不含 Mod 管理功能。",
        "资源健康度检查会遍历整个资源目录，无法检查内封字幕、逐集配对或字幕语言；单文件资源无法检测同级外挂字幕。",
        "网盘与下载能力取决于账号、组件与代理配置；TeraBox 目前仅支持授权和列出文件，暂不支持直接下载。",
      ],
      faqs: [
        ["如何跨漫画、画集和广播剧找同一位作者或声优？", "在不同媒体库复用同一个自定义属性（如「作者」或「声优」），通过目录层级或正则（如 `^\\[([^\\]]+)\\]`）提取属性值，再在「数据管理 → 数据卡片」中以该属性创建卡片类型，点击卡片搜索按钮即可跨库找出全部作品。"],
        ["动画文件夹整理会不会乱改我的原文件名？", "不会。动画资源文件夹命名工具只调整按季或剧场版归组的目录位置，组内视频、字幕和特典文件保留原文件名，且默认不勾选任何分组，需人工核对预览后再应用。"],
      ],
    },
    en: {
      title: "ACG Local Media Library · Anime, Manga, Artwork, Audio, Novels & Games · Bakabase",
      description:
        "Use open-source Bakabase to organize anime, manga, artwork, audio works, ebooks, and local or Steam games across PCs and NAS—with Bangumi/TMDB/DLsite metadata, creator lookup, season previews, and local NAS playback.",
      badge: "Use case · ACG Collections",
      h1: "Unify anime, manga, artwork, audio works, novels, and games in one local library",
      lead: "Stop juggling five separate apps that cannot search each other. Keep original files in place on your PC, drives, or NAS while indexing each format at the granularity that fits it best.",
      heroImg: "imgs/v24/multi-device-map-en.jpg",
      heroImgAlt: "Multi-device ACG media library pairing and local playback map",
      sections: [
        {
          heading: "1. Index each ACG format at the right granularity",
          lead: "The same files on disk can be indexed as one title, per season/volume, or per individual file depending on how you search, rate, and play.",
          table: {
            headers: ["Media Type", "Typical Folder Layout", "Recommended Granularity", "Key Capabilities"],
            rows: [
              ["Anime & Series", "Season folders, batch packs, episodes + external subtitles", "By series, by season, or by episode", "Extract air season/season tag from paths; preview anime season grouping keeping filenames; track sequels via Bangumi series subscriptions"],
              ["Manga & Art Books", "Image folders, CBZ/ZIP archives, organized by artist", "By series or per volume (folders + .cbz)", "Extract artist/series via path or regex; cross-library artist Data Cards; open archives in your desktop reader"],
              ["Audio Works & Drama CDs", "Album folders with numbered tracks, previews, and covers", "By work folder or single track", "Playable-file regex skips preview clips and covers; share a Voice Actor multi-select field across circles"],
              ["Light Novels & Ebooks", "EPUB/PDF volumes or chapter-per-TXT folders", "By book, volume, or chapter", "Built-in text preview (up to 512 KiB with encoding switch); Bangumi enhancer supports Book priority category"],
              ["Local & Steam Games", "Multi-version local folders + Steam library", "By title/version + Steam API sync", "Regex targets launcher executables while skipping uninstallers; sync Steam playtime/developers into a shared backlog"],
            ],
          },
        },
        {
          heading: "2. Cross-library discovery, enrichment, and collection health",
          cards: [
            ["Bangumi, TMDB & DLsite enrichment", "Configure enhancers per library to fetch covers, tags, and descriptions, with priority categories on Bangumi. In 2.5 Beta, fine-tune 4-scope source priorities and empty-value fallback."],
            ["Creator & voice-actor Data Cards", "Share one Artist or Voice Actor property across manga, art books, and audio libraries to browse a unified directory and find every matching work in one click."],
            ["Health checks & missing-item tracking", "Flag directories missing covers or external subtitles via Health Score rules; register unowned volumes in Collections and track serial gaps on Collection Memo timelines."],
            ["Post parsing, download queue & season preview", "Extract links, codes, and archive passwords from posts; monitor direct, magnet, torrent, and supported cloud tasks; preview anime season moves with subtitles and extras before applying."],
          ],
        },
        {
          heading: "3. Store terabytes on NAS, play originals in your desktop player",
          lead: "Start with the all-in-one desktop app on Windows or macOS—no NAS required. When you want 24/7 access, run Bakabase in Docker on your NAS, pair it with the desktop app, and map shared paths so your local player reads original files and companion subtitles directly.",
          shots: [
            ["imgs/v24/resource-folder-naming.png", "Anime season preview and subtitle grouping"],
            ["imgs/v24/collection-memo.png", "Collection Memo gap timeline"],
            ["imgs/v25/priority.png", "Bangumi / DLsite / TMDB source priorities (2.5 Beta UI)"],
          ],
        },
      ],
      boundaries: [
        "Steam sync requires your personal Steam API Key and 64-bit Steam ID and may include played free titles (not a purchase receipt). Headless Docker cannot detect another PC’s Steam install folder or open install prompts there. Mod management is not included.",
        "Health checks scan the full resource directory and cannot inspect embedded subtitles, per-episode pairing, or subtitle languages; single-file resources do not detect sibling subtitles.",
        "Cloud download availability depends on accounts, tools, and proxies; TeraBox currently supports authorization and file listing only.",
      ],
      faqs: [
        ["How do I find every manga, art book, and audio drama by the same creator?", "Reuse one shared custom property (such as Artist or Voice Actor) across libraries, populate it from folder paths or regex, and create a Data Card type backed by that property."],
        ["Will anime season organization rename my original files?", "No. The anime folder naming tool moves confirmed groups into season or movie folders while keeping original filenames intact, and nothing moves until you explicitly review and check the groups to apply."],
      ],
    },
  },

  "use-cases/creator-assets": {
    pageType: "use-case",
    slug: "creator-assets",
    cn: {
      title: "自媒体复杂素材库管理方案 · 镜头、摄影、音效、配乐与工程包 · Bakabase",
      description:
        "开源本地素材管理工具 Bakabase 帮助剪辑师与自媒体人原地索引视频镜头、RAW+JPEG 摄影、音效、配乐（BPM/情绪）与带源文件的工程模板包：支持嵌套组合筛选、工程包直达片头预览与跨项目集合复用。",
      badge: "使用场景 · 创作素材库",
      h1: "不复制文件，统一管理镜头、摄影、音效、配乐和工程素材包",
      lead: "剪片时既要从几千段原片里挑出“5 秒雨夜空镜”，又要按 BPM 试听配乐、点工程包先看片头预览。Bakabase 让不同粒度的素材留在原硬盘与 NAS，用多维属性和嵌套筛选秒找复用。",
      heroImg: "imgs/v25/resource-tabs-color-filter-cn.png",
      heroImgAlt: "多维条件筛选与标签页视图示例（2.5 Beta 界面）",
      sections: [
        {
          heading: "1. 五类复杂创作素材的混合收录方式",
          lead: "原文件留在原有目录，不复制到私有库，按不同素材类型分别设置收录方式：",
          table: {
            headers: ["素材类型", "推荐收录粒度", "路径与属性配置", "找回与使用方式"],
            rows: [
              ["视频镜头 / 空镜", "按第 3 层 `.mov` / `.mp4` 逐条收录", "目录取「项目」「机位」，文件名正则 `^([^_]+)_` 取「场景」，手填「可用秒数」「画面」「入选状态」", "用「全部满足 + 任一满足」嵌套条件组精准筛出可用片段"],
              ["摄影（JPEG + RAW）", "按拍摄批次目录，或按 JPEG 逐张收录", "按批次归档或给 JPEG 评分筛选", "筛出高分照片后按同名找回原片；评分不改动 RAW/XMP 原文件"],
              ["音效（SFX）", "按音频文件逐条收录", "上级目录提取「音效类别」（如环境/转场）", "按类别与名称检索，把多种强度的同类音效加入播放列表连续试听"],
              ["配乐（BGM）", "按单曲或专辑目录收录", "填写数字属性 `BPM` 与多选属性「情绪」", "组合 `BPM ≥ 90`、`BPM ≤ 110`、`情绪包含轻快` 筛选配乐"],
              ["PR / AE 工程模板包", "按工程包目录（第 1 层）收录为一张卡", "可播放文件填 `.mp4`，文件名模式填 `^Preview\\.mp4$`；同卡记来源链接与授权说明", "点击卡片直接播片头预览，确认合适再打开工程目录"],
            ],
          },
        },
        {
          heading: "2. 嵌套条件筛选与跨项目复用",
          cards: [
            ["“全部满足 + 任一满足”高级嵌套筛选", "例如根条件组选「全部满足」（`项目 = 港口短片`、`场景 = 雨夜`、`入选状态 = 候选`、`可用秒数 ≥ 5`），再嵌套「任一满足」子组（`画面包含码头` 或 `画面包含灯塔`），直接淘汰不足 5 秒的片段。"],
            ["集合跨项目复用，磁盘只存一份", "把选中的镜头、浪声和配乐加入「港口短片初剪」集合；下个项目继续引用同一段海浪声，原文件继续留在音效库，无需反复复制。"],
            ["多块移动硬盘与 NAS 统一索引", "将多块素材盘与 NAS 目录归入同一媒体库，并用固定值属性标记存放盘位；配合本机路径映射直接用本地播放器预览原片。"],
            ["同名旧素材规则对比去重", "创建去重对比方案，组合严格相等、文本相似度、权重与否决规则筛出疑似重复素材，核对时长与规格后人工决定保留项。"],
          ],
        },
      ],
      boundaries: [
        "「可用秒数」「画面」「BPM」「情绪」「入选状态」及「剪辑备注（如 00:12–00:18）」需人工维护或按规范文件名正则提取；不包含视频画面语义自动识别或自动 BPM 检测。",
        "给 JPEG 评分仅保存在 Bakabase 数据库中，不会向同名 RAW 或 XMP 旁侧文件写入星级。",
        "Bakabase 定位为剪辑前的本地素材资产管理与找片工具，不提供 Premiere / DaVinci / FCPX 剪辑时间线联动，也不提供商用版权自动校验。",
      ],
      faqs: [
        ["为什么工程素材包只播 Preview.mp4 不会播到里面的杂项视频？", "为工程包媒体库配置「可播放文件」规则，限定扩展名 `.mp4` 并将文件名模式设为 `^Preview\\.mp4$`，运行规则后点击播放即直达预览片头，需要其他文件时仍可打开原目录。"],
        ["和 Eagle / Billfish 相比，更适合哪类自媒体人？", "如果你主要管大体积 4K 原片、多块硬盘或 NAS 上的音视频与工程包，且不希望软件把几百 GB 素材复制进封闭资源库，开源留原处的 Bakabase 更贴合；若重度依赖浏览器视觉灵感采集与以图搜图，可继续配合专业设计素材工具。"],
      ],
    },
    en: {
      title: "Creator Asset Library · Footage, Photos, SFX, Music & Project Packs · Bakabase",
      description:
        "Open-source, in-place local media asset manager for video editors and content creators. Organize footage clips, RAW+JPEG shoots, SFX, music by BPM/mood, and project template packs with nested AND/OR filters.",
      badge: "Use case · Creator Assets",
      h1: "Manage footage, photos, SFX, music, and project packs without copying files",
      lead: "Keep terabytes of clips, audio, and motion template folders in their original directories across external drives and NAS—with nested boolean filters, click-to-preview project packs, and cross-project reuse.",
      heroImg: "imgs/v25/resource-tabs-color-filter-cn.png",
      heroImgAlt: "Multi-condition filter panel and tab organization (2.5 Beta UI)",
      sections: [
        {
          heading: "1. Mixed-granularity indexing for five creator asset types",
          lead: "Keep originals in your existing folders—no proprietary vault—and index each asset type at the granularity that fits:",
          table: {
            headers: ["Asset Type", "Indexing Granularity", "Path & Property Setup", "How You Find & Use It"],
            rows: [
              ["Video Footage / B-roll", "Per `.mov` / `.mp4` clip", "Extract Project & Camera from folders, Scene via regex `^([^_]+)_`; log Usable Seconds, Visual Tags, Pick Status", "Run nested AND/OR filter groups to surface usable takes fast"],
              ["Photography (JPEG + RAW)", "Per shoot folder or per JPEG file", "Rate JPEGs or group by shoot batch", "Filter high-rated selects and locate matching RAW originals untouched"],
              ["Sound Effects (SFX)", "Per audio file", "Extract SFX Category from parent folder", "Filter by category and queue variations in a playlist to audition"],
              ["Music / BGM", "Per track or album folder", "Track numeric `BPM` and multi-select `Mood`", "Combine `BPM >= 90`, `BPM <= 110`, and `Mood contains Upbeat`"],
              ["PR / AE Template Packs", "One card per template pack folder", "Set Playable Files to `.mp4` with regex `^Preview\\.mp4$`; store source URL & license notes on the card", "Click the card to play the intro preview, then open the project folder"],
            ],
          },
        },
        {
          heading: "2. Nested filters, cross-project reuse, and multi-drive indexing",
          cards: [
            ["Nested AND / OR filtering", "Combine a root ALL group (`Project = Harbor`, `Scene = RainyNight`, `Status = Shortlist`, `Usable >= 5s`) with a nested ANY subgroup (`Visual contains Pier` OR `Visual contains Lighthouse`)."],
            ["Reuse assets across projects with zero copies", "Add selected clips, wave SFX, and music to a project Collection. Future projects can reference the same SFX while the file remains in your master audio library."],
            ["Unify external drives and NAS", "Index folders from multiple drives and NAS shares into one library, tagging drive location with fixed-value path marks and playing originals locally."],
            ["Rule-based duplicate review", "Build comparison profiles combining exact match, text similarity, weights, and veto rules to inspect duplicate footage before manually deciding what to keep."],
          ],
        },
      ],
      boundaries: [
        "Fields such as Usable Seconds, Visual Elements, BPM, Mood, Pick Status, and Edit Notes (e.g. `00:12–00:18`) are maintained manually or extracted from naming patterns; automatic video content recognition and BPM detection are not built in.",
        "Rating JPEGs stays in Bakabase’s library database and never writes stars back into RAW or XMP sidecar files.",
        "Bakabase is a pre-edit local asset catalog, not an NLE timeline plugin (no Premiere/Resolve/FCPX timeline sync) and not an automated commercial license validator.",
      ],
      faqs: [
        ["How does clicking a template folder play Preview.mp4 instead of random assets inside?", "Configure Playable Files on your template library with `.mp4` and filename regex `^Preview\\.mp4$`. Clicking play launches the preview immediately while the full project folder stays one click away."],
        ["How does Bakabase compare with Eagle or Billfish for editors?", "Bakabase is open-source (GPL v3) and indexes files in place across drives and NAS without copying large video libraries into a proprietary vault; visual moodboard tools remain better if you rely on color search or web clipping."],
      ],
    },
  },

  "use-cases/fan-archive": {
    pageType: "use-case",
    slug: "fan-archive",
    cn: {
      title: "粉丝圈追星物料整理方案 · 直拍、舞台、写真与多版本归档 · Bakabase",
      description:
        "开源免费的本地物料整理工具 Bakabase：原文件夹不动、不占双倍硬盘空间，按人物/成员、活动场次、时期与 4K/中字版本打标签快速找回直拍、舞台、采访和写真。",
      badge: "使用场景 · 粉丝物料归档",
      h1: "原文件夹不用动，按人物、活动和版本秒找追星直拍与写真",
      lead: "几百 GB 的 4K 直拍、舞台、电台语音、采访和杂志扫图堆在移动硬盘或 NAS 里，复制进封闭素材库太占空间。用开源的 Bakabase 原地建索引，5 个字段就能管得清清楚楚。",
      heroImg: "imgs/v25/playlist-popover-cn.png",
      heroImgAlt: "把直拍、图集与音声编入不同播放列表的快捷面板（2.5 Beta 界面）",
      sections: [
        {
          heading: "1. 为什么适合整理大体积追星物料？",
          cards: [
            ["原文件留在原处，不占双倍硬盘", "不需要把几百 GB 的 4K 直拍复制进软件私有库；硬盘原来占多少空间，建库后还是多少空间，移动硬盘和家里 NAS 都能直接纳入。"],
            ["一套物料多维度查找", "同一个直拍可以同时标上人物、活动场次、时期、画质和字幕状态；既能放进「2026 巡演」合集，也能放进「入坑必看舞台」播放列表，电脑里依然只存一份文件。"],
            ["多版本饭拍清清楚楚", "同一场舞台同时存了 4K 原档、多机位和中字精校？可以合成一张卡在播放时选版本，也可以分卡独立打分并用「版本 / 字幕」字段一键筛出。"],
            ["图文、视频、语音装进同一个库", "直拍视频、活动写真、杂志扫图和广播电台不必拆散到不同软件，用「人物」数据卡片一键聚合同一位推的全部本地物料。"],
          ],
        },
        {
          heading: "2. 抄作业：追星物料 5 个必建字段建议",
          lead: "首次建库不必一次填完，建议先拿一个小文件夹试着建下面 5 个自定义属性：",
          table: {
            headers: ["建议字段", "字段类型", "示例值", "录入方式"],
            rows: [
              ["人物 / 成员", "多选（支持多人同框）", "成员 A、成员 B、全员", "手动维护，或目录按人名分好时用路径规则自动提取"],
              ["活动 / 场次", "文本或单选", "2026 跨年舞台、东京巡演 Day1", "手动维护或从活动目录名自动提取"],
              ["内容类型", "单选 / 多选", "直拍、官方舞台、采访、写真、扫图、语音", "按存放目录批量设置固定值"],
              ["画质 / 机位版本", "单选 / 多选", "4K 原档、竖屏直拍、多机位", "手动批量打标或按文件名关键词整理"],
              ["字幕状态", "单选", "中字精校、生肉、无台词", "手动标记，筛选时直接勾出有中字的版本"],
            ],
          },
        },
      ],
      boundaries: [
        "以下字段需在「自定义属性」中自行创建并配置（目前暂未内置预设模板）。",
        "人物、活动和版本字段需手动维护或依靠规整的目录/文件名提取；不包含自动人脸/成员识别、不自动抓取微博/X/小红书等社交平台内容，也不会自动按活动归档。",
        "连载杂志或团综的缺期记录（收集备忘录时间条）反映手工登记的区间，不会自动判断官方总共发行了多少期。",
      ],
      faqs: [
        ["为什么说它是整理追星视频时不占双倍空间的开源方案？", "很多素材管理软件默认把拖入的视频复制一份到封闭资源库，几百 GB 直拍会瞬间翻倍占盘；Bakabase 采用原地索引机制，只记录路径与标签元数据，原文件始终留在你原来的硬盘或 NAS 目录里。"],
        ["照片和视频很多，能自动按脸识别出是哪位成员吗？", "不能。Bakabase 目前没有人脸识别功能；你需要按目录层级提取人名，或选中同批物料批量添加人物标签。"],
      ],
    },
    en: {
      title: "Fan Archive Organization · Fancams, Stages, Photos & Multi-Versions · Bakabase",
      description:
        "Open-source local organizer for fan archives without duplicating storage. Organize fancams, stage videos, interviews, audio, and photo sets in place by member, event, era, and quality/subtitle version.",
      badge: "Use case · Fan Archives",
      h1: "Organize fancams, stages, and photo sets in place—no duplicate storage",
      lead: "Keep hundreds of gigabytes of 4K fancams, interviews, radio clips, and scans right where they live on your drives or NAS, searchable by member, event, and version.",
      heroImg: "imgs/v25/playlist-popover-cn.png",
      heroImgAlt: "Playlist popover for organizing mixed media items (2.5 Beta UI)",
      sections: [
        {
          heading: "1. Why in-place indexing works for large fan archives",
          cards: [
            ["Zero file duplication", "Unlike closed asset vaults that copy every imported video, Bakabase indexes your existing folders in place across local drives and NAS."],
            ["One file, multiple collections & playlists", "Place the same stage video in both a tour collection and a best-performances playlist while keeping a single copy on disk."],
            ["Clean multi-version tracking", "Keep 4K raw, multi-cam, and subbed cuts either on one card (prompting which file to play) or as separate cards filtered by Quality and Subtitles."],
            ["Videos, photos, and audio in one search", "Group fancams, magazine scans, and radio clips under one Member Data Card instead of splitting them across separate apps."],
          ],
        },
        {
          heading: "2. Recommended starter fields (5 properties)",
          lead: "Start small on one folder and expand over time:",
          table: {
            headers: ["Property", "Type", "Example Values", "How to Populate"],
            rows: [
              ["Member / Person", "Multi-select", "Member A, Member B, Group", "Manual batch tagging or path extraction from member folders"],
              ["Event / Show", "Text / Select", "2026 Tour Tokyo Day 1, Year-End Stage", "Manual or extracted from event directory names"],
              ["Content Type", "Select / Multi-select", "Fancam, Official Stage, Interview, Photoshoot, Radio", "Fixed-value mark per root folder or manual"],
              ["Version / Quality", "Select / Multi-select", "4K Raw, Vertical Cam, Multi-cam", "Manual batch tag or filename pattern"],
              ["Subtitles", "Select", "Subbed, Raw, No Dialogue", "Manual tag for quick filtering"],
            ],
          },
        },
      ],
      boundaries: [
        "Create these fields under Custom Properties to fit your archive (pre-built fan-archive templates are not bundled yet).",
        "Member, event, and version metadata must be entered manually or extracted from structured paths. Automatic facial recognition, social-media scraping, and automatic event archiving are not supported.",
      ],
      faqs: [
        ["Will indexing large 4K fancams double my disk usage?", "No. Bakabase indexes files in their original folders and stores only library metadata and cache separately."],
        ["Can Bakabase automatically recognize members’ faces in photos?", "No. Facial recognition is not supported; use structured folder names or batch property editing instead."],
      ],
    },
  },

  "compare/jellyfin-emby": {
    pageType: "compare",
    slug: "jellyfin-emby",
    cn: {
      title: "Bakabase vs Jellyfin / Emby / Plex · ACG 收藏与本地媒体库怎么选",
      description:
        "对比 Bakabase 与 Jellyfin、Emby、Plex：流媒体多端影音播放 vs 多形态 ACG（动画、漫画、图集、音声、小说、游戏）统一管理、文件整理与本机直读 NAS 原文件。",
      badge: "选型对比",
      h1: "Bakabase vs Jellyfin / Emby / Plex：怎么选，或者怎么搭配？",
      lead: "Jellyfin、Emby 和 Plex 是成熟的家庭影音流媒体服务器；Bakabase 则围绕“多形态收藏整理 + 自定义多维检索 + 原文件本地打开”设计。两者定位不同，也可以互补使用。",
      sections: [
        {
          heading: "核心定位与能力对照",
          table: {
            headers: ["对比维度", "Jellyfin / Emby / Plex", "Bakabase（开源 GNU GPL v3）"],
            rows: [
              ["核心强项", "电影、剧集、音乐的多端（电视/手机/网页）流媒体播放与家庭共享", "把动画、漫画、图集、音声、小说、本地与 Steam 游戏统一按作品组织、检索与整理"],
              ["漫画 / 图集 / 音声 / 游戏", "以影视为主；漫画、同人音声与游戏支持较弱，常需另配 Komga、Audiobookshelf、Playnite 等多套服务", "原生在一个库里按不同粒度混合管理，并用同一作者/声优属性跨库关联查找"],
              ["元数据与自定义字段", "围绕标准影视元数据（TMDB/TVDB 等），自定义多维属性与嵌套组合筛选较有限", "支持 Bangumi、TMDB、DLsite 等增强来源，以及高度自由的自定义属性、数据卡片与高级嵌套筛选"],
              ["文件整理与获取衔接", "偏向只读展示已整理好的媒体目录", "内置动画分季预览整理、文件清洗改名预览、健康度缺口排查、收集备忘录、帖子解析与下载中心"],
              ["NAS 本机播放与外挂字幕", "主打网页/TV 端串流，遇到复杂特效字幕或编码可能触发服务端转码", "支持桌面端配对 Docker + 本机路径映射，直接用电脑播放器打开 NAS 原文件与同目录外挂字幕；网页端也支持按条件直出/重封装/转码"],
              ["多用户家庭权限与 TV 生态", "成熟的多账号家庭权限、Apple TV / Android TV 原生客户端生态", "2.5 测试版提供可选实例访问密码，定位个人自用/多设备管理，并非多角色家庭权限或 TV 盒子生态"],
            ],
          },
        },
        {
          heading: "什么时候选哪一个？",
          cards: [
            ["优先选 Jellyfin / Emby / Plex", "你的收藏几乎全是电影与美剧/剧集，最看重客厅电视盒子、全家多账号独立播放进度和外网流媒体体验。"],
            ["优先选 Bakabase", "你的硬盘或 NAS 里同时混着动画、漫画、图集、音声、轻小说甚至游戏，想按作者/声优/标签/状态统一搜出来，且希望兼顾文件分季整理、缺口检查与电脑本机直读原文件。"],
            ["两者搭配（常见高阶方案）", "因为 Bakabase 收录不改动原文件位置，完全可以让电影/剧集目录同时挂给 Jellyfin 供客厅电视看，同时用 Bakabase 统一索引全部 ACG 与本地资料、做整理和检索。"],
          ],
        },
      ],
      boundaries: [
        "Bakabase 网页端实时转码受服务端硬件与权限约束；如果主要诉求是客厅智能电视与全家多账号串流，仍建议直接使用或搭配 Jellyfin / Emby / Plex。",
      ],
      faqs: [
        ["已经在 NAS 上跑了 Jellyfin，装 Bakabase 会冲突或破坏目录吗？", "不会。两者使用各自独立的应用数据目录，Bakabase 挂载同一份媒体目录做收录不会移动或改写原文件（除非你主动执行分季整理或文件清洗并确认应用）。"],
      ],
    },
    en: {
      title: "Bakabase vs Jellyfin / Emby / Plex · Choosing a Local Media Manager",
      description:
        "Compare Bakabase with Jellyfin, Emby, and Plex: TV streaming servers vs unified multi-format ACG organization, file workflows, and direct local playback of NAS originals.",
      badge: "Comparison",
      h1: "Bakabase vs Jellyfin / Emby / Plex: when to choose each—or pair both",
      lead: "Jellyfin, Emby, and Plex excel at streaming movies and TV shows to living-room devices. Bakabase focuses on organizing mixed-format collections with rich custom metadata, file workflows, and local playback.",
      sections: [
        {
          heading: "Side-by-side comparison",
          table: {
            headers: ["Dimension", "Jellyfin / Emby / Plex", "Bakabase (Open Source · GPL v3)"],
            rows: [
              ["Primary strength", "Multi-user streaming of movies, TV, and music to TVs, phones, and browsers", "Unified local library for anime, manga, artwork, audio works, ebooks, and local/Steam games"],
              ["Mixed ACG & non-video formats", "Video-centric; manga, audio dramas, and games typically require separate apps (Komga, ABS, Playnite)", "Native mixed-granularity indexing in one searchable library with shared creator/tag lookup"],
              ["Custom fields & filtering", "Focused on standard movie/TV schemas", "Bangumi, TMDB, and DLsite enrichment plus custom properties, Data Cards, and nested AND/OR filters"],
              ["Organization & gap workflows", "Mostly read-only presentation of already-tidy folders", "Includes anime season previews, rename preview workflows, health checks, collection memos, and download queue"],
              ["NAS originals & external subtitles", "Browser/TV playback may transcode complex codecs or ASS subtitles", "Desktop pairing + path mapping lets your local player open NAS originals and sibling subtitles directly"],
              ["Multi-user & Smart TV apps", "Mature multi-user household permissions and dedicated TV apps", "Personal / multi-device focus (optional instance password lock in 2.5 Beta; not a multi-role TV platform)"],
            ],
          },
        },
        {
          heading: "Which should you choose?",
          cards: [
            ["Choose Jellyfin / Emby / Plex", "Your library is mainly movies and TV shows and you want household accounts plus Apple TV / Android TV apps."],
            ["Choose Bakabase", "You collect anime, manga, art books, audio works, ebooks, or games and want unified creator search, flexible metadata, health/gap checks, and local desktop playback."],
            ["Run both on the same NAS", "Because Bakabase indexes files in place without altering folders, you can point both tools at the same media mount—streaming TV shows via Jellyfin while organizing everything in Bakabase."],
          ],
        },
      ],
      boundaries: [
        "Browser transcoding in Bakabase depends on server hardware and configuration; if living-room Smart TV apps and multi-user household streaming are your priority, use or pair Jellyfin, Emby, or Plex.",
      ],
      faqs: [
        ["Can Bakabase share the same NAS media folder as my existing Jellyfin server?", "Yes. Keep their app data volumes separate and mount the same media folders—Bakabase indexing never moves or modifies your original files unless you explicitly run and confirm an organization task."],
      ],
    },
  },

  "compare/eagle-billfish": {
    pageType: "compare",
    slug: "eagle-billfish",
    cn: {
      title: "Bakabase vs Eagle / Billfish · 开源留原处的本地影音与素材管理对比",
      description:
        "对比 Bakabase 与 Eagle、Billfish：开源（GNU GPL v3）、不复制大文件进封闭库、支持多硬盘与 NAS 跨设备检索、工程包预览与嵌套筛选。",
      badge: "选型对比",
      h1: "Bakabase vs Eagle / Billfish：开源留原处管理大体积视频、物料与素材",
      lead: "Eagle 与 Billfish 在设计灵感采集和视觉检索方面体验出色；当你的核心痛点是“几百 GB 视频/直拍/素材不能重复复制”“跨多块硬盘与 NAS 检索”或“开源可控”时，Bakabase 提供了不同的思路。",
      sections: [
        {
          heading: "核心机制与适用场景对照",
          table: {
            headers: ["对比维度", "Eagle / Billfish", "Bakabase（开源 GNU GPL v3）"],
            rows: [
              ["开源与数据可控", "闭源商业软件（Eagle 买断付费；Billfish 个人基础版免费但闭源）", "开源软件（GNU GPL v3），应用数据与媒体原文件分离"],
              ["文件存储机制", "默认复制导入封闭资源库，大体积 4K 视频易导致硬盘翻倍占用（Billfish 另提供索引模式）", "默认**原地索引、不复制不移动原文件**，原有目录树完全保留"],
              ["多硬盘与 NAS 协同", "以单机桌面资源库为主，多设备跨 NAS 协同与本机路径映射并非核心架构", "原生支持多硬盘归库、NAS Docker 部署、跨设备统一搜索及本机映射直读原文件"],
              ["多粒度与工程素材包", "以单个文件卡片为主，工程模板包常需拆散或右键进目录找预览", "支持按文件、按目录灵活收录；工程包可设 `^Preview\\.mp4$` 点击直达片头预览"],
              ["属性与筛选", "强在视觉瀑布流、颜色检索、浏览器一键收图与设计师工作流", "强在多维自定义字段、数值范围（片长/可用秒数/BPM）、作者/人物数据卡片与“全部满足 + 任一满足”嵌套筛选"],
              ["以图搜图 / 网页剪藏灵感", "成熟内置（颜色筛选、视觉相似检索、丰富浏览器采集扩展）", "不包含按颜色检索或以图搜图；更聚焦本地已存媒体与素材的结构化组织"],
            ],
          },
        },
        {
          heading: "如何做选择？",
          cards: [
            ["优先选 Eagle / Billfish", "你的核心需求是平面/UI 设计灵感收集、网页一键存图、按主色调/以图搜图浏览轻量图片素材。"],
            ["优先选 Bakabase", "你要管理几百 GB 到数 TB 的动画、4K 追星直拍、视频空镜、音效/配乐或工程模板包，看重**开源、绝不复制占双倍空间、支持多硬盘和 NAS、按复杂多维字段嵌套筛选**。"],
          ],
        },
      ],
      boundaries: [
        "Bakabase 不具备以图搜图、按画面颜色检索或自动识别人脸/画面语义能力；给 JPEG 评分不会回写 RAW/XMP。",
        "Bakabase 主应用采用 GNU GPL v3 开源协议；部分元数据来源或网盘下载能力依赖对应外部账号与服务。",
      ],
      faqs: [
        ["为什么整理 4K 直拍或剪辑视频素材时，“原地索引”很关键？", "视频单文件动辄数 GB，复制到封闭库不仅耗时耗双倍空间，还会打断原有硬盘目录与 NAS 共享路径；原地索引让你零拷贝建库，同时自由按多维标签筛选和跨合集复用。"],
      ],
    },
    en: {
      title: "Bakabase vs Eagle / Billfish · Open-Source In-Place Media & Asset Manager",
      description:
        "Compare Bakabase with Eagle and Billfish: open-source (GPL v3) in-place indexing across multiple drives and NAS, zero file duplication for large 4K videos, and project pack previews.",
      badge: "Comparison",
      h1: "Bakabase vs Eagle / Billfish: in-place organization for large video and multi-format libraries",
      lead: "Eagle and Billfish shine for visual design moodboards and web clipping. Bakabase takes an open-source, in-place indexing approach built for large video, audio, ACG, and multi-drive/NAS libraries.",
      sections: [
        {
          heading: "Side-by-side comparison",
          table: {
            headers: ["Dimension", "Eagle / Billfish", "Bakabase (Open Source · GPL v3)"],
            rows: [
              ["License & transparency", "Proprietary desktop apps (Eagle is paid; Billfish is closed-source)", "Open source (GNU GPL v3) with app metadata stored separately from media"],
              ["File storage model", "Typically copies assets into a managed vault (doubling space for large 4K videos unless index mode is used)", "Indexes files **in place** without copying or moving originals—your folder tree stays untouched"],
              ["Multiple drives & NAS", "Primarily single-machine desktop libraries", "Unifies multiple drives and NAS Docker servers with cross-device search and local path-mapped playback"],
              ["Mixed granularity & template packs", "File-centric cards", "Index by file or by folder; set `^Preview\\.mp4$` so clicking a project pack plays its preview immediately"],
              ["Filtering & structured metadata", "Strong visual grids, color filters, and browser web-clipper", "Strong custom properties, numeric ranges (duration, usable seconds, BPM), Data Cards, and nested AND/OR groups"],
              ["Color search & visual clipping", "Built-in strength for design inspiration", "Not included; Bakabase focuses on structured organization of local media and large archives"],
            ],
          },
        },
        {
          heading: "Which should you choose?",
          cards: [
            ["Choose Eagle / Billfish", "You primarily collect design inspiration from the web and rely on color search or visual moodboarding for lightweight images."],
            ["Choose Bakabase", "You manage large 4K fancams, footage clips, audio/SFX, project packs, or ACG libraries across drives and NAS and want open-source, zero-copy indexing with nested custom filters."],
          ],
        },
      ],
      boundaries: [
        "Bakabase does not offer color search, reverse image search, facial recognition, or NLE timeline sync.",
      ],
      faqs: [
        ["Why does in-place indexing matter for 4K videos and creator footage?", "Copying hundreds of gigabytes into a closed library wastes storage and breaks existing NAS or project folder paths. In-place indexing lets you search, tag, and group files across collections with zero duplication."],
      ],
    },
  },
};

module.exports = {
  SITE_ORIGIN,
  REPO,
  homeCopy,
  features,
  audienceCards,
  compareCards,
  stories,
  betaHighlights,
  homeFaqs,
  pages,
};
