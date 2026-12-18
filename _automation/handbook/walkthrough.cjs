"use strict";

const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

// Each target is [left, top, width, height] in percentages of the complete
// screenshot. Reserve the capture's aspect ratio while the selected step loads.
// Mobile captures may show a different point in the same scroll.
function guides(root, lang, t) {
  const guide = (name) => root + "imgs/guide/" + name + "-" + lang + ".png";
  const shot = (name) => guide("walkthrough/" + name);
  const release = (name) => root + "imgs/v25/" + name + "-cn.png";
  const capture = (src, width, height) => ({ src, width, height });
  const browser = capture(guide("browser"), 1990, 720),
    result = capture(shot("result"), 1990, 720);
  const detail = capture(guide("details"), 1420, 810),
    phone = capture(shot("phone-details"), 390, 844);
  const library = capture(guide("library"), 1440, 944),
    folders = capture(shot("phone-library"), 390, 844),
    preview = capture(shot("phone-preview"), 390, 844);
  const cards = capture(release("data-card-settings-1779"), 1920, 965),
    map = capture(release("device-map-1781"), 1512, 880),
    address = capture(release("add-sync-1781"), 672, 358);
  return [
    {
      id: "browse",
      icon: "search",
      name: t("浏览资源", "Browse"),
      title: t("找一部 4K 动画电影", "Find a 4K animated film"),
      steps: [
        [
          t("选中 4K", "Choose 4K"),
          t(
            "打开「资源」。示例库有 10 部动画电影，在左侧「画质规格」中点 4K。括号里的 6 表示有六部符合条件。",
            "Open Resource. This library has ten animated films. Choose 4K under Resolution. The number in parentheses shows six matches.",
          ),
          browser,
          [13.4, t(56.4, 60.8), 3.5, 5.2],
        ],
        [
          t("核对筛选结果", "Check the matches"),
          t(
            "底部的 6 / 6 表示结果已全部加载。想保留当前列表，可以把下一组筛选结果放到新标签页里比较。",
            "The 6 / 6 counter means all results have loaded. To keep this list while you try another filter, use View in new tab.",
          ),
          result,
          [19.7, 86.3, 9, 11.8],
        ],
        [
          t("打开《蓝鲸气象站》", "Open Whale Station"),
          t(
            "封面角上的标签显示了年份、题材和画质。点第一张封面，进入这部电影的详情页。",
            "The tags on each cover show the year, genre and resolution. Select the first cover to open the film’s details.",
          ),
          result,
          [29.3, 8, 14, 44.5],
        ],
      ],
    },
    {
      id: "details",
      icon: "video",
      name: t("查看详情", "Details"),
      title: t("看懂《蓝鲸气象站》的详情页", "Explore Whale Station"),
      steps: [
        [
          t("查看评分和点赞", "Check ratings and likes"),
          t(
            "片名下面是评分和点赞次数。再读一读简介，看看这位气象观测员为什么会追着蓝鲸飞入云层。",
            "The stars and like count sit below the title. Read the introduction to find out why a weather observer follows a whale into the clouds.",
          ),
          detail,
          [29.3, 22.8, 27.5, 6.3],
          phone,
          [3.4, 44.9, 93.1, 11.8],
        ],
        [
          t("核对画质", "Verify the resolution"),
          t(
            "在「自定义属性」中找到「画质规格」。这部电影的值为 4K，所以能在刚才的搜索中找到它。",
            "Look under Custom properties. Resolution is set to 4K, which is why this film matched the filter.",
          ),
          detail,
          [8.4, 64.2, 31.2, 11.4],
          phone,
          [3.5, 80, 93, 10.8],
        ],
        [
          t("播放或查看文件位置", "Play or locate the file"),
          t(
            "点击「在浏览器中播放」开始观看。想找同目录的字幕或封面，可以用旁边的文件夹按钮。",
            "Select Play in browser to start watching. Use the folder button beside it to locate subtitles or artwork stored with the film.",
          ),
          detail,
          [29.2, 29.2, 27.4, 5.9],
          phone,
          [3.5, 56.8, 61, 4.8],
        ],
      ],
    },
    {
      id: "library",
      icon: "organize",
      name: t("收录媒体库", "Import"),
      title: t("把本地电影收进媒体库", "Add local films to your library"),
      steps: [
        [
          t("选择要扫描的目录", "Choose a folder to scan"),
          t(
            "从「媒体库 → 收录与归类」打开「快速收录」。选择存放所有电影的目录，示例中是「动画电影」。",
            "Go to Media Library → Add & organize → Quick import. Choose the folder containing all your films. Here it’s Animated Films.",
          ),
          library,
          [21, 15.6, 15, 5],
          folders,
          [27, 26.3, 51, 5.8],
        ],
        [
          t("用一部电影做示例", "Choose one example"),
          t(
            "展开年份目录 2025，选中「蓝鲸气象站」。这就告诉 Bakabase，每个年份目录下的每个电影文件夹算一条资源。",
            "Expand 2025 and select Whale Station. This tells Bakabase to treat each film folder inside a year folder as a separate resource.",
          ),
          library,
          [23, 51.6, 34.3, 4.7],
          folders,
          [34.2, t(69, 74.7), 56.1, 5.2],
        ],
        [
          t("选择归入的媒体库", "Pick a destination library"),
          t(
            "需要自动归类时，在「归入媒体库」选择「动画电影」。这项设置会应用到该目录下同层级的资源，原文件保持在原位。",
            "To organize these items automatically, choose Animated Films under Add to a media library. This applies to resources at the same level under this folder. Your files stay in place.",
          ),
          library,
          [21, 78.7, 36.4, 6],
          preview,
          [27.3, t(29.1, 27.4), 63.3, 7],
        ],
        [
          t("核对范围，再同步", "Review and sync"),
          t(
            "预览里有 10 个匹配路径。确认示例都是电影目录，再点「保存并同步」。如果看到的是年份目录，返回上一步重新选择示例。",
            "The preview shows ten matching paths. Check that the examples are film folders before selecting Save and sync. If you see year folders instead, choose a film folder as your example.",
          ),
          library,
          [59.8, 84.5, 10.5, 5.2],
          preview,
          [27.3, 91.9, 35.6, 5.5],
        ],
      ],
    },
    {
      id: "cards",
      icon: "layers",
      name: t("数据卡片", "Data cards"),
      cn: true,
      title: t("用年份和题材整理放映计划", "Plan screenings by year and genre"),
      steps: [
        [
          t("确定卡片的标识", "Choose identity fields"),
          t(
            "在「数据管理 → 数据卡片」编辑卡片类型。示例用题材风格和发行年份共同标识一张卡片，同一题材在不同年份会有不同的卡片。",
            "In Data Management → Data Cards, edit a card type. Choose genre and release year as its identity fields. Each year gets a separate card for the same genre.",
          ),
          cards,
          [25.4, 49, 17.4, 7],
        ],
        [
          t("预览卡片名称", "Preview the card name"),
          t(
            "在展示名称模板里依次插入题材风格和发行年份，中间加一个分隔符。下方的预览会显示两个属性的排列顺序。",
            "Insert genre and year into the display name template and separate them with a dot. The preview below shows the order of the two fields.",
          ),
          cards,
          [25.4, 61.6, 23.7, 14.5],
        ],
        [
          t("选择匹配方式", "Choose the matching rule"),
          t(
            "勾选用来自动关联资源的属性。选「任一匹配」会纳入符合任一条件的资源。只想收集指定年份的某一题材时，选「全部匹配」。",
            "Choose the fields for automatic linking. Match any includes films that share either field. Choose Match all when both the year and genre must match.",
          ),
          cards,
          [51.3, 26, 23, 21.5],
        ],
      ],
    },
    {
      id: "devices",
      icon: "devices",
      name: t("多设备", "Devices"),
      cn: true,
      title: t("与另一台设备同步配置", "Sync settings with another device"),
      steps: [
        [
          t("查找附近设备", "Find nearby devices"),
          t(
            "在「多设备互联 → 设备关系图」中点击「查找附近设备」。确认另一台设备正在运行 Bakabase，并且和本机在同一个局域网内。",
            "Go to Multi-device → Device map and select Find nearby devices. Check that the other device is running Bakabase on the same network.",
          ),
          map,
          [51.3, 47.3, 9.3, 5.7],
        ],
        [
          t("确认共享权限", "Check sharing permissions"),
          t(
            "在要分享配置的设备上打开「数据同步 → 本机」，检查是否允许已批准的设备读取定义。开启共享也会开启远程访问，只批准自己信任的设备。",
            "On the device sharing its settings, open Data sync → This device. Check that approved devices can read its definitions. Enabling sharing also enables remote access. Approve only devices you trust.",
          ),
          map,
          [78.2, 15, 12.8, 6.2],
        ],
        [
          t("选择设备或输入地址", "Choose a device or enter its address"),
          t(
            "回到接收配置的设备，点击「与另一台设备同步」。选中目标设备，或勾选「输入设备地址」填写实际地址，再按提示发出请求。",
            "On the receiving device, choose Sync with another device. Select the device or enter its actual address, then follow the prompts to send the request.",
          ),
          address,
          [3.1, 32, 93.7, 35.5],
        ],
      ],
    },
  ];
}

