"use strict";

const practices = require("./practices.cjs");
const manual = require("./manual.cjs");
const { renderWalkthrough } = require("./walkthrough.cjs");

const groups = {
  screen: ["电影与剧集", "Movies & series"],
  collection: ["漫画、音乐、游戏与素材", "Books, audio, games & more"],
  organize: ["整理与维护", "Organize & maintain"],
};
const topics = [
  [
    "library",
    "organize",
    "把文件夹收进媒体库",
    "Add a folder to your library",
    "选择目录、预览范围，确认后再同步。",
    "Choose a sample folder and check the preview before syncing.",
  ],
  [
    "browse",
    "search",
    "按条件找到一部电影",
    "Find a film with filters",
    "选择 4K，打开符合条件的作品。",
    "Narrow the list by quality and open a matching film.",
  ],
  [
    "details",
    "video",
    "查看详情和播放",
    "Inspect and play a title",
    "查看评分、画质和文件位置。",
    "Check ratings, video quality and file location.",
  ],
  [
    "cards",
    "layers",
    "设置数据卡片",
    "Set up data cards",
    "标识属性、自动关联、展示模板",
    "Identity fields, automatic links and display templates",
  ],
  [
    "devices",
    "devices",
    "连接设备与同步",
    "Connect and sync devices",
    "设备关系、访问权限、数据同步",
    "Device relationships, permissions and sync",
  ],
];
const indexes = [
  {
    path: "guide/",
    title: ["使用指南", "Guides"],
    summary: [
      "从安装到第一次收录，跟着实图整理你的媒体库。",
      "Install Bakabase, add your first folder and learn how to organize a collection.",
    ],
  },
  {
    path: "guide/walkthrough/",
    title: ["互动图解", "Interactive guides"],
    summary: [
      "跟着界面标记练习筛选、播放、收录、数据卡片和设备同步。",
      "Follow the markers to find, play and add media, configure data cards and link devices.",
    ],
  },
  {
    path: "best-practices/",
    title: ["收藏管理最佳实践", "Collection best practices"],
    summary: [
      "从你手头的文件出发，挑一个接近自己收藏方式的例子。",
      "Start with the files you have and choose an example that fits your collection.",
    ],
  },
];
const guides = manual.map((item) => ({ ...item, path: "guide/" + item.slug + "/" }));
const examples = practices.map((item) => ({ ...item, path: "best-practices/" + item.slug + "/" }));
const routes = [...indexes, ...guides, ...examples];
const walkPath = indexes[1].path;
const asText = (s) =>
  s
    .replaceAll("{{mobile_qr}}", " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

function searchIndex(lang) {
  const i = lang === "en" ? 1 : 0;
  return [
    ...topics.map((t) => [walkPath + "#" + t[0], t[2 + i], indexes[1].title[i], t[4 + i], ""]),
    ...[...guides, ...examples].map((entry) => [
      entry.path,
      entry.title[i],
      (groups[entry.group] || indexes[0].title)[i],
      entry.summary[i],
      asText(entry.body[i]),
    ]),
  ];
}

function render(route, lang, { escapeText: e, sprite, icon, version, origin, renderMobileCard }) {
  const en = lang === "en",
    i = en ? 1 : 0,
    t = (cn, english) => (en ? english : cn);
  const cnPath = "/" + route.path,
    enPath = "/en/" + route.path;
  const canonicalPath = en ? enPath : cnPath;
  const root = "../".repeat(canonicalPath.split("/").filter(Boolean).length);
  const pageBase = root + (en ? "en/" : "");
  const px = (name, size = 25) => sprite(root, name, size);
  const current = route.path === walkPath ? 1 : route.group || route === indexes[2] ? 2 : 0;
  const subnav = `<div class="kb-bar"><div class="kb-width">
    <nav aria-label="${t("指南栏目", "Guide sections")}">${indexes.map((item, n) => `<a href="${pageBase}${item.path}" ${current === n ? 'aria-current="page"' : ""}>${n === 2 ? t("最佳实践", "Best practices") : e(item.title[i])}</a>`).join("")}</nav>
    <button class="kb-search" data-kb-open hidden>${icon("search", 17)}<span>${t("搜索指南", "Search guides")}</span><kbd>/</kbd></button>
  </div></div>`;
  const search = `<dialog class="kb-find" aria-labelledby="kb-find-title" data-kb-find>
    <form method="dialog"><label for="kb-query" id="kb-find-title">${t("搜索使用指南与最佳实践", "Search guides and best practices")}</label>
    <button aria-label="${t("关闭", "Close")}">${icon("close", 19)}</button></form>
    <div class="kb-query">${icon("search", 22)}<input type="search" id="kb-query" maxlength="100" autocomplete="off" placeholder="${t("例如  动画分季、NAS、缺字幕", "Try seasons, NAS or subtitles")}"></div>
    <p role="status" data-kb-count></p><div data-kb-results></div>
  </dialog>`;
  const heading = (key, title, href, link) =>
    `<div class="kb-heading"><h2>${px(key)}${e(title)}</h2>${href ? `<a href="${pageBase}${href}">${e(link)} ${icon("arrow", 17)}</a>` : ""}</div>`;
  const card = (entry, number) => `<a class="kb-item" href="${pageBase}${entry.path}">
    <span class="kb-number" aria-hidden="true">${String(number + 1).padStart(2, "0")}</span>
    <span><strong>${e(entry.title[i])}</strong><small>${e(entry.summary[i])}</small></span>${icon("right", 16)}</a>`;
  const list = (items) => `<div class="kb-list">${items.map((item, n) => card(item, n)).join("")}</div>`;
  const featureSlugs = ["movies", "seasons", "synopsis", "comics", "drives", "health"];
  const article = (slug) => routes.find((item) => item.slug === slug);
  const upper = `<div class="kb-title"><h1>${e(route.title[i])}</h1><p>${e(route.summary[i])}</p></div>`;

  function overview() {
    const start = ["deployment", "setup", "docker", "nas-playback"];
    const options = topics
      .slice(0, 3)
      .map(([id, key, cnTitle, enTitle, cnText, enText], n) => {
        const img = id === "browse" ? "browser" : id;
        return `<a class="kb-visual" href="${pageBase}${walkPath}#${id}">
        <div class="kb-shot"><img src="${root}imgs/guide/${img}-${lang}.png" alt="" decoding="async"${n ? ' loading="lazy"' : ""}></div>
        <div class="kb-visual-copy"><span>${px(key, 23)}<strong>${e(t(cnTitle, enTitle))}</strong></span>
        <p>${e(t(cnText, enText))}</p></div></a>`;
      })
      .join("");
    const advanced = guides.filter((g) => !start.includes(g.slug));
    return `<div class="kb-width kb-index">${upper}
      <section>
        ${heading("video", t("跟着实图操作", "Follow the interface"), walkPath, t("全部图解", "All walkthroughs"))}
        <div class="kb-visuals">${options}</div>
        <div class="kb-links">${topics
          .slice(3)
          .map(
            (v) =>
              `<a href="${pageBase}${walkPath}#${v[0]}">${px(v[1], 19)}${e(v[2 + i])} ${icon("arrow", 15)}</a>`,
          )
          .join("")}</div>
      </section>
      <section>${heading("devices", t("安装与连接", "Install & connect"))}${list(start.map(article))}</section>
      <section>${heading("collection", indexes[2].title[i], "best-practices/", t("查看全部", "All topics") + " · " + examples.length)}
      ${list(featureSlugs.map(article))}</section>
      <section>${heading("layers", t("进阶使用与升级", "Advanced use & updates"))}${list(advanced)}</section>
      <div class="kb-legacy">${t("需要查找以前版本的设置？", "Looking for settings in earlier versions?")}
      <a href="${root}docs/#/${lang}/">${t("查阅旧版使用手册", "Open the legacy manual")} ${icon("arrow", 15)}</a></div></div>`;
  }

  function gallery() {
    const tabs = [
      ["all", t("全部", "All"), examples.length],
      ...Object.keys(groups).map((key) => [
        key,
        groups[key][i],
        examples.filter((r) => r.group === key).length,
      ]),
    ];
    return `<div class="kb-width kb-index">${upper}
      ${exercise("movies", true)}
      <div class="kb-tabs" data-kb-tabs role="group" aria-label="${t("按场景筛选", "Filter by topic")}" hidden>
      ${tabs.map(([key, title, count]) => `<button type="button" data-group="${key}" aria-pressed="${key === "all"}">${e(title)}<small>${count}</small></button>`).join("")}
      </div>
      ${Object.keys(groups)
        .map(
          (
            key,
            n,
          ) => `<section data-kb-group="${key}">${heading(["video", "collection", "organize"][n], groups[key][i])}
        ${list(examples.filter((r) => r.group === key))}</section>`,
        )
        .join("")}
    </div>`;
  }

  function exercise(key, featured = false) {
    const data = require("./exercises.cjs")[key];
    if (!data) return "";
    return `<section class="kb-experiment" data-kb-experiment>
      <div><div class="kb-chip">${px("layers", 16)}${t("试一试", "Try it")}</div>
       <h2>${e(data.title[i])}</h2><p>${e(data.lead[i])}</p>
       <div class="kb-switch" role="group" aria-label="${e(data.title[i])}">
       ${data.options.map(([label], n) => `<button data-choice="${n}" aria-pressed="${n === 0}">${e(label[i])}</button>`).join("")}</div></div>
      <div class="kb-output" aria-live="polite">${data.options
        .map(
          ([
            choice,
            name,
            values,
            summary,
          ]) => `<div><span class="kb-option">${e(choice[i])} · </span><strong>${e(name[i])}</strong>
       <div class="kb-preview">${values[i].map((value) => `<span>${px(data.icon, 19)}${e(value)}</span>`).join("")}</div>
       <p>${e(summary[i])}</p></div>`,
        )
        .join("")}
       ${featured ? `<a href="${pageBase}best-practices/movies/">${t("查看这两个目录的收录步骤", "See the import steps")} ${icon("arrow", 16)}</a>` : ""}</div>
    </section>`;
  }

  function read() {
    const ordered = route.group ? examples : guides,
      position = ordered.indexOf(route);
    const section = route.group ? indexes[2] : indexes[0];
    function sectionLinks(entries) {
      return entries
        .map(
          (r) =>
            `<a href="${pageBase}${r.path}" ${r === route ? 'aria-current="page"' : ""}>${e(r.title[i])}</a>`,
        )
        .join("");
    }
    const rail = route.group
      ? Object.entries(groups)
          .map(
            ([k, label]) =>
              `<details ${k === route.group ? "open" : ""}><summary>${e(label[i])}</summary>${sectionLinks(examples.filter((v) => v.group === k))}</details>`,
          )
          .join("")
      : sectionLinks(guides);
    const next = [ordered[position - 1], ordered[position + 1]]
      .map((r, n) =>
        r
          ? `<a href="${pageBase}${r.path}"><small>${n ? t("下一篇", "Next") : t("上一篇", "Previous")}</small><b>${e(r.title[i])}</b></a>`
          : "<span></span>",
      )
      .join("");
    const toc = [];
    const fragment = route.body[i]
      .replaceAll("{{root}}", root)
      .replaceAll("{{lang}}", pageBase)
      .replaceAll("{{mobile_qr}}", renderMobileCard ? renderMobileCard(en, { compact: false, className: "kb-mobile-qr" }) : "")
      .replace(/<h2([^>]*)>(.*?)<\/h2>/g, (_, attributes, heading) => {
        const id = attributes.match(/id="([^"]+)"/)?.[1] || "part-" + (toc.length + 1);
        toc.push({ id, heading: asText(heading) });
        return `<h2 id="${e(id)}">${heading}</h2>`;
      })
      .replace(
        /<table\b[^>]*>[\s\S]*?<\/table>/g,
        (html) =>
          `<div class="kb-table" role="region" aria-label="${t("对照表", "Reference table")}" tabindex="0">${html}</div>`,
      );
    return `<div class="kb-width kb-reading">
      <aside class="kb-sidebar" id="topics">
      <details open data-kb-contents><summary>${e(section.title[i])}</summary>
      <nav aria-label="${t("文章目录", "Topics")}">${rail}</nav></details></aside>
      <article class="kb-article">
        <div class="kb-crumb"><a href="${pageBase}${section.path}">${e(section.title[i])}</a>${icon("right", 14)}${route.group ? e(groups[route.group][i]) : t("操作说明", "How-to")}</div>
        <h1>${e(route.title[i])}</h1>
        <p class="kb-deck">${e(route.summary[i])}</p>
        ${toc.length > 1 ? `<nav class="kb-onpage" aria-label="${t("本文内容", "On this page")}">${toc.map((link) => `<a href="#${e(link.id)}">${e(link.heading)}</a>`).join("")}</nav>` : ""}
        <div class="kb-prose">${fragment}</div>
        ${exercise(route.slug)}
        <nav class="kb-siblings" aria-label="${t("相邻文章", "More articles")}">${next}</nav>
      </article>
    </div>`;
  }

  const mainHtml =
    subnav +
    (route === indexes[0]
      ? overview()
      : route === indexes[2]
        ? gallery()
        : route.path === walkPath
          ? renderWalkthrough({ lang, root, pageBase })
          : read()) +
    search;
  const scripts = ["handbook", ...(route.path === walkPath ? ["walkthrough"] : [])];
  const headExtra = scripts
    .map(
      (name) => `<link rel="stylesheet" href="${root}assets/${name}.css?v=${version}" />
    <script defer src="${root}assets/${name}.js?v=${version}"></script>`,
    )
    .join("\n");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": route.body ? "TechArticle" : "CollectionPage",
    name: route.title[i],
    description: route.summary[i],
    inLanguage: en ? "en" : "zh-CN",
    url: origin + canonicalPath,
  };
  return {
    lang,
    root,
    cnPath,
    enPath,
    canonicalPath,
    pageType: "handbook",
    headExtra,
    mainHtml: mainHtml.replace(/^[ \t]+$/gm, ""),
    jsonLd,
    title: route.title[i] + " · Bakabase",
    description: route.summary[i],
    switchHref: root + (en ? cnPath : enPath).slice(1),
  };
}

module.exports = { routes, render, searchIndex };
