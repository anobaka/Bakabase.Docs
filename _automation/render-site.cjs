// Static pre-renderer for www.bakabase.com (zero dependencies).
// Generates complete crawlable HTML for zh-CN & en home, changelog, use-case, and comparison pages,
// plus robots.txt and sitemap.xml with hreflang alternates.

const fs = require("node:fs");
const path = require("node:path");
const {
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
} = require("./content.cjs");

const handbook = require("./handbook/index.cjs");
const { loadFallbackMobile } = require("./mobile.cjs");
const { renderQrSvg } = require("./qr.cjs");
const CSS_VERSION = "10";
const ASSET_VERSION = "6";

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

const external = 'target="_blank" rel="noopener noreferrer"';
const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

// Format inline `code` and **bold** spans safely from trusted editorial text.
function formatInline(value) {
  let out = escapeText(value);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return out;
}

function icon(name, size = 18) {
  const fill = Boolean(brands[name]);
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${brands[name] || paths[name]}"/></svg>`;
}

function safeJsonLd(data) {
  return JSON.stringify(data).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
}

function dateOf(release, en) {
  return new Date(release.date + "T12:00:00Z").toLocaleDateString(en ? "en-US" : "zh-CN", {
    month: "long",
    year: "numeric",
    day: "numeric",
    timeZone: "UTC",
  });
}

function channelOf(release, en) {
  if (release.channel === "mobile") return en ? "Mobile" : "移动端";
  return release.channel === "beta" ? (en ? "Beta" : "测试版") : en ? "Stable" : "正式版";
}

function versionLabel(release) {
  return release.version.startsWith("mobile-") ? "Mobile " + release.version.slice("mobile-".length) : "v" + release.version;
}

function tagOf(release) {
  return release.version.startsWith("mobile-")
    ? "mobile-v" + release.version.slice("mobile-".length)
    : "v" + release.version;
}

function formatMb(bytes) {
  return bytes > 0 ? (bytes / (1024 * 1024)).toFixed(1) + " MB" : "";
}

