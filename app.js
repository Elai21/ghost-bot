/* Ghost (c) 2026 Pride (pride.21). All rights reserved. No copies, no clones, no AI training: see LICENSE.txt */
/* Builds the page from content.js and moves the ghost. You normally never have to change this file. */
(function () {
  const { h } = DEMOS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"), hover = matchMedia("(hover: hover) and (pointer: fine)");
  const PREVIEW = window !== parent && new URLSearchParams(location.search).has("preview");
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const url = (u) => { u = String(u || "").trim(); if (!u) return ""; return /^(https?:|mailto:|#)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : ""; };
  const pic = (u) => /^data:image\//i.test(u || "") ? u : url(u);
  let data = window.SITE, G = null, live = {}, steps = [];

  const link = (b, cls) => { const u = url(b.url), out = /^https?:/i.test(u); return u && b.label ? h("a", { class: cls, href: u, target: out ? "_blank" : null, rel: out ? "noopener" : null }, b.label) : null; };
  const screen = (art, c = 66, r = 44) => { const cv = h("canvas", { width: c, height: r }); cv._art = art || "bubble"; return h("div", { class: "led", "--c": c, "--r": r, "aria-hidden": "true" }, cv); };
  const emo = (u, c) => pic(u) ? h("img", { class: c || "emo", src: pic(u), alt: "", loading: "lazy" }) : null;
  function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2400); }

  /* ---------- what is switched on in the bot right now ---------- */
  const GATES = { youtube: "youtube", more: "more", tickets: "tickets", welcome: "welcome", roles: "roles", messages: "message" };
  const gate = (p, f) => (p.live && (f.gate || GATES[f.id])) || "";
  const isOn = (p, f) => { const g = gate(p, f), n = live.now; return g === "more" ? !!(n && n.sources && n.sources.length && !(n.off || []).includes(g)) : !(g && n && (n.off || []).includes(g)); };
  const premFeat = (n) => ({ id: "premium", emoji: "ghost_king.webp", name: "Premium", short: "Unlock higher limits and extra features for your server.", text: "Ghost works free out of the box. Upgrade to Premium in /dashboard to unlock everything currently enabled:", points: (n.shop_perks && n.shop_perks.length) ? n.shop_perks : ["Higher limits and extra customization unlocked in /dashboard"], led: "rocket", demo: "" });
  const feats = (p) => { const list = (p.features || []).filter((f) => isOn(p, f)), n = live.now || {}; if (p.live && n.shop && !list.some((f) => f.id === "premium")) list.push(premFeat(n)); return list; };
  const extra = (p, f) => { const g = gate(p, f), n = live.now || {}; const srcPts = (n.source_info && n.source_info.length) ? n.source_info : ((n.sources && n.sources.length) ? [n.sources.join(", ")] : []); return { points: g === "more" ? [...srcPts, ...(f.points || [])] : f.points || [], premium: !!g && (n.premium || []).includes(g) }; };
  const switches = () => { const n = live.now || {}; return JSON.stringify([n.off, n.premium, n.sources, n.source_info, !!n.shop, n.shop_perks]); };

  /* ---------- the page ---------- */
  function render() {
    render.with = switches();
    const d = data, items = d.projects.items || [], star = items.find((p) => p.id === d.hero.bot) || items[0] || { name: d.hero.word, buttons: [], features: [] };
    const color = /^#[0-9a-f]{6}$/i.test(d.site.color || "") ? d.site.color : "#e5172b", n = parseInt(color.slice(1), 16), lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const lum = .2126 * lin(n >> 16) + .7152 * lin(n >> 8 & 255) + .0722 * lin(n & 255); LED.tint(color);
    const root = document.documentElement.style; root.setProperty("--red", color); root.setProperty("--on-red", lum > .3 ? "#10131b" : "#fff"); root.setProperty("--led", LED.color);
    document.title = d.site.title || d.site.name; $(".brand").textContent = d.site.name; $('meta[name="theme-color"]').content = color;
    const showMaker = d.maker.show !== false, add = (star.buttons || [])[0];
    const nv = d.nav || {}, ui = d.ui || {}, showPart = d.partnerships && d.partnerships.show !== false && (d.partnerships.items || []).length; $(".top nav").replaceChildren(...[["#projects", nv.projects || "Projects"], showPart && ["#partners", nv.partners || "Partners"], voting(d).length && ["#vote", nv.vote || "Vote"], showMaker && ["#maker", d.maker.name], ["#add", nv.contact || "Contact"]].filter(Boolean).map(([u, t]) => h("a", { href: u }, t)));
    const ta = $(".top-add"); ta.hidden = !add; if (add) { ta.href = url(add.url); ta.textContent = add.label; }

    steps = feats(star).filter((f) => f.name);
    const word = [...String(d.hero.word || "GHOST").toUpperCase()].slice(0, 12);
    const main = $("main"); main.replaceChildren(...[
      h("section", { class: "hero", id: "top" },
        h("div", { class: "pin back" }, h("div", { class: "word", "aria-hidden": "true" }, word.map((c) => h("span", {}, c)))),
        h("div", { class: "pin front" },
          h("h1", { style: "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" }, d.hero.word),
          h("button", { class: "poke", type: "button", "aria-label": "Poke the ghost" }),
          h("div", { class: "hero-copy" }, h("p", {}, d.hero.text), h("div", { class: "row" }, (star.buttons || []).slice(0, 2).map((b, i) => link(b, "btn " + (i ? "line" : "white"))))))),
      steps.length ? h("section", { class: "wall", id: "features", style: `height:${steps.length * 92 + 190}vh; --n: ${steps.length}` },
        h("div", { class: "pin" }, steps.map((f, i) => h("article", { class: "step" }, h("h2", {}, f.name), h("p", {}, f.short || f.text), h("button", { class: "btn white", type: "button", onclick: () => open(star.id, f.id) }, f.demo ? (ui.tryIt || "Try it") : (ui.readMore || "Read more")))),
          h("div", { class: "jump" }, steps.map((f, i) => h("button", { type: "button", "aria-label": f.name, onclick: () => jump(i) }, h("i", {})))))) : null,
      h("section", { class: "light", id: "projects" }, h("div", { class: "in" }, h("h2", {}, d.projects.title), d.projects.text && h("p", { class: "lead" }, d.projects.text),
        h("div", { class: "grid" }, items.map((p, i) => card(p, i === 0)), d.projects.showNext !== false && h("div", { class: "next" }, h("div", { class: "visor" }, screen("battery", 60, 44)), h("div", {}, h("h3", {}, d.projects.nextTitle), h("p", {}, d.projects.nextText)))))),
      voting(d).length ? h("section", { class: "light", id: "vote" }, h("div", { class: "in" }, h("h2", { class: "subhead" }, d.lists.title), h("p", { class: "lead" }, d.lists.text), h("div", { class: "votes" }, voting(d).map((x) => h("article", {}, h("div", {}, h("h3", {}, x.name), x.note && h("p", {}, x.note)), h("div", { class: "row" }, x.vote && link({ label: "Vote", url: x.vote }, "btn red"), x.url && link({ label: "See the page", url: x.url }, "btn line"))))))) : null,
      showPart ? partnerships(d.partnerships) : null,
      showMaker ? maker(d.maker, d.coowners) : null,
      d.team.show !== false && (d.team.members || []).length ? h("section", { class: "light", id: "team" }, h("div", { class: "in" }, h("h2", { class: "subhead" }, d.team.title), h("div", { class: "people" }, d.team.members.map(person)))) : null,
      d.community && d.community.show !== false && d.community.name ? h("section", { class: "light", id: "community" }, h("div", { class: "in hang" }, h("div", { class: "visor" }, screen("wave:" + d.community.name, Math.max(48, LED.width(d.community.name) + 9), 19)), h("div", {}, emo(d.community.emoji, "emo big"), h("h2", { class: "subhead" }, d.community.title), h("p", { class: "lead" }, d.community.text), h("p", { class: "count", id: "count" }), h("div", { class: "row" }, link({ label: d.community.button || "Join", url: d.community.url }, "btn red"))))) : null,
      d.achievements.show !== false && (d.achievements.items || []).length ? h("section", { class: "light", id: "wins" }, h("div", { class: "in" }, h("h2", { class: "subhead" }, d.achievements.title), h("div", { class: "wins" }, d.achievements.items.map((a) => { const big = String(a.big || "").slice(0, 7), w = LED.width(big, 2); return h("article", { class: "win" }, h("div", { class: "visor", "data-live": a.live || null, "data-suffix": a.suffix || "" }, screen("text:" + big, Math.max(48, w + 6), 24)), h("h3", {}, emo(a.emoji), h("span", {}, a.title)), h("p", {}, a.text), a.live ? h("div", { class: "win-live-tag" }, "Live") : null); })))) : null,
      h("section", { class: "finish", id: "add" }, hem(), h("div", { class: "in" }, h("div", {}, h("h2", {}, d.finish.title), h("p", {}, d.finish.text), h("div", { class: "row" }, (star.buttons || []).slice(0, 2).map((b, i) => link(b, "btn " + (i ? "line" : "white"))))), h("div", { class: "spot", "data-spot": "end" })),
        h("footer", { class: "foot" }, (d.finish.links || []).map((l) => link(l, "")), h("a", { href: "LICENSE.txt" }, "© " + new Date().getFullYear() + " " + (d.maker.name || d.site.name) + ". All rights reserved.")))].filter(Boolean));
    word.length && fit(); $$(".card").forEach(tilt); bindPoke(); leds = $$(".led canvas"); presence(d.maker); crowd(d.community); showNumbers(); numbers(); clearInterval(numbers.t); numbers.t = setInterval(() => document.hidden || numbers(), 60000); flatten(); if (reduce.matches) flatWall();
    if (G) { G.tint(LED_HEX(color)); G.ground(color); G.paper("#eef1f6"); if (steps[0]) G.setArt(steps[0].led || "bubble"); }
    dirty = true;
  }
  const LED_HEX = (c) => c;
  const voting = (d) => (d.lists && d.lists.show !== false ? (d.lists.items || []).filter((x) => x.show && x.name && (url(x.vote) || url(x.url))) : []);
  function hem() { // the lower edge of the ghost's cloth
    let p = "M0 0H1200V40"; const xs = 8, w = 1200 / xs; for (let i = xs; i > 0; i--) { const x = i * w; p += `C${x - w * .3} ${i % 2 ? 100 : 78} ${x - w * .7} ${i % 2 ? 100 : 78} ${x - w} 40`; } p += "Z";
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 1200 100"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("class", "hemline"); s.setAttribute("aria-hidden", "true"); const q = document.createElementNS(s.namespaceURI, "path"); q.setAttribute("d", p); q.setAttribute("fill", "#eef1f6"); s.append(q); return s;
  }
  function card(p, first) {
    const img = pic(p.image);
    return h("button", { class: "card" + (first ? " first" : ""), type: "button", "data-id": p.id, onclick: () => open(p.id) },
      h("div", { class: "visor", style: img ? "padding:0" : null }, img ? h("img", { class: "shot", src: img, alt: "", loading: "lazy" }) : screen(p.led || "bubble")),
      h("div", { class: "text" }, h("div", { class: "who" }, p.logo && h("img", { src: pic(p.logo), alt: "" }), h("div", {}, h("h3", {}, p.name), h("div", { class: "kind", "data-live": p.live ? "status" : null, "data-p": p.id }, [p.type, p.status].filter(Boolean).join(", ")))), h("p", { class: "tag" }, p.tagline), h("span", { class: "btn red small open" }, (data.ui && data.ui.open) || "Open")));
  }
  function partnerships(pt) {
    return h("section", { class: "light", id: "partners" }, h("div", { class: "in" },
      h("h2", { class: "subhead" }, pt.title || "Partnerships"),
      pt.text && h("p", { class: "lead" }, pt.text),
      h("div", { class: "partners-grid" }, (pt.items || []).map((x) => h("article", { class: "partner-card" },
        h("div", { class: "partner-head" },
          h("div", { class: "partner-mark" }, pic(x.logo) ? h("img", { src: pic(x.logo), alt: "" }) : (x.name || "P").slice(0, 2).toUpperCase()),
          h("div", {}, x.badge && h("span", { class: "partner-badge" }, x.badge), h("h3", {}, x.name), x.members && h("div", { class: "partner-meta" }, x.members))
        ),
        x.text && h("p", {}, x.text),
        x.url && h("div", { class: "row" }, link({ label: x.button || "Visit partner", url: x.url }, "btn red small"))
      )))));
  }
  function maker(m, co) {
    const showCo = co && co.show !== false && (co.items || []).length;
    return h("section", { class: "light", id: "maker" }, h("div", { class: "in maker" }, h("div", {}, h("h2", { class: "subhead" }, m.title), h("div", { class: "id" },
      h("div", { class: "face" }, h("div", { class: "avatar" }, h("img", { id: "me", src: pic(m.photo) || (m.github ? `https://github.com/${encodeURIComponent(m.github)}.png?size=208` : "icon.png"), alt: m.name, onerror: (e) => { if (!e.target.dataset.x) { e.target.dataset.x = 1; e.target.src = "icon.png"; } } }), h("i", { id: "dot", hidden: true })), h("div", {}, h("h3", {}, m.name), h("div", { class: "role" }, m.role), h("div", { class: "now", id: "now" }))),
      h("p", { class: "bio" }, m.text), h("div", { class: "row" }, (m.links || []).map((l, i) => link(l, "btn small " + (i ? "line" : "red"))), m.username && h("button", { class: "btn small line", type: "button", onclick: () => copy(m.username) }, (data.ui && data.ui.copyUser) || "Copy username"))),
      showCo ? h("div", { class: "coowners-wrap" }, h("h4", {}, co.title || "Co-Owners"), h("div", { class: "coowners-grid" }, co.items.map((c) => h("article", { class: "coowner-card" },
        h("div", { class: "face" }, pic(c.photo) ? h("div", { class: "avatar" }, h("img", { src: pic(c.photo), alt: c.name })) : h("div", { class: "blank-av", "aria-hidden": "true" }, (c.name || "C")[0].toUpperCase()),
          h("div", {}, h("h3", {}, c.name), h("div", { class: "role" }, c.role))),
        c.text && h("p", { class: "bio" }, c.text),
        h("div", { class: "row" }, (c.links || []).map((l, i) => link(l, "btn small " + (i ? "line" : "red"))), c.username && h("button", { class: "btn small line", type: "button", onclick: () => copy(c.username) }, (data.ui && data.ui.copyUser) || "Copy username"))
      )))) : null
    ), h("div", { class: "spot", "data-spot": "maker" })));
  }
  const person = (m) => h("article", { class: "person" }, pic(m.photo) ? h("img", { src: pic(m.photo), alt: "", loading: "lazy" }) : h("div", { class: "blank", "aria-hidden": "true" }, (m.name || "?")[0]), h("div", {}, h("h3", {}, m.name), h("p", {}, m.role), m.text && h("p", {}, m.text), (m.links || []).map((l) => link(l, ""))));
  async function copy(t) { try { await navigator.clipboard.writeText(t); toast("Copied: " + t); } catch { toast(t); } }

  /* ---------- live Discord profile ---------- */
  // 1) the picture comes from the public invite (its maker is you), 2) online status from Lanyard, if you joined their server
  async function presence(m) {
    if (m.show === false || !m.discordId) return; const id = m.discordId, mine = () => data.maker.discordId === id;
    const put = (hash) => { if (hash && mine() && !data.maker.photo && $("#me")) { live.pic = `https://cdn.discordapp.com/avatars/${id}/${hash}.${hash.startsWith("a_") ? "gif" : "webp"}?size=256`; $("#me").src = live.pic; } };
    if (live.id === id) { if (live.pic && !m.photo) $("#me").src = live.pic; if (live.st) status(live.st); return; } live = { id, now: live.now };
    const get = async (u) => { try { const r = await fetch(u); return r.ok ? await r.json() : null; } catch { return null; } };
    const look = async () => { const j = await get("https://api.lanyard.rest/v1/users/" + id); if (!j || !j.success || !mine()) return false; put(j.data.discord_user.avatar); live.st = j.data; status(j.data); return true; };
    if (m.discordInvite) { const j = await get("https://discord.com/api/v10/invites/" + encodeURIComponent(m.discordInvite) + "?with_counts=true"); if (j && j.inviter && j.inviter.id === id) put(j.inviter.avatar); }
    if (await look()) { clearInterval(presence.t); presence.t = setInterval(() => document.hidden || look(), 45000); }
  }
  async function crowd(c) { // how many people are online in the community server
    const m = c && String(c.url || "").match(/discord(?:\.gg|(?:app)?\.com\/invite)\/([\w-]+)/i); if (!m) return; try { const r = await fetch("https://discord.com/api/v10/invites/" + m[1] + "?with_counts=true"), j = r.ok && await r.json(), e = $("#count"); if (e && j && j.approximate_member_count >= 10) e.textContent = `${j.approximate_member_count.toLocaleString("en")} members, ${j.approximate_presence_count.toLocaleString("en")} online now`; } catch {}
  }
  function status(d) { const s = d.discord_status, dot = $("#dot"), now = $("#now"); if (!dot) return; dot.hidden = false; dot.dataset.s = s; const a = (d.activities || []).find((x) => x.type === 0), words = { online: "Online now", idle: "Away right now", dnd: "Online, do not disturb", offline: "Offline right now" }; now.textContent = a ? "Playing " + a.name : words[s] || ""; }

  /* ---------- live numbers from the bot ---------- */
  // The bot puts one small file (servers, members, time) on GitHub; the number on the page follows it by itself.
  const nice = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(".0", "") + "M" : n >= 1e4 ? Math.round(n / 1e3) + "K" : String(n);
  async function numbers() {
    const u = data.site.stats; if (!/^https:\/\/raw\.githubusercontent\.com\//.test(u || "")) return;
    try { const r = await fetch(u + "?t=" + Math.floor(Date.now() / 6e4), { cache: "no-store" }); if (!r.ok) return; const j = await r.json(); if (Number.isFinite(j.servers) && Number.isFinite(j.at)) { take(j); } } catch {}
  }
  function take(j) {
    for (const k of ["off", "premium", "sources", "source_info", "shop_perks"]) j[k] = Array.isArray(j[k]) ? j[k].filter((x) => typeof x === "string").slice(0, 30) : [];
    j.shop = !!j.shop;
    live.now = j; try { if (!PREVIEW) localStorage.setItem("ghost-live", JSON.stringify(j)); } catch {}
    if (switches() !== render.with) { const y = scrollY; W.shown = true; openId = ""; render(); size(true); scrollTo(0, y); if (dlg.open) route(); } else showNumbers();
  }
  function showNumbers() {
    const n = live.now; if (!n) return; const fresh = Date.now() / 1000 - n.at < 5400;
    $$("[data-live]").forEach((e) => { const k = e.dataset.live; if (k === "status") { const p = data.projects.items.find((x) => x.id === e.dataset.p); if (p && fresh) { e.textContent = [p.type, "online now"].filter(Boolean).join(", "); e.classList.add("up"); } return; }
      const v = n[k]; if (!Number.isFinite(v)) return; const suf = e.dataset.suffix || ""; const c = $("canvas", e), s = nice(v) + suf, t = "text:" + s; if (c && c._art !== t) { const w = Math.max(48, LED.width(s, 2) + 6); if (c.width < w) { c.width = w; if (c.parentElement) c.parentElement.style.setProperty("--c", w); } c._art = t; dirty = true; } });
  }

  /* ---------- an opened project ---------- */
  const dlg = $("#detail"); let openId = "", from = null, pushed = false;
  function open(id, feat) { const want = "#/" + id + (feat ? "/" + feat : ""); if (location.hash !== want) { try { history.pushState(null, "", want); pushed = true; } catch { location.hash = want; } } route(); }
  function route() {
    const m = location.hash.match(/^#\/([^/]+)(?:\/(.+))?$/), p = m && data.projects.items.find((x) => x.id === decodeURIComponent(m[1]));
    if (!p) { if (dlg.open) shut(); return; }
    if (openId !== p.id) fill(p); if (m[2] || !$(".feat.on", dlg)) pickFeat(p, m[2] ? decodeURIComponent(m[2]) : (feats(p)[0] || {}).id);
    if (!dlg.open) { from = $(`.card[data-id="${CSS.escape(p.id)}"] .visor`); const r = from && from.getBoundingClientRect(), seen = r && r.bottom > 0 && r.top < innerHeight; dlg.showModal(); dlg.scrollTop = 0; document.documentElement.classList.add("locked"); if (!reduce.matches && dlg.animate) { const a = seen ? `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 34px)` : "inset(46% 30% 46% 30% round 34px)"; dlg.animate([{ clipPath: a }, { clipPath: "inset(0 0 0 0 round 0px)" }], { duration: 560, easing: "cubic-bezier(.7,0,.1,1)" }); $(".dt", dlg).animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: 700 }); } }
  }
  function shut() { document.documentElement.classList.remove("locked"); const done = () => { dlg.close(); openId = ""; dlg.replaceChildren(); dirty = true; }; const r = from && from.isConnected && from.getBoundingClientRect(); if (reduce.matches || !dlg.animate || !r || r.bottom < 0 || r.top > innerHeight) return done(); dlg.animate([{ clipPath: "inset(0 0 0 0 round 0px)" }, { clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 34px)` }], { duration: 380, easing: "cubic-bezier(.6,0,.2,1)" }).onfinish = done; }
  function leave() { if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, "", location.pathname + location.search); route(); } }
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); leave(); }); addEventListener("popstate", () => { pushed = false; route(); }); addEventListener("hashchange", route);
  function fill(p) {
    openId = p.id; const kind = [p.type, p.status].filter(Boolean).join(", ");
    dlg.replaceChildren(h("div", { class: "dt" }, h("div", { class: "dt-head" }, p.logo ? h("img", { src: pic(p.logo), alt: "" }) : h("span"), h("div", {}, h("h2", {}, p.name), h("div", { class: "kind" }, kind)), h("button", { class: "x", type: "button", "aria-label": "Close", onclick: leave })),
      h("div", { class: "dt-about" }, h("p", {}, p.about || p.tagline), h("div", { class: "row" }, (p.buttons || []).map((b, i) => link(b, "btn " + (i ? "line" : "red"))))),
      h("div", { class: "feats" }, feats(p).map((f) => h("div", { class: "feat", "data-f": f.id }, h("button", { type: "button", "aria-expanded": "false", onclick: () => { try { history.replaceState(null, "", "#/" + p.id + "/" + f.id); } catch {} pickFeat(p, f.id, true); } }, emo(f.emoji), h("span", {}, f.name, extra(p, f).premium && h("i", { class: "prem" }, "Premium"))), h("div", { class: "fold" }, h("div", {}, h("p", {}, f.text), extra(p, f).points.length ? h("ul", {}, extra(p, f).points.map((x) => h("li", {}, x))) : null))))), feats(p).length ? h("div", { class: "play" }) : (pic(p.image) ? h("div", { class: "plain", style: "padding:0" }, h("img", { src: pic(p.image), alt: "" })) : null)));
  }
  function pickFeat(p, id, tapped) {
    const f = feats(p).find((x) => x.id === id) || feats(p)[0]; if (!f) return; const box = $(".play", dlg), narrow = innerWidth <= 900 || innerWidth / innerHeight <= 1.05;
    $$(".feat", dlg).forEach((e) => { const on = e.dataset.f === f.id; e.classList.toggle("on", on); $("button", e).setAttribute("aria-expanded", on); if (on && narrow) e.append(box); });
    if (!narrow && box.parentElement.classList.contains("feat")) $(".feats", dlg).after(box);
    if (box.dataset.f !== f.id) { box.dataset.f = f.id; const make = DEMOS.make[f.demo]; box.replaceChildren(make ? make(p) : pic(f.image) ? h("div", { class: "plain", style: "padding:0" }, h("img", { src: pic(f.image), alt: "" })) : h("div", { class: "plain" }, screen(f.led || p.led || "bubble"))); leds = $$(".led canvas"); }
    if (narrow && tapped) setTimeout(() => $(".feat.on", dlg)?.scrollIntoView({ block: "start", behavior: reduce.matches ? "auto" : "smooth" }), 60);
  }

  /* ---------- the big word, stretched to fit ---------- */
  const W = { el: null, letters: [], slot: -1, fs: 0, wd: 100, cur: [], px: null };
  const probe = document.createElement("canvas").getContext("2d");
  const land = () => innerWidth > innerHeight * 1.05;
  function fit() {
    const el = $(".word"); if (!el) return; W.el = el; W.letters = $$("span", el); const L = W.letters, text = L.map((s) => s.textContent), vh = $(".hero .pin").clientHeight, wide = land(), avail = el.clientWidth;
    probe.font = "900 200px Anybody"; const m = probe.measureText("H"), cap = m.actualBoundingBoxAscent / 200, A = m.fontBoundingBoxAscent / 200, D = m.fontBoundingBoxDescent / 200;
    W.slot = wide ? text.findIndex((c) => c === "O" || c === "0") : -1; const n = L.length;
    let H = wide ? Math.min(vh * .5, avail * .42, avail / Math.max(3, n) * 1.75) : Math.min(vh * .235, avail / n * 1.75, 420); let gh, slotW;
    const lay = () => { gh = wide ? Math.min(vh * .72, H * 1.42) : Math.min(vh * .53, innerWidth * 1.06); slotW = W.slot >= 0 ? gh * .79 : 0; W.fs = H / cap; el.style.fontSize = W.fs + "px"; el.style.height = H + "px"; };
    const put = () => L.forEach((s, i) => { s.className = i === W.slot ? "slot" : ""; s.style.cssText = i === W.slot ? `width:${slotW}px;height:${H}px;visibility:hidden` : `line-height:${cap}em;height:${H}px;top:${(cap - (A - D)) / 2}em`; if (i === W.slot) s.textContent = ""; else if (!s.textContent) s.textContent = "O"; });
    const real = L.filter((_, i) => i !== W.slot), sum = (w) => { real.forEach((s) => s.style.fontStretch = w + "%"); return real.reduce((a, s) => a + s.getBoundingClientRect().width, 0); };
    lay(); put(); for (let i = 0; i < 14 && sum(wide ? 58 : 50) + slotW > avail; i++) { H *= .95; lay(); put(); }
    let lo = 50, hi = 150; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; sum(mid) < avail - slotW - (wide ? 0 : 2) ? lo = mid : hi = mid; } W.wd = lo; W.real = real; W.cur = real.map(() => (W.shown ? lo : 50)); W.shown = true;
    const top = wide ? Math.max(vh < 520 ? 62 : 96, vh * .5 - H * .58 - 20) : Math.max(84, vh * .105); el.style.top = top + "px";
    let sx = innerWidth / 2, sy; if (W.slot >= 0) { const r = L[W.slot].getBoundingClientRect(); sx = r.left + r.width / 2; sy = top + H * .5 + gh * .015; } else sy = wide ? top + H * .62 : top + H * .78 + gh * .5;
    if (!wide) { const copy = $(".hero-copy").getBoundingClientRect().height, room = vh - copy - Math.max(vh * .05, 28) - 8; sy = Math.min(sy, room - gh * .47); }
    heroSpot = { x: sx, y: sy, h: gh }; const b = $(".poke"); b.style.cssText = `left:${sx - gh * .36}px;top:${sy - gh * .47}px;width:${gh * .72}px;height:${gh * .9}px`; widths(true);
  }
  function widths(force) { if (W.real) W.real.forEach((s, i) => { const v = W.cur[i].toFixed(1); if (force || s._w !== v) { s._w = v; s.style.fontStretch = v + "%"; } }); }

  /* ---------- the ghost listens ---------- */
  const tricks = [["happy", 0], ["text:BOO!", 1], ["love", 2], ["dizzy", 3], ["text:OUCH", 1], ["wow", 0]]; let trick = 0;
  function bindPoke() {
    const b = $(".poke"); if (!b) return; let sx = 0, lx = 0, lt = 0, moved = false;
    const act = () => { if (!G) return; const [m, k] = tricks[trick++ % tricks.length]; G.poke(1); G.react(m, 1.7); if (k === 0) G.wave(1.6); if (k === 3) G.state.spinV += 15; };
    b.addEventListener("pointerdown", (e) => { sx = lx = e.clientX; lt = e.timeStamp; moved = false; b.setPointerCapture(e.pointerId); if (G) G.state.drag = true; });
    b.addEventListener("pointermove", (e) => { if (!G || !G.state.drag) return; const dx = e.clientX - lx; if (Math.abs(e.clientX - sx) > 8) moved = true; if (moved) { G.state.spin += dx * .011; G.state.spinV = dx * .011 / Math.max(.008, (e.timeStamp - lt) / 1000); } lx = e.clientX; lt = e.timeStamp; });
    const up = () => { if (G) { G.state.drag = false; if (Math.abs(G.state.spinV) > 9) G.react("dizzy", 1.6); } }; b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    b.addEventListener("click", () => { if (!moved) act(); moved = false; });
  }
  function tilt(c) { if (!hover.matches) return; c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 5 + "deg"); c.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 5 + "deg"); }); c.addEventListener("pointerleave", () => { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }); }
  addEventListener("pointermove", (e) => { P.x = e.clientX; P.y = e.clientY; P.on = e.pointerType !== "touch"; if (G) G.pointer(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", (e) => { if (G) G.pointer(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener("pointerover", (e) => { if (G && e.pointerType !== "touch") G.mood(e.target.closest?.(".hero .btn, .finish .btn") ? "happy" : "grin"); });

  /* ---------- scrolling ---------- */
  const P = { x: -1, y: -1, on: false }; let heroSpot = null, leds = [], dirty = true, last = 0, slow = 0, ledAt = 0, dive = 0, still = 0, blank = false;
  function jump(i) { const s = $("#features"), r = s.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (i * .92 + .3) * innerHeight, behavior: reduce.matches ? "auto" : "smooth" }); }
  function tick(ts) {
    requestAnimationFrame(tick); const raw = (ts - last) / 1000, dt = Math.min(.05, raw || .016); last = ts; if (document.hidden) return;
    const vh = innerHeight, calm = reduce.matches, hero = $(".hero").getBoundingClientRect(), wallE = $("#features"), wr = wallE && wallE.getBoundingClientRect(), shown = dlg.open;
    if (ts - ledAt > (calm ? 500 : 45)) { ledAt = ts; const t = ts / 1000; for (const c of leds) { const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh || !r.width || (shown && !dlg.contains(c))) continue; const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); LED.on(g, c._art, calm ? 2.9 : t); } }
    if (shown) return;
    const len = hero.height - vh, target = G && !calm && len > 50 ? clamp(-hero.top / (len + vh * .0)) : 0; dive += (target - dive) * (1 - Math.exp(-14 * dt)); if (Math.abs(target - dive) < .0008) dive = target;
    document.body.classList.toggle("past-hero", -hero.top > vh * .5); document.body.classList.toggle("diving", dive > .06 && dive < .8);
    let act = -1, exit = 0;
    if (wr) { const s = -wr.top / vh, n = steps.length; if (s > -.16) act = clamp(Math.floor((s + .32) / .92), 0, n - 1); exit = clamp((s - (n * .92 - .1)) / .8); const off = exit > .22 || s < -.12 || (len > 50 && dive < .97); $$(".step").forEach((e, i) => e.classList.toggle("on", i === act && !off)); $$(".jump i").forEach((e, i) => e.style.setProperty("--p", clamp((s + .32) / .92 - i))); const j = $(".jump"); j.style.opacity = exit > .15 ? 0 : 1; j.style.pointerEvents = exit > .15 ? "none" : ""; }
    const lightTop = $("#projects").getBoundingClientRect().top, fin = $(".finish").getBoundingClientRect().top, y = 40;
    const world = fin < y ? "red" : lightTop < y || exit > .6 ? "light" : (wr && wr.top < y) || dive > .72 ? "black" : "red"; if (document.body.dataset.world !== world) document.body.dataset.world = world;
    // letters
    if (W.real && hero.bottom > 0) { const mid = (W.letters.length - 1) / 2; if (dive > 0 || W.moved) { W.moved = dive > 0; W.letters.forEach((s, i) => { const k = (i - (W.slot >= 0 ? W.slot : mid)) || .001, e = dive * dive * 2.6 + dive * .5; s.style.transform = dive > 0 ? `translate(${Math.sign(k) * (Math.abs(k) + .6) * e * innerWidth * .34}px, ${land() ? 0 : -e * vh * .3}px) scale(${1 + e * .8})` : ""; }); const c = $(".hero-copy"); c.style.opacity = clamp(1 - dive * 5); c.style.visibility = dive > .2 ? "hidden" : ""; $(".poke").style.visibility = dive > .1 ? "hidden" : ""; }
      const far = W.real.map((s, i) => { if (!P.on || dive > .05 || !hover.matches || calm || P.y > vh * .9) return 0; const r = s._x ?? (s._x = s.offsetLeft + s.offsetWidth / 2 + W.el.offsetLeft); return Math.exp(-(((P.x - r) / (innerWidth * .16)) ** 2)); }), av = far.reduce((a, b) => a + b, 0) / far.length; const room = Math.min(34, W.wd - 50, 150 - W.wd);
      W.real.forEach((s, i) => { const to = W.wd + (far[i] - av) * Math.max(0, room); W.cur[i] += (to - W.cur[i]) * (calm ? 1 : 1 - Math.exp(-(performance.now() < 2600 ? 4.2 : 9) * dt)); if (Math.abs(to - W.cur[i]) < .05) W.cur[i] = to; }); widths(); }
    if (!G) return;
    // which place on the page holds the ghost right now?
    let spot = null, wall = wr && (dive > .985 || (len < 50 && wr.top < vh && wr.bottom > 0)) && wr.bottom > -4;
    if (hero.bottom > 0 && !wall) spot = { ...heroSpot, hero: 1, y: heroSpot.y + (len > 50 ? Math.min(0, hero.top + len) : hero.top) };
    if (!spot && !wall || (len < 50 && hero.bottom < vh * .3)) for (const e of $$("[data-spot]")) { const r = e.getBoundingClientRect(); if (r.bottom > -60 && r.top < vh + 60) { spot = { x: r.left + r.width / 2, y: r.top + r.height / 2, h: Math.min(r.height, r.width * 1.12), soft: e.dataset.spot === "maker" }; if (spot.y > 0 && spot.y < vh) break; } }
    const w = G.wall, was = w.on; w.on = !!wall && !(len < 50); w.solid = w.on; w.power = w.on ? 1 : 0; if (w.on && !was && exit < .1) G.powerDown(); w.fill = exit; if (act >= 0 && steps[act]) G.setArt(exit > .3 ? "" : steps[act].led || "bubble");
    if (spot && spot.id !== G.state.at) { const at = spot.h; if (Math.abs(at - (G.state.at || at)) > 2 && G.state.born > 3) G.wave(1.6); G.state.at = at; }
    G.state.spot = spot; G.state.dive = spot && spot.hero ? dive : 0; if (calm && !dirty && still++ > 30) { if (ts - (G.state.cl || 0) < 240) return; G.state.cl = ts; }
    if (!spot && !w.on) { if (!blank) { G.renderer.clear(); blank = true; } dirty = false; return; } blank = false; dirty = false; G.frame(dt);
    if (raw > .03 && raw < .3) { if (++slow > 40 && G.state.dpr > .8) { slow = 0; G.dpr(Math.max(.75, G.state.dpr * .78)); fitDone(); } } else slow = Math.max(0, slow - .5);
  }
  const fitDone = () => { dirty = true; };
  function flatten() { // no 3D on this device: show pictures instead
    if (G || G === null && !flatten.go) return; document.body.classList.add("nogl"); const s = heroSpot; $$(".flat").forEach((e) => e.remove()); const f = (st) => h("img", { class: "flat", src: "ghost-3d.webp", alt: "", style: st });
    $(".hero .back").append(f(`left:${s.x - s.h / 2}px;top:${s.y - s.h / 2}px;width:${s.h}px;height:${s.h}px`)); $$("[data-spot]").forEach((e) => e.append(f("inset:0;width:100%;height:100%"))); flatWall();
  }
  function flatWall() { if (!$(".wall-flat") && steps.length) { const v = h("div", { class: "wall-flat" }, screen(steps[0].led, 50, 50)); $(".wall .pin").append(v); leds = $$(".led canvas"); const c = $("canvas", v); setInterval(() => { const i = $$(".step").findIndex((x) => x.classList.contains("on")); if (i >= 0 && steps[i] && c._art !== steps[i].led) { c._art = steps[i].led; dirty = true; } if (reduce.matches && !c._d && c.getBoundingClientRect().top < innerHeight) { c._d = 1; dirty = true; } }, 200); }
  }
  let rw = 0, rh = 0; function size(force) { if (!force && innerWidth === rw && Math.abs(innerHeight - rh) < 130) return; rw = innerWidth; rh = innerHeight; if (G) G.resize(); W.letters.forEach((s) => delete s._x); fit(); flatten(); dirty = true; }
  addEventListener("resize", () => size());

  /* ---------- start ---------- */
  async function start() {
    try { if (!PREVIEW) { const j = JSON.parse(localStorage.getItem("ghost-live")); if (j && Array.isArray(j.off) && Array.isArray(j.sources)) live.now = j; } } catch {}
    render(); try { await Promise.race([document.fonts.load("900 100px Anybody", "GHOST"), new Promise((r) => setTimeout(r, 2500))]); } catch {} W.shown = false;
    try { if (new URLSearchParams(location.search).has("flat")) throw 0; G = Ghost3D.create($("#gl"), { hello: data.hero.hello, still: reduce.matches }); G.dpr(Math.min(devicePixelRatio || 1, 1.75)); const c = data.site.color; G.tint(c); G.ground(c); G.paper("#eef1f6"); $("#gl").addEventListener("webglcontextlost", (e) => { e.preventDefault(); G = null; flatten.go = 1; size(true); }); } catch (e) { G = null; flatten.go = 1; $("#gl").remove(); }
    size(true); if (steps[0] && G) G.setArt(steps[0].led || "bubble"); requestAnimationFrame(tick); route();
    if (location.hash && !location.hash.startsWith("#/")) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
  if (PREVIEW) addEventListener("message", (e) => { if (e.source !== parent || e.origin !== location.origin || !e.data || !e.data.site) return; const y = scrollY; data = e.data.site; if (e.data.now) live.now = e.data.now; W.shown = true; openId = ""; render(); size(true); scrollTo(0, y); if (dlg.open) route(); });
  window.APP = { get ghost() { return G; }, get data() { return data; } };
  start().then(() => { if (PREVIEW) parent.postMessage({ ready: true }, "*"); });
})();
