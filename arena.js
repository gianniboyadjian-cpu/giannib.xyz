// Shows Are.na channels as rows: the channel's name, then its newest blocks.
// The user, row count and hidden channels are set in _config.yml.
(() => {
  const API = "https://api.are.na/v3";
  const SITE = "https://www.are.na";

  // Responses are kept for ten minutes: Are.na limits how many a visitor can ask for.
  async function get(path) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(path));
      if (saved && Date.now() - saved.at < 600000) return saved.data;
    } catch {}
    const res = await fetch(API + path);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    try { sessionStorage.setItem(path, JSON.stringify({ at: Date.now(), data })); } catch {}
    return data;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function block(b) {
    const a = el("a", "block");
    const label = b.title || (b.type === "Channel" ? "channel" : "untitled");
    a.href = b.type === "Channel" ? `${SITE}/channel/${b.slug}` : `${SITE}/block/${b.id}`;
    const src = b.image?.small?.src;
    if (src) {
      const img = el("img");
      img.src = src;
      if (b.image.small.src_2x) img.srcset = `${b.image.small.src_2x} 2x`;
      img.alt = b.image.alt_text || label;
      img.loading = "lazy";
      a.append(img);
    } else {
      a.classList.add("text");
      a.textContent = (b.content?.plain || label).slice(0, 400);
    }
    return a;
  }

  function row(channel) {
    const node = el("div", "row");
    const name = el("a", "name");
    name.href = `${SITE}/${channel.owner?.slug || "channel"}/${channel.slug}`;
    const count = channel.counts?.contents ?? 0;
    name.append(el("b", "", channel.title), el("span", "", `${count} block${count === 1 ? "" : "s"}`));
    node.append(name);
    return node;
  }

  async function fill(node, channel) {
    try {
      const { data } = await get(`/channels/${encodeURIComponent(channel.slug)}/contents?per=4&sort=position_desc`);
      node.append(...data.map(block));
    } catch {
      node.append(el("p", "note", "couldn’t load these blocks. try again in a minute."));
    }
  }

  // Each row asks for its blocks only when it is about to scroll into view.
  const waiting = new Map();
  const watcher = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      fill(target, waiting.get(target));
    }
  }, { rootMargin: "300px" });

  function add(box, channel, before = null) {
    const node = row(channel);
    box.insertBefore(node, before);
    waiting.set(node, channel);
    watcher.observe(node);
    return node;
  }

  async function profile(box) {
    const hide = box.dataset.hide.split(",").filter(Boolean);
    const step = Number(box.dataset.rows) || 6;
    let channels = [], page = 1, more = true;
    while (more) {
      const res = await get(`/users/${encodeURIComponent(box.dataset.user)}/contents?type=Channel&per=50&page=${page++}`);
      channels.push(...res.data);
      more = res.meta.has_more_pages;
    }
    channels = channels
      .filter(c => c.counts?.contents > 0 && !hide.includes(c.slug))
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    box.replaceChildren();
    if (!channels.length) return box.append(el("p", "note", "channels go here"));

    const button = el("button", "", "more channels");
    button.type = "button";
    box.append(button);
    const show = () => {
      const added = channels.splice(0, step).map(c => add(box, c, button));
      if (!channels.length) button.remove();
      return added[0];
    };
    button.onclick = () => show().querySelector("a").focus({ preventScroll: true });
    show();
  }

  async function single(box) {
    const channel = await get(`/channels/${encodeURIComponent(box.dataset.channel)}`);
    box.replaceChildren();
    add(box, channel);
  }

  document.querySelectorAll(".arena:not([data-ready])").forEach(box => {
    box.dataset.ready = "";
    (box.dataset.channel ? single(box) : profile(box)).catch(() => {
      box.replaceChildren(el("p", "note", "couldn’t reach are.na. try again in a minute."));
    });
  });
})();
