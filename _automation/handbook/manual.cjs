"use strict";

// Each pair is [Chinese, English]. Keep the slug and heading IDs stable across languages.
const link = (slug, text) => `<a href="{{lang}}guide/${slug}/">${text}</a>`;
const figure = (name, caption) =>
  `<figure><img src="{{root}}imgs/v25/${name}.png" alt="${caption}" loading="lazy"><figcaption>${caption}</figcaption></figure>`;
const releases = "https://github.com/anobaka/Bakabase/releases/latest";
const tags = "https://hub.docker.com/r/anobaka/bakabase/tags";
const manual = "https://github.com/anobaka/Bakabase/blob/main/docs/";
const compose = `<pre><code>name: bakabase
services:
  server:
    image: anobaka/bakabase:2.4.0
    restart: unless-stopped
    stop_grace_period: 60s
    ports:
      - "127.0.0.1:34567:34567"
    environment:
      API_LISTENING_PORTS: "34567"
      BAKABASE_DATA_DIR: /data
    volumes:
      - type: bind
        source: /srv/bakabase/data
        target: /data
        bind:
          create_host_path: false
      - type: bind
        source: /volume1/Media
        target: /media
        read_only: true
        bind:
          create_host_path: false</code></pre>`;
const start = `<pre><code>docker compose pull
docker compose up -d
docker compose logs -f server</code></pre>`;
const recreate = `<pre><code>docker compose up -d --force-recreate</code></pre>`;

