// Anonymous first-party UI events only. No remote SDK, autocapture or session replay.
(() => {
  const PROJECT_TOKEN = "phc_kEyQ3fY8XMYHWGH7EJwJhNiGAE6bzjreooRsk4VW3qDG";
  const page = document.body.dataset.page;
  const allowedPages = ["home", "changelog", "docs", "use-case", "compare", "handbook"];
  const allowedSlugs = ["acg", "creator-assets", "fan-archive", "jellyfin-emby", "eagle-billfish"];
  const pageSlug = allowedSlugs.includes(document.body.dataset.slug) ? document.body.dataset.slug : undefined;
  if (
    location.origin !== "https://www.bakabase.com" ||
    !allowedPages.includes(page) ||
    !PROJECT_TOKEN.startsWith("phc_")
  )
    return;

  const consentKey = "bakabase.site.analytics.v1";
  const sessionKey = "bakabase.site.visit.v1";
  const optOutKey = "bakabase.site.optOut.v1";
  let pausedHere = false;
  const choice = () => {
    try {
      if (pausedHere || sessionStorage.getItem(optOutKey) === "no") return "no";
      return localStorage.getItem(consentKey);
    } catch {
      return "no";
    }
  };
  let controller, visitor, prompt, button;
  let language;
  let release,
    topic,
    started = false;
  const copy = (cn, en) => (language === "en" ? en : cn);

  function saveChoice(value) {
    try {
      localStorage.setItem(consentKey, value);
      if (localStorage.getItem(consentKey) === value) {
        sessionStorage.removeItem(optOutKey);
        pausedHere = false;
        return choice() === value;
      }
    } catch {}
    // Storage can remain readable but reject writes. Never trust a stale "yes".
    if (value === "no") {
      try {
        localStorage.removeItem(consentKey);
      } catch {}
      try {
        sessionStorage.setItem(optOutKey, "no");
      } catch {
        pausedHere = true;
      }
    }
    return false;
  }

  function send(name, fields = {}) {
    if (!controller || choice() !== "yes") return;
    try {
      // Never attach browsing history, URLs, referrers, text from the page, cookies,
      // an app installation ID or personal attributes. No backlog after opt-out.
      void fetch("https://eu.i.posthog.com/i/v0/e/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal: controller.signal,
        keepalive: true,
        body: JSON.stringify({
          api_key: PROJECT_TOKEN,
          event: "site_" + name,
          distinct_id: visitor,
          properties: {
            $process_person_profile: false,
            $geoip_disable: true,
            surface: "website",
            page,
            ...(pageSlug ? { topic: pageSlug } : {}),
            lang: language,
            ...fields,
          },
        }),
      }).catch(() => {});
    } catch {
      // Content and downloads are independent of analytics.
    }
  }

  function disconnect() {
    controller?.abort();
    controller = visitor = undefined;
  }

  function setEnabled(enable) {
    if (!enable) {
      disconnect();
      try {
        sessionStorage.removeItem(sessionKey);
      } catch {}
      return;
    }
    if (controller) return;
    try {
      const id = sessionStorage.getItem(sessionKey);
      visitor = /^site:[a-f0-9-]{36}$/.test(id) ? id : "site:" + crypto.randomUUID();
      sessionStorage.setItem(sessionKey, visitor);
      controller = new AbortController();
    } catch {
      return;
    }
    send("page_view");
    if (release) viewRelease();
    if (topic) send("docs_view", { topic });
  }

  function renderConsent(open) {
    prompt.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.textContent = copy("隐私设置", "Privacy settings");
    if (!open) return;
    const allowed = choice() === "yes";
    prompt.innerHTML = `<strong>${
      allowed
        ? copy("匿名网站统计已开启", "Anonymous site analytics are on")
        : copy("允许 PostHog 统计匿名访问和点击吗？", "Allow anonymous visit and click counts via PostHog?")
    }</strong>
      <details><summary>${copy("收集哪些信息？", "What is collected?")}</summary>
      <p>${copy(
        "向 PostHog（欧盟区）发送页面类别、语言、版本、功能和下载选项，使用标签页内的随机标识。不录屏，不发送完整网址。可在隐私设置中随时关闭。",
        "We send the page type, language, version, feature and download choices to PostHog (EU) with a random tab ID. No session recordings or full URLs. You can opt out in Privacy settings.",
      )}</p></details>
      <div><button type="button" data-choice="no">${allowed ? copy("关闭统计", "Opt out") : copy("拒绝", "Decline")}</button>
      <button type="button" data-choice="yes">${allowed ? copy("保持开启", "Keep enabled") : copy("允许", "Allow")}</button></div>`;
  }

  function start() {
    if (page !== "docs") language = document.documentElement.lang === "en" ? "en" : "zh-CN";
    const anchor = document.querySelector(page === "docs" ? ".markdown-section" : ".footer > div");
    if (!anchor) return;
    if (!started) {
      prompt = document.createElement("section");
      prompt.id = "site-consent";
      button = document.createElement("button");
      button.type = "button";
      button.className = "site-privacy";
      button.setAttribute("aria-controls", prompt.id);
      button.onclick = () => {
        renderConsent(prompt.hidden);
        if (!prompt.hidden) prompt.querySelector("button").focus();
      };
      prompt.onclick = (e) => {
        const value = e.target.dataset.choice;
        if (value === "yes" || value === "no") {
          const saved = saveChoice(value);
          setEnabled(saved && value === "yes");
          if (!saved) {
            prompt.innerHTML = `<p role="status">${copy(
              "此页已停止统计，但浏览器无法保存偏好。请在其他页面检查隐私设置。",
              "Analytics are off on this page. Your browser couldn't save this choice. Check Privacy settings on other pages.",
            )}</p><div><button type="button" data-choice="close">${copy("关闭", "Close")}</button></div>`;
            prompt.querySelector("button").focus();
            return;
          }
        } else if (value !== "close") return;
        renderConsent(false);
        button.focus({ preventScroll: true });
      };
      document.body.append(prompt);
      window.addEventListener("storage", (event) => {
        if (event.key !== consentKey && event.key !== null) return;
        setEnabled(choice() === "yes");
        renderConsent(!choice());
      });
      window.addEventListener("pageshow", (event) => {
        if (!event.persisted) return;
        // A page restored from the back/forward cache may predate an opt-out.
        // Read the current tab ID again, even if consent has since been renewed.
        disconnect();
        setEnabled(choice() === "yes");
        renderConsent(!choice());
      });
      if (page !== "docs") {
        document.addEventListener("click", captureClick, true);
        document.addEventListener(
          "auxclick",
          (event) => {
            if (event.button === 1) captureClick(event);
          },
          true,
        );
      }
      started = true;
      setEnabled(choice() === "yes");
      prompt.hidden = !!choice();
    }
    // Docsify replaces the article on every route.
    if (button.parentNode !== anchor) anchor.append(button);
    renderConsent(!prompt.hidden);
  }

  function viewRelease() {
    const channel = release.startsWith("mobile-") ? "mobile" : release.includes("-beta") ? "beta" : "stable";
    send("release_view", { version: release, channel });
  }

  window.bakabaseStats = {
    start,
    release(version) {
      if (
        page !== "changelog" ||
        release === version ||
        !/^(?:mobile-)?\d+\.\d+\.\d+(?:-beta(?:\.\d+)?)?$/.test(version)
      )
        return;
      release = version;
      viewRelease();
    },
    docs(route) {
      const match =
        /^\/(cn|en)\/(|README|BREAKING-CHANGES|changelog|development|features\/(?:data|resource|media-library|media-library-template|tools|enhancer))(?:\.md)?$/.exec(
          route,
        );
      if (page !== "docs" || !match) return;
      const lang = match[1] === "en" ? "en" : "zh-CN";
      const next = match[2] && match[2] !== "README" ? match[2] : "overview";
      const changed = lang !== language || next !== topic;
      language = lang;
      start();
      topic = next;
      if (changed) send("docs_view", { topic });
    },
  };

  // Only log bounded choices from the UI, never button text, links or search parameters.
  const features = ["metadata", "filters", "details", "devices"];
  const downloads = [
    "windows_installer",
    "windows_portable",
    "mac_apple",
    "mac_intel",
    "docker_guide",
    "mobile_android_apk",
    "mobile_android_github",
    "mobile_ios_sidestore",
    "mobile_ios_ipa",
    "mobile_release",
    "first_library_guide",
    "best_practices",
    "stable",
    "beta",
    "all_releases",
    "release_page",
  ];
  function captureClick(event) {
    if (!controller) return;
    const node = event.target.closest?.("a,button");
    if (!node || node.matches(":disabled,[aria-disabled=true],[aria-pressed=true]")) return;
    const option = node.dataset.downloadOption;
    if (downloads.includes(option)) {
      send("download_click", { option });
      return;
    }
    if (event.type !== "click") return;
    const { tab, story, mode, zoom } = node.dataset;
    if (node.hasAttribute("data-download")) send("download_open");
    if (/^[0-3]$/.test(tab)) send("feature_select", { feature: features[Number(tab)] });
    if (["collection", "downloads", "organize"].includes(story)) send("story_select", { story });
    if (zoom) send("image_open", release ? { version: release } : {});
    if (["file", "folder"].includes(mode)) send("example_switch", { mode });
  }
})();