function renderMobileCard(mobile, en, { compact = false, className = "" } = {}) {
  if (!mobile || (!mobile.android && !mobile.ios)) return "";
  const tr = (cn, english) => (en ? english : cn);
  const apk = mobile.android;
  const sizeLabel = apk ? formatMb(apk.size) : "";
  const qr = apk?.qr
    ? `<div class="mobile-qr-frame">${renderQrSvg(apk.qr, {
        label: tr(
          `扫码下载 Bakabase 移动端 ${mobile.version} Android 安装包`,
          `Scan to download Bakabase Mobile ${mobile.version} Android APK`,
        ),
        px: compact ? 112 : 128,
      })}</div>`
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

const shapes = {
  down: "M9 1h2v10h2V9h2V7h2v4h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3V7h2v2h2v2h2zM1 15h2v3h14v-3h2v5H1z",
  sun: "M9 0h2v3H9zM9 17h2v3H9zM0 9h3v2H0zM17 9h3v2h-3zM2 2h2v1h1v2H3V4H2zM16 2h2v2h-1v1h-2V3h1zM2 16h1v-1h2v2H4v1H2zM15 15h2v1h1v2h-2v-1h-1zM7 5h6v2h2v6h-2v2H7v-2H5V7h2zm1 2v1H7v4h1v1h4v-1h1V8h-1V7z",
  moon: "M6 1h7v2h-3v2H8v5h2v2h2v1h5v-2h2v4h-2v2h-2v2H6v-2H3v-3H1V7h2V4h3zM15 3h2v2h2v1h-2v2h-2V6h-2V5h2z",
  next: "M5 3h4v2h2v2h2v2h2v2h-2v2h-2v2H9v2H5z",
  star: "M8 0h4v4h2v2h2v2h4v4h-4v2h-2v2h-2v4H8v-4H6v-2H4v-2H0V8h4V6h2V4h2z",
};
const px = (type, size = 18) =>
  `<svg class="px" aria-hidden="true" viewBox="0 0 20 20" width="${size}" height="${size}" fill="currentColor" fill-rule="evenodd"><path d="${shapes[type]}"/></svg>`;

function renderBrand(root, homeHref) {
  return `<a class="brand" href="${homeHref}" aria-label="Bakabase">
    <img class="wordmark night" src="${root}assets/wordmark.svg?v=${ASSET_VERSION}" width="180" height="30" alt="Bakabase">
    <img class="wordmark day" src="${root}assets/wordmark-light.svg?v=${ASSET_VERSION}" width="180" height="30" alt="Bakabase">
  </a>`;
}

function sprite(root, key, size) {
  return `<img class="sprite" src="${root}assets/pixel/${key}.svg" width="${size}" height="${size}" alt="">`;
}

function renderHeader({ lang, root, pageType, switchHref }) {
  const en = lang === "en";
  const tr = (cn, english) => (en ? english : cn);
  const homeHref = en ? root + "en/" : root;
  const changelogHref = en ? root + "en/changelog/" : root + "changelog/";
  const manualHref = homeHref + "guide/";
  const brand = renderBrand(root, homeHref);
  return `<header id="header"><div class="wrap bar">${brand}
    <nav id="nav" aria-label="${tr("网站导航", "Main navigation")}">
      <a href="${homeHref}" ${pageType === "home" ? 'aria-current="page"' : ""}>${tr("首页", "Home")}</a>
      <a href="${homeHref}#features">${tr("功能一览", "Features")}</a>
      <a href="${homeHref}#audiences" ${pageType === "use-case" || pageType === "compare" ? 'aria-current="page"' : ""}>${tr("使用场景", "Use cases")}</a>
      <a href="${changelogHref}" ${pageType === "changelog" ? 'aria-current="page"' : ""}>${tr("更新日志", "Changelog")}</a>
      <a href="${manualHref}" ${pageType === "handbook" ? 'aria-current="page"' : ""}>${tr("使用指南", "Guides")}</a>
    </nav>
    <div class="tools">
      <button data-theme-toggle aria-label="${tr("切换到白天", "Switch to day")}" hidden>${px("sun", 20)}</button>
      <a data-locale aria-label="${tr("Switch to English", "切换到中文")}" href="${switchHref}">${icon("globe", 17)}${tr("EN", "中文")}</a>
      <a class="gh" aria-label="GitHub" href="${REPO}" ${external}>${icon("github", 21)}</a>
      <button data-download class="nav-download" aria-label="${tr("下载", "Get the app")}">${px("down", 15)}<span>${tr("下载", "Get the app")}</span></button>
      <button class="mobile" aria-label="${tr("导航菜单", "Menu")}" aria-expanded="false" aria-controls="nav">${icon("more", 23)}</button>
    </div></div></header>`;
}

function renderFooter({ lang, root }) {
  const en = lang === "en";
  const tr = (cn, english) => (en ? english : cn);
  const homeHref = en ? root + "en/" : root;
  const manualHref = homeHref + "guide/";
  const acgHref = (en ? root + "en/" : root) + "use-cases/acg/";
  const creatorHref = (en ? root + "en/" : root) + "use-cases/creator-assets/";
  const fanHref = (en ? root + "en/" : root) + "use-cases/fan-archive/";
  const brand = renderBrand(root, homeHref);
  return `<footer><div class="wrap footer">${brand}
   <div>
     <a href="${acgHref}">${tr("ACG 方案", "ACG")}</a>
     <a href="${creatorHref}">${tr("自媒体素材", "Creators")}</a>
     <a href="${fanHref}">${tr("粉丝圈归档", "Fans")}</a>
     <a href="${REPO}" ${external}>GitHub (GPL v3)</a>
     <a href="${manualHref}">${tr("使用指南", "Guides")}</a>
     <a href="${homeHref}best-practices/">${tr("最佳实践", "Best practices")}</a>
     <a href="${root}docs/#/${lang}/" ${external}>${tr("旧版手册", "Legacy manual")}</a>
     <a href="${REPO}/issues" ${external}>${tr("反馈问题", "Report an issue")}</a>
   </div><a class="top" href="#header" aria-label="${tr("回到顶部", "Back to top")}">${icon("down", 16)}</a></div></footer>`;
}

function renderDocument({
  lang,
  root,
  pageType,
  slug,
  title,
  description,
  canonicalPath,
  cnPath,
  enPath,
  switchHref,
  jsonLd,
  headExtra = "",
  mainHtml,
  mobile = null,
}) {
  const en = lang === "en";
  const htmlLang = en ? "en" : "zh-CN";
  const siteVersion = pageType === "home" ? `${CSS_VERSION}.1` : CSS_VERSION;
  const canonicalUrl = SITE_ORIGIN + canonicalPath;
  const cnUrl = SITE_ORIGIN + cnPath;
  const enUrl = SITE_ORIGIN + enPath;
  const ogImage = SITE_ORIGIN + "/assets/night.png";
  const slugAttr = slug ? ` data-slug="${escapeText(slug)}"` : "";
  return `<!doctype html>
<html lang="${htmlLang}" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${escapeText(description)}" />
    <title>${escapeText(title)}</title>
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="zh-CN" href="${cnUrl}" />
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="x-default" href="${cnUrl}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Bakabase" />
    <meta property="og:title" content="${escapeText(title)}" />
    <meta property="og:description" content="${escapeText(description)}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:image" content="${ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeText(title)}" />
    <meta name="twitter:description" content="${escapeText(description)}" />
    <meta name="twitter:image" content="${ogImage}" />
    <script>
      // Resolve the theme before CSS chooses the hero artwork, including in storage-restricted browsers.
      (() => {
        const theme = new URLSearchParams(location.search).get("theme");
        if (theme === "dark" || theme === "light") {
          document.documentElement.dataset.theme = theme;
          try { localStorage.setItem("bb.021a.theme", theme); } catch {}
        } else {
          try {
            if (localStorage.getItem("bb.021a.theme") === "light") document.documentElement.dataset.theme = "light";
          } catch {}
        }
      })();
    </script>
    <link rel="icon" href="${root}assets/stack.svg?v=${ASSET_VERSION}" />
    <link rel="stylesheet" href="${root}assets/site.css?v=${siteVersion}" />
    <link rel="stylesheet" href="${root}assets/${pageType === "changelog" ? "journal" : "guide"}.css?v=${CSS_VERSION}" />
    <link rel="stylesheet" href="${root}assets/analytics.css?v=${CSS_VERSION}" />
    ${headExtra ? headExtra + "\n    " : ""}<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>
    <script defer src="${root}assets/release-schema.js?v=${CSS_VERSION}"></script>
    <script defer src="${root}assets/analytics.js?v=${CSS_VERSION}"></script>
    <script defer src="${root}assets/site.js?v=${siteVersion}"></script>
  </head>
  <body data-page="${escapeText(pageType)}" data-root="${escapeText(root)}" data-prerendered="true"${slugAttr}>
    ${renderHeader({ lang, root, pageType, switchHref })}
    <main>${mainHtml}</main>
    ${renderFooter({ lang, root })}
    <dialog id="site-dialog" aria-labelledby="dialog-title"></dialog>${
      mobile ? `\n    <script type="application/json" id="site-mobile-data">${safeJsonLd(mobile)}</script>` : ""
    }
  </body>
</html>
`;
}

function buildHomeJsonLd(lang, stableVersion) {
  const en = lang === "en";
  const copy = homeCopy[lang];
  const pageUrl = SITE_ORIGIN + (en ? "/en/" : "/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "Bakabase",
        url: pageUrl,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Windows x64, macOS (Apple Silicon, Intel), Linux (Docker), Android, iOS",
        softwareVersion: stableVersion,
        license: "https://www.gnu.org/licenses/gpl-3.0.html",
        isAccessibleForFree: true,
        inLanguage: en ? "en" : "zh-CN",
        description: copy.description,
        downloadUrl: REPO + "/releases/latest",
        codeRepository: REPO,
        featureList: en
          ? [
              "Index anime, manga, artwork, audio works, ebooks, and games by title, season, volume, or file while keeping originals in place",
              "Custom properties, creator Data Cards, and nested AND/OR filters",
              "Metadata enrichment from Bangumi, TMDB, and DLsite",
              "Health score checks, collection gap memos, and anime season folder previews",
              "Local multi-version game management and synced Steam library backlog",
              "Footage, photo, SFX, BPM/mood music, and previewable project pack organization",
              "Multi-drive and NAS Docker unified search with local path-mapped playback",
            ]
          : [
              "按作品、季、卷或单文件灵活建库，原文件留在原处",
              "自定义属性、作者/人物数据卡片与嵌套组合筛选",
              "支持从 Bangumi、TMDB、DLsite 等来源补全元数据",
              "资源健康度检查、收集备忘录缺期追踪与动画分季预览整理",
              "支持本地多版本游戏与 Steam 游戏库同步、筛选与启动",
              "支持视频镜头、摄影、音效、配乐与工程预览包分类及跨项目复用",
              "多硬盘与 NAS Docker 统一搜索及本机路径映射原文件播放",
            ],
      },
      {
        "@type": "FAQPage",
        mainEntity: homeFaqs.map((item) => ({
          "@type": "Question",
          name: item.q[en ? 1 : 0],
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a[en ? 1 : 0],
          },
        })),
      },
    ],
  };
}