const samples = {
  browse: {
    name: ["今晚有多长时间看电影？", "How much time do you have tonight?"],
    hint: [
      "一部科幻电影有两个版本，都带中文字幕。选一个片长上限，看看哪一版会出现在列表里。",
      "Both sci-fi cuts include Chinese subtitles. Choose a runtime limit to see which versions match.",
    ],
    options: [
      ["90 分钟", "90 min"],
      ["120 分钟", "120 min"],
      ["150 分钟", "150 min"],
    ],
    results: [
      [
        "0 部",
        "0 films",
        "最短的一版也要 118 分钟。",
        "The shorter cut still runs 118 minutes.",
      ],
      [
        "1 部",
        "1 film",
        "《蓝鲸气象站》剧场版 · 118 分钟",
        "Whale Station · Theatrical cut · 118 min",
      ],
      [
        "2 部",
        "2 films",
        "剧场版 118 分钟，加长版 145 分钟。",
        "Theatrical cut, 118 min. Extended cut, 145 min.",
      ],
    ],
    more: ["组合筛选示例", "Combining filters"],
  },
  details: {
    name: ["想让自己的短评排在前面？", "Prefer your own synopsis?"],
    hint: [
      "同一部电影有两条简介。在「本资源 · 单个属性」里调整来源顺序，试试展示值如何变化。",
      "This film has two descriptions. Reorder sources for this property on this resource to see the effect.",
    ],
    options: [
      ["手动优先", "Manual first"],
      ["TMDB 优先", "TMDB first"],
    ],
    results: [
      [
        "手动",
        "Manual",
        "“最喜欢那段海边电车的长镜头。”",
        "“My favorite moment is the long take on the seaside tram.”",
      ],
      [
        "TMDB",
        "TMDB",
        "“一名气象观察员在海边小镇追踪异常的降雨。”",
        "“A weather observer investigates unusual rainfall in a seaside town.”",
      ],
    ],
    more: ["了解空值回退", "How fallback works"],
  },
  library: {
    name: [
      "一部剧，按整剧、按季还是按集收录？",
      "One entry per series, season or episode?",
    ],
    hint: [
      "《雾港》有两季，每季两集。以「剧集」为起点，选择不同的示例，看看会收录几条资源。",
      "Fog Harbor has two seasons with two episodes each. Start in Shows and choose a sample to see what gets added.",
    ],
    options: [
      ["雾港/", "Fog Harbor/"],
      ["S01/", "S01/"],
      ["S01E01.mkv", "S01E01.mkv"],
    ],
    results: [
      [
        "1 条资源",
        "1 resource",
        "整部《雾港》共用封面、简介和评分。",
        "The whole series shares a cover, synopsis and rating.",
      ],
      [
        "2 条资源",
        "2 resources",
        "第一季和第二季分开记录观看状态。",
        "Track each season’s watch status separately.",
      ],
      [
        "4 条资源",
        "4 resources",
        "每集单独显示，可以分别评分或加入播放列表。",
        "Each episode gets its own entry, rating and playlist controls.",
      ],
    ],
    more: ["查看分季示例", "Organizing seasons"],
  },
};
const selected = { browse: 1, details: 0, library: 1 };

