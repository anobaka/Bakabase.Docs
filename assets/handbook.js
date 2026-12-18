// The server renders every article and link. Enhancement never requires a network search.
(() => {
  const host = document.body;
  const en = document.documentElement.lang === "en";
  const root = host.dataset.root;
  const base = root + (en ? "en/" : "");
  const t = (cn, english) => (en ? english : cn);
  const content = document.querySelector("[data-kb-contents]");
  if (content) {
    const narrow = window.matchMedia("(max-width: 820px)");
    const update = () => {
      content.open = !narrow.matches;
    };
    update();
    narrow.addEventListener?.("change", update);
  }
  const filters = document.querySelector("[data-kb-tabs]");
  if (filters) {
    filters.hidden = false;
    const setGroup = (key) => {
      filters
        .querySelectorAll("button")
        .forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.group === key)));
      document.querySelectorAll("[data-kb-group]").forEach((group) => {
        group.hidden = key !== "all" && group.dataset.kbGroup !== key;
      });
    };
    filters
      .querySelectorAll("button")
      .forEach((btn) => btn.addEventListener("click", () => setGroup(btn.dataset.group)));
  }

  document.querySelectorAll("[data-kb-experiment]").forEach((panel) => {
    panel.dataset.ready = "true";
    const choices = panel.querySelectorAll("button[data-choice]");
    const results = panel.querySelectorAll(".kb-output > div");
    const select = (idx) => {
      choices.forEach((button, n) => button.setAttribute("aria-pressed", String(n === idx)));
      results.forEach((entry, n) => {
        entry.hidden = n !== idx;
      });
    };
    choices.forEach((button, n) => button.addEventListener("click", () => select(n)));
    select(0);
  });

  // Defer to the same image dialog the homepage uses.
  document.querySelectorAll(".kb-prose img").forEach((img) => {
    if (img.closest("a,button")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "kb-enlarge";
    button.dataset.zoom = img.getAttribute("src");
    button.dataset.caption = img.closest("figure")?.querySelector("figcaption")?.textContent || img.alt;
    button.setAttribute("aria-label", t("放大图片", "Enlarge image") + " · " + img.alt);
    const preview = img.closest("picture") || img;
    preview.replaceWith(button);
    button.append(preview);
  });

  // Copy only the code the reader can see. Never include adjacent prose or controls.
  document.querySelectorAll(".kb-prose pre").forEach((pre) => {
    const block = document.createElement("div"),
      copy = document.createElement("button");
    block.className = "kb-command";
    copy.type = "button";
    copy.textContent = t("复制代码", "Copy code");
    copy.setAttribute("aria-live", "polite");
    pre.replaceWith(block);
    block.append(pre, copy);
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        copy.textContent = t("已复制", "Copied");
      } catch {
        const range = document.createRange(),
          selection = window.getSelection();
        range.selectNodeContents(pre);
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = t("已选中，请复制", "Selected for copying");
      }
      setTimeout(() => {
        copy.textContent = t("复制代码", "Copy code");
      }, 2100);
    });
  });

  const trigger = document.querySelector("[data-kb-open]");
  const find = document.querySelector("[data-kb-find]");
  const field = find.querySelector("input");
  const list = find.querySelector("[data-kb-results]");
  const status = find.querySelector("[role=status]");
  const normalize = (s) => s.normalize("NFKC").toLowerCase();
  let data, request;
  const run = () => {
    if (!data) return;
    const terms = normalize(field.value.trim()).split(/\s+/).filter(Boolean);
    const results = data
      .map((entry, index) => {
        const score = terms.reduce((n, q) => {
          const pos = entry.words.findIndex((v) => v.includes(q));
          return pos < 0 ? -Infinity : n + [9, 5, 3, 1][pos];
        }, 0);
        return { entry, index, score };
      })
      .filter((row) => row.score >= 0)
      .sort((a, b) => b.score - a.score || a.index - b.index);
    list.replaceChildren();
    list.scrollTop = 0;
    status.textContent = terms.length
      ? results.length
        ? t("找到 " + results.length + " 篇文章", results.length + " matching guides")
        : t("没有找到，试试“分季”或“字幕”。", "No results. Try “seasons” or “subtitles”.")
      : t("按 ↑ ↓ 选择，按回车打开。", "Use ↑ ↓ to choose and Enter to open.");
    for (const { entry } of results) {
      const link = document.createElement("a"),
        title = document.createElement("strong"),
        hint = document.createElement("small");
      link.href = base + entry.path;
      title.textContent = entry.title;
      hint.textContent = entry.group + " · " + entry.summary;
      link.append(title, hint);
      link.addEventListener("click", () => find.close());
      list.append(link);
    }
  };
  async function open() {
    if (document.querySelector("dialog[open]")) return;
    find.showModal();
    field.focus();
    field.select();
    if (!data) {
      status.textContent = t("正在加载目录…", "Loading the guide index…");
      try {
        const response = await (request ??= fetch(
          root + "assets/handbook-index." + (en ? "en" : "cn") + ".json",
        ));
        if (!response.ok) throw new Error("Index unavailable");
        const entries = await response.clone().json();
        data = entries.map(([path, title, group, summary, text]) => ({
          path,
          title,
          group,
          summary,
          words: [title, summary, group, text].map(normalize),
        }));
      } catch {
        request = null;
        status.textContent = t(
          "暂时无法搜索，请从目录选择文章。",
          "Search is unavailable. Browse the topics instead.",
        );
        return;
      }
    }
    run();
  }
  trigger.hidden = false;
  trigger.addEventListener("click", open);
  field.addEventListener("input", run);
  find.addEventListener("click", (e) => {
    if (e.target === find) {
      const box = find.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
        find.close();
    }
  });
  find.addEventListener("keydown", (e) => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    // A native search input consumes Escape to clear the text before the
    // dialog can dismiss. Preserve an active IME composition instead.
    if (e.key === "Escape") {
      e.preventDefault();
      find.close();
      return;
    }
    const selected = document.activeElement;
    if (selected !== field && !list.contains(selected)) return;
    if (e.key === "Enter" && selected === field) {
      e.preventDefault();
      list.firstElementChild?.click();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next =
        e.key === "ArrowDown"
          ? selected === field
            ? list.firstElementChild
            : selected.nextElementSibling
          : selected === field
            ? list.lastElementChild
            : selected.previousElementSibling;
      (next || field).focus();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key !== "/" ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.isComposing ||
      e.target.closest?.("input,textarea,select,[contenteditable]") ||
      document.querySelector("dialog[open]")
    )
      return;
    e.preventDefault();
    open();
  });
})();