function renderHomePage(lang, releases, mobile = null) {
  const en = lang === "en";
  const idx = en ? 1 : 0;
  const root = en ? "../" : "./";
  const copy = homeCopy[lang];
  const tr = (cn, english) => (en ? english : cn);
  const changelogHref = en ? root + "en/changelog/" : root + "changelog/";
  const pageBase = en ? root + "en/" : root;
  const current = releases[0];
  const stable = releases.find((r) => r.channel === "stable") || current;
  const beta = releases.find((r) => r.channel === "beta");
  const firstFeature = features[0];
  const firstStory = stories[0];
  const firstShot = firstStory.gallery[0];

  const extra = releases.find((row) => row !== beta && row !== stable);
  const recentRows = releases
    .filter((row) => row === beta || row === stable || row === extra)
    .map(
      (r) =>
        `<a href="${changelogHref}#${r.version}" class="release-row"><span class="pill ${r.channel}">${channelOf(r, en)}</span><span class="num">${escapeText(versionLabel(r))}</span><b>${escapeText(r.title[idx])}</b><time datetime="${r.date}">${dateOf(r, en)}</time>${icon("arrow", 20)}</a>`,
    )
    .join("");

  const mainHtml = `<section class="hero">
   <div class="scene">
  <div class="stars" role="img" aria-label="${escapeText(copy.artAlt)}">${[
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
     <a class="lil-baka" href="${pageBase}guide/walkthrough/#library" aria-label="${tr("小 Baka 带你收录第一个目录", "Import your first folder with Lil’ Baka")}">
       <img src="${root}assets/pixel/lil-baka.svg" alt="" width="52" height="52">
       <span aria-hidden="true">${tr("跟我收录第一个目录", "Import your first folder")} ${icon("arrow", 14)}</span>
     </a>
 </div>
 <div class="wrap intro">
    <div class="hero-copy">
      <a class="news" href="${changelogHref}#${current.version}">
        <span>${px("star", 12)} ${escapeText(versionLabel(current))}</span><strong>${escapeText((current.announcement || current.short)[idx])}</strong>${icon("right", 15)}
      </a>
      <h1>${escapeText(copy.h1Top)}<br><em>${escapeText(copy.h1Em)}</em></h1>
      <p>${copy.heroLines.map(escapeText).join('<br class="wide-break">')}</p>
      <div class="actions">
        <button class="primary" data-download>${px("down")}${escapeText(copy.ctaPrimary)}</button>
        <a class="secondary" href="#features">${escapeText(copy.ctaSecondary)}${icon("down", 16)}</a>
      </div>
      <div class="platforms">${copy.platforms.map(([k, label]) => `<span title="${escapeText(label)}">${icon(k, k === "docker" ? 21 : 16)}${{ windows: "Windows", mac: "macOS", docker: "Docker", mobile: "Android · iOS" }[k]}</span>`).join("")}</div>
    </div>
   </div></section>

   <section id="features" aria-label="${escapeText(copy.featuresTitle)}">
     <div class="dock">
       <div class="wrap feature-tabs" role="group" aria-label="${tr("选择功能", "Choose a feature")}">
         ${features.map((f, i) => `<button data-tab="${i}" aria-controls="feature-view" aria-pressed="${i === 0}">${sprite(root, f.key, 40)}<span><b>${escapeText(f.label[idx])}</b><small>${escapeText(f.caption[idx])}</small></span></button>`).join("")}
       </div>
     </div>
     <div id="feature-view" class="wrap" aria-live="polite">
       <div class="feature-copy">
         <div class="mini">${px("next", 13)}${escapeText(firstFeature.label[idx])}<span class="pill beta">${escapeText(firstFeature.badge[idx])}</span></div>
         <h3>${escapeText(firstFeature.title[idx])}</h3>
         <p>${escapeText(firstFeature.desc[idx])}</p>
         <button class="text-link" data-zoom="${root}imgs/${firstFeature.img[idx]}" data-caption="${escapeText(firstFeature.label[idx])}">${icon("expand", 16)}${tr("查看大图", "View screenshot")}</button>
       </div>
       <button class="frame frame-${firstFeature.key}" data-zoom="${root}imgs/${firstFeature.img[idx]}" data-caption="${escapeText(firstFeature.label[idx])}" aria-label="${tr("放大", "Enlarge ") + escapeText(firstFeature.label[idx])}"><span class="clip"><img loading="lazy" decoding="async" src="${root}imgs/${firstFeature.img[idx]}" alt="${escapeText(firstFeature.title[idx])}"></span></button>
     </div>
     <div class="sr-only">
       ${features
         .slice(1)
         .map((f) => `<h3>${escapeText(f.title[idx])}</h3><p>${escapeText(f.desc[idx])}</p>`)
         .join("")}
     </div>
   </section>

   <section id="stories" class="stories"><div class="wrap">
     <div class="section-title"><h2>${escapeText(copy.storiesTitle)}</h2>
       <div role="group" aria-label="${tr("选择场景", "Use cases")}" class="story-tabs">
        ${stories.map((s, i) => `<button data-story="${s.id}" aria-controls="case-study" aria-pressed="${i === 0}">${sprite(root, s.id, 24)}${escapeText(s.label[idx])}</button>`).join("")}
       </div>
     </div>
     <div id="case-study" aria-live="polite">
       <div class="study-copy">
         <div class="topicnum">${px("next", 13)}${escapeText(firstStory.label[idx])}</div>
         <h3>${escapeText(firstStory.title[idx])}</h3>
         <p>${escapeText(firstStory.intro[idx])}</p>
         <ol>${firstStory.steps.map((step) => `<li>${escapeText(step[idx])}</li>`).join("")}</ol>
         <a href="${changelogHref}#2.4.0" class="text-link">${tr("查看 2.4.0 更新说明", "Read the 2.4.0 notes")} ${icon("arrow", 16)}</a>
       </div>
       <div class="gallery">
         <div class="gallery-meta">
           <div class="shots" role="group" aria-label="${tr("功能截图", "Screenshots")}">
             ${firstStory.gallery.map((row, i) => `<button data-page-shot="${i}" aria-pressed="${i === 0}">${escapeText(row[idx + 1])}</button>`).join("")}
           </div>
           <button class="see" data-zoom="${root}imgs/v24/${firstShot[0]}" data-caption="${escapeText(firstShot[idx + 1])}">${icon("expand", 14)}${tr("查看大图", "Enlarge")}</button>
         </div>
         <div class="gallery-stage" aria-live="polite">
           <button class="photo" data-zoom="${root}imgs/v24/${firstShot[0]}" data-caption="${escapeText(firstShot[idx + 1])}"><img loading="lazy" decoding="async" src="${root}imgs/v24/${firstShot[0]}" alt="${escapeText(firstShot[idx + 1])}"><span>${icon("expand", 16)}</span></button>
         </div>
       </div>
     </div>
     <div class="sr-only">
       ${stories
         .slice(1)
         .map((s) => `<h3>${escapeText(s.title[idx])}</h3><p>${escapeText(s.intro[idx])}</p>`)
         .join("")}
     </div>
   </div></section>

   <section id="how-it-works" class="wrap how-section">
     <div class="section-head">
       <h2>${escapeText(copy.howTitle)}</h2>
       <p>${escapeText(copy.howLead)}</p>
     </div>
     <div class="demo book-demo">
       <div class="demo-top">
         <div role="group" class="switch" aria-label="${tr("收录方式", "Collection mode")}">
           <button data-mode="file" aria-pressed="true">${tr("按文件收录", "By file")}</button>
           <button data-mode="folder" aria-pressed="false">${tr("按文件夹收录", "By folder")}</button>
         </div>
         <button data-zoom="${root}assets/by-file.png" data-caption="${tr("按文件收录", "By file")}" class="see">${icon("expand", 15)}${tr("查看实图", "App screenshot")}</button>
       </div>
       <div class="diagram">
         <div class="tree">
           <b>${icon("folder", 19)}${tr("春日画册", "Spring album")}</b>
           <span>${icon("frame", 16)}${tr("封面.png", "Cover.png")}</span>
           <span>${icon("frame", 16)}${tr("内页.png", "Page.png")}</span>
         </div>
         <span class="arrow">${icon("arrow", 21)}</span>
         <div class="result" aria-live="polite">
           <div class="output file">
             <div class="tile"><div class="print art-0"></div><span>${tr("封面.png", "Cover.png")}</span></div>
             <div class="tile"><div class="print art-1"></div><span>${tr("内页.png", "Page.png")}</span></div>
           </div>
           <div class="outcome">
             <b>${tr("2 条资源", "2 items")}</b>
             <p>${tr("封面和内页分别出现在列表里，可以单独搜索。切换“按文件夹收录”则整本画册只显示 1 条资源。", "Find the cover and the inside page separately. Switch to By folder to browse the whole album as 1 item.")}</p>
           </div>
         </div>
       </div>
       <p class="demo-caption">${escapeText(copy.howNote)}</p>
     </div>
   </section>

   <div class="wrap handbook-entry">
     <a class="text-link" href="${pageBase}guide/walkthrough/#library">${tr("跟着实图收录第一个目录", "Walk through your first import")} ${icon("arrow", 16)}</a>
     <a class="text-link" href="${pageBase}best-practices/">${tr("查看收藏管理最佳实践", "Explore best practices")} ${icon("arrow", 16)}</a>
   </div>
   <section id="audiences" class="wrap audiences">
     <div class="section-head">
       <h2>${escapeText(copy.audiencesTitle)}</h2>
       <p>${escapeText(copy.lead)}</p>
       <p>${escapeText(copy.audiencesLead)}</p>
     </div>
     <div class="audience-grid">
       ${audienceCards
         .map(
           (card, i) => `<article class="audience-card${i === 0 ? " featured" : ""}">
         <span class="pill ${i === 0 ? "stable" : "beta"}">${escapeText(card.tag[idx])}</span>
         <h3>${escapeText(card.title[idx])}</h3>
         <p>${escapeText(card.summary[idx])}</p>
         <a class="text-link" href="${pageBase}use-cases/${card.slug}/">${escapeText(card.cta[idx])} ${icon("arrow", 15)}</a>
       </article>`,
         )
         .join("")}
     </div>
     <div class="compare-strip">
       <div>
         <h3>${escapeText(copy.compareHeading)}</h3>
         <p>${escapeText(copy.compareLead)}</p>
       </div>
       <div class="compare-links">
         ${compareCards
           .map(
             (c) => `<a class="compare-card" href="${pageBase}compare/${c.slug}/">
           <b>${escapeText(c.title[idx])}</b>
           <span>${escapeText(c.desc[idx])}</span>
         </a>`,
           )
           .join("")}
       </div>
     </div>
   </section>

   <section id="beta" class="wrap beta-band">
     <div class="section-head">
       <h2>${escapeText(copy.betaTitle)}</h2>
       <p>${escapeText(copy.betaLead)}</p>
     </div>
     <div class="beta-grid">
       ${betaHighlights
         .map(
           (item) => `<a class="beta-card" href="${changelogHref}#${item.version}">
         <span class="pill beta">${escapeText(item.version)}</span>
         <h3>${escapeText(item.title[idx])}</h3>
         <p>${escapeText(item.desc[idx])}</p>
       </a>`,
         )
         .join("")}
     </div>
   </section>

   <section id="faq" class="wrap faq">
     <div class="section-head">
       <h2>${escapeText(copy.faqTitle)}</h2>
     </div>
     <div class="faq-list">
       ${homeFaqs
         .map(
           (item, i) => `<details class="faq-item"${i < 2 ? " open" : ""}>
         <summary>${escapeText(item.q[idx])}${icon("down", 16)}</summary>
         <p>${escapeText(item.a[idx])}</p>
       </details>`,
         )
         .join("")}
     </div>
   </section>

   <section class="wrap latest">
    <div class="section-title"><h2>${escapeText(copy.recentTitle)}</h2>
     <a href="${changelogHref}" class="text-link">${escapeText(copy.viewChangelog)}${icon("arrow")}</a>
    </div>
    <div id="recent">${recentRows}</div>
   </section>`;

  // Preserve Docsify bookmarks and legacy ?lang=en links on root index.html.
  const headExtra = !en
    ? `<script>
      if (/^#\\/(cn|en)(?:\\/|$)/.test(location.hash)) {
        location.replace("docs/" + location.search + location.hash);
      } else if (location.protocol !== "file:" && new URLSearchParams(location.search).get("lang") === "en") {
        location.replace("en/" + location.hash);
      }
    </script>`
    : "";

  return renderDocument({
    lang,
    root,
    pageType: "home",
    title: copy.title,
    description: copy.description,
    canonicalPath: en ? "/en/" : "/",
    cnPath: "/",
    enPath: "/en/",
    switchHref: en ? root : root + "en/",
    jsonLd: buildHomeJsonLd(lang, stable.version),
    headExtra,
    mainHtml,
    mobile,
  });
}