module.exports = [
  {
    slug: "deployment",
    title: ["选桌面版还是服务器？", "Desktop app or server?"],
    summary: ["先决定哪台设备负责建库，再决定从哪里播放。", "Choose the machine that keeps the library available and the one you play on."],
    body: [
      `<p>影片存在 NAS 上，也可以只装桌面版。先问自己一个问题：电脑关机后，其他设备还需要打开这个库吗？</p>
      <h2 id="choose">按使用方式选择</h2>
      <table><thead><tr><th>使用方式</th><th>在哪里运行</th><th>收录哪个目录</th></tr></thead><tbody>
      <tr><td>主要在同一台电脑整理和观看</td><td>电脑上的桌面一体版，自带服务端</td><td>本机磁盘或已经连上的共享目录</td></tr>
      <tr><td>电脑关机后，家里仍要访问</td><td>支持 Docker 的 NAS</td><td>容器中的 <code>/media/Movies</code></td></tr>
      <tr><td>NAS 只存文件，另有常开服务器</td><td>服务器上的 Docker</td><td>服务器先挂载 NAS，再将挂载点交给容器</td></tr>
      <tr><td>手机管理本机文件，或远程管理电脑与 NAS</td><td>手机上的 Bakabase 移动端</td><td>本机目录与已配对的电脑 / NAS 媒体库</td></tr>
      </tbody></table>
      <h2 id="desktop">在电脑上开始</h2>
      <ol><li>从<a href="${releases}">正式版发布页</a>展开 Assets。Windows x64 选 Setup.exe，免安装 ZIP 需要手动更新。Mac 在「关于本机」查看芯片，Apple 芯片选 <code>osx-arm64</code>，Intel 选 <code>osx-x64</code> 的安装包。</li>
      <li>在文件管理器里打开一部影片。如果需要登录共享，先完成登录。然后启动 Bakabase，按${link("setup", "首次设置")}创建或导入库。</li>
      <li>在「媒体库 → 概览」添加本地资源，先用<a href="{{lang}}best-practices/movies/">两部电影试收录</a>。能找到影片并播放后，再添加其他目录。</li></ol>
      ${figure("library-overview-1778-cn", "媒体库概览列出各库的资源数，并可继续添加本地资源。")}
      <h2 id="server">在多台设备使用</h2>
      <p>按${link("docker", "Docker 安装步骤")}部署常开的服务。浏览器访问运行服务的主机即可。如果需要本机播放器直接打开原文件，再看${link("nas-playback", "共享目录和播放设置")}。手机端可独立建库，也可与电脑或 NAS 双向配对管理。</p>
      {{mobile_qr}}
      <details><summary>每台电脑都需要重新扫描吗？</summary><p>想看同一个库时，访问同一个服务，或在桌面端管理该服务。每台电脑各自收录同一个共享目录，会得到各自的库。多台实例不要共用一个可写的应用数据目录。</p></details>`,
      `<p>You can keep your movies on a NAS and use only the desktop app. The deciding question is whether anyone needs the library while your computer is off.</p>
      <h2 id="choose">Choose a host</h2>
      <table><thead><tr><th>What you need</th><th>Where Bakabase runs</th><th>What to index</th></tr></thead><tbody>
      <tr><td>Organize and watch on one computer</td><td>The all-in-one desktop app includes a server</td><td>A local folder or a connected network share</td></tr>
      <tr><td>Access when the PC is off</td><td>A Docker-capable NAS</td><td>The container folder <code>/media/Movies</code></td></tr>
      <tr><td>A separate server handles the work</td><td>Docker on the always-on server</td><td>Mount the NAS on the server, then bind that mount into Docker</td></tr>
      <tr><td>Manage phone files or pair with PC and NAS</td><td>Bakabase Mobile on Android or iOS</td><td>Local phone folders and paired desktop or NAS libraries</td></tr>
      </tbody></table>
      <h2 id="desktop">Start on your computer</h2>
      <ol><li>Expand Assets on the <a href="${releases}">stable release page</a>. For Windows x64, choose Setup.exe. The portable ZIP needs manual updates. On Mac, check About This Mac and choose the <code>osx-arm64</code> installer for Apple silicon or <code>osx-x64</code> for Intel.</li>
      <li>Open a movie in your file manager. Sign in to the share if needed. Launch Bakabase and follow ${link("setup", "first-time setup")} to create or import your library.</li>
      <li>Open <strong>Media Library → Overview</strong> and add local resources. Try <a href="{{lang}}best-practices/movies/">two movies</a> before adding more folders. Search for each movie and start playback.</li></ol>
      ${figure("library-overview-1778-cn", "The library overview shows resource counts and an option to add local resources. Chinese interface shown.")}
      <h2 id="server">Use more than one device</h2>
      <p>Follow the ${link("docker", "Docker guide")} and open the server address in a browser. To use your desktop player with original files, set up ${link("nas-playback", "local playback from a share")}. The mobile app works standalone on your phone and can also pair with your desktop or NAS.</p>
      {{mobile_qr}}
      <details><summary>Does every computer need to scan the files?</summary><p>Open the same service or manage it from the desktop app. Scanning the share separately creates independent libraries. Never point two running instances at the same writable application data directory.</p></details>`,
    ],
  },
  {
    slug: "setup",
    title: ["首次设置与导入已有数据", "First-time setup and data import"],
    summary: ["分清应用数据和媒体文件，检查导入路径后再切换。", "Separate application data from media and preview any path changes."],
    body: [
      `<p>应用数据目录存放数据库、配置、封面和附件。放在其他目录的影片、漫画和音乐由你单独保存。导入库时，Bakabase 会复制应用数据，外部媒体原文件仍在原处。</p>
      <h2 id="new">第一次建库</h2>
      <ol><li>打开桌面应用，或使用服务启动日志中 <code>Server setup:</code> 后的完整链接。保留 <code>#</code> 后的凭据，别把链接发给别人。</li><li>选择「创建新数据」。在安装目录之外选一个可写的独立目录。Docker 或已设置 <code>BAKABASE_DATA_DIR</code> 的部署由启动配置固定位置。</li><li>点「核对设置」和「开始使用」。服务就绪后，按<a href="{{lang}}guide/walkthrough/#library">收录演示</a>添加第一份媒体。</li></ol>
      <h2 id="import">从旧电脑或旧版本导入</h2>
      <ol><li>先在旧实例的配置里记下实际的数据保存目录。完全退出旧程序，备份整个目录，保留独立副本。只复制数据库会遗漏配置和附件。</li>
      <li>新实例选「从已有数据导入」。已经建库时，从「系统 → 配置 → 数据与备份」的数据目录一栏进入「导入已有数据」。目标库已有内容时，导入会替换当前库，两边的记录不会合并。</li>
      <li>选择备份副本作为来源。网页只能浏览服务端能看到的目录。Docker 可把副本只读挂到 <code>/import</code>，媒体另挂到 <code>/media</code>。如果向导询问原数据目录，填旧实例当时使用的完整路径。</li>
      <li>点「检查导入路径」。例如旧盘 <code>D:/Movies</code> 在容器中是 <code>/media/Movies</code>，就用这两个目录建立前缀映射。子目录有单独规则时按最具体的目录匹配。位置未变可保留原路径。</li>
      <li>点「预览路径修改」，核对示例和引用总数。预览最多展示 20 条，执行时处理所有匹配项。用目录浏览器确认目标文件确实存在，再点「核对设置 → 确认并导入」。</li></ol>
      <p>确认后会暂停目标实例的业务服务。等数据库校验和启动完成，再检查资源数量、封面和实际播放。导入保留原设备身份，验证期间保持旧实例关闭。</p>
      <details><summary>只想把当前库移到另一块盘</summary><p>从数据目录一栏选择「修改」，保留当前数据，指定与原目录互不包含的新空目录。迁移后旧目录仍保留。Docker 要停服后复制完整数据并更换宿主机挂载，容器内保持 <code>/data</code>。</p></details>
      <details><summary>复制到 100% 还没结束，或者连接断了</summary><p>复制之后还有验证和启动。进度页会重连，也可从 <code>Server maintenance:</code> 链接恢复查看。若明确失败，保留来源和操作记录，排查空间、权限和文件锁后正常重启。不要删除 SQLite 的 WAL 文件。</p></details>`,
      `<p>The application data folder contains the database, settings, covers and attachments. Movies, comics and music stored elsewhere stay where they are. Back up those media files separately.</p>
      <h2 id="new">Start an empty library</h2>
      <ol><li>Launch the desktop app or open the complete link after <code>Server setup:</code> in the server log. Keep the credential after <code>#</code> private.</li><li>Select <strong>Create new data</strong>. Pick a dedicated writable folder outside the application installation. Docker and deployments using <code>BAKABASE_DATA_DIR</code> fix the location at startup.</li><li>Select <strong>Review settings → Start using Bakabase</strong>. Once the service is ready, <a href="{{lang}}guide/walkthrough/#library">add your first media</a>.</li></ol>
      <h2 id="import">Import an existing installation</h2>
      <ol><li>Find the effective data directory in the old installation’s settings. Quit the old app completely and make a separate copy of the whole folder. A database file alone leaves out settings and attachments.</li>
      <li>Choose <strong>Import existing data</strong>. In an existing installation, use the data directory row under <strong>System → Configuration → Data and backups</strong>. Import replaces the target library. The two sets of records will not be merged.</li>
      <li>Select the copy as the source. A browser sees folders on the server. In Docker, mount the copy read-only at <code>/import</code> and mount media separately at <code>/media</code>. If asked for the original data directory, enter the full path the old installation used.</li>
      <li>Select <strong>Check import paths</strong>. For example, map <code>D:/Movies</code> to <code>/media/Movies</code> if that is where the container sees the files. The most specific directory prefix wins. Keep existing paths if they still work.</li>
      <li>Select <strong>Preview path changes</strong>. Check both the totals and the examples. The preview shows up to 20 examples, but all matching references will change. Verify an actual file in the server’s folder browser, then choose <strong>Review settings → Confirm and import</strong>.</li></ol>
      <p>Confirmation pauses the target service. Wait for database checks and startup, then check counts, covers and playback. Import retains device identity, so keep the old instance stopped.</p>
      <details><summary>Can I move this library to another drive?</summary><p>Choose the change action on the data directory row. Keep current data and pick a new empty folder. Neither directory may contain the other. The old directory is retained. For Docker, stop the service, copy all data and change the host mount while keeping <code>/data</code> inside the container.</p></details>
      <details><summary>Copying reached 100% or the connection dropped</summary><p>Verification and startup follow copying. The progress page reconnects, or you can reopen the link after <code>Server maintenance:</code>. If a failure is reported, keep the source and operation records, check space, permissions and file locks, then restart normally. Leave SQLite WAL files intact.</p></details>`,
    ],
  },
];

