const $ = (selector) => document.querySelector(selector);
const pageType = document.body.dataset.page || "home";
const logPage = pageType === "changelog";
const topicPage = ["use-case", "compare", "handbook"].includes(pageType);
const prerendered = document.body.dataset.prerendered === "true";
const home = document.body.dataset.root || (logPage ? "../" : "./");
const assets = home + "assets/";
const releaseAssets = location.protocol === "file:" ? "https://www.bakabase.com/assets/" : assets;
const images = home + "imgs/";
const repo = "https://github.com/anobaka/Bakabase";
let releaseList = [];
let current, beta, stable, mobileRelease;
function readEmbeddedMobile() {
  try {
    const raw = $("#site-mobile-data")?.textContent;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof validMobileDownload === "function" && validMobileDownload(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
const embeddedMobile = readEmbeddedMobile();
const locale =
  document.documentElement.lang === "en" ||
  location.pathname.includes("/en/") ||
  new URLSearchParams(location.search).get("lang") === "en"
    ? "en"
    : "cn";
const en = locale === "en";
const tr = (cn, english) => (en ? english : cn);
// Release copy is plain text, including when a contributor types HTML in a title.
const escapeText = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const text = (pair) => escapeText(tr(...pair));
const language = en ? "?lang=en" : "";
const entry = location.protocol === "file:" ? "index.html" : "";
const archive = prerendered
  ? (en ? home + "en/changelog/" : home + "changelog/") + entry
  : home + "changelog/" + entry + language;
const index = prerendered ? (en ? home + "en/" : home) + entry : home + entry + language;
const guideRoot = home + (en ? "en/" : "");
const manual =
  location.protocol === "file:"
    ? "https://github.com/anobaka/Bakabase.Docs/tree/main/" + locale
    : guideRoot + "guide/";
const dateOf = (release) =>
  new Date(release.date + "T12:00:00Z").toLocaleDateString(en ? "en-US" : "zh-CN", {
    month: "long",
    year: "numeric",
    day: "numeric",
    timeZone: "UTC",
  });
const channelOf = (release) =>
  release.channel === "mobile"
    ? tr("移动端", "Mobile")
    : release.channel === "beta"
      ? tr("测试版", "Beta")
      : tr("正式版", "Stable");
const versionLabel = (release) =>
  release.version.startsWith("mobile-") ? "Mobile " + release.version.slice("mobile-".length) : "v" + release.version;
const tagOf = (release) =>
  release.version.startsWith("mobile-") ? "mobile-v" + release.version.slice("mobile-".length) : "v" + release.version;
const formatMb = (bytes) => (bytes > 0 ? (bytes / (1024 * 1024)).toFixed(1) + " MB" : "");
function renderQrSvg(qr, label, px = 120) {
  if (typeof validQrData !== "function" || !validQrData(qr)) return "";
  return `<svg class="qr-svg" viewBox="0 0 ${qr.size} ${qr.size}" width="${px}" height="${px}" role="img" aria-label="${escapeText(label)}" shape-rendering="crispEdges"><rect width="${qr.size}" height="${qr.size}" fill="#fff"/><path d="${qr.path}" fill="#111"/></svg>`;
}
function renderMobileCard(mobile, { compact = false, className = "" } = {}) {
  if (!mobile || (!mobile.android && !mobile.ios)) return "";
  const apk = mobile.android;
  const sizeLabel = apk ? formatMb(apk.size) : "";
  const qr = apk?.qr
    ? `<div class="mobile-qr-frame">${renderQrSvg(
        apk.qr,
        tr(
          `扫码下载 Bakabase 移动端 ${mobile.version} Android 安装包`,
          `Scan to download Bakabase Mobile ${mobile.version} Android APK`,
        ),
        compact ? 112 : 128,
      )}</div>`
    : "";
  const cls = ["mobile-download-card", compact ? "compact" : "", className].filter(Boolean).join(" ");
  return `<section class="${cls}" aria-label="${tr("移动端下载", "Mobile downloads")}">
    ${qr}
    <div class="mobile-qr-body">
      <div class="mobile-qr-head">
        <strong>${icon("mobile", 16)}Bakabase Mobile</strong>
        <span class="pill mobile">v${escapeText(mobile.version)}</span>
        ${sizeLabel ? `<small>${escapeText(sizeLabel)}</small>` : ""}
      </div>
      <p>${tr(
        "手机浏览器扫码直下 Android 安装包（arm64-v8a，支持大陆 / 海外分流）；iOS 可通过 SideStore 源安装。",
        "Scan with your phone to download the signed Android APK (arm64-v8a), or install on iOS via SideStore.",
      )}</p>
      <div class="mobile-qr-links">
        ${apk ? `<a class="mobile-primary-link" data-download-option="mobile_android_apk" href="${escapeText(apk.cdnUrl)}" ${external}>${icon("download", 15)}${tr("Android APK（arm64）", "Android APK (arm64)")}</a>` : ""}
        ${apk ? `<a data-download-option="mobile_android_github" href="${escapeText(apk.githubUrl)}" ${external}>${tr("GitHub 镜像", "GitHub mirror")}${icon("jump", 13)}</a>` : ""}
        ${mobile.sidestoreSourceUrl ? `<a data-download-option="mobile_ios_sidestore" href="${escapeText(mobile.sidestoreSourceUrl)}" ${external}>${tr("iOS SideStore 源", "iOS SideStore")}${icon("jump", 13)}</a>` : ""}
        ${mobile.releaseUrl ? `<a data-download-option="mobile_release" href="${escapeText(mobile.releaseUrl)}" ${external}>${tr("全部架构", "All packages")}${icon("jump", 13)}</a>` : ""}
      </div>
    </div>
  </section>`;
}
const external = 'target="_blank" rel="noopener noreferrer"';
const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  right: "M9 6l6 6-6 6",
  left: "M15 6l-6 6 6 6",
  jump: "M6 18 18 6M6 6h12v12",
  close: "M6 6l12 12M18 6 6 18",
  more: "M3 6h18M3 12h18M3 18h18",
  down: "M6 9l6 6 6-6",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6",
  devices:
    "M11 16H4q-2 0-2-2V5q0-2 2-2h13q2 0 2 2V6M8 16v4m-3 0h6M15 9h6q1 0 1 1v10q0 1-1 1h-6q-1 0-1-1V10q0-1 1-1ZM18 18h.01",
  expand: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  frame: "M20 16V5q0-2-2-2H6Q4 3 4 5v14q0 2 2 2h12q2 0 2-2zM4 16l5-5 6 6 5-4M15 8h.1",
  globe: "M2 12h20M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 2c-5 5-5 15 0 20 5-5 5-15 0-20Z",
  folder: "M2 19V5q0-2 2-2h5l3 3h8q2 0 2 2v11q0 2-2 2H4q-2 0-2-2ZM2 10H22",
  video: "M2 6q0-2 2-2h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2ZM10 9l5 3-5 3z",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  link: "M9 15l6-6M7 11l-2 2a4.24 4.24 0 1 0 6 6l2-2m-2-10 2-2a4.24 4.24 0 0 1 6 6l-2 2",
  mobile: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm5 16h.01",
};
const brands = {
  github:
    "M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.25.8-.56v-2c-3.25.7-3.94-1.35-3.94-1.35-.54-1.36-1.31-1.72-1.31-1.72-1.06-.73.08-.72.08-.72 1.17.08 1.79 1.2 1.79 1.2 1.05 1.8 2.74 1.28 3.42.98.11-.76.41-1.28.74-1.57-2.6-.3-5.34-1.3-5.34-5.79 0-1.28.46-2.33 1.2-3.15-.11-.29-.51-1.48.12-3.11 0 0 .99-.32 3.22 1.2a11 11 0 0 1 5.85 0c2.24-1.52 3.22-1.2 3.22-1.2.64 1.63.24 2.82.12 3.11.75.82 1.2 1.87 1.2 3.15 0 4.5-2.74 5.49-5.35 5.78.42.36.8 1.08.8 2.17v3.02c0 .31.22.68.81.56A11.7 11.7 0 0 0 12 .6Z",
  windows: "M2 4 10.5 2.8V11H2zm9.6-1.4L22 1v10H11.6ZM2 12h8.5v8.2L2 19zm9.6 0H22v10l-10.4-1.6Z",
  mac: "M17.4 1c.1 1.1-.4 2.5-1.2 3.4-.8 1-2 1.6-3.2 1.5-.2-1.2.4-2.5 1.2-3.4A5 5 0 0 1 17.4 1ZM21 17c-.5 1.5-1.3 2.9-2.2 4-1 1.3-2 2.2-3.5 2.1-1.3 0-2-.9-3.5-.9s-2.3.9-3.5.9c-1.5.1-2.6-1.2-3.6-2.6-3-4.4-3.6-10-1.1-12.6a5.6 5.6 0 0 1 4.5-2.2c1.5 0 2.7.96 3.8.96 1 0 2.7-1.12 4.6-1.04a5.7 5.7 0 0 1 4.4 2.37c-4 2.4-3.3 7.4.1 9Z",
  docker:
    "M1 10h3V7h3v3h1V7h3v3h1V7h3v3h2V8h-2V5h-3v2h-1V4H8v2H4v4H1Zm0 1h15c1.7 0 2.8-.2 3.4-.8-.5-1.2-.3-2.8.3-3.7 1.7.9 2.1 2 2.2 3.1.9-.1 1.6.2 2.1.5-.3 1-1.7 2.1-3.6 2.2C18.7 17.8 15.2 20 9 20 4 20 1.5 17.3 1 11Z",
};
function icon(name, size = 18) {
  const fill = Boolean(brands[name]);
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${brands[name] || paths[name]}"/></svg>`;
}
const shapes = {
  down: "M9 1h2v10h2V9h2V7h2v4h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3V7h2v2h2v2h2zM1 15h2v3h14v-3h2v5H1z",
  sun: "M9 0h2v3H9zM9 17h2v3H9zM0 9h3v2H0zM17 9h3v2h-3zM2 2h2v1h1v2H3V4H2zM16 2h2v2h-1v1h-2V3h1zM2 16h1v-1h2v2H4v1H2zM15 15h2v1h1v2h-2v-1h-1zM7 5h6v2h2v6h-2v2H7v-2H5V7h2zm1 2v1H7v4h1v1h4v-1h1V8h-1V7z",
  moon: "M6 1h7v2h-3v2H8v5h2v2h2v1h5v-2h2v4h-2v2h-2v2H6v-2H3v-3H1V7h2V4h3zM15 3h2v2h2v1h-2v2h-2V6h-2V5h2z",
  next: "M5 3h4v2h2v2h2v2h2v2h-2v2h-2v2H9v2H5z",
  star: "M8 0h4v4h2v2h2v2h4v4h-4v2h-2v2h-2v4H8v-4H6v-2H4v-2H0V8h4V6h2V4h2z",
};
const px = (type, size = 18) =>
  `<svg class="px" aria-hidden="true" viewBox="0 0 20 20" width="${size}" height="${size}" fill="currentColor" fill-rule="evenodd"><path d="${shapes[type]}"/></svg>`;
const sprite = (key, size = 42) =>
  `<img class="sprite" src="${assets}pixel/${key}.svg" width="${size}" height="${size}" alt="">`;
const brand = `<a class="brand" href="${index}" aria-label="Bakabase"><img class="wordmark night" src="${assets}wordmark.svg?v=6" width="180" height="30" alt="Bakabase"><img class="wordmark day" src="${assets}wordmark-light.svg?v=6" width="180" height="30" alt="Bakabase"></a>`;
const download = `<button class="primary" data-download>${px("down", 18)}${tr("下载 Bakabase", "Download Bakabase")}</button>`;
const languageSwitch = new URL(prerendered ? $("[data-locale]").href : location.href);
if (!prerendered && en) languageSwitch.searchParams.delete("lang");
else if (!prerendered) languageSwitch.searchParams.set("lang", "en");
document.documentElement.lang = en ? "en" : "zh-CN";
const root = document.documentElement;
function setTheme(mode, remember = false) {
  const isLight = mode === "light";
  root.dataset.theme = mode;
  const b = $("[data-theme-toggle]");
  const title = isLight ? tr("切换到夜晚", "Switch to night") : tr("切换到白天", "Switch to day");
  b.hidden = false;
  b.setAttribute("aria-label", title);
  b.title = title;
  b.innerHTML = px(isLight ? "moon" : "sun", 20);
  if (remember) {
    try {
      localStorage.setItem("bb.021a.theme", mode);
    } catch {}
    const here = new URL(location.href);
    if (here.searchParams.has("theme")) {
      here.searchParams.set("theme", mode);
      try {
        history.replaceState(null, "", here.href);
      } catch {}
    }
  }
  if (languageSwitch.searchParams.has("theme")) languageSwitch.searchParams.set("theme", mode);
  $("[data-locale]").href = languageSwitch.href;
}
function shell() {
  $("header").innerHTML = `<div class="wrap bar">${brand}
  <nav id="nav" aria-label="${tr("网站导航", "Main navigation")}">
    <a href="${index}" ${!logPage ? 'aria-current="page"' : ""}>${tr("首页", "Home")}</a>
    <a href="${index}#features">${tr("功能一览", "Features")}</a>
    <a href="${index}#stories">${tr("使用场景", "Use cases")}</a>
    <a href="${archive}" ${logPage ? 'aria-current="page"' : ""}>${tr("更新日志", "Changelog")}</a>
    <a href="${manual}" ${external}>${tr("使用文档", "Docs")}${icon("jump", 14)}</a>
  </nav>
  <div class="tools">
    <button data-theme-toggle></button>
    <a data-locale aria-label="${tr("Switch to English", "切换到中文")}" href="${languageSwitch.href}">${icon("globe", 17)}${tr("EN", "中文")}</a>
    <a class="gh" aria-label="GitHub" href="${repo}" ${external}>${icon("github", 21)}</a>
    <button data-download class="nav-download" aria-label="${tr("下载", "Get the app")}">${px("down", 15)}<span>${tr("下载", "Get the app")}</span></button>
    <button class="mobile" aria-label="${tr("导航菜单", "Menu")}" aria-expanded="false" aria-controls="nav">${icon("more", 24)}</button>
  </div></div>`;
  $("footer").innerHTML = `<div class="wrap footer">${brand}
  <div><a href="${manual}" ${external}>${tr("使用文档", "Docs")}</a>
  <a href="${repo}/issues" ${external}>${tr("反馈问题", "Report an issue")}</a>
  <a href="${repo}" ${external}>${icon("github", 18)} GitHub ${icon("jump", 14)}</a></div>
  <a class="top" aria-label="${tr("回到顶部", "Back to top")}" href="#header">${icon("down", 17)}</a>
  </div>`;
}
function bindShell() {
  languageSwitch.hash = location.hash;
  setTheme(root.dataset.theme === "light" ? "light" : "dark");
  $("[data-theme-toggle]").onclick = () => setTheme(root.dataset.theme === "light" ? "dark" : "light", true);
  $("footer .top").onclick = (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };
}

const features = [
  [
    "layers",
    ["元数据与属性", "Metadata & Fields"],
    ["补全作品资料，自己定来源优先级", "Enrich metadata and control every source"],
    [
      "从 Bangumi、TMDB、DLsite 等支持的来源获取封面、标签与简介，也可添加自定义属性。2.5 测试版还支持按全局或单部作品排定来源优先级与空值回退。",
      "Fetch covers, tags, and descriptions from sources like Bangumi, TMDB, and DLsite alongside your own custom fields. In 2.5 Beta, set source priorities and empty-value fallback per library or per title.",
    ],
    "v25/priority.png",
    ["2.4 支持增强 · 2.5 Beta 优先级界面", "2.4 Enhancers · 2.5 Beta Priority UI"],
  ],
  [
    "search",
    ["嵌套组合筛选", "Nested Filters"],
    ["按作者、字幕、状态或可用秒数精准筛", "Filter by creator, subtitles, status, or duration"],
    [
      "用“全部满足 / 任一满足”嵌套条件组，在动画、漫画、音声、游戏或视频镜头里快速找回目标。2.5 测试版支持给常用搜索标签页配色并拖拽排序。",
      "Combine nested AND/OR condition groups across anime, manga, audio, games, or video footage. In 2.5 Beta, color-code and reorder your saved search tabs.",
    ],
    "v25/resource-tabs-color-filter-cn.png",
    ["2.4 支持组合筛选 · 2.5 Beta 彩色标签页", "2.4 Filters · 2.5 Beta Colored Tabs"],
  ],
  [
    "video",
    ["详情与播放列表", "Details & Playlists"],
    ["每部作品都有资料页，片单随时排好队", "A tailored page for every title and playlist"],
    [
      "把封面、简介、评分、自定义字段和媒体库归属收在一页；内置浏览器与外部播放器按后缀分工打开。2.5 测试版新增三套宽屏预设、窄屏适配与双栏播放列表管理。",
      "Keep cover art, ratings, custom fields, and library memberships in one place, opening files in the built-in viewer or your local apps. 2.5 Beta adds three desktop presets, responsive mobile layout, and a dual-pane playlist manager.",
    ],
    "v25/resource-detail-hero-cn.png",
    ["2.4 核心能力 · 2.5 Beta 预设布局", "2.4 Core · 2.5 Beta Layout Presets"],
  ],
  [
    "devices",
    ["多硬盘与 NAS", "Drives & NAS"],
    ["文件放在不同设备，也能一起找、本地播", "Search across drives and NAS, play locally"],
    [
      "把电脑与 NAS Docker 配对，在同一列表统一搜索多处收藏。配置本机路径映射后，可用电脑上的播放器直接打开 NAS 原文件与同目录外挂字幕，原件留在原处。",
      "Pair your desktop with a NAS Docker server to search libraries together. Map network paths so your local player opens NAS originals with companion subtitles while files stay where they are.",
    ],
    tr("v24/multi-device-map-cn.jpg", "v24/multi-device-map-en.jpg"),
    ["2.4 正式版", "2.4 Stable"],
  ],
];

function showFeature(i) {
  const [key, label, title, desc, img, badge] = features[i];
  const pillClass = i < 3 ? "beta" : "stable";
  document.querySelectorAll("[data-tab]").forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
  $("#feature-view").innerHTML = `<div class="feature-copy">
    <div class="mini">${px("next", 13)}${text(label)}${badge ? `<span class="pill ${pillClass}">${text(badge)}</span>` : ""}</div>
    <h3>${text(title)}</h3><p>${text(desc)}</p>
    <button class="text-link" data-zoom="${images + img}" data-caption="${text(label)}">${icon("expand", 16)}${tr("查看大图", "View screenshot")}</button></div>
    <button class="frame frame-${key}" data-zoom="${images + img}" data-caption="${text(label)}" aria-label="${tr("放大", "Enlarge ") + text(label)}"><span class="clip"><img loading="lazy" decoding="async" src="${images + img}" alt="${text(title)}"></span></button>`;
}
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
      [
        "只勾选确认无误的分组，保留原文件名。",
        "Choose the confirmed groups and keep the original filenames.",
      ],
    ],
    gallery: [["resource-folder-naming.png", "分季预览", "Season preview"]],
  },
];