function practice(id, lang, pageBase) {
  const s = samples[id];
  if (!s) return "";
  const i = lang === "en" ? 1 : 0;
  const slug = { browse: "tonight", details: "synopsis", library: "seasons" }[
    id
  ];
  const buttons = s.options
    .map(
      (pair, n) =>
        `<button type="button" class="wt-choice" aria-pressed="${selected[id] === n}">${escape(pair[i])}</button>`,
    )
    .join("");
  const results = s.results
    .map(
      (row, n) =>
        `<div class="wt-result"><span class="wt-print">${escape(s.options[n][i])} · </span><strong>${escape(row[i])}</strong><p>${escape(row[2 + i])}</p></div>`,
    )
    .join("");
  return `<section class="wt-practice" aria-labelledby="wt-${id}-try">
    <div><div class="wt-row"><span class="wt-tag">${i ? "Try it" : "试一试"}</span>
      <h3 id="wt-${id}-try">${escape(s.name[i])}</h3></div>
      <p>${escape(s.hint[i])}</p>
      <div class="wt-row wt-enhanced" role="group" aria-labelledby="wt-${id}-try">${buttons}</div>
    </div>
    <div class="wt-answer"><div role="status">${results}</div>
      <a href="${escape(pageBase)}best-practices/${slug}/">${escape(s.more[i])} →</a>
    </div>
  </section>`;
}