const share = String.raw`\\nas\Media`;
module.exports.push(
  {
    slug: "docker",
    title: ["在 Docker 或 NAS 上安装", "Install on Docker or a NAS"],
    summary: ["挂载数据和媒体目录，完成首次设置，再开放局域网访问。", "Mount your folders, complete setup and choose who can connect."],
    body: [
      `<p>下面用 Docker Compose 部署一个服务端和网页界面。示例固定使用 <code>2.4.0</code>，其他版本请在 <a href="${tags}">Docker Hub</a> 选已发布且支持宿主机架构的标签。请明确写出版本号。</p>
      <h2 id="folders">准备两个目录</h2>
      <ul><li><code>/srv/bakabase/data</code> 保存应用数据。先创建独立目录并给容器读写权限。</li><li><code>/volume1/Media</code> 存放作品。先从宿主机打开其中一部电影。如果 Docker 在另一台服务器上，先用 SMB 或 NFS 挂载 NAS，再改用服务器上的挂载点，例如 <code>/mnt/nas/media</code>。</li></ul>
      <h2 id="compose">启动容器</h2>
      <p>在新的项目目录中把以下内容存为 <code>compose.yaml</code>。将两处 <code>source</code> 换成实际的宿主机绝对路径。示例以只读方式挂载媒体，扫描和播放即可使用。</p>
      ${compose}
      <p>在同一目录执行以下命令。已有部署请按${link("upgrade", "升级步骤")}保留原挂载。</p>
      ${start}
      <h2 id="access">从本机完成设置</h2>
      <ol><li>默认只允许宿主机连接。NAS 没有浏览器时，如果已启用 SSH，可在电脑运行 <code>ssh -L 34567:127.0.0.1:34567 user@nas</code>，替换用户名和主机名，保持该窗口开启。</li>
      <li>打开日志中 <code>Server setup:</code> 后的完整链接。按需把主机和端口换为 <code>127.0.0.1:34567</code>，保留 <code>#</code> 后的凭据。按${link("setup", "首次设置")}创建或导入库。</li>
      <li>打开 <code>http://127.0.0.1:34567</code>，从媒体库选择 <code>/media/Movies</code>。在宿主机执行 <code>docker compose exec server ls /media/Movies</code>，确认两边都看得见同一部电影。</li></ol>
      <h2 id="lan">让其他设备连接</h2>
      <p>默认无限制访问时，能连上端口的设备就能管理库。先在「多设备互联 → 设备管理 → 管理 → 谁可以管理本机」改为仅限已配对设备。再把端口行的 <code>127.0.0.1</code> 换成宿主机的局域网 IP，限制防火墙允许的来源，然后重建容器。不要将默认端口直接转发到公网。</p>
      ${recreate}
      <p>首次配对从启动日志取当前有效的配对码。接着在${link("nas-playback", "观看电脑添加服务")}。</p>
      <details><summary>为什么选不到目录，或者无法移动文件？</summary><p>容器只看得到已挂载的持久目录。检查宿主机共享是否掉线、挂载目标和读写权限。整理文件需要为对应目录开启写入。下载建议另挂可写的 <code>/downloads</code>。修改挂载后重建容器。<a href="${manual}docker-installation.md">更多挂载、导入和源码构建示例</a></p></details>`,
      `<p>This Docker Compose example installs the server and web interface using the explicit <code>2.4.0</code> tag. For another release, choose a published tag that supports your host architecture on <a href="${tags}">Docker Hub</a>.</p>
      <h2 id="folders">Prepare two directories</h2>
      <ul><li>Create a dedicated host folder for application data, shown as <code>/srv/bakabase/data</code>. The container needs read and write access.</li><li>Open a known movie on the Docker host. The example uses <code>/volume1/Media</code> on a NAS. For a separate Docker server, mount the share there using SMB or NFS and use its mount point, such as <code>/mnt/nas/media</code>.</li></ul>
      <h2 id="compose">Start the container</h2>
      <p>Save this as <code>compose.yaml</code> in a new project directory. Replace both <code>source</code> entries with absolute paths on the host. Read-only media access is sufficient for scanning and playback.</p>
      ${compose}
      <p>Run these commands in the same directory. For an existing deployment, follow the ${link("upgrade", "upgrade steps")} to retain your mounts.</p>
      ${start}
      <h2 id="access">Finish setup locally</h2>
      <ol><li>Only the host can connect initially. On a headless NAS with SSH enabled, run <code>ssh -L 34567:127.0.0.1:34567 user@nas</code> on your computer. Substitute your username and host. Keep the terminal open.</li>
      <li>Open the full link after <code>Server setup:</code> in the logs. If necessary, replace the host and port with <code>127.0.0.1:34567</code>. Keep the credential after <code>#</code> intact and private. Follow ${link("setup", "first-time setup")}.</li>
      <li>Open <code>http://127.0.0.1:34567</code> and choose <code>/media/Movies</code> in the library. On the host, run <code>docker compose exec server ls /media/Movies</code> and check the same movie appears in both places.</li></ol>
      <h2 id="lan">Connect other devices</h2>
      <p>With unrestricted access, anyone who can reach the port can manage the library. First select <strong>Allow paired devices only</strong> under <strong>Multi-device → Devices → Management → Who may manage this device</strong>. Then replace <code>127.0.0.1</code> on the port line with the host’s LAN IP, restrict firewall access and recreate the container. Avoid forwarding the default port to the public internet.</p>
      ${recreate}
      <p>Find the first pairing code in the startup logs. Then ${link("nas-playback", "add the server on your playback PC")}.</p>
      <details><summary>Why is a folder missing or read-only?</summary><p>Check the host share, container mount and filesystem permissions. Moving files requires write access to the relevant folders. Consider a separate writable <code>/downloads</code> mount. Recreate the container after mount changes. <a href="${manual}docker-installation.en.md">More mount and source-build examples</a></p></details>`,
    ],
  },
  {
    slug: "nas-playback",
    title: ["在电脑上播放 NAS 原文件", "Play original NAS files on your computer"],
    summary: ["把 Docker 路径映射到共享目录，让本机播放器找到外挂字幕。", "Map the container path to your share so the player can find nearby subtitles."],
    body: [
      `<p>如果只用网页播放，打开服务地址就能开始。想用本机播放器读取同目录字幕，或让漫画阅读器直接打开 CBZ 文件，按下面的步骤配置。</p>
      <h2 id="paths">用一部电影对齐路径</h2>
      <p>假设 NAS 的 Media 共享里有 <code>Movies/海岸线.mkv</code> 和 <code>Movies/海岸线.srt</code>。在服务端能看到 <code>/media/Movies/海岸线.mkv</code>，在观看电脑的文件管理器中也应能打开 <code>${share}\\Movies\\海岸线.mkv</code>。先完成共享登录和这两项检查，再配对。</p>
      <h2 id="pair">在观看电脑添加服务</h2>
      <ol><li>按${link("docker", "Docker 指南")}开启配对访问。首台设备可从服务器启动日志取得配对码，已有管理设备也可生成新码。只授权可信电脑，管理配对允许修改库和设置。</li>
      <li>在观看电脑的桌面一体版打开「多设备互联 → 设备管理 → 管理 → 添加要管理的设备」。填写运行 Docker 的主机地址和发布端口，输入配对码，点「用配对码添加」。如果 NAS 只负责存文件，这里填另一台服务器的地址。</li>
      <li>在「本机管理的设备」中展开该服务的「本机路径映射」，点「添加映射」。服务端资源目录填 <code>/media</code>，本机对应目录填 <code>${share}</code>，点「保存映射」。每台电脑单独设置。Mac 可填本机已挂载的 <code>/Volumes/Media</code>。</li></ol>
      ${figure("device-map-1781-cn", "设备关系图展示本机与其他设备的关系。进入设备管理后可设置映射。")}
      <h2 id="player">让播放器收到共享路径</h2>
      <ol><li>在观看电脑的「资源扩展设置」中选中或新建来源为该 Docker 服务的方案。旧版入口叫「资源配置」。在「播放与打开 → 播放器」为 MKV 选播放器，也可以使用系统默认应用。</li>
      <li>打开资源卡片的播放菜单，选「播放设置」。在「此设备的播放顺序」把「其他设备 · 自定义播放器 + 映射路径」排在网络链接和内置播放器前。</li>
      <li>播放 Docker 库中的影片。查看播放器文件信息，确认拿到的是共享路径。播放器会按自身规则匹配同名字幕。</li></ol>
      <details><summary>能搜索，但播放失败或没有字幕</summary><p>手动替换目录前缀后，在观看电脑直接打开完整路径。无法打开就检查共享权限和盘符。若播放器收到 HTTP 链接，检查映射能否读取，以及资源方案的「打开方式」是否覆盖了设备偏好。</p></details>
      <details><summary>漫画已收录，阅读器却没有打开</summary><p>在 Docker 服务的方案中将 CBZ 或 ZIP 加入「可播放文件」。在观看电脑的播放器规则里为这些扩展名选择已安装的阅读器。</p></details>`,
      `<p>For web playback, open the server address in your browser. For a local player that discovers subtitles or a comic reader that opens a CBZ directly, follow these steps.</p>
      <h2 id="paths">Compare the paths to one movie</h2>
      <p>Put <code>Coastline.mkv</code> and <code>Coastline.srt</code> together in the Movies folder on the Media share. Confirm the server sees <code>/media/Movies/Coastline.mkv</code>. On the playback PC, sign in to the share and open <code>${share}\\Movies\\Coastline.mkv</code> in File Explorer before pairing.</p>
      <h2 id="pair">Add the server on the playback PC</h2>
      <ol><li>Enable pairing as described in the ${link("docker", "Docker guide")}. For the first device, get a code from the server startup logs. An existing manager can generate a new one. Pair only trusted computers because management permits changes to the library and settings.</li>
      <li>On the playback PC, open the desktop app and go to <strong>Multi-device → Devices → Management → Add a device to manage</strong>. Enter the Docker host address and published port, enter the code and choose <strong>Add with pairing code</strong>. If a separate server runs Docker, use its address here.</li>
      <li>Under <strong>Devices this device manages</strong>, find the server and open <strong>Path mappings on this device → Add mapping</strong>. Set the server folder to <code>/media</code> and the local folder to <code>${share}</code>. Save mappings on each PC. A Mac can use its own mount point, such as <code>/Volumes/Media</code>.</li></ol>
      ${figure("device-map-1781-cn", "Device map in the Chinese interface. Open Devices to configure local mappings.")}
      <h2 id="player">Send the share path to your player</h2>
      <ol><li>On the PC, open <strong>Resource profiles</strong>. Choose or create a profile for the Docker source. Under <strong>Playback and opening → Players</strong>, assign an MKV player or choose the system default.</li><li>Open the resource card’s play menu and choose <strong>Playback settings</strong>. Under <strong>Playback order on this device</strong>, put <strong>Remote file · Custom player with a mapped path</strong> above the network URL and built-in options.</li><li>Play a movie from the Docker library. Check the file information in your player for the share path. Its own subtitle rules now apply.</li></ol>
      <details><summary>Search works, but the movie or subtitles are missing</summary><p>Replace the directory prefix yourself and open the full path on the PC. Check share permissions and drive letters. If the player receives an HTTP URL, check the mapping and whether the profile’s opening method overrides device preferences.</p></details>
      <details><summary>My comic appears in the library but the reader does not open</summary><p>Include CBZ or ZIP under Playable Files in the profile on the Docker server. Assign a reader installed on the PC to those extensions in its player rules.</p></details>`,
    ],
  },
);

