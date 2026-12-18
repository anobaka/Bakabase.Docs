"use strict";

// An option contains a label, result, list of example items and explanation.
// Each field pairs Chinese and English in that order.
module.exports = {
  movies: {
    icon: "video",
    title: ["同样两部电影，为什么会收录成三条？", "How can two movies become three cards?"],
    lead: [
      "「蓝鲸气象站」里有正片、字幕和花絮。「纸月邮局」里只有正片。试试在快速收录中点选不同的示例。",
      "Blue Whale Weather Station has a feature, subtitles and extras. Paper Moon Post Office has just the feature. Try choosing a sample in Quick import.",
    ],
    options: [
      [
        ["选作品文件夹", "Pick a folder"],
        ["2 条资源", "2 cards"],
        [["蓝鲸气象站", "纸月邮局"], ["Blue Whale Weather Station", "Paper Moon Post Office"]],
        ["每部电影占一张卡。打开「蓝鲸气象站」就能找到正片和花絮。", "Each movie gets one card. Open Blue Whale Weather Station to find both the feature and the extras."],
      ],
      [
        ["选正片文件", "Pick the feature"],
        ["3 条资源", "3 cards"],
        [["蓝鲸气象站 · 正片", "蓝鲸气象站 · 花絮", "纸月邮局 · 正片"], ["Blue Whale · Feature", "Blue Whale · Extras", "Paper Moon · Feature"]],
        ["点选正片后，同一层的视频都会匹配。花絮也是视频，字幕文件不会单独成卡。", "Quick import finds all videos at the same level. The extras get their own card. The subtitle file stays with the film."],
      ],
    ],
  },
  seasons: {
    icon: "video",
    title: ["《雾港》要收成几张卡？", "How many cards should Fog Harbor have?"],
    lead: [
      "两季，每季两集。选一个你想单独评分的单位。",
      "Two seasons, two episodes each. Choose what you want to rate separately.",
    ],
    options: [
      [
        ["整剧", "Series"],
        ["1 张卡", "1 card"],
        [["雾港"], ["Fog Harbor"]],
        ["选第 1 层的剧名目录。给全剧打一次分，播放时再选集。", "Pick the show folder at level 1. Rate the whole series and choose an episode when you play it."],
      ],
      [
        ["按季", "Seasons"],
        ["2 张卡", "2 cards"],
        [["雾港 · S01", "雾港 · S02"], ["Fog Harbor · S01", "Fog Harbor · S02"]],
        ["选第 2 层的季目录。第一季可以标为已看完，第二季留在待看。", "Pick a season folder at level 2. Mark season one as finished and leave season two on your watchlist."],
      ],
      [
        ["按集", "Episodes"],
        ["4 张卡", "4 cards"],
        [["S01E01 · S01E02", "S02E01 · S02E02"], ["S01E01 · S01E02", "S02E01 · S02E02"]],
        ["选第 3 层的视频。每集都能单独评分，外挂字幕不会多占一张卡。", "Pick a video at level 3. Each episode gets its own rating. Subtitle files get no extra cards."],
      ],
    ],
  },
  tonight: {
    icon: "search",
    title: ["今晚能看完哪个版本？", "Which cut fits tonight?"],
    lead: [
      "想找一部有简体中文字幕的科幻片。加上两小时的片长限制，看看结果怎么变。",
      "Start with sci-fi films that have Simplified Chinese subtitles. Try adding a two-hour limit.",
    ],
    options: [
      [
        ["类型和字幕", "Genre + subtitles"],
        ["两个版本都符合", "Both cuts match"],
        [["剧场版 · 118 分钟", "加长版 · 145 分钟"], ["Theatrical · 118 min", "Extended · 145 min"]],
        ["两个版本的类型和字幕相同。分别记录实际片长，才能按时间筛选。", "Both versions have the same genre and subtitles. Record the actual runtime for each cut to filter by length."],
      ],
      [
        ["再限 120 分钟", "Add 120 min limit"],
        ["只剩剧场版", "Only the theatrical cut"],
        [["蓝鲸气象站 · 118 分钟"], ["Theatrical · 118 min"]],
        ["选「全部满足」再加上片长不大于 120 分钟。加长版超出 25 分钟。", "Use Match all and set runtime to at most 120 minutes. The extended cut runs 25 minutes over."],
      ],
    ],
  },
  collection: {
    icon: "collection",
    title: ["记下缺卷后，进度为什么没变？", "When does a missing volume count?"],
    lead: [
      "《潮汐》共三卷。前两卷已经在本地，第三卷只有一条记录。",
      "Tides has three volumes. The first two are on disk. Volume 03 has a catalog entry.",
    ],
    options: [
      [
        ["只登记书名", "Title only"],
        ["已有 2 / 3", "2 / 3 collected"],
        [["第 01 卷", "第 02 卷", "第 03 卷 · 缺失"], ["Vol. 01", "Vol. 02", "Vol. 03 · Missing"]],
        ["第 03 卷已经在清单里。进度只计算有本地文件的卷。", "Volume 03 is on the list. Progress counts volumes with local files."],
      ],
      [
        ["关联第 03 卷", "Link volume 03"],
        ["已有 3 / 3", "3 / 3 collected"],
        [["第 01 卷", "第 02 卷", "第 03 卷"], ["Vol. 01", "Vol. 02", "Vol. 03"]],
        ["拿到文件后，把第 03 卷的目录关联到原来的缺失记录，三卷就齐了。", "Once the files arrive, link their folder to the existing entry for volume 03 to complete the set."],
      ],
    ],
  },
  health: {
    icon: "search",
    title: ["这三个目录各得多少分？", "How does each folder score?"],
    lead: [
      "从 100 分起算。缺封面扣 10 分，找不到外挂字幕再扣 20 分。",
      "Start at 100. Deduct 10 for a missing cover and 20 if no external subtitles are found.",
    ],
    options: [
      [
        ["目录 A", "Folder A"],
        ["100 分", "100 points"],
        [["cover.jpg", "S01E01.ass"], ["cover.jpg", "S01E01.ass"]],
        ["只要找到一份字幕就通过这一项。其他集的字幕还需要逐集检查。", "One subtitle file passes this check. Other episodes may still need subtitles."],
      ],
      [
        ["目录 B", "Folder B"],
        ["80 分", "80 points"],
        [["cover.jpg", "未找到外挂字幕"], ["cover.jpg", "No subtitle file"]],
        ["找到封面，只扣字幕的 20 分。内封字幕不会被文件名规则识别。", "The cover is present, so only the 20-point deduction applies. A filename check cannot detect embedded subtitles."],
      ],
      [
        ["目录 C", "Folder C"],
        ["70 分", "70 points"],
        [["缺封面", "未找到外挂字幕"], ["Missing cover", "No subtitle file"]],
        ["两条扣分规则都命中。健康分反映目录检查结果，作品评分保持不变。", "Both deductions apply. The folder’s health score is independent of your rating for the show."],
      ],
    ],
  },
  duplicates: {
    icon: "search",
    title: ["同名的《海岸线》都是副本吗？", "Are these copies of Coastline?"],
    lead: [
      "以 2016 年院线版为基准，要求片名和上映年份都严格相等。",
      "Compare each film with the 2016 theatrical cut. Both the title and the release year must match exactly.",
    ],
    options: [
      [
        ["导演版", "Director’s cut"],
        ["列为候选", "Review this pair"],
        [["院线版 · 2016", "导演版 · 2016"], ["Theatrical · 2016", "Director’s cut · 2016"]],
        ["片名和年份都一致。再核对片长、音轨和字幕，决定是否保留两个版本。", "The title and year match. Check the runtime, audio tracks and subtitles before deciding whether to keep both."],
      ],
      [
        ["翻拍版", "Remake"],
        ["排除这组", "Pair excluded"],
        [["院线版 · 2016", "翻拍版 · 2024"], ["Theatrical · 2016", "Remake · 2024"]],
        ["虽然片名相同，但上映年份不同。年份的否决规则排除了这一组。", "The titles match, but the release years differ. The veto on year excludes this pair."],
      ],
    ],
  },
  synopsis: {
    icon: "layers",
    title: ["详情页会显示哪条简介？", "Which synopsis appears?"],
    lead: [
      "只调整这部电影的简介。把手动来源放在 TMDB 前面，开启空值回退。",
      "For this film’s synopsis, put Manual above TMDB and turn on fallback for empty values.",
    ],
    options: [
      [
        ["已写简介", "I wrote a synopsis"],
        ["显示手写内容", "Your text appears"],
        [["适合周末重看的海岛故事。"], ["Worth a weekend rewatch."]],
        ["手动来源排在前面，TMDB 的值仍然保留。", "Manual comes first. Bakabase also keeps the TMDB value."],
      ],
      [
        ["手动值为空", "Manual is empty"],
        ["显示 TMDB 简介", "TMDB text appears"],
        [["一座灯塔收到神秘信号。"], ["A beacon receives a signal."]],
        ["手动来源没有内容，继续查找下一项。其他电影的显示顺序不变。", "With no manual text, Bakabase checks the next source. The order for other films stays the same."],
      ],
    ],
  },
  rename: {
    icon: "organize",
    title: ["去掉前缀后，字幕还能配上吗？", "Will the subtitles still match?"],
    lead: [
      "视频和字幕都带有 [发布组] 前缀。对照改名计划，核对扩展名前的名字。",
      "Both files start with [Group]. Compare their names before and after the planned rename.",
    ],
    options: [
      [
        ["原文件", "Original names"],
        ["磁盘上的文件名", "Names on disk"],
        [["[发布组] 雾港 S02E03.mkv", "[发布组] 雾港 S02E03.ass"], ["[Group] Fog Harbor S02E03.mkv", "[Group] Fog Harbor S02E03.ass"]],
        ["扩展名过滤要包含 mkv 和 ass。计划里只有一行时，先检查过滤条件。", "Include both mkv and ass in the extension filter. If the plan has only one row, check that filter first."],
      ],
      [
        ["预览改名", "Preview rename"],
        ["2 项待应用", "2 pending renames"],
        [["雾港 S02E03.mkv", "雾港 S02E03.ass"], ["Fog Harbor S02E03.mkv", "Fog Harbor S02E03.ass"]],
        ["两个文件去掉了同一个前缀，扩展名仍各自保留。预览不会修改磁盘。", "The same prefix disappears from both names. Each file keeps its extension. Previewing leaves the files untouched."],
      ],
    ],
  },
};