function renderChangelogPage(lang, releases, latestNote, mobile = null) {
  const en = lang === "en";
  const idx = en ? 1 : 0;
  const root = en ? "../../" : "../";
  const tr = (cn, english) => (en ? english : cn);
  const latest = releases[0];
  const beta = releases.find((r) => r.channel === "beta");
  const hasMobile = releases.some((r) => r.channel === "mobile");
  const title = tr("更新日志 · Bakabase", "Changelog · Bakabase");
  const description = tr(
    "查看 Bakabase 每个正式版和测试版的更新说明、功能图解与下载链接。",
    "Find release notes, illustrated highlights and downloads for every stable and beta release of Bakabase.",
  );

  const versionLinks = releases
    .map(
      (r, i) =>
        `<a href="#${r.version}" ${i === 0 ? 'aria-current="page"' : ""}><div><span class="dot ${r.channel}"></span>${escapeText(r.channel === "mobile" ? versionLabel(r) : r.version)}</div><small>${escapeText(r.short[idx])}</small></a>`,
    )
    .join("");

  const changeItems = latest.changes
    .map(
      ([issue, tCn, tEn, bCn, bEn]) =>
        `<li><h4>${escapeText(en ? tEn : tCn)}<a href="${REPO}/issues/${issue}" ${external}>#${issue}</a></h4><p>${escapeText(en ? bEn : bCn)}</p></li>`,
    )
    .join("");

  // latestNote.html is a sanitized fragment generated from the release body.
  // The source remains literal, including HTML and Markdown examples.
  const notes = latestNote
    ? `<div class="publication" data-note="${latest.markdown}">
       <div class="release-markdown">${latestNote.html}</div>
       <details class="release-source"><summary>${tr("查看 Markdown 原文", "View Markdown source")}</summary><pre>${escapeText(latestNote.markdown)}</pre></details>
     </div>`
    : changeItems
      ? `<h3 class="notes-title">${tr("本版改动", "Changes in this release")}</h3>
         <ul class="changes">${changeItems}</ul>`
      : "";

  const mainHtml = `<div class="wrap journal">
   <aside><h1>${tr("更新日志", "Changelog")}</h1>
    <div class="switch" aria-label="${tr("版本筛选", "Release channel")}" role="group">
     <button data-filter="all" aria-pressed="true">${tr("全部", "All")}</button>
     <button data-filter="stable" aria-pressed="false">${tr("正式版", "Stable")}</button>
     <button data-filter="beta" aria-pressed="false"${!beta ? " disabled" : ""}>${tr("测试版", "Beta")}</button>
     <button data-filter="mobile" aria-pressed="false"${!hasMobile ? " disabled" : ""}>${tr("移动端", "Mobile")}</button>
    </div>
    <div class="versions">${versionLinks}</div>
    <a class="archive-link" href="${REPO}/releases" ${external}>${tr("所有历史版本", "All releases")}${icon("jump", 15)}</a>
   </aside>
   <article>
     <div class="meta"><span class="pill ${latest.channel}">${channelOf(latest, en)}</span><strong>${escapeText(latest.channel === "mobile" ? versionLabel(latest) : latest.version)}</strong><time datetime="${latest.date}">${dateOf(latest, en)}</time></div>
     <h2>${escapeText(latest.title[idx])}</h2>
     <p class="lead">${escapeText(latest.intro[idx])}</p>
     ${latest.mobile ? renderMobileCard(latest.mobile, en, { className: "release-mobile-qr" }) : ""}
     ${notes}
     <div class="article-actions">
      <a class="primary" data-download-option="release_page" href="${REPO}/releases/tag/${tagOf(latest)}" ${external}>${icon("github")}${tr("完整说明与下载", "Full notes and downloads")}${icon("jump", 15)}</a>
     </div>
   </article>
  </div>`;

  const headExtra = !en
    ? `<script>
      if (location.protocol !== "file:" && new URLSearchParams(location.search).get("lang") === "en") {
        location.replace("../en/changelog/" + location.hash);
      }
    </script>`
    : "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: SITE_ORIGIN + (en ? "/en/changelog/" : "/changelog/"),
    inLanguage: en ? "en" : "zh-CN",
  };

  return renderDocument({
    lang,
    root,
    pageType: "changelog",
    title,
    description,
    canonicalPath: en ? "/en/changelog/" : "/changelog/",
    cnPath: "/changelog/",
    enPath: "/en/changelog/",
    switchHref: en ? root + "changelog/" : root + "en/changelog/",
    jsonLd,
    headExtra,
    mainHtml,
    mobile,
  });
}