module.exports.push(
  {
    slug: "upgrade",
    title: ["更新、备份与自建更新源", "Updates, backups and custom feeds"],
    summary: ["按安装方式更新，准备可用的回退副本，并检查桌面更新源。", "Update your installation, prepare for rollback and check the desktop feed."],
    body: [
      `<h2 id="backup">更新前保留完整副本</h2>
      <ol><li>记下当前版本和「系统 → 配置 → 数据与备份」显示的实际数据目录。Docker 用户同时记录镜像标签、端口和挂载。</li><li>退出桌面程序，确认托盘里也已退出。使用本文 Compose 示例时，在项目目录运行 <code>docker compose stop server</code>。</li><li>将整个应用数据目录复制到独立位置。Docker 复制宿主机上对应 <code>/data</code> 的目录。媒体原文件另行备份。</li></ol>
      <p>「版本备份」默认保留最近 7 个版本。启用后，首次运行不同版本会自动备份核心数据库和配置。封面、媒体原文件、依赖组件及临时文件不在其中。</p>
      <h2 id="install">按安装方式更新</h2>
      <ul><li><strong>2.4 起的桌面安装版</strong>　重新打开应用，在「系统 → 配置 → 关于与更新」点「检查更新」，按提示下载并「重启更新」。2.3 的入口在「系统信息 → 最新版本」。</li>
      <li><strong>免安装版或早于 2.3</strong>　从<a href="${releases}">发布页</a>获取适配平台的新版本。保留旧数据目录。若出现首次设置，按${link("setup", "导入步骤")}选择备份副本。</li>
      <li><strong>Docker</strong>　改用已发布的新镜像标签，保留原挂载。运行 <code>docker compose pull</code>，然后执行下面的命令。源码部署需重新构建或替换程序。</li>
      <li><strong>移动端（Android / iOS）</strong>　Android 在应用内打开「设备 → 检查应用更新」即可在线检测并直接覆盖升级，也可直接扫描下方二维码安装最新正式签名版；iOS 通过 SideStore 订阅官方源自动获取更新。</li></ul>
      ${recreate}
      {{mobile_qr}}
      <p>检查版本号，从每个库打开一个资源。如果突然出现空库，先核对旧服务实际使用的数据路径和挂载，暂停重新扫描。</p>
      <h2 id="feed">使用局域网更新源</h2>
      <p>在「关于与更新 → 桌面更新源 → 更改更新源」填写可信源的根目录。例如更新文件在 <code>https://updates.example.org/releases/win-x64/</code> 下，填写 <code>https://updates.example.org/releases/</code>。使用 HTTPS 或局域网 HTTP，地址中不要带账号、口令、查询串或片段。</p>
      <p>更改会影响本次安装下的所有工作区，并作废等待重启的更新包。若设置了 <code>BAKABASE_UPDATE_URL</code>，先移除该变量并重启，再点「恢复官方更新源」。只发布测试版的源需要开启「接收测试版更新」。关闭该选项后，已安装的测试版可能比正式版新。</p>
      <details><summary>自己托管时要放哪些文件？</summary><p>按平台保留 Velopack 产物目录，例如 <code>win-x64/</code>、<code>osx-arm64/</code>、<code>osx-x64/</code>。先发布更新包，再放对应通道的 <code>releases.*.json</code> 等索引。只有安装器无法供客户端检查更新。<a href="https://github.com/anobaka/Bakabase/blob/main/.github/workflows/_deploy.yml">查看项目发布流程</a></p></details>
      <details><summary>更新后需要回到旧版</summary><p>先停服并保留当前目录。用旧程序或旧镜像匹配升级前的完整数据副本。数据库不会随程序自动降级。手动整体恢复旧数据时，先断网，在「设备管理 → 高级 → 复制或恢复数据后」按实际情况处理设备身份，核对管理权限后再联网。</p></details>`,
      `<h2 id="backup">Keep a complete copy</h2>
      <ol><li>Record the version and effective data folder under <strong>System → Configuration → Data and backups</strong>. For Docker, record the image tag, ports and mounts.</li><li>Quit the desktop app completely, including the tray. For this guide’s Compose setup, run <code>docker compose stop server</code> from the project folder.</li><li>Copy the entire application data folder to a separate location. For Docker, copy the host directory bound to <code>/data</code>. Back up media files separately.</li></ol>
      <p>Automatic version backups retain seven versions by default. When enabled, the first run of a different version backs up core databases and settings. Covers, media files, dependencies and temporary files are excluded.</p>
      <h2 id="install">Update by installation type</h2>
      <ul><li><strong>Installed desktop app, 2.4 onward.</strong> Reopen the app, go to <strong>System → Configuration → About and updates</strong>, check for updates, download and restart to update. In 2.3 use <strong>System information → Latest version</strong>.</li>
      <li><strong>Portable or older than 2.3.</strong> Get the appropriate package from the <a href="${releases}">release page</a>. Keep the old data directory. If first-time setup appears, ${link("setup", "import the backup copy")}.</li>
      <li><strong>Docker.</strong> Choose a newer published tag and keep all existing mounts. Run <code>docker compose pull</code> and then the command below. For a source deployment, rebuild or replace the application.</li>
      <li><strong>Mobile (Android / iOS).</strong> On Android, open <strong>Devices → Check for updates</strong> in the app to upgrade in place, or scan the QR code below to install the latest signed APK directly. On iOS, subscribe to the SideStore source for updates.</li></ul>
      ${recreate}
      {{mobile_qr}}
      <p>Check the version and open one resource from each library. If a library suddenly appears empty, verify the old data path and mounts before rescanning.</p>
      <h2 id="feed">Use a LAN update feed</h2>
      <p>Under <strong>About and updates → Desktop update source</strong>, change the source to a trusted feed root. If files live under <code>https://updates.example.org/releases/win-x64/</code>, enter <code>https://updates.example.org/releases/</code>. Use HTTPS or local network HTTP. Omit credentials, query parameters and fragments.</p>
      <p>The change applies to every workspace in the installation and invalidates an update waiting for restart. If <code>BAKABASE_UPDATE_URL</code> is set, remove it and restart before choosing <strong>Restore official source</strong>. Enable beta updates for a beta-only feed. After switching back, your installed beta may be ahead of stable.</p>
      <details><summary>What files should I host?</summary><p>Preserve the Velopack output directories for each platform, such as <code>win-x64/</code>, <code>osx-arm64/</code> and <code>osx-x64/</code>. Publish update packages first, then the matching channel indexes such as <code>releases.*.json</code>. Installers alone cannot provide an update feed. <a href="https://github.com/anobaka/Bakabase/blob/main/.github/workflows/_deploy.yml">Review the publishing workflow</a>.</p></details>
      <details><summary>How do I roll back?</summary><p>Stop the service and preserve the current folder. Pair the older application or image with its complete pre-upgrade data copy. Reverting the application does not downgrade a database. For a manual full restore, disconnect the network, review device identity under <strong>Devices → Advanced</strong> and check management permissions before reconnecting.</p></details>`,
    ],
  },
  {
    slug: "workflow",
    title: ["用工作流整理电影和字幕", "Rename movies and subtitles together"],
    summary: ["先用两个副本练习，核对改名计划后再应用。", "Try two copies first and review the rename plan before applying it."],
    body: [
      `<p>把 <code>[发布组] 雾港 S02E03.mkv</code> 和 <code>[发布组] 雾港 S02E03.ass</code> 的副本放进同一个测试目录。目标是去掉开头的组名，让视频和字幕继续同名。</p>
      <h2 id="configure">从文件清洗模板开始</h2>
      <ol><li>打开「工具 → 工作流 → 从模板新建」，找到「文件清洗」，点「查看并配置」。</li><li>在扫描节点选择服务端能读取的测试目录。深度填 1，产出「仅文件」，扩展名过滤填 <code>mkv,ass</code>。</li><li>选中「修改文件名」节点并添加操作。作用范围选「不含扩展名的文件名」，修改方式选「替换」。目标文本填 <code>[发布组] </code>，末尾带一个空格。关闭正则和「替换全部」，将替换后的「文本」留空。</li></ol>
      ${figure("workflow-editor-1782-cn", "在画布中选中节点，在右侧编辑参数。先检查提示，再保存工作流。")}
      <h2 id="review">核对两行改名计划</h2>
      <p>保存后点「立即运行」，在「运行历史」查看计划。应看到 <code>雾港 S02E03.mkv</code> 和 <code>雾港 S02E03.ass</code>。如果只有一行，检查扫描范围和扩展名。确认路径、同名冲突和两行结果都正确后，再应用改名。</p>
      <details><summary>每个文件名前面的空格数量不同怎么办？</summary><p>开启正则，目标文本改为 <code>^\\[发布组\\]\\s*</code>，只匹配开头的组名及其后的空白。重新运行并核对计划。</p></details>
      <details><summary>其他模板也会先让我确认吗？</summary><p>文件清洗模板运行后生成计划。其他流程可能直接解压或移动文件。「外部下载后入库」需要从获取任务启动，由你把已下载的完整文件交到待处理目录。<a href="${manual}workflow-presets.md">查看各模板的输入和执行方式</a></p></details>`,
      `<p>Put copies of <code>[Group] Mistport S02E03.mkv</code> and <code>[Group] Mistport S02E03.ass</code> in one test folder. Remove the group prefix while keeping the video and subtitle names in sync.</p>
      <h2 id="configure">Start from File cleaning</h2>
      <ol><li>Open <strong>Tools → Workflows → New from template</strong>. Choose File cleaning and open its configuration.</li><li>In the scan node, select the test folder visible to the server. Set depth to 1, output to files only and the extension filter to <code>mkv,ass</code>.</li><li>Select the filename node and add a Replace operation. Apply it to the name without the extension. Enter <code>[Group] </code> with a trailing space as the target. Leave regular expressions and whole-name replacement off. Leave the replacement text empty.</li></ol>
      ${figure("workflow-editor-1782-cn", "Select a node on the canvas and edit its parameters on the right. Chinese interface shown.")}
      <h2 id="review">Check both proposed names</h2>
      <p>Save, run the workflow and open its run history. Look for <code>Mistport S02E03.mkv</code> and <code>Mistport S02E03.ass</code>. If only one appears, check the scan depth and extensions. Check target paths and name collisions before applying the plan.</p>
      <details><summary>What if the spacing varies?</summary><p>Enable regular expressions and set the target to <code>^\\[Group\\]\\s*</code>. This matches the leading group prefix and any following whitespace. Run again and check the plan.</p></details>
      <details><summary>Does every workflow wait for approval?</summary><p>File cleaning generates a plan. Other workflows may extract or move files immediately. Start the external download template from an acquisition task and deliver the complete download to its inbox.</p></details>`,
    ],
  },
  {
    slug: "metadata",
    title: ["决定属性采用哪个来源", "Choose which metadata to display"],
    summary: ["让手写简介优先，空白时再使用网站资料。", "Show your own synopsis first and use site metadata when it is empty."],
    body: [
      `<p>以 2.5 测试版的「来源优先级」为例。你给一部电影写了短评，又希望没有手写简介的作品继续显示 TMDB 的资料。</p>
      <h2 id="scope">先选影响范围</h2>
      <table><thead><tr><th>想改变什么</th><th>选择</th></tr></thead><tbody><tr><td>这部电影的简介</td><td>本资源 · 单个属性</td></tr><tr><td>这部电影的所有属性</td><td>本资源 · 全部属性</td></tr><tr><td>本设备所有作品的简介默认值</td><td>全局 · 单个属性</td></tr><tr><td>本设备的通用默认顺序</td><td>全局 · 全部属性</td></tr></tbody></table>
      <h2 id="order">先用一部电影验证</h2>
      <ol><li>在资源详情打开「来源优先级」，选择「本资源 · 单个属性」，选「简介」。</li><li>把「手动」拖到 TMDB 前面，或用箭头排序。打开「手动为空时继续查找」。要完全跳过某个来源，点它旁边的 ×，可在「未使用的来源」重新加入。</li><li>对照「各来源的值」和「展示值」，确认看到手写简介，再点「仅保存到本资源的此属性」。其他电影仍沿用原来的规则。</li></ol>
      ${figure("exclude", "图中单独设置了这部作品的名称。右边仍可查看未采用的值，左侧决定显示顺序。")}
      <details><summary>为什么仍然显示空白？</summary><p>前面的来源为空且关闭了继续查找时，系统会停在这里。检查开关和被排除的来源。若网站资料本来就没有值，需要先运行相应增强器。</p></details>
      <details><summary>全局规则改了，为什么有些作品没变？</summary><p>检查该属性和资源是否单独设置过，以及匹配的资源方案是否指定了优先级。要取消局部覆盖，选择「跟随默认」并保存。全局界面仅用当前作品预览，保存会影响本设备其他沿用该规则的资源。</p></details>`,
      `<p>This example uses Source priority in the 2.5 beta. Give your own synopsis priority for one movie and let TMDB supply it when the manual value is empty.</p>
      <h2 id="scope">Choose what changes</h2>
      <table><thead><tr><th>What to change</th><th>Choose</th></tr></thead><tbody><tr><td>One movie’s synopsis</td><td>Resource · One property</td></tr><tr><td>All properties of one movie</td><td>Resource · All properties</td></tr><tr><td>Default synopsis source across this device</td><td>Global · One property</td></tr><tr><td>Default order across this device</td><td>Global · All properties</td></tr></tbody></table>
      <h2 id="order">Try one movie first</h2>
      <ol><li>Open <strong>Source priority</strong> in resource details. Choose <strong>Resource · One property</strong> and select the synopsis.</li><li>Drag Manual above TMDB or use the arrows. Turn on the switch to continue if Manual is empty. Use × to skip a source entirely. You can add it back from the unused sources.</li><li>Compare <strong>Values by source</strong> with the value marked <strong>Displayed</strong>. Check your synopsis, then choose <strong>Save for this resource’s property</strong>. Other movies keep their existing rules.</li></ol>
      ${figure("exclude", "The Chinese example sets a title for one resource. The right side shows alternative values even when they are excluded.")}
      <details><summary>Why is the result blank?</summary><p>An empty source with its fallback switch off stops the search. Check that switch and any excluded sources. If a site has supplied no data, run its enhancer first.</p></details>
      <details><summary>Why did a global change leave some movies untouched?</summary><p>Check property and resource overrides and matching profiles. To remove a local override, choose <strong>Use defaults</strong> and save. The global preview uses a single resource, but saving changes every resource on this device that inherits the rule.</p></details>`,
    ],
  },
);
