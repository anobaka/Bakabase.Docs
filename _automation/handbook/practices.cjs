"use strict";

// Each pair is [Chinese, English]. Keep regular expressions and network paths literal.
module.exports = [
  {
    slug: "movies",
    group: "screen",
    title: ["先试着收录两部电影", "Start with two movies"],
    summary: ["选文件夹，再选正片，对照预览里两条和三条记录的区别。", "Select a folder, then the feature film, and see why the preview changes from two cards to three."],
    art: "movies",
    body: [
      String.raw`<p>Bakabase 把列表里的一张卡叫作一条<strong>资源</strong>。先准备两个示例目录，想想哪些内容需要单独搜索、评分或播放，再决定保存哪条规则。</p>
<figure>
<img src="{{root}}imgs/guide/practices/movies.zh.svg" alt="按目录收录两部电影，按视频则有三条。电影/蓝鲸气象站/ 下有正片.mkv、正片.zh.srt 和花絮.mp4，电影/纸月邮局/ 下只有正片.mkv。" width="880" height="346" loading="lazy" decoding="async">
<figcaption>目录和视频文件的收录结果</figcaption></figure>
<ol>
<li>打开 <strong>媒体库 → 收录与归类 → 快速收录</strong>。如果已经有「电影」媒体库，也可以在「概览」中点这张卡上的「添加本地资源」。选 <code>电影/</code> 作为起点。Docker 用户选容器看得见的目录，例如 <code>/media/Movies</code>。</li>
<li>展开目录，点 <strong><code>蓝鲸气象站/</code> 文件夹</strong>。看「收录预览」，应该只有「蓝鲸气象站」和「纸月邮局」。改点 <code>正片.mkv</code> 试试，预览会变成 <strong>3 个视频</strong>，同层的 <code>花絮.mp4</code> 也算在内。</li>
<li>选回文件夹。已有「电影」媒体库就选它，还没建库可选「暂不归类」。点「保存并同步」，在「资源」里打开「蓝鲸气象站」，确认能找到正片与花絮。下次放入同层的第三个作品目录，再同步这组标记即可。</li>
</ol>
<p>资源标记决定<strong>列表里放什么</strong>，媒体库决定<strong>在哪些分类里能找到它</strong>。在「媒体库 → 概览」建好分类后，可以在资源详情里把同一部电影加入「动画电影」和「4K 典藏」，再加入「年度片单」集合。磁盘上仍然只有一份。</p>
<details>
<summary>查看《蓝鲸气象站》的资源详情截图（2.5 测试版）</summary>
<figure>
<img src="{{root}}imgs/v25/resource-detail-hero-cn.png" alt="《蓝鲸气象站》剧场版的详情页。左侧显示片长、类型和字幕语言，右侧能看到两个媒体库和两份片单。" width="1440" height="900" loading="lazy" decoding="async">
</figure>
<p><em>2.5 测试版的详情页示例。收录后可以逐步补上封面和属性，先挑自己会用来筛选的两三项就够了。</em></p>
</details>
<h2>把规则、分类和属性连起来</h2>
<ul>
<li><strong>媒体库 → 收录与归类</strong> 可以在目录上添加标记。起点是第 0 层，直接子项是第 1 层。先让资源标记收录作品，再用属性标记填值、媒体库标记归类。后两种标记只作用于已有资源。</li>
<li><strong>数据管理 → 自定义属性</strong> 可以新建「片长」「剧名」等字段。在 <strong>媒体库 → 资源扩展设置</strong> 新建方案，填写名称并点「创建并设置范围」。先限定媒体库，点「预览匹配资源」检查范围，再关联属性、设置显示名称或播放方式。留空筛选条件会匹配全部资源。</li>
<li><strong>已经试过另一种收法？</strong> 在 <strong>媒体库 → 已配置规则</strong> 找到原规则再编辑。新增规则会与旧规则并行。改动后先核对不再匹配的记录，保留需要的评分和笔记。移除旧记录时可以保留磁盘文件。</li>
</ul>
<p><a href="{{lang}}guide/walkthrough/#library">图解快速收录</a> · <a href="{{lang}}guide/walkthrough/#details">查看资源详情</a></p>`,
      String.raw`<p>Bakabase calls each card in the list a <strong>resource</strong>. Try this with two sample folders. Decide which items you want to find, rate or play separately before saving an import rule.</p>
<figure>
<img src="{{root}}imgs/guide/practices/movies.en.svg" alt="Import two movie folders or three individual videos. Movies/Blue Whale Weather Station/ holds Feature.mkv, Feature.zh.srt and Extras.mp4. Movies/Paper Moon Post Office/ holds Feature.mkv." width="880" height="346" loading="lazy" decoding="async">
<figcaption>Folders versus video files</figcaption></figure>
<ol>
<li>Open <strong>Media Library → Add &amp; organize → Quick import</strong>. If you already have a Movies library, you can also select <strong>Add local resources</strong> on its card under <strong>Overview</strong>. Choose <code>Movies/</code> as the starting folder. In Docker, choose a folder the container can see, such as <code>/media/Movies</code>.</li>
<li>Expand the tree and select the <strong><code>Blue Whale Weather Station/</code> folder</strong>. <strong>Import preview</strong> should show just <em>Blue Whale Weather Station</em> and <em>Paper Moon Post Office</em>. Try selecting <code>Feature.mkv</code> instead. The preview now shows <strong>three videos</strong>, including <code>Extras.mp4</code> at the same depth.</li>
<li>Select the folder again. Choose Movies if you’ve created that library, or select <strong>Leave unfiled</strong>. Click <strong>Save and sync</strong>. Open <em>Blue Whale Weather Station</em> under <strong>Resource</strong> and check that you can find the feature and the extras. When you add a third movie folder at the same level, sync these marks again.</li>
</ol>
<p>A <strong>resource mark</strong> determines what gets a card. A <strong>media library</strong> gives you a way to find it. Once you’ve created libraries under <strong>Media Library → Overview</strong>, open a film’s details to add it to both Animated Movies and 4K Favorites. It can also appear in a Films of the Year collection, all from one copy on disk.</p>
<details>
<summary>View the movie detail screenshot (2.5 beta, Chinese interface)</summary>
<figure>
<img src="{{root}}imgs/v25/resource-detail-hero-cn.png" alt="Blue Whale Weather Station in the Chinese interface. Runtime, genre and subtitle languages appear on the left, with two libraries and two collections on the right." width="1440" height="900" loading="lazy" decoding="async">
</figure>
<p><em>The 2.5 beta detail view in Chinese. You can add a cover and properties after import. Start with two or three fields you’ll actually use to filter your library.</em></p>
</details>
<h2>Connect rules, libraries and properties</h2>
<ul>
<li><strong>Media Library → Add &amp; organize</strong> lets you add marks to a folder. The starting folder is level 0 and its direct children are level 1. Start with a resource mark to import the files or folders. Property marks fill in values and library marks assign categories. Both apply only to existing resources.</li>
<li><strong>Data Management → Custom Property</strong> lets you create fields such as Runtime or Show title. In <strong>Media Library → Resource profiles</strong>, start a new profile, enter a name and select <strong>Create and set scope</strong>, limit the profile to the relevant library and select <strong>Preview matching resources</strong>. Then link properties, set a display name or configure playback. An empty filter matches every resource.</li>
<li><strong>Already tried another import rule?</strong> Edit it under <strong>Media Library → Saved rules</strong>. Adding a rule leaves the old one active. Review records that will stop matching and keep any ratings and notes you need. You can remove old records while keeping their files on disk.</li>
</ul>
<p><a href="{{lang}}guide/walkthrough/#library">See quick import step by step</a> · <a href="{{lang}}guide/walkthrough/#details">Explore the detail view</a></p>`,
    ],
  },
  {
    slug: "cuts",
    group: "screen",
    title: ["电影和不同剪辑版", "Movies and alternate cuts"],
    summary: ["让正片和花絮共用一张卡，或为不同剪辑版分别评分。", "Keep extras with the feature or give each cut its own rating."],
    art: "cuts",
    body: [
      String.raw`<p>先对照磁盘上的目录结构，想清楚两个版本是否要共用一份评分和简介。</p>
<table>
<thead>
<tr>
<th>磁盘上的样子</th>
<th>想在列表里看到什么</th>
<th>怎么选</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>电影/海岸线.mkv</code>、<code>电影/回声.mp4</code>，旁边是字幕</td>
<td>每部电影各一张卡</td>
<td>以「电影」为起点，选一个视频。快速收录会匹配这一层的已识别视频，字幕不单列。</td>
</tr>
<tr>
<td><code>电影/海岸线/</code> 里有正片、花絮、海报</td>
<td>搜一次「海岸线」，播放时直达正片</td>
<td>收第 1 层目录。按下方方法限定可播放文件。</td>
</tr>
<tr>
<td><code>海岸线/正片-院线版.mkv</code> 和 <code>海岸线/正片-导演版.mkv</code></td>
<td>共用简介和评分，每次播放选版本</td>
<td>收「海岸线」目录。在「资源页设置 → 播放与预览 → 有多个可播放文件时」选「让我选择」。</td>
</tr>
<tr>
<td>两个版本要分别评分、记录画质</td>
<td>两张卡，仍能一起找到</td>
<td>只收两个版本文件，或各自的版本目录。给两条资源分别填「版本」单选属性，再加入同一个「海岸线」集合。</td>
</tr>
</tbody>
</table>
<figure>
<img src="{{root}}imgs/guide/practices/cuts.zh.svg" alt="《海岸线》的院线版和导演版可以共用一张卡，播放时选版本，也可以分成两张卡，分别评分。" width="880" height="300" loading="lazy" decoding="async">
<figcaption>同一部电影，两种剪辑版</figcaption></figure>
<h2>让播放按钮跳过花絮</h2>
<p>在适用于这些电影目录的「资源扩展设置 → 播放与打开 → 可播放文件」里填 <code>.mkv .mp4</code>。如果正片都以「正片」开头，文件名模式填 <code>^正片</code>。保存后点「运行规则」。在内置播放器切到「配置匹配的文件」检查结果，切回「资源内全部文件」还能看花絮。规则递归查找，正则只看带后缀的文件名，无法按上级目录名排除文件。</p>
<h2>一个根目录里两种习惯并存</h2>
<p>假设 <code>电影/</code> 下面除了作品目录还有 <code>散片/</code>，里面全是单个视频。先在 <code>散片/</code> 上建一条只收下一层视频的资源标记，勾选「设为资源边界」。再在 <code>电影/</code> 上收第 1 层目录。检查「散片」本身没有变成一部电影，里面的视频各有一条记录。两条规则收录的资源都可以归入「电影」库。</p>
<p><strong>散片叫 <code>海岸线.mkv</code>，套用 <code>^正片</code> 后找不到可播放文件怎么办？</strong> 给整个电影库设一个低优先级方案，只填 <code>.mkv .mp4</code>。把按目录存放且使用「正片」命名的作品另加到「带花絮」库，为它设一个优先级数字更大的方案，填全扩展名和 <code>^正片</code>。可播放文件采用优先级最高的有效设置，两个扩展名列表不会合并。高优先级方案里未设置的播放器，仍能沿用电影库的选择。</p>`,
      String.raw`<p>Start with the row closest to your movie folders. The card you choose determines whether the two cuts share a rating.</p>
<table>
<thead>
<tr>
<th>What’s on disk</th>
<th>What you want</th>
<th>What to import</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>Movies/Coastline.mkv</code> and <code>Movies/Echo.mp4</code> alongside subtitle files</td>
<td>One card per film</td>
<td>Start at <code>Movies/</code> and select a video. Quick import matches recognized videos at that level. Subtitles get no separate cards.</td>
</tr>
<tr>
<td><code>Movies/Coastline/</code> contains the feature, extras and a poster</td>
<td>Find <em>Coastline</em> once and play the feature directly</td>
<td>Import level 1 folders. Limit playable files as described below.</td>
</tr>
<tr>
<td><code>Coastline/Feature-Theatrical.mkv</code> and <code>Coastline/Feature-DirectorsCut.mkv</code></td>
<td>Share one synopsis and rating, then pick a cut each time</td>
<td>Import the <code>Coastline/</code> folder. In <strong>Resource page settings → Playback &amp; previews → When multiple files can be played</strong>, select <strong>Let me choose</strong>.</td>
</tr>
<tr>
<td>You rate the two cuts and record their picture quality separately</td>
<td>Two cards you can still find together</td>
<td>Import only the two feature files or their individual edition folders. Set a <strong>Single choice</strong> property called Edition on each resource and add both to a <em>Coastline</em> collection.</td>
</tr>
</tbody>
</table>
<figure>
<img src="{{root}}imgs/guide/practices/cuts.en.svg" alt="One Coastline card lets you pick the theatrical or director’s cut at playback. Two cards let you rate each cut separately." width="880" height="300" loading="lazy" decoding="async">
<figcaption>Two cuts of the same film</figcaption></figure>
<h2>Skip extras when you press Play</h2>
<p>In the profile for these movie folders, open <strong>Resource profiles → Playback and opening → Playable Files</strong> and enter <code>.mkv .mp4</code>. If each main file starts with <code>Feature</code>, set the file name pattern to <code>^Feature</code>. Save and select <strong>Run rule</strong>. In the built-in player, select <strong>Configured file matches</strong> to check the result. Switch back to <strong>All files in resource</strong> to see the extras. The rule searches subfolders, but the regex sees only the file name including its extension. It can’t exclude a file by its parent folder’s name.</p>
<h2>Mix loose files and movie folders under one root</h2>
<p>Suppose <code>Movies/</code> also contains <code>Loose/</code> with individual videos. First add a resource mark on <code>Loose/</code> for videos one level down and enable <strong>Set as Resource Boundary</strong>. Then import level 1 folders under <code>Movies/</code>. Check that each loose video gets its own card and that <code>Loose/</code> itself gets none. Link both sets of resources to the Movies library.</p>
<p><strong>What if <code>^Feature</code> skips a loose file called <code>Coastline.mkv</code>?</strong> Give Movies a low-priority profile with just <code>.mkv .mp4</code> as playable files. Add movies that use the <code>Feature</code> naming convention to a second library called Movies with extras. Give its profile a higher priority number and specify both extensions and <code>^Feature</code>. The highest-priority playable file setting wins. The extension lists don’t combine. Leave the player unset in the second profile to use the player from Movies.</p>`,
    ],
  },
  {
    slug: "tonight",
    group: "screen",
    title: ["今晚看什么", "What to watch tonight"],
    summary: ["用目录、片长和字幕语言，找一部两小时内能看完的科幻片。", "Combine genre, runtime and subtitle filters to find a sci-fi film under two hours."],
    art: "tonight",
    body: [
      String.raw`<p>想在两小时内看完一部有中文字幕的科幻片，可以让不同来源各自提供最可靠的信息。</p>
<ol>
<li><strong>沿用自己的分类。</strong> 如果路径是 <code>电影/科幻/蓝鲸气象站/</code>，在「电影」上收第 2 层目录。新建多选属性「类型」，给同层资源加一条属性标记。取值基准选「标记所在路径」，按层级取 <code>+1</code>，得到「科幻」。若所有电影平铺在一起，可手填类型，或从增强器取类型。</li>
<li><strong>补片长。</strong> 新建数字属性「片长（分钟）」，可以先手填。想批量获取时，在「系统 → 第三方配置 → TMDB」填入 API Key。打开电影方案的「元数据增强」，将 TMDB 的「时长」绑定到该属性，按需绑定「标题」「发行日期」和封面。用「验证配置」对一部真实电影执行增强。电影检索取首个结果，先核对片名、年份和分钟数，再保存并「运行规则」。</li>
<li><strong>记下自己验证过的字幕。</strong> 新建多选属性「字幕语言」，在详情里勾选实际可用的语言。在资源页选「全部满足」，组合 <code>类型含科幻</code>、<code>片长（分钟）不大于 120</code>、<code>字幕语言含简体中文</code>。</li>
</ol>
<figure>
<img src="{{root}}imgs/guide/practices/tonight.zh.svg" alt="筛选两小时内有简中字幕的科幻片，118 分钟的《蓝鲸气象站》入选，145 分钟的加长版超时。" width="880" height="301" loading="lazy" decoding="async">
<figcaption>按片长和字幕语言选片</figcaption></figure>
<p>这样，片长 118 分钟且有简中的《蓝鲸气象站》会入选，145 分钟的加长版会被排除。要区分剪辑版，请按版本收录并填本地版本的实际片长，网站常常只列一个时长。</p>
<p><a href="{{lang}}guide/walkthrough/#browse">查看资源页的筛选面板</a></p>`,
      String.raw`<p>You have two hours for a sci-fi film with Chinese subtitles. Each part of that search can come from a different source.</p>
<ol>
<li><strong>Use your existing categories.</strong> For <code>Movies/Sci-Fi/Blue Whale Weather Station/</code>, import level 2 folders under <code>Movies/</code>. Create a multiple-choice Genre property and add a property mark for resources at the same level. Set <strong>Value base path</strong> to <strong>Mark location</strong> and use level <code>+1</code> to get <code>Sci-Fi</code>. If your movies all sit in one folder, enter genre manually or get it from an enhancer.</li>
<li><strong>Fill in running times.</strong> Create a numeric property called Runtime (minutes). You can enter values by hand. To fetch them in bulk, enter your API key under <strong>System → Third Party Config → TMDB</strong>. Open <strong>Metadata enhancement</strong> in the movie profile and map TMDB’s <strong>Runtime</strong> to your new field. You can also map <strong>Title</strong>, <strong>Release Date</strong> and <strong>Cover</strong>. Use <strong>Validate Configuration</strong> to run the enhancer on one real film. TMDB movie search uses the first result, so check the title, year and minutes before you save and select <strong>Run rule</strong>.</li>
<li><strong>Record subtitles you’ve checked.</strong> Create a <strong>Multiple choice</strong> property called Subtitle languages. In each film’s details, select the languages that actually work. On the resource page choose <strong>Match all</strong> and combine <code>Genre contains Sci-Fi</code>, <code>Runtime (minutes) at most 120</code> and <code>Subtitle languages contains Simplified Chinese</code>.</li>
</ol>
<figure>
<img src="{{root}}imgs/guide/practices/tonight.en.svg" alt="The 118-minute sci-fi film Blue Whale Weather Station has Simplified Chinese subtitles and fits the two-hour limit. The 145-minute cut is too long." width="880" height="301" loading="lazy" decoding="async">
<figcaption>Choose by runtime and subtitle language</figcaption></figure>
<p>The 118-minute <em>Blue Whale Weather Station</em> with Simplified Chinese subtitles qualifies. The 145-minute extended edition falls outside the time limit. To distinguish cuts, import each one separately and record its actual runtime. A website may list a single runtime for the film.</p>
<p><a href="{{lang}}guide/walkthrough/#browse">See the resource filter panel</a></p>`,
    ],
  },
  {
    slug: "seasons",
    group: "screen",
    title: ["剧集按整剧、季还是集收录？", "One card per show, season or episode?"],
    summary: ["按自己的追剧习惯收录，把同名的 S01 文件夹显示为不同剧集。", "Choose how to track a show and tell identical S01 folders apart."],
    art: "seasons",
    body: [
      String.raw`<p>一部剧有两季，每季两集。想给整部剧打一次分，就让它在列表里只占 <strong>1 张卡</strong>。想把第一季标为「看完」、第二季标为「在追」，就按季收成 <strong>2 张卡</strong>。想单独收藏其中一集，就按集收成 <strong>4 张卡</strong>。三种做法用的是同一批文件。</p>
<figure>
<img src="{{root}}imgs/guide/practices/seasons.zh.svg" alt="剧集/雾港/ 可收为一部剧、两季或四集。S01/ 下有 S01E01.mkv、S01E01.ass 和 S01E02.mkv，S02/ 下有 S02E01.mkv 和 S02E02.mkv。" width="880" height="399" loading="lazy" decoding="async">
<figcaption>按整剧、季或集收录</figcaption></figure>
<p>打开「媒体库 → 收录与归类 → 快速收录」，以 <code>剧集/</code> 为起点，分别点选下表中的示例，<strong>只保存适合自己的那一种</strong>。</p>
<table>
<thead>
<tr>
<th>你通常怎么找剧</th>
<th>点选示例</th>
<th>预览</th>
<th>日常用法</th>
</tr>
</thead>
<tbody>
<tr>
<td>看完写一篇总评</td>
<td><code>雾港/</code></td>
<td>1 个目录</td>
<td>给全剧打分，在资源内选集播放。</td>
</tr>
<tr>
<td>等一季完结再看</td>
<td><code>S01/</code></td>
<td>2 个目录</td>
<td>自建「观看状态」单选属性，分别标为「已看完」和「待看」。</td>
</tr>
<tr>
<td>每周追更或重温单集</td>
<td><code>S01E01.mkv</code></td>
<td>4 个视频</td>
<td>单集可以单独评分、加入播放列表。下周同步后，新的一集单独出现。</td>
</tr>
</tbody>
</table>
<h2>解决满屏都是 S01 的问题</h2>
<p>按季收录时，在「剧集」上加两条匹配第 2 层资源的属性标记，取值基准都选「每个资源」。取 <code>-1</code> 填「剧名」，取 <code>0</code> 填「季号」。在剧集方案「显示名称」中插入这两个属性，组成 <code>{剧名} · {季号}</code>。两条记录就会显示为「雾港 · S01」和「雾港 · S02」，磁盘目录仍叫 <code>S01</code>、<code>S02</code>。</p>
<p><strong>2.5 测试版</strong> 可以在添加属性标记时点「选个例子帮我填」，选已收录的 <code>S01/</code>，取「上一级目录名」填剧名。先看取值示例里是否出现「雾港」，再保存并同步。</p>
<h2>只有部分剧分季</h2>
<p><code>老剧/剧名/01.mkv</code> 和 <code>新剧/剧名/S01/01.mkv</code> 适合分别在「老剧」「新剧」建规则。想逐集看，就分别匹配第 2、3 层视频，再归入同一个「剧集」库。</p>
<details>
<summary>查看逐集收录后的资源列表和筛选条件（2.5 测试版）</summary>
<figure>
<img src="{{root}}imgs/v25/resource-tabs-color-filter-cn.png" alt="《海风岛四季物语》每集各有一张卡片，左侧可按媒体库、观看状态和题材筛选。" width="1249" height="858" loading="lazy" decoding="async">
</figure>
</details>`,
      String.raw`<p>Imagine a show with two seasons and two episodes per season. Want to rate the whole show once? Give it <strong>one card</strong>. Want to mark season one as finished and season two as in progress? Use <strong>two cards</strong>. Want to save a favorite episode to a playlist? Give each episode its own card for a total of <strong>four</strong>. All three approaches work with the same files.</p>
<figure>
<img src="{{root}}imgs/guide/practices/seasons.en.svg" alt="Import Shows/Fog Harbor/ as one show, two seasons or four episodes. S01/ holds S01E01.mkv, S01E01.ass and S01E02.mkv. S02/ holds S02E01.mkv and S02E02.mkv." width="880" height="399" loading="lazy" decoding="async">
<figcaption>Series, seasons or episodes</figcaption></figure>
<p>Open <strong>Media Library → Add &amp; organize → Quick import</strong>, start at <code>Shows/</code> and try each sample. <strong>Save only the rule that suits you.</strong></p>
<table>
<thead>
<tr>
<th>How you watch</th>
<th>Select</th>
<th>Preview</th>
<th>How to use the result</th>
</tr>
</thead>
<tbody>
<tr>
<td>Review the entire show once</td>
<td><code>Fog Harbor/</code></td>
<td>1 folder</td>
<td>Rate the show and choose an episode inside the resource.</td>
</tr>
<tr>
<td>Wait until a season is complete</td>
<td><code>S01/</code></td>
<td>2 folders</td>
<td>Create a <strong>Single choice</strong> property called Watch status. Mark season one Finished and season two To watch.</td>
</tr>
<tr>
<td>Follow weekly or replay a favorite episode</td>
<td><code>S01E01.mkv</code></td>
<td>4 videos</td>
<td>Rate a single episode or add it to a playlist. Next week’s episode gets a card of its own after you sync.</td>
</tr>
</tbody>
</table>
<h2>Tell all those S01 folders apart</h2>
<p>For a resource per season, add two property marks to <code>Shows/</code> that match level 2 resources. Use <strong>Each resource</strong> as the base for both. Read level <code>-1</code> into Show title and level <code>0</code> into Season. Insert both properties in the profile’s <strong>Display name</strong> field to form <code>{Show title} · {Season}</code>. The cards read <em>Fog Harbor · S01</em> and <em>Fog Harbor · S02</em>. The folders on disk stay <code>S01</code> and <code>S02</code>.</p>
<p>In the <strong>2.5 beta</strong>, choose <strong>Fill from an example</strong> when adding the Show title property mark. Select the imported <code>S01/</code> folder and choose <strong>Parent folder</strong>. Check that the example values include <code>Fog Harbor</code>, then save and sync.</p>
<h2>Only some shows have season folders</h2>
<p>For <code>Old shows/Title/01.mkv</code> and <code>New shows/Title/S01/01.mkv</code>, put separate rules on <code>Old shows/</code> and <code>New shows/</code>. To get a card per episode, match videos at levels 2 and 3 respectively and link both to the same Shows library.</p>
<details>
<summary>View episode cards and filters (2.5 beta, Chinese interface)</summary>
<figure>
<img src="{{root}}imgs/v25/resource-tabs-color-filter-cn.png" alt="Each episode has its own card. The panel on the left filters by library, watch status and theme." width="1249" height="858" loading="lazy" decoding="async">
</figure>
</details>`,
    ],
  },
  {
    slug: "anime",
    group: "screen",
    title: ["动画的播出季度、分季和续作", "Anime seasons and sequels"],
    summary: ["按播出季度找番，核对连续编号的分集，再追踪续集和外传。", "Find shows by air date, check episode numbering and track sequels and side stories."],
    art: "anime",
    body: [
      String.raw`<figure>
<img src="{{root}}imgs/guide/practices/anime.zh.svg" alt="这套合辑连续编号到第 25 集。对照分集表，总第 13 集对应第二季第 1 集 S02E01。" width="880" height="342" loading="lazy" decoding="async">
<figcaption>连续集号与季内集号</figcaption></figure>
<ul>
<li><strong>按播出季度回顾。</strong> 对 <code>动画/2025-04/雾港 S02/</code> 收第 2 层目录，属性标记从「动画」往下取 <code>+1</code> 填「播出季度」。筛 <code>2025-04</code> 就能重看当季新番。想找所有第二季时，可以另用「季号」记录 <code>S02</code>。</li>
<li><strong>合辑从第 01 集编到 25 集。</strong> 想保留发行包时，直接把合辑目录收成一条。想在磁盘上拆季时，先在「工具 → 资源文件夹命名」选动画并「扫描并预览」。部分作品有官方分集表，可逐集核对总第 13 集是否对应第二季第 1 集。检查字幕、特典和剧场版归属后再勾选应用。应用会移动文件并保留组内文件原名。目前识别范围是动画。<a href="https://github.com/anobaka/Bakabase/blob/main/docs/local-file-organization/resource-folder-naming.md">分季依据与手动调整</a></li>
<li><strong>只想知道有没有续集或外传。</strong> 在「数据管理 → 集合」建系列集合，在这个集合的「设置」里关闭「自动获取缺失资源」并保存。打开「订阅 → 添加订阅」，来源选 Bangumi，类型选「系列」。填条目链接或 ID，「跟随的关联类型」选「续集」「外传」，明确选择「所属集合」。保存订阅后点「立即检查」。首次检查建立清单，此后保持服务运行和订阅启用。订阅发现的是关联作品，逐集缺口需要另行核对，取得文件也需要可用的来源。</li>
</ul>
<details>
<summary>查看分季建议和字幕归属的核对界面</summary>
<figure>
<img src="{{root}}imgs/v24/resource-folder-naming.png" alt="《云路灯塔》分为两季，第一季展开原视频与字幕，第二季已勾选，右侧列出目标文件夹名。" width="1072" height="890" loading="lazy" decoding="async">
</figure>
</details>`,
      String.raw`<figure>
<img src="{{root}}imgs/guide/practices/anime.en.svg" alt="In this 25-episode release, the episode guide places episode 13 at the start of season two as S02E01." width="880" height="342" loading="lazy" decoding="async">
<figcaption>Overall and season episode numbers</figcaption></figure>
<ul>
<li><strong>Revisit a broadcast season.</strong> For <code>Anime/2025-04/Fog Harbor S02/</code>, import level 2 folders. Use a property mark to read level <code>+1</code> from <code>Anime/</code> into Broadcast season. Filter for <code>2025-04</code> to find shows that aired that April. Record the story season separately so you can also find season two.</li>
<li><strong>Handle a release numbered from 01 to 25.</strong> To keep the release intact, import its folder as one resource. To split it into seasons on disk, open <strong>Tools → Resource folder naming</strong>, choose <strong>Anime</strong> and select <strong>Scan and preview</strong>. Some shows have an official episode guide. Check whether episode 13 overall is season two’s first episode. Review where the subtitles, specials and movies will go before selecting groups to apply. Applying moves the files and keeps their original names within each group. The tool currently recognizes anime. <a href="https://github.com/anobaka/Bakabase/blob/main/docs/local-file-organization/resource-folder-naming.md">Season detection and manual adjustments in Chinese</a></li>
<li><strong>Look for sequels and side stories.</strong> Create a series collection under <strong>Data Management → Collections</strong>. In its <strong>Settings</strong> tab, turn off <strong>Get missing resources automatically</strong> and save. Open <strong>Subscriptions → Add subscription</strong>, choose <strong>Bangumi</strong> and <strong>Series</strong>, and enter a subject URL or ID. Under <strong>Relations to follow</strong>, choose <strong>续集</strong> (sequel) and <strong>外传</strong> (side story). Explicitly select the destination <strong>Collection</strong>. Save the subscription and select <strong>Check now</strong>. The first check builds the list. Keep the service running and the subscription enabled for future checks. The subscription finds related works. You still need to check for missing episodes separately and provide a usable source to obtain files.</li>
</ul>
<details>
<summary>View the season and subtitle review screen (Chinese interface)</summary>
<figure>
<img src="{{root}}imgs/v24/resource-folder-naming.png" alt="The first season expands to show its videos and subtitles. The second is selected. Each group shows its proposed folder name." width="1072" height="890" loading="lazy" decoding="async">
</figure>
</details>`,
    ],
  },
  {
    slug: "comics",
    group: "collection",
    title: ["漫画和图集", "Comics and art books"],
    summary: ["把散图和压缩包按卷收录，再用作者卡片跨库找作品。", "Import loose pages and archives by volume, then find an artist across libraries."],
    art: "comics",
    body: [
      String.raw`<figure>
<img src="{{root}}imgs/guide/practices/comics.zh.svg" alt="按作者林舟找到三条资源。漫画/林舟/潮汐/ 下有含 001.jpg、002.jpg 的 01/ 目录和 02.cbz，画集/林舟/沿海速写/ 下有 001.jpg。" width="880" height="434" loading="lazy" decoding="async">
<figcaption>跨库查找同一位作者</figcaption></figure>
<h2>按卷阅读</h2>
<p>以「漫画」为起点，第 3 层收目录，再用一条规则收同层的 <code>.cbz</code> 文件。结果是第 01、02 卷两条资源，翻页时才看到图片。要给整套作品打一次分，就改收第 2 层的「潮汐」目录。压缩卷可把 <code>.cbz</code> 加到可播放文件，在桌面端指定漫画阅读器。</p>
<h2>按作者找作品</h2>
<p>保留漫画的两条卷记录，在「画集」上收第 2 层目录。两边复用同一个单行文本属性「作者」，各自从起点取 <code>+1</code> 得到「林舟」。漫画再以每卷为基准取 <code>-1</code> 填「系列」，得到「潮汐」。现在筛「作者 = 林舟」，能同时找到两卷漫画和一本画集。</p>
<ul>
<li>习惯用 <code>[林舟] 沿海速写/</code> 命名时，作者属性以「每个资源」为基准，选「用正则提取名称」，填 <code>^\[([^\]]+)\]</code>，第一个捕获组得到「林舟」。</li>
<li>想浏览作者名录时，打开「数据管理 → 数据卡片 → 新建卡片类型」。先添加「作者」，在「基础配置」中把它勾选为标识属性，再在「自动关联资源」中把它勾选为匹配属性，前者区分卡片，后者查找作品。展示名称模板填 <code>{作者}</code>。用「创建初始数据 → 仅使用资源中的值」，先核对预计数量。点林舟卡片上的搜索按钮，检查是否找到上述三条资源。</li>
<li>只想持续收集林舟的作品时，在集合的「筛选条件」里保存 <code>作者 = 林舟</code>。这会从全库自动纳入匹配项，笔名不同的特例还可以手动加入。</li>
</ul>`,
      String.raw`<figure>
<img src="{{root}}imgs/guide/practices/comics.en.svg" alt="Searching for Lin Zhou finds three works. Comics/Lin Zhou/Tides/ holds 01/ with 001.jpg and 002.jpg, plus 02.cbz. Art books/Lin Zhou/Coastal Sketches/ holds 001.jpg." width="880" height="434" loading="lazy" decoding="async">
<figcaption>One artist across libraries</figcaption></figure>
<h2>Read one volume at a time</h2>
<p>Under <code>Comics/</code> import folders at level 3 and use a second rule for <code>.cbz</code> files at the same level. You’ll see two resources, volumes 01 and 02. Open volume 01 to flip through its pages. To give the whole series a single rating, import the <code>Tides/</code> folder at level 2 instead. For archives, add <code>.cbz</code> to playable files and choose a comic reader in the desktop app.</p>
<h2>Find an artist across libraries</h2>
<p>Keep the comics by volume and import level 2 folders under <code>Art books/</code> for one resource per book. Create a <strong>Single-line text</strong> property named Artist and reuse it in both libraries. Read level <code>+1</code> from each starting folder to get <code>Lin Zhou</code>. For the comics, also read level <code>-1</code> from each volume into Series to get <code>Tides</code>. Filtering for <code>Artist = Lin Zhou</code> should now return both volumes and the art book.</p>
<ul>
<li>For a folder named <code>[Lin Zhou] Coastal Sketches/</code>, base the Artist property on <strong>Each resource</strong>, choose <strong>Extract with regex</strong> and enter <code>^\[([^\]]+)\]</code>. The first capture group gives you <code>Lin Zhou</code>.</li>
<li>To browse an artist directory, open <strong>Data Management → Data Cards → New Card Type</strong>. Add Artist, then select it under <strong>Identity Properties</strong>. It now appears under <strong>Match Properties</strong>, where you can select it for automatic linking. The first identifies each card and the second finds the artist’s works. Enter <code>{Artist}</code> in <strong>Display Name Template</strong>. Choose <strong>Create Initial Data → Only from resource values</strong> and check the estimated count first. Use the search button on Lin Zhou’s card to confirm you get all three resources.</li>
<li>To keep collecting this artist’s work, save <code>Artist = Lin Zhou</code> under a collection’s <strong>Filter criteria</strong>. Matching resources across the catalog join automatically. You can still add exceptions manually, such as a book published under a pen name.</li>
</ul>`,
    ],
  },
  {
    slug: "audio",
    group: "collection",
    title: ["音乐和音声", "Music and audio"],
    summary: ["整张播放时跳过试听，按单曲建歌单，按声优找广播剧。", "Skip samples, build playlists by track and find audio dramas by voice actor."],
    art: "audio",
    body: [
      String.raw`<p><code>音乐/林舟/潮汐原声/</code> 里有 <code>01 序曲.flac</code>、<code>02 夜航.flac</code>、<code>试听.flac</code> 和 <code>封面.jpg</code>。</p>
<figure>
<img src="{{root}}imgs/guide/practices/audio.zh.svg" alt="《潮汐原声》只播放编号曲目《序曲》和《夜航》，跳过试听和封面。" width="880" height="338" loading="lazy" decoding="async">
<figcaption>专辑里的两首正曲</figcaption></figure>
<ul>
<li><strong>整张听。</strong> 收第 2 层专辑目录，从上级目录取艺术家。音乐方案的可播放文件填 <code>.flac</code>，文件名模式填 <code>^[0-9]{2}\s</code>。运行规则后，配置匹配的文件里应只有两首编号曲目。</li>
<li><strong>挑单曲做歌单。</strong> 如果要单独给《夜航》打分，按第 3 层文件收录，从每条资源取 <code>-1</code> 填专辑、<code>-2</code> 填艺术家，再选单曲加入播放列表。仅按 <code>.flac</code> 收录也会收到试听文件，需要在资源标记里限制名称，播放规则只影响打开哪些文件。</li>
<li><strong>按声优找广播剧。</strong> 对 <code>音声/社团名/作品名/</code> 收第 2 层作品目录，从上一级取「社团」，再把参演者填进「声优」多选属性。选一位声优就能找到不同社团的作品，一部多人合演的广播剧也只占一张卡。</li>
</ul>
<details>
<summary>查看如何把不同媒体库里的资源加入播放列表（2.5 测试版）</summary>
<figure>
<img src="{{root}}imgs/v25/playlist-manager-picker-cn.png" alt="播放列表中同时有电影、原声与广播剧，右侧可以按媒体库筛选并添加新条目。" width="1249" height="858" loading="lazy" decoding="async">
</figure>
</details>`,
      String.raw`<p><code>Music/Lin Zhou/Tides Soundtrack/</code> contains <code>01 Overture.flac</code>, <code>02 Night Voyage.flac</code>, <code>Sample.flac</code> and <code>Cover.jpg</code>.</p>
<figure>
<img src="{{root}}imgs/guide/practices/audio.en.svg" alt="The Tides Soundtrack rule plays 01 Overture and 02 Night Voyage, skipping the sample and cover." width="880" height="338" loading="lazy" decoding="async">
<figcaption>Two tracks from one album</figcaption></figure>
<ul>
<li><strong>Play the album.</strong> Import the level 2 album folder and read Artist from its parent. Set playable files in the music profile to <code>.flac</code> with the file name pattern <code>^[0-9]{2}\s</code>. Run the rule. <strong>Configured file matches</strong> should contain just the two numbered tracks.</li>
<li><strong>Build a playlist track by track.</strong> To rate <em>Night Voyage</em> separately, import files at level 3. Read level <code>-1</code> from each resource into Album and <code>-2</code> into Artist. Add individual songs to your playlist. Matching every <code>.flac</code> also imports the sample. To keep it off the resource list, restrict names in the resource mark. Playback rules only control which files open.</li>
<li><strong>Find audio dramas by voice actor.</strong> For <code>Audio/Studio/Title/</code>, import level 2 folders. Read Studio from the parent folder and add the cast to a multiple-choice Voice actors property. Filter by one performer to find their work across studios. An ensemble production still gets just one card.</li>
</ul>
<details>
<summary>View a playlist with entries from several libraries (2.5 beta, Chinese interface)</summary>
<figure>
<img src="{{root}}imgs/v25/playlist-manager-picker-cn.png" alt="The playlist contains movies, music and audio drama. Use the panel on the right to filter by library and add entries." width="1249" height="858" loading="lazy" decoding="async">
</figure>
</details>`,
    ],
  },
  {
    slug: "games",
    group: "collection",
    title: ["本地游戏和多个版本", "Local games and editions"],
    summary: ["指定启动程序，分开记录原版和重制版，和 Steam 共用待玩清单。", "Pick the right launcher, separate editions and share a backlog with Steam."],
    art: "games",
    body: [
      String.raw`<figure>
<img src="{{root}}imgs/guide/practices/games.zh.svg" alt="游戏/雾港/ 只收一张卡。启动规则选中 Start.exe，跳过 Config.exe、Uninstall.exe 和原声带/01 序曲.flac。" width="880" height="338" loading="lazy" decoding="async">
<figcaption>指定游戏启动程序</figcaption></figure>
<h2>想从封面直接进游戏</h2>
<p>在 Windows 桌面一体版中，以 <code>游戏/</code> 为起点收第 1 层目录。预览里应该只有《雾港》一张卡。先确认平时用来启动游戏的程序，再配置这批游戏的打开方式。</p>
<ol>
<li>在「媒体库 → 资源扩展设置」中限定到使用同名启动程序的游戏。在「播放与打开 → 可播放文件」填 <code>.exe</code>，文件名模式填 <code>^Start\.exe$</code>，保存后点「运行规则」。例子里只应匹配 <code>Start.exe</code>，设置、卸载程序和原声带都不会入选。</li>
<li>在「播放设置」中优先选择「本机文件 · 自定义播放器」。确认没有播放器接管 <code>.exe</code> 或所有文件类型，让系统直接打开已核对的程序。规则会递归查找，遇到子目录里也有同名程序时，先选「让我选择」核对路径。</li>
</ol>
<h2>想保留原版和重制版</h2>
<p>如果目录是 <code>游戏/雾港/原版/</code> 和 <code>游戏/雾港/重制版/</code>，想分别评分就收第 2 层。以「每个资源」为基准取 <code>-1</code> 填「游戏名」、<code>0</code> 填「版本」，显示名称用 <code>{游戏名} · {版本}</code>。只关心通关一次的玩家可以收第 1 层，播放时再选版本。</p>
<h2>和 Steam 共用待玩清单</h2>
<p>建一个单选属性「游玩状态」，选项用「想玩、进行中、已通关」。给本地版《雾港》和一款已同步的 Steam 游戏都填「想玩」。在「数据管理 → 集合」新建「周末待玩」，把 <code>游玩状态 = 想玩</code> 保存为筛选条件，在集合的「设置」里关闭「自动获取缺失资源」并保存。两款游戏都会入选。想让状态决定去留，就只用条件纳入，手动加入的成员在状态改变后仍会保留。</p>`,
      String.raw`<figure>
<img src="{{root}}imgs/guide/practices/games.en.svg" alt="Games/Fog Harbor/ gets one card. Only Start.exe launches. Config.exe, Uninstall.exe and Soundtrack/01 Overture.flac stay out of the list." width="880" height="338" loading="lazy" decoding="async">
<figcaption>Choosing the launcher</figcaption></figure>
<h2>Launch the game from its cover</h2>
<p>In the Windows desktop app, import level 1 folders under <code>Games/</code>. Expect just one card for <em>Fog Harbor</em>. Check which program you normally use to start the game before setting up playback.</p>
<ol>
<li>In <strong>Media Library → Resource profiles</strong>, limit the profile to games with the same launcher name. Under <strong>Playback and opening → Playable Files</strong>, enter <code>.exe</code> and set <strong>File Name Pattern</strong> to <code>^Start\.exe$</code>. Save and select <strong>Run rule</strong>. Only <code>Start.exe</code> should match. The setup utility, uninstaller and soundtrack stay out of the list.</li>
<li>In <strong>Playback settings</strong>, put <strong>Local file · Custom player</strong> first. Check that no player handles <code>.exe</code> or all file types so the system opens the program you verified. The rule searches subfolders too. If several files share the name, use <strong>Let me choose</strong> and check the path.</li>
</ol>
<h2>Keep the original and the remaster</h2>
<p>With <code>Games/Fog Harbor/Original/</code> and <code>Games/Fog Harbor/Remastered/</code>, import level 2 folders for separate ratings. Read level <code>-1</code> from <strong>Each resource</strong> into Game title and level <code>0</code> into Edition. Use <code>{Game title} · {Edition}</code> as the display name. If you only want to track whether you’ve finished the game once, import the level 1 folder and choose an edition at launch.</p>
<h2>Share a backlog with Steam</h2>
<p>Create a single-choice Play status property with Want to play, Playing and Finished. Set both the local copy of <em>Fog Harbor</em> and a synced Steam game to Want to play. Under <strong>Data Management → Collections</strong>, create <em>Weekend backlog</em>, save <code>Play status = Want to play</code> as its filter and turn off <strong>Get missing resources automatically</strong> under <strong>Settings</strong>. Both games should appear. Use just the filter if you want games to leave when their status changes. Manually added members stay in the collection.</p>`,
    ],
  },
  {
    slug: "steam",
    group: "collection",
    title: ["管理 Steam 游戏库", "Manage your Steam library"],
    summary: ["核对账号和安装状态，按开发商挑游戏，再在要玩的设备上启动。", "Check ownership and installation, browse by developer and launch on the right device."],
    art: "steam",
    body: [
      String.raw`<h2>账号里有哪些游戏、这台电脑装了哪些、周末想玩哪款？</h2>
<p>一款游戏可以已经在 Steam 库里，尚未安装，同时出现在<a href="{{lang}}best-practices/games/">周末待玩清单</a>。同步结果可能还包括玩过的免费游戏，别把它当成购买记录。</p>
<figure>
<img src="{{root}}imgs/guide/practices/steam.zh.svg" alt="同步后能看到 Steam 账号里的游戏。已安装状态取决于服务端能找到的目录，启动请求交给当前设备的 Steam。" width="880" height="305" loading="lazy" decoding="async">
<figcaption>账号同步、安装检测与本机启动</figcaption></figure>
<h2>先同步，再选游戏</h2>
<ol>
<li>想核对游戏电脑上的安装情况，就在那台电脑的 Bakabase 桌面一体版切到本机服务。打开 <strong>其他平台 → Steam → 配置 → 账号配置 → 添加账号</strong>，填写备注名称、API Key 和个人的 64 位数字 Steam ID，保存。配置页提供「获取 Steam API Key」入口。Steam ID 标识账号，App ID 标识游戏。</li>
<li>回 Steam 页点「立即同步」并确认。完成后搜一款熟悉的游戏名或 App ID，核对「账号」「游戏时间」「上次游玩」和「已安装」。「刷新」只重读当前列表。日常同步可不勾「重新获取详细数据」，它会清除该来源缓存的元数据和封面。</li>
<li>等待后台同步资源，在「资源」页筛 <code>来源包含 Steam</code>。即使还没安装，也能给游戏填「游玩状态」。想找同一工作室的下一款游戏，在 Steam 的「配置 → 元数据同步」把「开发商」映射到同名多选属性。商店详情到达后，组合 <code>开发商包含目标工作室</code> 和 <code>游玩状态 = 想玩</code>。已有缓存详情时，可用「重新应用映射」更新该来源的所有关联资源。</li>
</ol>
<h2>启动、安装和持续跟踪</h2>
<table>
<thead>
<tr>
<th>想做什么</th>
<th>在哪里操作</th>
<th>怎么检查</th>
</tr>
</thead>
<tbody>
<tr>
<td>现在就玩</td>
<td>在 Steam 页点「通过 Steam 启动」，或在资源播放菜单选「在此设备用 Steam 打开」。</td>
<td>请求交给当前设备的 Steam，请确认客户端已安装、登录了合适的账号，并允许打开 Steam 链接。</td>
</tr>
<tr>
<td>给已同步的游戏补上本地文件</td>
<td>在资源所属服务打开未落地游戏的「获取资源文件」，选 Steam 来源和「平台获取或关联已有文件」，点「按工作流获取」。</td>
<td>找到已有安装目录时原地关联。需要安装时，由服务端所在电脑打开 Steam 安装窗口，在 Steam 里确认。以后换盘也用 Steam 移动游戏。</td>
</tr>
<tr>
<td>让集合跟着账号库更新</td>
<td>在 Steam 配置的「自动同步」里设置同步间隔（分钟）。另建「Steam 全库」集合，先在集合的「设置」里关闭「自动获取缺失资源」并保存。打开「订阅 → 添加订阅」，选 Steam 的「游戏库」，明确选择所属集合，保存订阅后点「立即检查」。</td>
<td>订阅读取 Bakabase 已同步的游戏清单。新游戏没出现时先同步平台，再检查订阅。集合进度按本地文件计算，未安装的游戏即使已经拥有，也可能显示「缺失」。</td>
</tr>
</tbody>
</table>
<h2>为什么游戏电脑能启动，Docker 却显示未安装？</h2>
<p>「已安装」反映运行 Bakabase 服务的环境能检测到的 Steam 安装目录。浏览器打开 Docker 页面不会把游戏电脑的安装目录传给服务器。无桌面的服务端可以关联它能访问的已有安装目录，不能替另一台电脑弹出安装窗口。</p>`,
      String.raw`<h2>What’s in your account, what’s installed here and what do you want to play?</h2>
<p>A game can already be in your Steam library and on your <a href="{{lang}}best-practices/games/">weekend backlog</a> before you install it. The synced list can also include free games you’ve played, so use your purchase history to verify purchases.</p>
<figure>
<img src="{{root}}imgs/guide/practices/steam.en.svg" alt="Sync lists games in your Steam account. The server detects installed games, and Steam on the current device handles launch requests." width="880" height="305" loading="lazy" decoding="async">
<figcaption>Sync, installation detection and launching</figcaption></figure>
<h2>Sync and pick a game</h2>
<ol>
<li>To check installations on your gaming PC, use the desktop app on that PC and switch to its own server. Open <strong>Other Platforms → Steam → Configure → Accounts → Add Account</strong>. Enter a label, your API key and your personal numeric 64-bit Steam ID, then save. The form includes a <strong>Get Steam API Key</strong> link. The Steam ID identifies your account. An App ID identifies a game.</li>
<li>On the Steam page, select <strong>Sync now</strong> and confirm. When it finishes, search by game name or App ID. Check <strong>Account</strong>, <strong>Playtime</strong>, <strong>Last played</strong> and <strong>Installed</strong>. <strong>Refresh</strong> only reloads the current list. Leave <strong>Re-fetch metadata</strong> unchecked for routine syncs. It clears cached metadata and covers for this source.</li>
<li>Let the background resource sync finish, then filter the <strong>Resource</strong> page by <code>Source contains Steam</code>. You can set Play status even for uninstalled games. To find another game by a favorite studio, open Steam’s <strong>Configure → Metadata Sync</strong> and map <strong>Developers</strong> to a multiple-choice property of the same name. Once store details arrive, combine <code>Developers contains your studio</code> with <code>Play status = Want to play</code>. <strong>Re-apply Mappings</strong> updates all linked resources from that source with cached details.</li>
</ol>
<h2>Launching, installing and keeping up with new games</h2>
<table>
<thead>
<tr>
<th>What you want</th>
<th>Where to go</th>
<th>What to check</th>
</tr>
</thead>
<tbody>
<tr>
<td>Play now</td>
<td>Select <strong>Launch in Steam</strong> on the Steam page or <strong>Open in Steam on this device</strong> in a resource’s playback menu.</td>
<td>The request goes to Steam on the device you’re using. Install the client, sign in to the right account and allow Steam links to open.</td>
</tr>
<tr>
<td>Attach an installation to a synced game</td>
<td>On the server that owns the resource, open <strong>Get resource files</strong> on a game with no local files. Choose Steam and <strong>Obtain or link platform files</strong>, then <strong>Acquire with workflow</strong>.</td>
<td>Bakabase links an existing installation in place. If installation is needed, confirm the Steam dialog on the computer running the server. Use Steam to move the game to another drive later.</td>
</tr>
<tr>
<td>Follow the whole library</td>
<td>Set an interval in minutes under <strong>Auto Sync</strong> in Steam settings. Create a separate <em>Steam library</em> collection. Under <strong>Settings</strong>, turn off <strong>Get missing resources automatically</strong> and save. Under <strong>Subscriptions → Add subscription</strong>, choose Steam and <strong>Library</strong>, select the destination collection, save and select <strong>Check now</strong>.</td>
<td>The subscription reads the list already synced to Bakabase. If a new game is missing, sync Steam first, then check the subscription. Collection progress counts local files, so games you own but haven’t installed may appear as missing.</td>
</tr>
</tbody>
</table>
<h2>Why can I play on my PC while Docker shows the game as uninstalled?</h2>
<p>The <strong>Installed</strong> column reflects what the Bakabase server can detect in its own environment. Opening Docker’s web interface on your gaming PC doesn’t expose its Steam folders to the container. A headless server can link an existing installation folder it can access. It can’t open an installation dialog on another computer.</p>`,
    ],
  },
  {
    slug: "books",
    group: "collection",
    title: ["小说和电子书", "Novels and ebooks"],
    summary: ["为整书、分卷或不同格式建卡，筛出编号章节并记录阅读进度。", "Track books, volumes or formats and filter numbered chapters for your reader."],
    art: "books",
    body: [
      String.raw`<p>假设 <code>小说/林舟/潮汐/</code> 里有 <code>01.epub</code>、<code>01.pdf</code> 和 <code>02.epub</code>。先决定你想给整部小说、一卷书还是某个版本写读后感。</p>
<figure>
<img src="{{root}}imgs/guide/practices/books.zh.svg" alt="《潮汐》按整书收成一张卡，只收两卷 EPUB 得两张卡，另收第 01 卷 PDF 则有三张卡。" width="880" height="342" loading="lazy" decoding="async">
<figcaption>按整本、卷或格式管理</figcaption></figure>
<table>
<thead>
<tr>
<th>阅读习惯</th>
<th>以 <code>小说/</code> 为起点的收录方式</th>
<th>结果</th>
</tr>
</thead>
<tbody>
<tr>
<td>按作品记进度</td>
<td>收第 2 层的「潮汐」目录</td>
<td>1 张卡。自建「阅读状态」单选属性和「读到第几章」数字属性，读完一章后手动更新。</td>
</tr>
<tr>
<td>每卷只读 EPUB</td>
<td>快速收录时选 <code>01.epub</code></td>
<td>同层的两个 EPUB 各一张卡。PDF 留在原处，不会多出一条第 01 卷。</td>
</tr>
<tr>
<td>对照电子版和扫描版</td>
<td>给第 3 层的 PDF 再加一条文件规则</td>
<td>共 3 张卡，可以分别标注校对情况。若两种格式已经放在 <code>潮汐/01/</code> 里，改收卷目录就能共用一份笔记。</td>
</tr>
</tbody>
</table>
<p>按文件收录时，从「小说」取 <code>+1</code> 填「作者」，从每个文件取 <code>-1</code> 填「书名」。在小说方案的可播放文件里填 <code>.epub .pdf</code>，在桌面端「播放器」中按后缀指定阅读器。文件在 NAS 上时，先确认阅读器能打开<a href="{{lang}}guide/nas-playback/">映射后的原文件</a>。</p>
<h2>一章一个 TXT</h2>
<p><code>连载/潮汐/</code> 下有 <code>001.txt</code>、<code>002.txt</code>、<code>说明.txt</code> 时，收「潮汐」目录。可播放文件填 <code>.txt</code>，文件名模式填 <code>^[0-9]{3}\.txt$</code>。运行规则后，在内置播放器看「配置匹配的文件」，应只有前两章。文字乱码可在「编码」里试 GB18030。内置文本预览最多读取 512 KiB，长篇合订本适合交给阅读器。</p>
<p>想逐章写批注时，可以改在 <code>潮汐/</code> 上按文件收录。用资源标记匹配下一层编号章节，核对预览中只有两条记录，再给每条填「章节笔记」。仅设置可播放文件不会拆分资源。</p>
<h2>同名小说还有动画和游戏</h2>
<p>给小说单独配置 Bangumi 增强器，「优先类别」选「书籍」，游戏方案则选「游戏」。先对一本书「验证配置」，检查封面、书名和卷次。优先类别没命中时会回退到全部类别，同名改编作品可能排在前面。</p>`,
      String.raw`<p>Suppose <code>Books/Lin Zhou/Tides/</code> contains <code>01.epub</code>, <code>01.pdf</code> and <code>02.epub</code>. Decide whether you want to review the whole novel, each volume or each edition.</p>
<figure>
<img src="{{root}}imgs/guide/practices/books.en.svg" alt="Tides gets one card as a whole book, two for the EPUB volumes, or three if you also import the PDF of volume 01." width="880" height="342" loading="lazy" decoding="async">
<figcaption>Books, volumes or editions</figcaption></figure>
<table>
<thead>
<tr>
<th>How you read</th>
<th>Import rule under <code>Books/</code></th>
<th>What you get</th>
</tr>
</thead>
<tbody>
<tr>
<td>Track progress for the whole book</td>
<td>Import the <code>Tides/</code> folder at level 2.</td>
<td>One card. Create a single-choice Reading status and a numeric Last chapter read property. Update them manually as you read.</td>
</tr>
<tr>
<td>Read each volume as an EPUB</td>
<td>Select <code>01.epub</code> in quick import.</td>
<td>Two cards, one for each EPUB at that level. The PDF stays on disk without creating another card for volume 01.</td>
</tr>
<tr>
<td>Compare the ebook against a scan</td>
<td>Add a second file rule for PDFs at level 3.</td>
<td>Three cards, each with its own proofreading notes. If both formats already sit inside <code>Tides/01/</code>, import volume folders instead to share notes between formats.</td>
</tr>
</tbody>
</table>
<p>When importing individual files, read level <code>+1</code> from <code>Books/</code> into Author and level <code>-1</code> from each file into Book title. Set playable files to <code>.epub .pdf</code> in your books profile. Under <strong>Players</strong> in the desktop app, choose a reader for each extension. For a NAS library, check that the reader can open <a href="{{lang}}guide/nas-playback/">the mapped file</a>.</p>
<h2>One TXT file per chapter</h2>
<p>If <code>Serials/Tides/</code> contains <code>001.txt</code>, <code>002.txt</code> and <code>Notes.txt</code>, import the <code>Tides/</code> folder. Set playable files to <code>.txt</code> and the file name pattern to <code>^[0-9]{3}\.txt$</code>. Run the rule and check <strong>Configured file matches</strong> in the built-in player. Only the two chapters should appear. For garbled Chinese text, try GB18030 under <strong>Encoding</strong>. Text previews read at most 512 KiB. Open longer books in your reader.</p>
<p>For notes on individual chapters, import files under <code>Tides/</code> instead. Set a resource mark to match the numbered chapter files one level down. Check that the preview shows two entries, then fill in Chapter notes for each. Playable file settings alone won’t split a resource into chapters.</p>
<h2>A novel shares its title with an anime and a game</h2>
<p>In the books profile, set the Bangumi enhancer’s <strong>Priority subject type</strong> to <strong>Book</strong>. Choose <strong>Game</strong> in the games profile. Use <strong>Validate Configuration</strong> on one book and check the cover, title and volume. If the preferred category has no match, the search expands to all categories and may return an adaptation first.</p>`,
    ],
  },
  {
    slug: "footage",
    group: "collection",
    title: ["影音素材和工程文件", "Footage, audio and project files"],
    summary: ["从原片中找五秒雨夜空镜，把镜头、音效和配乐放进同一份初剪清单。", "Find five usable seconds of rainy night footage and collect clips, effects and music for a rough cut."],
    art: "footage",
    body: [
      String.raw`<p>剪《港口短片》时，想找一段至少能用五秒的雨夜空镜，再配上海浪声。粗剪时要逐条挑选的素材可以按文件收录，交付时要一起带走的工程可以按目录收录。</p>
<table>
<thead>
<tr>
<th>素材和路径</th>
<th>收录方式</th>
<th>下次怎么找</th>
</tr>
</thead>
<tbody>
<tr>
<td>视频 <code>镜头/港口短片/A机/雨夜_001.mov</code></td>
<td>从「镜头」收第 3 层的 <code>.mov</code> 和 <code>.mp4</code>，一条视频一张卡。</td>
<td>从起点取 <code>+1</code> 填「项目」，从文件取 <code>-1</code> 填「机位」。以文件为基准，用正则 <code>^([^_]+)_</code> 取「雨夜」填「场景」。</td>
</tr>
<tr>
<td>摄影 <code>摄影/海边/IMG_01.jpg</code>，旁边有同名 RAW 和 XMP</td>
<td>按拍摄批次回顾就收「海边」目录。要逐张评分，改收第 2 层 JPEG 文件。</td>
<td>只筛选打过高分的照片，按同名找回原片。给 JPEG 评分不会把星级写进 RAW 或 XMP。</td>
</tr>
<tr>
<td>音效 <code>音效/环境/海浪.wav</code></td>
<td>从「音效」收第 2 层音频文件，上级目录填「音效类别」。</td>
<td>筛「环境」，再按名称找「海浪」，把几种不同强度的浪声加入播放列表试听。</td>
</tr>
<tr>
<td>配乐 <code>配乐/原声包/夜航.flac</code></td>
<td>按曲收录，手填数字属性 BPM 和多选属性「情绪」。</td>
<td>组合 <code>BPM 不小于 90</code>、<code>BPM 不大于 110</code>、<code>情绪包含轻快</code>。整张听可用<a href="{{lang}}best-practices/audio/">专辑方案</a>。</td>
</tr>
<tr>
<td>工程包 <code>素材包/海港片头/</code> 里有 <code>Preview.mp4</code>、源文件和说明</td>
<td>收第 1 层目录。可播放文件填 <code>.mp4</code>，文件名模式填 <code>^Preview\.mp4$</code>。</td>
<td>点播放先看片头，确认合适再打开工程目录。把来源链接和使用说明记在同一张卡里。</td>
</tr>
</tbody>
</table>
<h2>找到能剪进片子的五秒</h2>
<ol>
<li>看片后手填「可用秒数」和多选属性「画面」。例如 30 秒的原片只有 6 秒稳定，就填 6。给候选镜头设置单选属性「入选状态」。同一批镜头可以多选后右键「批量编辑属性」，统一填「候选」。</li>
<li>在资源筛选里切到「高级」，根条件组选「全部满足」，加入 <code>项目 = 港口短片</code>、<code>场景 = 雨夜</code>、<code>入选状态 = 候选</code>、<code>可用秒数不小于 5</code>。</li>
<li>再加一个「任一满足」子组，分别放入 <code>画面包含码头</code> 和 <code>画面包含灯塔</code>。这样，6 秒的灯塔和 8 秒的码头都会入选，3 秒的码头会被排除。若在同一条「包含」里同时勾选两个值，则要求画面同时包含两者。</li>
</ol>
<figure>
<img src="{{root}}imgs/guide/practices/footage.zh.svg" alt="初剪需要至少五秒的雨夜镜头。六秒灯塔和八秒码头入选，三秒码头落选。" width="880" height="330" loading="lazy" decoding="async">
<figcaption>雨夜镜头筛选结果</figcaption></figure>
<p>把选中的镜头、浪声和配乐手动加入「港口短片初剪」集合。下个项目还能引用同一段海浪声，文件继续留在音效库。要记录具体入点、出点，可以再填一条「剪辑备注」，例如 <code>00:12–00:18</code>，剪辑时按备注截取。</p>`,
      String.raw`<p>You’re editing <em>Harbor Short</em> and need at least five usable seconds of a rainy night shot, plus the sound of waves. Import files individually for material you select shot by shot. Import a folder when you need to keep a project together for delivery.</p>
<table>
<thead>
<tr>
<th>Material and path</th>
<th>What to import</th>
<th>How to find it again</th>
</tr>
</thead>
<tbody>
<tr>
<td>Footage at <code>Clips/Harbor Short/Camera A/Rainy night_001.mov</code></td>
<td>Match <code>.mov</code> and <code>.mp4</code> at level 3 under <code>Clips/</code> for one card per clip.</td>
<td>Read level <code>+1</code> from the root into Project and level <code>-1</code> from each file into Camera. Extract Scene from each file name with <code>^([^_]+)_</code> to get <code>Rainy night</code>.</td>
</tr>
<tr>
<td>Photo at <code>Photos/Coast/IMG_01.jpg</code> with matching RAW and XMP files</td>
<td>Import the <code>Coast/</code> folder for one entry per shoot. For individual ratings, import just the JPEGs at level 2.</td>
<td>Filter for top-rated shots and locate originals by the shared file name. Rating a JPEG doesn’t write stars into RAW or XMP files.</td>
</tr>
<tr>
<td>Sound effect at <code>Effects/Ambience/Waves.wav</code></td>
<td>Import audio files at level 2 under <code>Effects/</code>. Read Effect category from the parent folder.</td>
<td>Filter for Ambience, search for Waves and audition different intensities in a playlist.</td>
</tr>
<tr>
<td>Music at <code>Scores/Soundtrack/Night Voyage.flac</code></td>
<td>Import tracks. Fill in a numeric BPM property and a multiple-choice Mood property by hand.</td>
<td>Combine <code>BPM at least 90</code>, <code>BPM at most 110</code> and <code>Mood contains Upbeat</code>. For whole albums, see <a href="{{lang}}best-practices/audio/">Music and audio</a>.</td>
</tr>
<tr>
<td>A project at <code>Packs/Harbor Intro/</code> with <code>Preview.mp4</code>, source files and notes</td>
<td>Import level 1 folders. Set playable files to <code>.mp4</code> and the pattern to <code>^Preview\.mp4$</code>.</td>
<td>Play the preview before opening the project folder. Keep the source link and usage notes on the same card.</td>
</tr>
</tbody>
</table>
<h2>Find five seconds for the cut</h2>
<ol>
<li>Review clips and fill in Usable seconds and a multiple-choice Subject property. If only six seconds of a 30-second clip are steady, enter 6. Create a single-choice Selection status. To mark a batch as Shortlisted, select the clips, right-click and choose <strong>Bulk edit properties</strong>.</li>
<li>In resource filters, switch to <strong>Advanced</strong>. Set the root group to <strong>Match all</strong>. Add <code>Project = Harbor Short</code>, <code>Scene = Rainy night</code>, <code>Selection status = Shortlisted</code> and <code>Usable seconds at least 5</code>.</li>
<li>Add a <strong>Match any</strong> subgroup with two conditions, <code>Subject contains Pier</code> and <code>Subject contains Lighthouse</code>. A six-second lighthouse shot and an eight-second pier shot both qualify. A three-second pier shot drops out. Selecting both values in a single <strong>Contains</strong> condition would require both subjects in the same shot.</li>
</ol>
<figure>
<img src="{{root}}imgs/guide/practices/footage.en.svg" alt="The rough cut needs five usable seconds of rainy night footage. The six-second lighthouse and eight-second pier qualify. The three-second pier falls short." width="880" height="330" loading="lazy" decoding="async">
<figcaption>Rainy night footage shortlist</figcaption></figure>
<p>Add the chosen clips, waves and music to a <em>Harbor Short rough cut</em> collection. You can use the same waves in the next project while the file stays in the effects library. For precise in and out points, add an Edit notes field such as <code>00:12–00:18</code> and trim the clip in your editor.</p>`,
    ],
  },
  {
    slug: "collection",
    group: "organize",
    title: ["还没拿到文件的收藏", "Track missing items"],
    summary: ["登记缺卷、未安装的游戏和漏收的月份，拿到文件后再关联。", "Record a missing volume, an uninstalled game or a gap in a monthly series. Link files when they arrive."],
    art: "collection",
    body: [
      String.raw`<table>
<thead>
<tr>
<th>想记住什么</th>
<th>做法</th>
<th>能看到的结果</th>
</tr>
</thead>
<tbody>
<tr>
<td>《潮汐》三卷还差哪一卷</td>
<td>在「数据管理 → 集合」新建集合，从资源页加入已有两卷。在集合「资源」中点「添加尚未拥有的资源」，填「潮汐 第 03 卷」。</td>
<td>已有 2/3，缺失列表能看到第 03 卷。忽略的番外不计入分母。进度按本地持有计算，预期卷目需要自己提供。</td>
</tr>
<tr>
<td>游戏买了，电脑上还没装</td>
<td>打开游戏集合，在「设置」里关闭「自动获取缺失资源」并保存。回到「资源」点「添加尚未拥有的资源」，填写游戏名，用自定义属性「购买状态」记录已购。<a href="{{lang}}best-practices/steam/">Steam 游戏</a>可以先同步游戏库，确认是否已经有相应的卡片。</td>
<td>可以搜索和填写属性，暂时没有本地文件。仅登记名称不会启动下载。</td>
</tr>
<tr>
<td>月刊收到了八月，十月又开始收</td>
<td>在「工具 → 收集备忘录」添加目标，手动添加六月至八月、十月至十一月两段已收集时间。</td>
<td>九月留出灰色空档。核实补齐后点空档，确认「已收集本段，合并前后段」。时间条反映手工记录，不会扫描目录判断缺刊。</td>
</tr>
</tbody>
</table>
<figure>
<img src="{{root}}imgs/guide/practices/collection.zh.svg" alt="《潮汐》已有两卷。把第 03 卷的目录关联到缺失记录后，集合进度从 2/3 变成 3/3。" width="880" height="282" loading="lazy" decoding="async">
<figcaption>为缺失的卷关联目录</figcaption></figure>
<h2>拿到第 03 卷以后</h2>
<p>在资源所属服务打开这条缺失记录，选「获取资源文件 → 关联已有资源目录」，选择服务端能读取的第 03 卷目录，回到集合检查是否变为 3/3。若提示目录已经属于另一条资源，继续会合并记录并移除原记录，先核对是否同一版本。已有获取任务在运行时，先查看任务进度。</p>
<h2>还想继续用自己的下载器</h2>
<p>打开「工具 → 获取资源 → 获取资源设置 → 目录与处理」，选好「最终交付根目录」。展开「人工文件收件目录」，点「选择待处理目录」，指定另一个目录，再点「保存目录与处理设置」。在「工具 → 工作流」从模板创建「外部下载后入库」，在获取资源时为这条记录选择它。任务等待文件时，把下载完成的文件交到服务端待处理目录。如果匹配不明确，在「获取资源」页打开「待处理目录」，核对文件和任务后点「交给此任务」。这个流程会移走交付文件、保留目录层级并关联资源，默认不解压。需要保留下载器原件时，交付副本。</p>
<details>
<summary>查看收集备忘录中的九月缺口截图</summary>
<figure>
<img src="{{root}}imgs/v24/collection-memo.png" alt="《风标岛图志》的时间条中，绿色表示已收集的月份，九月在两段之间留白。" width="1030" height="810" loading="lazy" decoding="async">
</figure>
</details>`,
      String.raw`<table>
<thead>
<tr>
<th>What to track</th>
<th>What to do</th>
<th>What to look for</th>
</tr>
</thead>
<tbody>
<tr>
<td>Which of the three <em>Tides</em> volumes you’re missing</td>
<td>Create a collection in <strong>Data Management → Collections</strong>. Add your two volumes from the resource page. In the collection’s <strong>Resources</strong> tab, click <strong>Add a resource you do not have</strong> and enter <em>Tides Vol. 03</em>.</td>
<td>You have 2 of 3 volumes. The missing list shows volume 03. Ignored specials don’t count toward the total. Progress reflects local holdings, so supply the expected titles yourself.</td>
</tr>
<tr>
<td>A game you bought but haven’t installed</td>
<td>Open a games collection. Under <strong>Settings</strong>, turn off <strong>Get missing resources automatically</strong> and save. In <strong>Resources</strong>, select <strong>Add a resource you do not have</strong> and enter the game title. Set a custom Purchase status property to Purchased. For <a href="{{lang}}best-practices/steam/">Steam games</a>, sync the library first to check whether the game already has a card.</td>
<td>You can search for the game and fill in its properties before you have local files. Recording a name alone starts no download.</td>
</tr>
<tr>
<td>A monthly magazine you collected through August and resumed in October</td>
<td>Add a target in <strong>Tools → Collection Memo</strong>. Enter the two periods you’ve collected, June through August and October through November.</td>
<td>September appears as a gray gap. Once you’ve confirmed you have that issue, click the gap and confirm to join the periods. The timeline uses your entries. It won’t scan your folders for missing issues.</td>
</tr>
</tbody>
</table>
<figure>
<img src="{{root}}imgs/guide/practices/collection.en.svg" alt="Linking the volume 03 folder to the missing Tides entry brings the collection from two of three volumes to three of three." width="880" height="282" loading="lazy" decoding="async">
<figcaption>Link the missing volume’s folder</figcaption></figure>
<h2>When volume 03 arrives</h2>
<p>Open the missing resource on the server that owns it. Choose <strong>Get resource files → Link an existing resource folder</strong> and select the volume 03 folder the server can read. Return to the collection and check for 3 of 3. If another resource already uses that folder, continuing merges it into the current record and removes the other record. Verify that both refer to the same edition first. If an acquisition task is running, check its progress before proceeding.</p>
<h2>Keep using your own downloader</h2>
<p>Open <strong>Tools → Acquire Resources → Acquisition settings → Directories and processing</strong>. Choose the <strong>Final delivery root</strong>. Under <strong>Manual file inbox</strong>, select <strong>Choose pending processing folder</strong> and pick a different folder. Select <strong>Save directories and processing</strong>. In <strong>Tools → Workflows</strong>, create a workflow from the <strong>Import after an external download</strong> template and select it when acquiring the resource. Once the task is waiting for files, deliver the completed download to the server’s pending processing folder. If the match is unclear, open <strong>Pending processing folder</strong> on the <strong>Acquire Resources</strong> page, check the file and task, then select <strong>Assign to this task</strong>. This workflow moves the files, preserves subfolders and links the resource without extracting archives by default. Hand over a copy if your downloader needs the original.</p>
<details>
<summary>View the September gap in Collection Memo (Chinese interface)</summary>
<figure>
<img src="{{root}}imgs/v24/collection-memo.png" alt="Collection Memo in Chinese. Green bands show the months collected for the Windvane Island Atlas, with a gap in September." width="1030" height="810" loading="lazy" decoding="async">
</figure>
<p><em>The Chinese interface shows a gap between the two periods for Windvane Island Atlas.</em></p>
</details>`,
    ],
  },
  {
    slug: "health",
    group: "organize",
    title: ["找缺封面和缺字幕的目录", "Find missing covers and subtitles"],
    summary: ["用两条评分规则筛出待补资料的目录，再查看扣分原因。", "Use two scoring rules to find folders that need attention and see why they lost points."],
    art: "health",
    body: [
      String.raw`<p>打开 <strong>数据管理 → 资源健康度 → 添加评分档</strong>。在「基础信息」把起始分设为 100，再到「资源」限定按季收录的动画目录。切到「评分规则」，分别点「添加规则」和「文件条件」，按下表配置两条独立规则。</p>
<table>
<thead>
<tr>
<th>规则名</th>
<th>文件条件</th>
<th>增量</th>
</tr>
</thead>
<tbody>
<tr>
<td>缺封面</td>
<td>「是否有封面」勾选「取反」</td>
<td>-10</td>
</tr>
<tr>
<td>未找到外挂字幕</td>
<td>「文件名匹配数量」的「比较方式」选 <code>=</code>，「数量」填 <code>0</code>，「正则表达式」用下方内容</td>
<td>-20</td>
</tr>
</tbody>
</table>
<p>在字幕规则的「正则表达式」中填入 <code>\.(ass|ssa|srt)$</code>。封面检查会查找已指定且存在的封面文件，也会识别 <code>cover.jpg</code>、<code>poster.png</code> 等常用文件名。</p>
<p>保存并「立即评分」，点健康分看命中原因。只用这个评分档时，有封面但没找到字幕的目录得 80 分，两项都缺得 70 分。它和你给剧情打的分各自独立。</p>
<figure>
<img src="{{root}}imgs/guide/practices/health.zh.svg" alt="从 100 分起算，缺外挂字幕的目录得 80 分，再缺封面则得 70 分。" width="880" height="347" loading="lazy" decoding="async">
<figcaption>从健康分找出缺封面和字幕的目录</figcaption></figure>
<h2>为什么一季缺一集字幕也可能得满分？</h2>
<p>规则会遍历整个资源目录。前面「雾港」的 S01 只要有 <code>S01E01.ass</code> 就通过了字幕检查。它无法检查内封字幕、逐集配对或字幕语言。单文件资源也查不到同级字幕。若整盘突然低分，先检查挂载和读取权限。</p>`,
      String.raw`<p>Open <strong>Data Management → Health score → Add profile</strong>. On <strong>Basic</strong>, set <strong>Base score</strong> to 100. Under <strong>Resources</strong>, limit the profile to anime folders imported by season. On <strong>Rules</strong>, use <strong>Add rule</strong> and <strong>File condition</strong> to create each of the two checks below.</p>
<table>
<thead>
<tr>
<th>Rule name</th>
<th>File condition</th>
<th>Delta</th>
</tr>
</thead>
<tbody>
<tr>
<td>Missing cover</td>
<td>Select <strong>Has cover image</strong> and check <strong>Negated</strong></td>
<td>-10</td>
</tr>
<tr>
<td>No external subtitles found</td>
<td>For <strong>File name pattern count</strong>, set <strong>Operator</strong> to <code>=</code>, <strong>Count</strong> to <code>0</code> and <strong>Regex</strong> to the pattern below</td>
<td>-20</td>
</tr>
</tbody>
</table>
<p>Enter <code>\.(ass|ssa|srt)$</code> in <strong>Regex</strong> for the subtitle rule. The cover check looks for an assigned cover file that exists on disk. It also recognizes common names such as <code>cover.jpg</code> and <code>poster.png</code>.</p>
<p>Save and select <strong>Score now</strong>. Click a health score to see which rules applied. With this profile alone, a folder with a cover but no matching subtitles scores 80. A folder missing both scores 70. Your personal rating for the story stays separate.</p>
<figure>
<img src="{{root}}imgs/guide/practices/health.en.svg" alt="A folder starts at 100 points, scores 80 without external subtitles and scores 70 if the cover is also missing." width="880" height="347" loading="lazy" decoding="async">
<figcaption>Checking covers and subtitle files</figcaption></figure>
<h2>How can a season score 100 with a missing subtitle file?</h2>
<p>The check searches the entire resource folder. In the <em>Fog Harbor</em> example, <code>S01E01.ass</code> alone makes season one pass the subtitle check. This rule can’t verify embedded subtitles, language or one-to-one episode matches. A single-file resource also can’t see subtitle files beside it. If scores drop across a whole drive, check the mount and read permissions first.</p>`,
    ],
  },
  {
    slug: "duplicates",
    group: "organize",
    title: ["同名作品和疑似副本", "Review possible duplicates"],
    summary: ["先比片名和年份排除翻拍，再核对剪辑版、字幕和音轨。", "Compare titles and years to rule out remakes, then check cuts, subtitles and audio tracks."],
    art: "duplicates",
    body: [
      String.raw`<p>两块硬盘各有一部《海岸线》，其中一份可能是翻拍版。打开 <strong>工具 → 去重对比 → 创建方案</strong>，先筛到电影库里一小批填好片名和年份的资源。</p>
<ol>
<li>加两条「严格相等」规则，一条比较不带版本后缀的「片名」，另一条比较「上映年份」。权重各设为 1，方案的权重阈值设为 80。</li>
<li>两条都设为否决规则，否决阈值设为 1。单方和双方空值行为都选「失败」，让资料不全的作品暂时退出这轮比较。</li>
<li>执行后查看「匹配依据」。同名不同年的翻拍片会被排除。同名同年的两个剪辑版会被列为候选，仍要核对时长、音轨和字幕再决定取舍。</li>
</ol>
<figure>
<img src="{{root}}imgs/guide/practices/duplicates.zh.svg" alt="《海岸线》同名同年的两个剪辑版需要复核，不同年份的翻拍版被排除。" width="880" height="307" loading="lazy" decoding="async">
<figcaption>同名电影的去重候选</figcaption></figure>
<p>片名写法不统一时，可以取消片名的否决设置，改用「文本相似度」，保留年份限制。留意「仅间接匹配」的成员，它可能只与组内第三部作品相似。</p>`,
      String.raw`<p>Two drives each hold a copy of <em>Coastline</em>. One might be a remake. Open <strong>Tools → Duplicate Check → Create Plan</strong>. Start with a small set of movies that have a title and release year.</p>
<ol>
<li>Add two <strong>Strict Equal</strong> rules. Compare a Title property without edition suffixes in one rule and Release year in the other. Give each rule a <strong>Weight</strong> of <code>1</code> and set the plan’s <strong>Weight Threshold</strong> to <code>80</code>.</li>
<li>Enable <strong>Is Veto Rule</strong> on both. Set <strong>Veto Threshold</strong> to <code>1</code> and choose <strong>Fail</strong> for both <strong>One Null Behavior</strong> and <strong>Both Null Behavior</strong>. This keeps incomplete entries out of the comparison.</li>
<li>Run the plan and review <strong>Match details</strong>. A remake with a different release year drops out. Two cuts with the same title and year remain candidates. Check their running times, audio tracks and subtitles before deciding what to keep.</li>
</ol>
<figure>
<img src="{{root}}imgs/guide/practices/duplicates.en.svg" alt="Two cuts of Coastline from the same year stay on the review list. A remake from a different year drops out." width="880" height="307" loading="lazy" decoding="async">
<figcaption>Possible duplicates by title and year</figcaption></figure>
<p>If title spellings vary, turn off the veto for Title and switch that rule to <strong>Text Similarity</strong>. Keep the year requirement. An entry marked <strong>Indirect match only</strong> may be similar only to a third film in the group.</p>`,
    ],
  },
  {
    slug: "drives",
    group: "organize",
    title: ["多块硬盘和网络存储", "Multiple drives and network storage"],
    summary: ["把两块盘归入一个库，让观看电脑通过共享路径打开原文件。", "Combine two drives in one library and play the originals over a network share."],
    art: "drives",
    body: [
      String.raw`<h2>两块盘共用一个库</h2>
<p>在 <code>/media/A/电影/</code> 收第 1 层作品目录，在 <code>/media/B/电影/</code> 收第 1 层视频文件，分别关联「电影」库。在两处各加一条固定值属性标记，给「存放位置」填 A 盘或 B 盘。平时按类型选片，换盘时按存放位置筛选。可以在每个盘各挑一部片，检查两部都在电影库，筛 A 盘后只留下第一部。</p>
<p><strong>2.5 测试版</strong> 中，另一块盘的结构相同时，在目标目录选「从其他目录复制标记」，核对来源、相对目录和标记内容，跳过「存放位置」这类每盘不同的固定值。复制的是规则，层级从目标重新计算，同步后生效。「另存为常用组合」仅保存在当前浏览器的当前资料库。</p>
<figure>
<img src="{{root}}imgs/guide/practices/drives.zh.svg" alt="A 盘的作品目录和 B 盘的散片归入同一电影库。观看电脑把 Docker 的 /media 映射到 \\nas\Media，直接读取共享文件。" width="880" height="362" loading="lazy" decoding="async">
<figcaption>多目录归类和路径映射</figcaption></figure>
<h2>服务器建库，客厅电脑播放</h2>
<p>Docker 收录 <code>/media/Movies/海岸线.mkv</code>。在观看电脑先直接打开 <code>\\nas\Media\Movies\海岸线.mkv</code>，确认能读取相邻的字幕。用桌面一体版管理配对后，把 <code>/media</code> 映射到 <code>\\nas\Media</code>，在播放设置中优先选「其他设备 · 自定义播放器 + 映射路径」。查看播放器收到的路径，应该是共享文件路径。管理配对会授予管理权限，映射本身不会登录共享。<a href="{{lang}}guide/nas-playback/">配对、播放器与挂载排查</a></p>
<h2>断线后突然出现大量「文件缺失」</h2>
<p>先恢复挂载，检查服务端能否读取一部已知作品，再重新同步。「文件缺失」用于曾经有路径、同步时找不到文件的记录。它和你主动登记的待收集作品是两种情况。</p>`,
      String.raw`<h2>Use one library across two drives</h2>
<p>Import level 1 movie folders under <code>/media/A/Movies/</code> and level 1 video files under <code>/media/B/Movies/</code>. Link both to Movies. Put a fixed-value property mark on each root that sets Storage location to Drive A or Drive B. Pick movies by genre day to day and filter by location when replacing a drive. Check one film from each drive. Both should appear in Movies, and only the first should remain when you filter for Drive A.</p>
<h2>Reuse marks in the 2.5 beta</h2>
<p>If another drive has the same layout, choose <strong>Copy marks from another folder</strong> on the destination. Review the source, relative folders and mark settings. Skip drive-specific values such as Storage location. The copy uses the same rules, recalculates levels from the destination and takes effect after sync. <strong>Save selection as a set</strong> keeps that selection in the current browser and workspace only.</p>
<figure>
<img src="{{root}}imgs/guide/practices/drives.en.svg" alt="Folders on drive A and loose videos on drive B share one library. The playback computer maps Docker’s /media to \\nas\Media to read the originals." width="880" height="362" loading="lazy" decoding="async">
<figcaption>Multiple folders and path mapping</figcaption></figure>
<h2>Run the library on a server and play in the living room</h2>
<p>Docker indexes <code>/media/Movies/Coastline.mkv</code>. First open <code>\\nas\Media\Movies\Coastline.mkv</code> directly on the playback computer and check that your player can read the adjacent subtitles. Pair the all-in-one desktop app with the server for management, then map <code>/media</code> to <code>\\nas\Media</code>. Put <strong>Remote file · Custom player with a mapped path</strong> first in <strong>Playback settings</strong>. Confirm that your player receives the network share path. Management pairing grants administrative access. You still need to sign in to the share separately. <a href="{{lang}}guide/nas-playback/">Pairing, player setup and mount troubleshooting</a></p>
<p><strong>A drive disconnects and many cards suddenly say “Files missing.”</strong> Restore the mount and check that the server can read a known file before syncing again. This warning means a resource had a path and sync could no longer find its files. An item you recorded before obtaining any files has a separate status.</p>`,
    ],
  },
  {
    slug: "synopsis",
    group: "organize",
    title: ["保留自己的简介", "Keep your own synopsis"],
    summary: ["只调整一部影片的简介来源，手写内容为空时再显示 TMDB 的版本。", "Prefer your own text for one film and fall back to TMDB when the field is empty."],
    art: "synopsis",
    body: [
      String.raw`<p>同一部影片可以同时有手写简介和 TMDB 简介。在 <strong>2.5 测试版</strong> 中，打开资源详情的「来源优先级」，选「本资源 · 单个属性」和「简介」。把手动来源排到 TMDB 前面，打开「手动为空时继续查找」。</p>
<figure>
<img src="{{root}}imgs/guide/practices/synopsis.zh.svg" alt="这部影片优先显示手写简介，手动值为空时才显示 TMDB 简介。其他影片沿用原设置。" width="880" height="325" loading="lazy" decoding="async">
<figcaption>手写简介与网站简介</figcaption></figure>
<p>对照「各来源的值」和「展示值」，确认自己的短评在前，再点「仅保存到本资源的此属性」。这样只调整这一部电影的简介，封面和其他作品仍沿用原规则。调整顺序只决定已有值如何展示，缺少网站资料时要先运行增强。</p>
<p>要让所有资源的简介共用这套顺序，选「全局 · 单个属性」。要调整这一部影片的全部属性，选「本资源 · 全部属性」。默认顺序在「全局 · 全部属性」中设置。想跳过某个来源，点它旁边的「×」。关闭某个来源的空值回退开关，会在该来源为空时停止查找。</p>`,
      String.raw`<p>A film can have both your write-up and a synopsis from TMDB. In the <strong>2.5 beta</strong>, open <strong>Source priority</strong> in the film’s details. Select <strong>Resource · One property</strong> and <strong>Introduction</strong>. Move <strong>Manual</strong> above TMDB and enable <strong>Continue if Manual is empty</strong>.</p>
<figure>
<img src="{{root}}imgs/guide/practices/synopsis.en.svg" alt="This film shows your synopsis first and falls back to TMDB when it’s blank. Other films keep their settings." width="880" height="325" loading="lazy" decoding="async">
<figcaption>Manual and TMDB synopses</figcaption></figure>
<p>Compare <strong>Values by source</strong> with <strong>Displayed</strong> and check that you see your own summary. Click <strong>Save for this resource’s property</strong>. Only this film’s synopsis changes. Its cover and other films keep their existing rules. Changing the order chooses among saved values. If the site’s metadata is missing, run the enhancer first.</p>
<p>To apply the same rule to introductions on all films and other resources, choose <strong>Global · One property</strong>. To reorder every property of one film, choose <strong>Resource · All properties</strong>. Use <strong>Global · All properties</strong> for the default order. To skip a source, remove it with <strong>×</strong>. Turning off its fallback option stops the search when that source is empty.</p>`,
    ],
  },
  {
    slug: "rename",
    group: "organize",
    title: ["清理下载目录", "Clean up a download folder"],
    summary: ["一次去掉视频和字幕的发布组前缀，预览配对结果后再改名。", "Remove a release prefix from a video and its subtitles, then preview both names before applying."],
    art: "rename",
    body: [
      String.raw`<p>每周都收到 <code>[发布组] 雾港 S02E03.mkv</code> 和 <code>[发布组] 雾港 S02E03.ass</code>，想同时去掉前缀，又担心改坏字幕名。</p>
<figure>
<img src="{{root}}imgs/guide/practices/rename.zh.svg" alt="同时去掉视频和字幕的发布组前缀，得到同名的雾港 S02E03.mkv 和雾港 S02E03.ass。" width="880" height="291" loading="lazy" decoding="async">
<figcaption>视频和字幕成对改名</figcaption></figure>
<ol>
<li>打开 <strong>工具 → 工作流 → 从模板新建 → 文件清洗</strong>。先选一个只放了这对文件副本的服务端目录。扫描深度设为 1，产出选「仅文件」，扩展名过滤填 <code>mkv,ass</code>。</li>
<li>在「修改文件名」中添加操作，选「不含扩展名的文件名」和「替换」。勾选「使用正则」，目标文本填 <code>^\[发布组\]\s*</code>，「文本」留空，保持「替换全部」关闭。保存后点「立即运行」。</li>
<li>在「运行历史」核对改名计划，预期得到 <code>雾港 S02E03.mkv</code> 和 <code>雾港 S02E03.ass</code>。如果只出现一行，先检查扩展名过滤。确认两行都正确后再应用改名。</li>
</ol>
<p>这个模板在确认应用改名时才修改磁盘。换成其他工作流前先看清它是否会直接解压或移动文件。<a href="https://github.com/anobaka/Bakabase/blob/main/docs/workflow-presets.md">各类工作流的执行方式</a></p>`,
      String.raw`<p>Every week you receive a pair of files like <code>[Group] Fog Harbor S02E03.mkv</code> and <code>[Group] Fog Harbor S02E03.ass</code>. You want to remove the prefix and keep the names paired so the player still finds the subtitles.</p>
<figure>
<img src="{{root}}imgs/guide/practices/rename.en.svg" alt="Removing the group prefix from both files keeps Fog Harbor S02E03.mkv paired with Fog Harbor S02E03.ass." width="880" height="291" loading="lazy" decoding="async">
<figcaption>Rename a video and its subtitle together</figcaption></figure>
<ol>
<li>Open <strong>Tools → Workflows → New from template → File cleaning</strong>. Choose a server folder containing only copies of this pair. Set <strong>Depth</strong> to <code>1</code>, <strong>Emit</strong> to <strong>Files only</strong> and <strong>Extension filter</strong> to <code>mkv,ass</code>.</li>
<li>In <strong>Modify file name</strong>, add an operation. Select <strong>File Name Without Extension → Replace</strong> and enable <strong>Use Regex</strong>. Enter <code>^\[Group\]\s*</code> in <strong>Target Text</strong>. Leave <strong>Text</strong> blank and <strong>Replace Entire</strong> unchecked. This removes the leading <code>[Group]</code> and any spaces that follow it. Save and select <strong>Run now</strong>.</li>
<li>In <strong>Run history</strong>, check that the rename plan shows <code>Fog Harbor S02E03.mkv</code> and <code>Fog Harbor S02E03.ass</code>. If you see just one row, check the extension filter. Apply the rename once both rows look right.</li>
</ol>
<p>This template changes files on disk only when you confirm and apply the rename. Before using another workflow, check whether it extracts or moves files immediately. <a href="https://github.com/anobaka/Bakabase/blob/main/docs/workflow-presets.md">How the workflow presets run, in Chinese</a></p>`,
    ],
  },
];