function showStory(selectedStory) {
  const story = stories[selectedStory];
  document
    .querySelectorAll("[data-story]")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(i === selectedStory)));
  $("#case-study").innerHTML = `<div class="study-copy">
    <div class="topicnum">${px("next", 13)}${text(story.label)}</div>
    <h3>${text(story.title)}</h3><p>${text(story.intro)}</p>
    <ol>${story.steps.map((step) => `<li>${text(step)}</li>`).join("")}</ol>
    <a href="${archive}#2.4.0" class="text-link">${tr("查看 2.4.0 更新说明", "Read the 2.4.0 notes")} ${icon("arrow", 16)}</a>
    </div><div class="gallery"></div>`;
  renderGallery(story.gallery, "v24");
}

// Only file names that passed validGallery reach this function from the manifest.
// Bind buttons to this gallery's array, not a path from the URL or the DOM.
function renderGallery(shots, directory) {
  const gallery = $(".gallery");
  const choices = shots
    .map((row, i) => `<button data-page-shot="${i}" aria-pressed="${i === 0}">${text(row.slice(1))}</button>`)
    .join("");
  gallery.innerHTML = `<div class="gallery-meta">
   <div class="shots" role="group" aria-label="${tr("功能截图", "Screenshots")}">${choices}</div>
   <button class="see" data-zoom>${icon("expand", 14)}${tr("查看大图", "Enlarge")}</button></div>
   <div class="gallery-stage" aria-live="polite"></div>`;
  const buttons = document.querySelectorAll("[data-page-shot]");
  const expand = $(".gallery .see");
  function display(i) {
    const [file, cnName, enName] = shots[i];
    const src = images + directory + "/" + file;
    buttons.forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
    $(".gallery-stage").innerHTML = photo(src, escapeText(tr(cnName, enName)));
    expand.dataset.zoom = src;
    expand.dataset.caption = tr(cnName, enName);
  }
  buttons.forEach((b, i) => (b.onclick = () => display(i)));
  display(0);
}