function renderWalkthrough({ lang, root, pageBase }) {
  const en = lang === "en";
  const t = (cn, english) => (en ? english : cn);
  const topics = guides(root, lang, t);
  const nav = topics
    .map(
      ({ id, icon, name }) =>
        `<a class="wt-topic" href="#${id}"><img alt="" width="22" height="22" src="${escape(root)}assets/pixel/${icon}.svg">${escape(name)}</a>`,
    )
    .join("");
  const button = (name, caption, glyph = "", extra = "") =>
    `<button type="button" class="wt-${name}" ${extra}>${glyph ? `<span aria-hidden="true">${glyph}</span>` : ""}<span>${caption}</span></button>`;
  const sections = topics
    .map(({ id, title, steps, cn }) => {
      const first = steps[0][2];
      const rows = steps
        .map(([name, body, desktop, box, mobile, small], n) => {
          const key = id + (n ? "/" + (n + 1) : "");
          return `<li class="wt-item" ${n ? `id="${key}"` : ""} data-box="${box}" data-src="${escape(desktop.src)}" data-size="${desktop.width},${desktop.height}"${mobile ? ` data-mobile="${escape(mobile.src)}" data-phone-size="${mobile.width},${mobile.height}" data-small="${small}"` : ""}>
        <a href="#${key}" class="wt-step"><span class="wt-number">${n + 1}</span><strong>${escape(name)}</strong></a>
        <p>${escape(body)}</p>
      </li>`;
        })
        .join("");
      return `<section id="${id}" class="wt-lesson" aria-labelledby="wt-${id}-heading">
      <div class="wt-title"><h2 id="wt-${id}-heading">${escape(title)}</h2>
        <div class="wt-enhanced">${button("copy", t("复制本步链接", "Copy step link"), "↗")}</div></div>
      <div class="wt-grid">
        <div class="wt-stage">
          <div class="wt-toolbar wt-enhanced">
            <div class="wt-row wt-mode">
              ${button("desktop", t("桌面", "Desktop"))}${button("mobile", t("手机", "Phone"))}
            </div>
            <div class="wt-row">
              ${button("marks", t("标记", "Marker"), "◎", 'aria-pressed="true"')}
              ${button("zoom", t("放大", "Enlarge"), "⤢")}
            </div>
          </div>
          <div class="wt-canvas"><div class="wt-frame">
            <noscript><img class="wt-image" src="${escape(first.src)}" width="${first.width}" height="${first.height}" alt="${escape(title)}" loading="lazy"></noscript>
            <button type="button" class="wt-spot wt-enhanced"><span>1</span></button>
          </div></div>
          <p class="wt-hint">${cn && en ? '<span class="wt-tag">Chinese screenshot</span> ' : ""}<span class="wt-enhanced">${t("点绿色标记继续，点截图其他位置放大。", "Select the green marker to continue, or click the image to enlarge it.")}</span></p>
        </div>
        <div class="wt-walk">
          <div class="wt-count"><h3>${t("操作步骤", "Walkthrough")}</h3><span class="wt-index wt-enhanced"></span></div>
          <div class="wt-track wt-enhanced" aria-hidden="true">${steps.map(() => "<i></i>").join("")}</div>
          <ol>${rows}</ol>
          <div class="wt-actions wt-enhanced">
            ${button("prev", t("上一步", "Previous"), "←")}
            ${button("next", t("下一步", "Next"))}
          </div>
        </div>
      </div>
      ${practice(id, lang, pageBase)}
    </section>`;
    })
    .join("");
  return `<div class="wt-guide" data-lang="${en ? "en" : "cn"}">
    <div class="wt-head">
      <h1>${t("互动图解", "Interactive guides")}</h1>
      <div class="wt-row wt-enhanced">${button("shortcuts", t("快捷键", "Shortcuts"), "⌨")}</div>
    </div>
    <nav class="wt-nav" aria-label="${t("操作场景", "Choose a guide")}">${nav}</nav>
    ${sections}
    <div class="wt-foot"><span>${t("这里使用示例数据，练习不会影响你的媒体库。", "These examples use sample data. Your library stays unchanged.")}</span>
      <span class="wt-keys wt-enhanced"><kbd>←</kbd><kbd>→</kbd> ${t("切换步骤", "Steps")}　<kbd>F</kbd> ${t("放大", "Enlarge")}</span>
    </div>
    <span class="wt-status" aria-live="polite"></span>
  </div>
  <dialog class="wt-lightbox" aria-labelledby="wt-caption">
    <div class="wt-toolbar"><strong id="wt-caption"></strong>
      <div class="wt-row">${button("scale", t("放大", "Zoom in"))}${button("close", t("关闭", "Close"), "×")}</div>
    </div>
    <div class="wt-magnify" tabindex="0"></div>
    <div class="wt-turn">${button("back", t("上一步", "Previous"), "←")}<p></p>${button("forward", t("下一步", "Next"), "→")}</div>
  </dialog>
  <dialog class="wt-help" aria-labelledby="wt-key-title">
    <div class="wt-toolbar"><strong id="wt-key-title">${t("快捷键", "Shortcuts")}</strong>${button("close", t("关闭", "Close"), "×")}</div>
    ${[
      ["← →", t("切换步骤", "Change step")],
      ["1 – 5", t("切换场景", "Choose a guide")],
      ["F", t("放大或还原", "Enlarge or restore")],
      ["H", t("显示或隐藏标记", "Toggle marker")],
      ["Esc", t("关闭弹窗", "Close dialog")],
    ]
      .map(([key, name]) => `<p>${name}<kbd>${key}</kbd></p>`)
      .join("")}
  </dialog>`;
}

module.exports = { renderWalkthrough };
