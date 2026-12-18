// Progressive enhancement for the static guide. The rendered steps and exercises
// are the single source of localized text, image paths and hotspot positions.
(() => {
  "use strict";
  const guide = document.querySelector(".wt-guide");
  if (!guide) return;
  const qs = (node, name) => node.querySelector(".wt-" + name);
  const all = (node, name) => [...node.querySelectorAll(".wt-" + name)];
  const lightbox = qs(document, "lightbox");
  const help = qs(document, "help");
  const zoomArea = qs(lightbox, "magnify");
  const topics = all(guide, "topic");
  const lessons = all(guide, "lesson");
  const names = lessons.map((n) => n.id);
  const t = (cn, en) => (guide.dataset.lang === "en" ? en : cn);
  let scene,
    step,
    lesson,
    items,
    marked = true,
    zoomed = false;
  let phone = new URL(location.href).searchParams.get("view") === "phone";

  function showAnswer(practice, choice) {
    all(practice, "choice").forEach((b, i) =>
      b.setAttribute("aria-pressed", i === choice),
    );
    all(practice, "result").forEach((r, i) => (r.hidden = i !== choice));
  }
  all(guide, "practice").forEach((section) => {
    const choices = all(section, "choice");
    showAnswer(
      section,
      choices.findIndex((b) => b.getAttribute("aria-pressed") === "true"),
    );
    choices.forEach((b, i) =>
      b.addEventListener("click", () => showAnswer(section, i)),
    );
  });

  const hash = (s, i) => "#" + names[s] + (i ? "/" + (i + 1) : "");
  function navigate(to) {
    if (location.hash === to) return;
    location.hash = to;
    update();
    if (!lightbox.open && qs(lesson, "title").getBoundingClientRect().top < 0) {
      qs(lesson, "title").scrollIntoView({ block: "start" });
    }
  }
  function move(direction) {
    if (step + direction < 0) {
      if (scene > 0)
        navigate(hash(scene - 1, all(lessons[scene - 1], "item").length - 1));
    } else if (step + direction === items.length)
      navigate(hash((scene + 1) % lessons.length, 0));
    else navigate(hash(scene, step + direction));
  }
  // Let the URL choose a single capture before exposing its src to the browser.
  // Adjacent steps often share a screenshot and only move the marker.
  function loadCapture(frame, path, dimensions, full) {
    const current = qs(frame, "image");
    if (current?.getAttribute("src") === path) return current;
    const picture = document.createElement("picture");
    const image = document.createElement("img");
    image.className = "wt-image";
    [image.width, image.height] = dimensions.split(",").map(Number);
    image.fetchPriority = "high";
    const set = !full && window.bakabaseImageSet?.(path);
    if (set) {
      const source = document.createElement("source");
      source.type = "image/webp";
      source.media = "screen";
      source.sizes =
        "(max-width: 850px) 92vw, (max-width: 1000px) calc(92vw - 334px), (max-width: 1565px) 62vw, 1025px";
      source.srcset = set;
      picture.append(source);
      image.addEventListener("error", () => source.remove(), { once: true });
    }
    picture.append(image);
    image.src = path;
    frame.querySelector("picture")?.remove();
    frame.prepend(picture);
    return image;
  }
  function draw(frame, full = false) {
    const current = items[step],
      src = current.dataset,
      mobile = phone && Boolean(src.mobile);
    const point = qs(frame, "spot");
    const title = current.querySelector("strong").textContent;
    const [x, y, w, h] = (mobile ? src.small : src.box).split(",").map(Number);
    const path = mobile ? src.mobile : src.src;
    frame.classList.toggle("wt-portrait", mobile);
    const picture = loadCapture(
      frame,
      path,
      mobile ? src.phoneSize : src.size,
      full || mobile,
    );
    picture.alt =
      qs(lesson, "title").querySelector("h2").textContent + " · " + title;
    point.hidden = !marked;
    point.setAttribute("aria-label", t("继续", "Continue") + " · " + title);
    point.classList.toggle("wt-flip", x + w > 80);
    point.classList.toggle("wt-inset", w > 70);
    point.querySelector("span").textContent = step + 1;
    Object.assign(point.style, {
      left: x + "%",
      top: y + "%",
      width: w + "%",
      height: h + "%",
    });
    return picture;
  }
  function resizeZoom() {
    const picture = qs(zoomArea, "image");
    if (!lightbox.open || !picture?.naturalWidth) return;
    const frame = qs(zoomArea, "frame");
    const scale = Math.min(
      zoomArea.clientWidth / picture.naturalWidth,
      zoomArea.clientHeight / picture.naturalHeight,
    );
    frame.style.width =
      Math.floor(picture.naturalWidth * scale * (zoomed ? 2 : 1)) + "px";
    const target = marked ? qs(frame, "spot") : frame;
    zoomArea.scrollTo({
      left:
        target.offsetLeft + target.offsetWidth / 2 - zoomArea.clientWidth / 2,
      top:
        target.offsetTop + target.offsetHeight / 2 - zoomArea.clientHeight / 2,
    });
    qs(lightbox, "scale").textContent = zoomed
      ? t("还原", "Fit")
      : t("放大 2×", "Zoom 2×");
  }
  function populateZoom() {
    if (!lightbox.open) return;
    let frame = qs(zoomArea, "frame");
    if (!frame) {
      frame = qs(lesson, "frame").cloneNode(false);
      const point = qs(lesson, "spot").cloneNode(true);
      point.onclick = () => move(1);
      frame.append(point);
      zoomArea.replaceChildren(frame);
    }
    const picture = draw(frame, true);
    picture.onload = resizeZoom;
    lightbox.querySelector("strong").textContent =
      qs(lesson, "index").textContent +
      " · " +
      items[step].querySelector("strong").textContent;
    qs(lightbox, "turn").querySelector("p").textContent =
      items[step].querySelector("p").textContent;
    qs(lightbox, "back").disabled = !step && !scene;
    resizeZoom();
  }
  function enlarge() {
    zoomed = false;
    lightbox.showModal();
    populateZoom();
  }
  function update() {
    const [id, n] = location.hash.slice(1).split("/");
    scene = Math.max(0, names.indexOf(id));
    lesson = lessons[scene];
    items = all(lesson, "item");
    step =
      names.includes(id) && /^\d+$/.test(n)
        ? Math.max(0, Math.min(items.length - 1, Number(n) - 1))
        : 0;
    lessons.forEach((l, i) => {
      l.hidden = i !== scene;
      if (i === scene) topics[i].setAttribute("aria-current", "page");
      else topics[i].removeAttribute("aria-current");
    });
    const current = items[step],
      mode = qs(lesson, "mode"),
      canSwap = Boolean(current.dataset.mobile);
    qs(mode, "mobile").hidden = !canSwap;
    qs(mode, "desktop").disabled = !canSwap;
    qs(mode, "desktop").setAttribute("aria-pressed", !(phone && canSwap));
    qs(mode, "mobile").setAttribute("aria-pressed", phone && canSwap);
    qs(lesson, "marks").setAttribute("aria-pressed", marked);
    qs(lesson, "index").textContent = step + 1 + " / " + items.length;
    const bars = qs(lesson, "track").children;
    items.forEach((row, i) => {
      bars[i].classList.toggle("wt-done", i <= step);
      row.querySelector("p").hidden = i !== step;
      if (i === step) qs(row, "step").setAttribute("aria-current", "step");
      else qs(row, "step").removeAttribute("aria-current");
    });
    qs(lesson, "prev").disabled = step === 0 && scene === 0;
    qs(lesson, "next").textContent =
      (step < items.length - 1
        ? t("下一步", "Next")
        : scene === lessons.length - 1
          ? t("从头开始", "Start over")
          : topics[scene + 1].textContent) + " →";
    qs(guide, "status").textContent =
      qs(lesson, "index").textContent +
      " · " +
      qs(current, "step").querySelector("strong").textContent;
    draw(qs(lesson, "frame"));
    populateZoom();
  }

  function toggleMarker() {
    marked = !marked;
    update();
  }
  async function copyStep(button) {
    const link = new URL(location.href);
    link.hash = hash(scene, step);
    if (phone && items[step].dataset.mobile)
      link.searchParams.set("view", "phone");
    else link.searchParams.delete("view");
    try {
      await navigator.clipboard.writeText(link.href);
      const span = button.lastElementChild;
      span.textContent = qs(guide, "status").textContent = t(
        "已复制",
        "Copied",
      );
      setTimeout(
        () => (span.textContent = t("复制本步链接", "Copy step link")),
        1800,
      );
    } catch {
      window.prompt(t("复制链接", "Copy link"), link.href);
    }
  }
  guide.addEventListener("click", (e) => {
    const a = e.target.closest(".wt-topic,.wt-step");
    if (a && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
      e.preventDefault();
      navigate(a.hash);
    }
  });
  lessons.forEach((l) => {
    qs(l, "canvas").onclick = (e) =>
      e.target.closest(".wt-spot") ? move(1) : enlarge();
    qs(l, "marks").onclick = toggleMarker;
    qs(l, "desktop").onclick = () => {
      phone = false;
      update();
    };
    qs(l, "mobile").onclick = () => {
      phone = true;
      update();
    };
    qs(l, "zoom").onclick = enlarge;
    qs(l, "copy").onclick = (e) => copyStep(e.currentTarget);
    qs(l, "prev").onclick = () => move(-1);
    qs(l, "next").onclick = () => move(1);
  });
  qs(lightbox, "back").onclick = () => move(-1);
  qs(lightbox, "forward").onclick = () => move(1);
  qs(lightbox, "scale").onclick = () => {
    zoomed = !zoomed;
    resizeZoom();
  };
  qs(guide, "shortcuts").onclick = () => help.showModal();
  for (const box of [lightbox, help]) {
    qs(box, "close").onclick = () => box.close();
    box.addEventListener("click", (e) => {
      if (e.target === box) box.close();
    });
  }
  lightbox.addEventListener("close", () => zoomArea.replaceChildren());
  window.addEventListener("resize", resizeZoom);
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  window.addEventListener("keydown", (e) => {
    if (
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.defaultPrevented ||
      e.isComposing ||
      help.open ||
      e.target.closest?.("input,select,textarea,[contenteditable=true]")
    )
      return;
    const modal = document.querySelector("dialog[open]");
    if (modal && modal !== lightbox) return;
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "arrowright") {
      e.preventDefault();
      move(k === "arrowleft" ? -1 : 1);
    } else if (k === "f" && !e.repeat)
      lightbox.open ? lightbox.close() : enlarge();
    else if (k === "h" && !e.repeat) toggleMarker();
    else if (k === "?" && !lightbox.open) help.showModal();
    else if (/^[1-5]$/.test(k)) navigate(hash(Number(k) - 1, 0));
  });
  // Static anchors support navigation without JavaScript. Once enhanced, let the
  // hash select the slide without scrolling to an off-screen list item.
  for (const el of [...lessons, ...all(guide, "item")]) el.removeAttribute("id");
  guide.classList.add("wt-ready");
  update();
})();