const captions = [
  ["补全资料，选择来源", "Covers and source priority"],
  ["按标签、语言、片长查找", "Tags, languages and runtime"],
  ["看详情，排片单", "Metadata and watchlists"],
  ["跨设备搜索与播放", "Search and play across devices"],
];
function homepage() {
  document.title = tr("Bakabase · 个人媒体库", "Bakabase · Personal media library");
  $("main").innerHTML = `<section class="hero">
 <div class="scene">
  <div class="stars" aria-hidden="true">${[
    [49, 12, 10],
    [36, 38, 7],
    [6, 16, 6],
    [42, 63, 5],
    [89, 23, 6],
    [85, 13, 8],
    [93, 52, 5],
    [31, 13, 4],
  ]
    .map(([x, y, w], i) => `<i style="--x:${x}%;--y:${y}%;--w:${w}px;--d:${i * -0.7}s"></i>`)
    .join("")}</div>
     <a class="lil-baka" href="${home}${en ? "en/" : ""}guide/walkthrough/#library" aria-label="${tr("小 Baka 带你收录第一个目录", "Import your first folder with Lil’ Baka")}">
       <img src="${home}assets/pixel/lil-baka.svg" alt="" width="52" height="52">
       <span aria-hidden="true">${tr("跟我收录第一个目录", "Import your first folder")} ${icon("arrow", 14)}</span>
     </a>
 </div>
 <div class="wrap intro"><div class="hero-copy">
   <a class="news" href="${archive}">${tr("查看最近更新", "Latest release")}${icon("right", 15)}</a>
   <h1>${tr("收藏再多，", "Your collection,")}<br><em>${tr("一搜就找到。", "one search away.")}</em></h1>
   <p>${tr("把电脑和 NAS 上的电影、漫画、音乐和游戏，<br class=wide-break>收进同一个媒体库。文件留在原处。", "Bring movies, comics, music and games from your PC and NAS into one searchable library. Your files stay where they are.")}</p>
   <div class="actions">${download}<a class="secondary" href="#features">${tr("探索功能", "Explore features")}${icon("down", 17)}</a></div>
   <div class="platforms">${["windows", "mac", "docker", "mobile"].map((p, i) => `<span>${icon(p, i === 2 ? 21 : 16)}${["Windows", "macOS", "Docker", "Android · iOS"][i]}</span>`).join("")}</div>
 </div></div>
 </section>
 <section id="features" aria-label="${tr("功能一览", "Features")}">
   <div class="dock"><div class="wrap feature-tabs" role="group" aria-label="${tr("选择功能", "Choose a feature")}">
   ${features.map(([key, label], i) => `<button data-tab="${i}" aria-controls="feature-view">${sprite(key, 40)}<span><b>${text(label)}</b><small>${text(captions[i])}</small></span></button>`).join("")}
   </div></div>
   <div id="feature-view" class="wrap" aria-live="polite"></div>
 </section>
 <section id="stories" class="stories">
  <div class="wrap">
  <div class="section-title"><h2>${tr("从追更到归档", "From new issues to neatly filed seasons")}</h2>
   <div class="story-tabs" role="group" aria-label="${tr("选择场景", "Use cases")}">
    ${stories.map((s) => `<button data-story="${s.id}" aria-controls="case-study">${sprite(s.id, 24)}${text(s.label)}</button>`).join("")}
   </div></div>
   <div id="case-study" aria-live="polite"></div></div>
 </section>
 <section class="wrap latest">
   <div class="section-title"><h2>${tr("最近更新", "Recent updates")}</h2><a class="text-link" href="${archive}">${tr("全部更新日志", "All releases")}${icon("arrow", 18)}</a></div>
   <div id="recent"></div>
 </section>`;
  showFeature(0);
  showStory(0);
}
function bindHome() {
  document.querySelectorAll("[data-story]").forEach((b, i) => (b.onclick = () => showStory(i)));
  document.querySelectorAll("[data-tab]").forEach(
    (b, i) =>
      (b.onclick = () => {
        showFeature(i);
        if ($("#feature-view").getBoundingClientRect().top > window.innerHeight * 0.45) {
          $("#features").scrollIntoView({
            block: "start",
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          });
        }
      }),
  );
  for (const group of [".feature-tabs", ".story-tabs"]) {
    const tabs = [...document.querySelectorAll(group + " button")];
    tabs.forEach((button, i) =>
      button.addEventListener("keydown", (event) => {
        const shift = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        if (!shift) return;
        event.preventDefault();
        const target = tabs[(i + shift + tabs.length) % tabs.length];
        target.focus({ preventScroll: true });
        target.click();
      }),
    );
  }
  const sections = [$(".hero"), $("#features"), $("#stories")],
    links = [...document.querySelectorAll("#nav a")].slice(0, 3);
  function highlight() {
    let current = 0;
    for (const [i, section] of sections.entries())
      if (section.getBoundingClientRect().top < window.innerHeight * 0.31) current = i;
    links.forEach((link, i) =>
      i === current ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current"),
    );
  }
  if (typeof window.requestAnimationFrame === "function") {
    window.addEventListener("scroll", highlight, { passive: true });
    highlight();
  }
}
function recentReleases() {
  $(".news").href = archive + "#" + current.version;
  $(".news").innerHTML =
    `<span>${px("star", 12)} ${escapeText(versionLabel(current))}</span><strong>${text(current.announcement || current.short)}</strong>${icon("right", 15)}`;
  const extra = releaseList.find((item) => item !== stable && item !== beta);
  const releases = releaseList.filter((r) => r === stable || r === beta || r === extra);
  $("#recent").innerHTML = releases
    .map(
      (r) =>
        `<a href="${archive}#${r.version}" class="release-row"><span class="pill ${r.channel}">${channelOf(r)}</span><span class="num">${escapeText(versionLabel(r))}</span><b>${text(r.title)}</b><time>${dateOf(r)}</time>${icon("arrow", 18)}</a>`,
    )
    .join("");
}