function renderTopicPage(key, lang, mobile = null) {
  const def = pages[key];
  const en = lang === "en";
  const copy = def[lang];
  const tr = (cn, english) => (en ? english : cn);
  const root = en ? "../../../" : "../../";
  const homeHref = en ? root + "en/" : root;
  const cnPath = "/" + key + "/";
  const enPath = "/en/" + key + "/";
  const canonicalPath = en ? enPath : cnPath;
  const switchHref = en ? root + key + "/" : root + "en/" + key + "/";

  const sectionsHtml = copy.sections
    .map((sec) => {
      let body = "";
      if (sec.lead) body += `<p class="section-lead">${formatInline(sec.lead)}</p>`;
      if (sec.table) {
        body += `<div class="table-wrap"><table class="fact-table"><thead><tr>${sec.table.headers
          .map((h) => `<th>${escapeText(h)}</th>`)
          .join("")}</tr></thead><tbody>${sec.table.rows
          .map((row) => `<tr>${row.map((cell) => `<td>${formatInline(cell)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`;
      }
      if (sec.cards) {
        body += `<div class="fact-grid">${sec.cards
          .map(([h, p]) => `<div class="fact-card"><h3>${escapeText(h)}</h3><p>${formatInline(p)}</p></div>`)
          .join("")}</div>`;
      }
      if (sec.shots) {
        body += `<div class="shot-grid">${sec.shots
          .map(
            ([src, caption]) =>
              `<button class="photo" data-zoom="${root}${src}" data-caption="${escapeText(caption)}"><img loading="lazy" decoding="async" src="${root}${src}" alt="${escapeText(caption)}"><span>${icon("expand", 16)}</span></button>`,
          )
          .join("")}</div>`;
      }
      return `<section class="prose-section"><h2>${escapeText(sec.heading)}</h2>${body}</section>`;
    })
    .join("");

  const heroMedia = copy.heroImg
    ? `<button class="photo topic-hero-img" data-zoom="${root}${copy.heroImg}" data-caption="${escapeText(copy.heroImgAlt)}"><img loading="lazy" decoding="async" src="${root}${copy.heroImg}" alt="${escapeText(copy.heroImgAlt)}"><span>${icon("expand", 16)}</span></button>`
    : "";

  const boundariesHtml = `<section class="boundary-box">
    <h2>${tr("使用前需要注意", "Good to know before you start")}</h2>
    <ul>${copy.boundaries.map((b) => `<li>${formatInline(b)}</li>`).join("")}</ul>
  </section>`;

  const faqHtml = copy.faqs?.length
    ? `<section class="prose-section">
        <h2>${tr("相关常见问题", "Related FAQ")}</h2>
        <div class="faq-list">${copy.faqs
          .map(
            ([q, a]) =>
              `<details class="faq-item" open><summary>${escapeText(q)}${icon("down", 16)}</summary><p>${formatInline(a)}</p></details>`,
          )
          .join("")}</div>
      </section>`
    : "";

  const ctaHtml = `<section class="cta-band">
    <div>
      <h2>${tr("准备好试着建第一个库了吗？", "Ready to index your first folder?")}</h2>
      <p>${tr("开源（GNU GPL v3），原文件留在原处。先挑一个小目录试收录，确认满意再扩展到整个硬盘或 NAS。", "Open source (GNU GPL v3) with files kept in place. Test on a small folder first, then scale up to drives or NAS.")}</p>
    </div>
    <div class="actions">
      <button class="primary" data-download>${px("down")}${tr("下载 Bakabase", "Download Bakabase")}</button>
      <a class="secondary" data-download-option="best_practices" href="${homeHref}best-practices/">${tr("阅读最佳实践", "Best practices")}${icon("jump", 15)}</a>
    </div>
  </section>`;

  const mainHtml = `<article class="wrap topic-page">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${homeHref}">${tr("首页", "Home")}</a>
      <span>/</span>
      <span>${escapeText(copy.badge)}</span>
    </nav>
    <header class="page-hero">
      <span class="pill ${def.pageType === "compare" ? "beta" : "stable"}">${escapeText(copy.badge)}</span>
      <h1>${escapeText(copy.h1)}</h1>
      <p class="lead">${escapeText(copy.lead)}</p>
      <div class="actions">
        <button class="primary" data-download>${px("down")}${tr("下载 Bakabase", "Download Bakabase")}</button>
        <a class="secondary" href="${homeHref}">${tr("返回官网首页", "Back to homepage")}</a>
      </div>
      ${heroMedia}
    </header>
    ${sectionsHtml}
    ${boundariesHtml}
    ${faqHtml}
    ${ctaHtml}
  </article>`;

  const graph = [
    {
      "@type": "WebPage",
      name: copy.title,
      description: copy.description,
      url: SITE_ORIGIN + canonicalPath,
      inLanguage: en ? "en" : "zh-CN",
      isPartOf: { "@type": "WebSite", name: "Bakabase", url: SITE_ORIGIN + "/" },
    },
  ];
  if (copy.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: copy.faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
  }

  return renderDocument({
    lang,
    root,
    pageType: def.pageType,
    slug: def.slug,
    title: copy.title,
    description: copy.description,
    canonicalPath,
    cnPath,
    enPath,
    switchHref,
    jsonLd: { "@context": "https://schema.org", "@graph": graph },
    mainHtml,
    mobile,
  });
}

function renderRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

function renderSitemap(lastMod) {
  const routes = [
    ["/", "/en/", "1.0"],
    ...handbook.routes.map(({ path }) => ["/" + path, "/en/" + path, "0.85"]),
    ["/changelog/", "/en/changelog/", "0.8"],
    ["/use-cases/acg/", "/en/use-cases/acg/", "0.9"],
    ["/use-cases/creator-assets/", "/en/use-cases/creator-assets/", "0.85"],
    ["/use-cases/fan-archive/", "/en/use-cases/fan-archive/", "0.85"],
    ["/compare/jellyfin-emby/", "/en/compare/jellyfin-emby/", "0.85"],
    ["/compare/eagle-billfish/", "/en/compare/eagle-billfish/", "0.85"],
  ];
  const entries = [];
  for (const [cnPath, enPath, priority] of routes) {
    for (const locPath of [cnPath, enPath]) {
      entries.push(`  <url>
    <loc>${SITE_ORIGIN}${locPath}</loc>
    <lastmod>${lastMod}</lastmod>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${SITE_ORIGIN}${cnPath}" />
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${enPath}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${cnPath}" />
    <priority>${priority}</priority>
  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
}

function writeOut(baseDir, relPath, content) {
  const full = path.join(baseDir, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function renderAll(outputDir, releases, latestNote, mobile = loadFallbackMobile()) {
  const lastMod = releases[0]?.date || "2026-12-17";
  writeOut(outputDir, "index.html", renderHomePage("cn", releases, mobile));
  writeOut(outputDir, "en/index.html", renderHomePage("en", releases, mobile));
  writeOut(outputDir, "changelog/index.html", renderChangelogPage("cn", releases, latestNote, mobile));
  writeOut(outputDir, "en/changelog/index.html", renderChangelogPage("en", releases, latestNote, mobile));
  for (const key of Object.keys(pages)) {
    writeOut(outputDir, key + "/index.html", renderTopicPage(key, "cn", mobile));
    writeOut(outputDir, "en/" + key + "/index.html", renderTopicPage(key, "en", mobile));
  }
  for (const lang of ["cn", "en"]) {
    for (const route of handbook.routes) {
      const page = handbook.render(route, lang, {
        escapeText,
        sprite,
        icon,
        version: CSS_VERSION,
        origin: SITE_ORIGIN,
        renderMobileCard: (isEn, opts) => renderMobileCard(mobile, isEn, opts),
      });
      writeOut(outputDir, (lang === "en" ? "en/" : "") + route.path + "index.html", renderDocument({ ...page, mobile }));
    }
    writeOut(outputDir, "assets/handbook-index." + lang + ".json", JSON.stringify(handbook.searchIndex(lang)) + "\n");
  }
  writeOut(outputDir, "robots.txt", renderRobots());
  writeOut(outputDir, "sitemap.xml", renderSitemap(lastMod));
}

if (require.main === module) {
  const root = path.resolve(__dirname, "..");
  const releases = JSON.parse(fs.readFileSync(path.join(root, "assets/releases.json"), "utf8"));
  renderAll(root, releases, undefined, loadFallbackMobile());
  console.log("Rendered", 4 + 2 * (Object.keys(pages).length + handbook.routes.length), "static pages + robots.txt + sitemap.xml");
}

module.exports = { renderAll, renderHomePage, renderChangelogPage, renderTopicPage, renderSitemap, renderMobileCard };