// A release link can be opened directly or selected from the archive.
let filter = "all";
let selected;
let initialNote;
function visibleVersions() {
  return releaseList.filter((r) => filter === "all" || filter === r.channel);
}
function matchingVersions(query) {
  const q = query.trim().toLowerCase();
  const list = visibleVersions().filter(
    (r) => ("v" + r.version).includes(q) || versionLabel(r).toLowerCase().includes(q),
  );
  const normalized = q.replace(/^mobile-v?/, "mobile-").replace(/^v/, "");
  const exact = list.findIndex((r) => r.version === normalized);
  if (exact > 0) list.unshift(...list.splice(exact, 1));
  return list;
}
function changelog() {
  // Retain the latest article that shipped with the page, even when the URL
  // points to a different release. No second fetch on opening the latest note.
  initialNote = $(".publication[data-note]");
  const hasMobile = Boolean(mobileRelease);
  $("main").innerHTML = `<div class="wrap journal">
   <aside><h1>${tr("更新日志", "Changelog")}</h1>
    <div class="switch" aria-label="${tr("版本筛选", "Release channel")}" role="group">
     ${["all", "stable", "beta", "mobile"].map((c, i) => `<button data-filter="${c}" ${(c === "beta" && !beta) || (c === "mobile" && !hasMobile) ? "disabled" : ""}>${tr(["全部", "正式版", "测试版", "移动端"][i], ["All", "Stable", "Beta", "Mobile"][i])}</button>`).join("")}
    </div>
    <input class="version-search" type="search" aria-label="${tr("搜索版本号", "Search versions")}" placeholder="${tr("搜索版本号", "Search versions")}" aria-controls="versions">
    <div class="versions" id="versions"></div>
    <a class="archive-link" href="${repo}/releases" ${external}>${tr("在 GitHub 查看", "View on GitHub")}${icon("jump", 15)}</a>
   </aside>
   <article></article>
  </div>`;
  const search = $(".version-search");
  search.oninput = () => renderList(search.value);
  search.onkeydown = (event) => {
    if (event.key !== "Enter" || event.isComposing) return;
    const [first] = matchingVersions(search.value);
    if (first) {
      search.blur();
      location.hash = first.version;
    }
  };
  document.querySelectorAll("[data-filter]").forEach(
    (b) =>
      (b.onclick = () => {
        if (filter === b.dataset.filter) return;
        search.value = "";
        filter = b.dataset.filter;
        if (!visibleVersions().includes(selected)) location.hash = visibleVersions()[0].version;
        else {
          renderList();
          $(".page-turn").outerHTML = pageTurn();
        }
      }),
  );
  selectRelease();
}
function selectRelease() {
  $(".version-search").value = "";
  const rawHash = location.hash.slice(1);
  const targetVersion = rawHash.startsWith("mobile-v")
    ? "mobile-" + rawHash.slice("mobile-v".length)
    : rawHash.replace(/^v/, "");
  selected = releaseList.find((r) => r.version === targetVersion) || current;
  if (!visibleVersions().includes(selected)) filter = "all";
  renderList();
  renderArticle();
  window.bakabaseStats?.release(selected.version);
  window.scrollTo(0, 0);
}
function renderList(query = "") {
  document
    .querySelectorAll("[data-filter]")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
  const rows = matchingVersions(query);
  $(".versions").innerHTML = rows
    .map(
      (r) => `<a href="#${r.version}" ${r === selected ? 'aria-current="page"' : ""}>
   <div><span class="dot ${r.channel}"></span>${escapeText(r.channel === "mobile" ? versionLabel(r) : r.version)}</div><small>${text(r.short)}</small></a>`,
    )
    .join("") || `<p role="status">${tr("没有匹配的版本", "No matching version")}</p>`;
  const active = $(".versions [aria-current]");
  const rail = $(".versions");
  if (query.trim()) {
    rail.scrollLeft = rail.scrollTop = 0;
    return;
  }
  if (active && rail.scrollWidth > rail.clientWidth) rail.scrollLeft = active.offsetLeft;
  if (active && rail.scrollHeight > rail.clientHeight)
    rail.scrollTop = Math.max(0, active.offsetTop - (rail.clientHeight - active.offsetHeight) / 2);
}

function collectionResult(group) {
  const mode = group ? "folder" : "file";
  const label = group ? tr("按文件夹收录", "By folder") : tr("按文件收录", "By file");
  const names = group
    ? [tr("春日画册", "Spring album")]
    : [tr("封面.png", "Cover.png"), tr("内页.png", "Page.png")];
  const result = $(".result");
  result.innerHTML = `<div class="output ${mode}">${names.map((name, n) => `<div class="tile"><div class="print art-${n}"></div><span>${name}</span></div>`).join("")}</div>
   <div class="outcome"><b>${group ? tr("1 条资源", "1 item") : tr("2 条资源", "2 items")}</b>
   <p>${group ? tr("整本画册只显示一次，打开就能翻看两张图。", "Open one album to browse both pages.") : tr("封面和内页分别出现在列表里，可以单独搜索。", "Find the cover and the inside page separately.")}</p></div>`;
  const shot = $(".demo [data-zoom]");
  shot.dataset.zoom = assets + "by-" + mode + ".png";
  shot.dataset.caption = label;
  document
    .querySelectorAll("[data-mode]")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
}

const demos = {
  changelog: () =>
    `<div class="demo">${photo(assets + "changelog.png", tr("应用内更新说明", "In-app release notes"))}</div>`,
  collection: () => `<div class="demo book-demo">
    <div class="demo-top"><div role="group" class="switch" aria-label="${tr("收录方式", "Collection mode")}">
      <button data-mode="file">${tr("按文件收录", "By file")}</button>
      <button data-mode="folder">${tr("按文件夹收录", "By folder")}</button>
    </div>
    <button data-zoom class="see">${icon("expand", 15)}${tr("查看实图", "App screenshot")}</button></div>
    <div class="diagram">
     <div class="tree"><b>${icon("folder", 19)}${tr("春日画册", "Spring album")}</b>
       <span>${icon("frame", 16)}${tr("封面.png", "Cover.png")}</span><span>${icon("frame", 16)}${tr("内页.png", "Page.png")}</span></div>
     <span class="arrow">${icon("arrow", 21)}</span>
     <div class="result" aria-live="polite"></div></div>
    </div>`,
  copy: () =>
    `<div class="demo duplicate">${[2025, 2026]
      .map(
        (year, i) => `${i ? icon("arrow", 22) : ""}<div>
   <span>${i ? tr("目标目录", "Destination") : tr("来源目录", "Source")}</span>
   <h3>${icon("folder")}${year} / ${tr("画册", "Albums")}</h3>
   <p>${tr("春季", "Spring")} <b>${tr("资源", "Item")}</b> <b>${tr("作者", "Artist")}</b></p>
   <p>${tr("秋季", "Autumn")} <b>${tr("资源", "Item")}</b> <b>${tr("作者", "Artist")}</b></p>
  </div>`,
      )
      .join(
        "",
      )}<small>${tr("只复制规则，文件不会被复制或移动。", "Only rules are copied. Your files stay in place.")}</small></div>`,
  marks:
    () => `<div class="demo marks">${photo(assets + "mark-preview.png", tr("目录和待添加的标记", "Preview of new marks"))}
    <div><b>${tr("角上的 + 代表待新增", "A plus marks a new rule")}</b><p>${tr("同一个目录可以同时添加资源、属性和媒体库标记。", "One folder can receive item, property and library marks at the same time.")}</p>
    <button class="text-link" data-zoom="${assets}file-groups.png" data-caption="${tr("预置分组", "File groups")}">${icon("expand", 15)}${tr("查看预置分组", "See file groups")}</button></div></div>`,
  devices:
    () => `<div class="demo map">${photo(images + "v24/multi-device-map-" + locale + ".jpg", tr("多设备互联示意图", "Device connections"))}
   <div class="other-images"><button class="see" data-zoom="${images}v24/download-center.webp">${tr("下载中心", "Download center")}${icon("expand", 14)}</button><button class="see" data-zoom="${images}v24/resource-folder-naming.png">${tr("分季预览", "Season preview")}${icon("expand", 14)}</button></div></div>`,
};
function photo(path, label) {
  return `<button class="photo" data-zoom="${path}" data-caption="${label}"><img loading="lazy" decoding="async" src="${path}" alt="${label}"><span>${icon("expand", 16)}</span></button>`;
}
function pageTurn() {
  const list = visibleVersions(),
    pos = list.indexOf(selected);
  return `<div class="page-turn">${[pos - 1, pos + 1].map((n, i) => (list[n] ? `<a href="#${list[n].version}">${icon(i ? "right" : "left", 15)}${list[n].version}</a>` : "<span></span>")).join("")}</div>`;
}
// The publisher sanitizes GitHub Markdown. Check the resulting fragment in
// an inert template before allowing network content into the live document.
function noteFragment(html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const tags = new Set("p h3 h4 h5 h6 ul ol li table tr th td thead tbody em strong s pre code blockquote a br hr details summary".split(" "));
  for (const node of template.content.querySelectorAll("*")) {
    const tag = node.localName;
    if (node.namespaceURI !== "http://www.w3.org/1999/xhtml" || !tags.has(tag))
      throw new Error("Unexpected release markup");
    const href = node.getAttribute("href");
    const start = node.getAttribute("start");
    for (const attribute of node.getAttributeNames()) node.removeAttribute(attribute);
    if (tag === "a") {
      if (!validNoteLink(href)) throw new Error("Unexpected release link");
      node.href = href;
      node.target = "_blank";
      node.rel = "noopener noreferrer";
    }
    if (tag === "ol" && /^\d+$/.test(start)) node.start = Number(start);
  }
  return template.content;
}

async function loadNote(container, hash) {
  if (initialNote?.dataset.note === hash) {
    container.replaceWith(initialNote);
    return;
  }
  container.innerHTML = `<p role="status">${tr("正在加载更新说明…", "Loading release notes…")}</p>`;
  try {
    const response = await fetch(releaseAssets + "notes/" + hash + ".json", {
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
    if (!response.ok) throw new Error("Note unavailable");
    const bytes = await response.arrayBuffer();
    if (window.crypto?.subtle) {
      const digest = new Uint8Array(await window.crypto.subtle.digest("SHA-256", bytes));
      if (Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("") !== hash)
        throw new Error("Unexpected note revision");
    }
    const { html, markdown } = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof html !== "string" || typeof markdown !== "string") throw new Error("Invalid note");
    // Switching versions replaces the article. A slow response can only
    // update the original mount, never the one that replaced it.
    if (!container.isConnected) return;
    const fragment = noteFragment(html);
    container.innerHTML = `<div class="release-markdown"></div>
      <details class="release-source"><summary>${tr("查看 Markdown 原文", "View Markdown source")}</summary><pre></pre></details>`;
    container.querySelector(".release-markdown").append(fragment);
    container.querySelector(".release-source pre").textContent = markdown;
  } catch {
    if (!container.isConnected) return;
    container.innerHTML = `<p role="alert">${tr("更新说明加载失败。你也可以在 GitHub 查看完整说明。", "The notes could not load. You can also read them on GitHub.")}</p>
      <button type="button" class="text-link">${tr("重新加载", "Retry")}</button>`;
    container.querySelector("button").onclick = () => loadNote(container, hash);
  }
}

function releaseBody(r) {
  if (r.markdown) return '<div class="publication"></div>';
  if (r.markdown === null) return "";
  return `<h3 class="notes-title">${tr("本版改动", "Changes in this release")}</h3>
    <ul class="changes">${r.changes
      .map(
        ([issue, title, titleEn, body, bodyEn]) => `<li>
      <h4>${escapeText(tr(title, titleEn))}<a href="${repo}/issues/${issue}" ${external}>#${issue}</a></h4>
      <p>${escapeText(tr(body, bodyEn))}</p></li>`,
      )
      .join("")}</ul>`;
}

function renderArticle() {
  const r = selected;
  const displayVer = r.channel === "mobile" ? versionLabel(r) : r.version;
  document.title = tr(...r.title) + " · " + displayVer + " · Bakabase";

  $("article").innerHTML =
    `<div class="meta"><span class="pill ${r.channel}">${channelOf(r)}</span><strong>${escapeText(displayVer)}</strong><time datetime="${r.date}">${dateOf(r)}</time></div>
    <h2>${text(r.title)}</h2>
    <p class="lead">${text(r.intro)}</p>
    ${r.mobile ? renderMobileCard(r.mobile, { className: "release-mobile-qr" }) : ""}
    ${r.gallery ? '<div class="gallery"></div>' : Object.hasOwn(demos, r.demo) ? demos[r.demo]() : ""}
    ${releaseBody(r)}
    <details class="backup"><summary>${icon("shield", 17)}${tr("升级前，请先备份应用数据", "Back up your app data before upgrading")}${icon("down", 16)}</summary>
     <p>${tr("在设置中找到应用数据目录，退出 Bakabase 或停止容器，把整个目录备份到另一处。保存在目录外的媒体原件请单独备份。Docker 升级时沿用原来的数据卷和媒体挂载路径。", "Locate the app data folder in Settings. Quit Bakabase or stop the container, then back up that entire folder. Back up media stored elsewhere separately. Keep your data volume and media mounts when updating Docker.")}</p>
    </details>
    <div class="article-actions">
     <a class="primary" data-download-option="release_page" href="${repo}/releases/tag/${tagOf(r)}" ${external}>${icon("github")}${tr("完整说明与下载", "Full notes and downloads")}${icon("jump", 15)}</a>
     <button data-copy class="secondary">${icon("link", 16)}${tr("复制链接", "Copy link")}</button>
    </div>
    ${pageTurn()}`;
  if (r.markdown) loadNote($("article .publication"), r.markdown);
  else if (r.gallery) renderGallery(r.gallery, "v25");
  else if (r.demo === "collection") {
    collectionResult(false);
    document
      .querySelectorAll("[data-mode]")
      .forEach((b) => (b.onclick = () => collectionResult(b.dataset.mode === "folder")));
  }
  $("[data-copy]").onclick = async (e) => {
    const button = e.currentTarget,
      link = new URL(location.href);
    link.hash = r.version;
    try {
      await navigator.clipboard.writeText(link.href);
      button.textContent = tr("已复制", "Copied");
      setTimeout(() => (button.innerHTML = icon("link", 16) + tr("复制链接", "Copy link")), 1800);
    } catch {
      window.prompt(tr("复制版本地址", "Copy release link"), link.href);
    }
  };
}

function openDialog(title, body, kind = "") {
  const box = prerendered ? $("#site-dialog") : $("dialog");
  box.className = kind;
  box.innerHTML = `<div class="dialog-head"><h2 id="dialog-title"></h2>
    <button data-close aria-label="${tr("关闭", "Close")}">${icon("close", 22)}</button></div>${body}`;
  $("#dialog-title").textContent = title;
  box.showModal();
  box.onclick = (e) => {
    const r = box.getBoundingClientRect();
    if (
      e.target.closest("[data-close]") ||
      (e.target === box &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))
    )
      box.close();
  };
}
function downloads() {
  if (!stable) {
    openDialog(tr("下载 Bakabase", "Download Bakabase"), releaseLinks());
    return;
  }
  const { version } = stable;
  // The CDN routes these versioned archives to the matching GitHub asset outside mainland China.
  const archiveFile = (platform, file) =>
    `https://cdn-public.anobaka.com/app/bakabase/archives/${version}/${platform}/Bakabase-${version}-${platform}-${file}`;
  const platforms = [
    [
      "windows",
      "Windows x64",
      tr("安装版", "Installer"),
      archiveFile("win-x64", "Setup.exe"),
      "windows_installer",
    ],
    [
      "windows",
      "Windows x64",
      tr("免安装 ZIP", "Portable ZIP"),
      archiveFile("win-x64", "Portable.zip"),
      "windows_portable",
    ],
    ["mac", "macOS", "Apple silicon", archiveFile("osx-arm64", "Setup.pkg"), "mac_apple"],
    ["mac", "macOS", "Intel", archiveFile("osx-x64", "Setup.pkg"), "mac_intel"],
    [
      "docker",
      "Docker / NAS",
      tr("安装指南", "Setup guide"),
      guideRoot + "guide/docker/",
      "docker_guide",
    ],
  ];
  const firstGuide = guideRoot + "best-practices/movies/";
  const mobile = embeddedMobile || mobileRelease?.mobile || null;
  const mobileBlock = mobile ? renderMobileCard(mobile, { compact: true, className: "dialog-mobile-qr" }) : "";
  openDialog(
    tr("下载 Bakabase", "Download Bakabase"),
    `<p>${channelOf(stable)} · ${stable.version} · ${tr(
      mobile ? "开源 GNU GPL v3 · 桌面、NAS 与移动端" : "开源 GNU GPL v3 · 移动端入口见发行说明",
      mobile ? "Open Source GPL v3 · Desktop, NAS & Mobile" : "Open Source GPL v3 · Mobile links in release notes",
    )}</p>
  <div class="downloads">${platforms.map(([key, name, type, url, option]) => `<a data-download-option="${option}" href="${url}" ${external}>${icon(key, 20)}<span>${name}</span><small>${type}</small>${icon(key === "docker" ? "jump" : "download", 17)}</a>`).join("")}</div>
  ${mobileBlock}
  <div class="dialog-foot"><a data-download-option="first_library_guide" href="${firstGuide}" ${external}>${tr("首次建库指南", "First library guide")}${icon("jump", 15)}</a>
  <a href="${guideRoot}guide/upgrade/" ${external}>${tr("升级说明", "Upgrade notes")}${icon("jump", 15)}</a>
  ${beta ? `<a data-download-option="beta" href="${repo}/releases/tag/v${beta.version}" ${external}>${tr("获取测试版", "Get the beta")}${icon("jump", 15)}</a>` : ""}</div>`,
  );
}
function menu(open) {
  $("header").classList.toggle("open", open);
  $(".mobile").setAttribute("aria-expanded", String(open));
  $(".mobile").innerHTML = icon(open ? "close" : "more", 23);
}
function releaseLinks() {
  return `<div class="downloads">
    <a data-download-option="stable" href="${repo}/releases/latest" ${external}>${tr("下载正式版", "Download the stable release")}${icon("download")}</a>
    <a data-download-option="all_releases" href="${repo}/releases" ${external}>${tr("在 GitHub 查看所有版本", "All releases on GitHub")}${icon("jump")}</a>
  </div>`;
}

async function loadReleases() {
  try {
    // Only the changelog needs the full timeline. A static checkout without
    // generated catalogs still has a small, reviewed archive to preview.
    const options = { cache: "no-cache", signal: AbortSignal.timeout(10000) };
    let response = await fetch(releaseAssets + (logPage ? "catalog.json" : "latest.json"), options);
    if (response.status === 404) response = await fetch(releaseAssets + "releases.json", options);
    if (!response.ok) throw new Error("Release notes unavailable");
    releaseList = (await response.json()).filter(validCatalogEntry);
    current = releaseList[0];
    beta = releaseList.find((r) => r.channel === "beta");
    stable = releaseList.find((r) => r.channel === "stable");
    mobileRelease = releaseList.find((r) => r.channel === "mobile");
    if (!stable) throw new Error("Missing stable release");
  } catch {
    if (!topicPage && !prerendered) {
      $(logPage ? "main" : "#recent").innerHTML = `<section class="wrap latest">
        <p>${tr("暂时无法加载更新日志。", "Release notes are temporarily unavailable.")}</p>
        ${releaseLinks()}
      </section>`;
    }
    return;
  }
  if (logPage) changelog();
  else if (!topicPage) recentReleases();
}

function hydrateHome() {
  document
    .querySelectorAll("[data-mode]")
    .forEach((b) => (b.onclick = () => collectionResult(b.dataset.mode === "folder")));
  if (stories[0]?.gallery?.length && document.querySelectorAll("[data-page-shot]").length) {
    renderGallery(stories[0].gallery, "v24");
  }
}

if (!prerendered) shell();
bindShell();
window.bakabaseStats?.start();
if (logPage) {
  if (!prerendered) {
    $("main").innerHTML =
      `<p role="status" class="wrap latest">${tr("正在加载更新日志…", "Loading release notes…")}</p>`;
  }
} else if (!topicPage) {
  if (prerendered) hydrateHome();
  else homepage();
  bindHome();
  if (["#features", "#stories", "#audiences", "#faq", "#beta", "#how-it-works"].includes(location.hash)) {
    const target = $(location.hash);
    requestAnimationFrame(() => target?.scrollIntoView({ block: "start", behavior: "instant" }));
  }
}
function updateHash() {
  languageSwitch.hash = location.hash;
  $("[data-locale]").href = languageSwitch.href;
  if (logPage && selected) selectRelease();
}
window.addEventListener("hashchange", updateHash);
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b?.classList.contains("mobile")) return menu(!$("header").classList.contains("open"));
  if ($("header").classList.contains("open")) menu(false);
  if (!b) return;
  if (b.hasAttribute("data-download")) downloads();
  if (b.dataset.zoom) {
    openDialog(
      b.dataset.caption || b.textContent,
      `<div class="zoom-body"><img src="${b.dataset.zoom}" alt="" class="${b.dataset.zoom.includes("by-") ? "wide-example" : ""}"></div>`,
      "viewer",
    );
    if (pageType === "handbook") {
      const view = $("#site-dialog .zoom-body");
      const toggle = document.createElement("button");
      const fit = tr("适应窗口", "Fit");
      const original = tr("原图大小", "Actual size");
      view.tabIndex = 0;
      view.querySelector("img").alt = b.querySelector("img")?.alt || "";
      toggle.type = "button";
      toggle.className = "kb-actual-size";
      toggle.textContent = original;
      toggle.onclick = () => {
        const full = view.classList.toggle("kb-actual");
        toggle.textContent = full ? fit : original;
        view.scrollTo(0, 0);
      };
      $("#site-dialog [data-close]").before(toggle);
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("header").classList.contains("open")) {
    menu(false);
    $(".mobile").focus();
  }
});
loadReleases();
