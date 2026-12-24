/* Ghost (c) 2026 Pride (pride.21). All rights reserved. No copies, no clones, no AI training: see LICENSE.txt */
/* The "try it" chat on the project page. Everything here only happens in the visitor's browser. */
(function () {
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k.startsWith("--")) e.style.setProperty(k, v); else if (k === "style") e.style.cssText = v; else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(9)) if (c !== null && c !== undefined && c !== false) e.append(c);
    return e;
  }
  const now = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const gif = (n) => h("img", { class: "big", src: n + ".webp", alt: "", loading: "lazy" });

  function shell(project, hint, channels) {
    const log = h("div", { class: "log", tabindex: "0", "aria-label": "Demo chat" }), tools = h("div", { class: "tools" }), chan = h("div", { class: "chat-chan" });
    const el = h("div", { class: "chat" }, h("div", { class: "chat-bar" }, h("b", {}, hint), tools), chan, log);
    const down = () => requestAnimationFrame(() => log.scrollTo({ top: log.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    const add = (n) => { log.append(n); while (log.children.length > 40) log.firstChild.remove(); down(); return n; };
    const bot = (...body) => h("div", { class: "msg" }, h("img", { src: project.logo || "icon.png", alt: "" }), h("div", {}, h("div", { class: "by" }, project.name, h("em", {}, "APP"), h("small", {}, now())), body));
    const user = (name, ...body) => h("div", { class: "msg" }, h("span", { class: "pic" }, name[0].toUpperCase()), h("div", {}, h("div", { class: "by" }, name, h("small", {}, now())), body));
    const setChans = (list, on, pick) => { chan.replaceChildren(...list.map((c) => pick ? h("button", { class: c === on ? "on" : "", type: "button", onclick: () => pick(c) }, "# " + c) : h("span", { class: c === on ? "on" : "" }, "# " + c))); };
    setChans(channels, channels[0]);
    return { el, log, tools, add, bot, user, setChans, down, sys: (t) => add(h("p", { class: "sys" }, t)), quiet: (...t) => add(h("div", { class: "quiet" }, ...t)) };
  }
  const B = (label, cls, fn) => h("button", { type: "button", class: cls, onclick: fn }, label);

  const D = {
    youtube(p) {
      const s = shell(p, "You are the YouTuber. Publish something:", ["new-videos"]);
      const kinds = [
        ["Video", "just uploaded a video on YouTube!", "I built a secret base under my school", "12:48", ["#1c6f8c", "#0d2f45"]],
        ["Short", "just uploaded a short on YouTube!", "Wait for the last jump", "0:31", ["#c2541b", "#54190c"]],
        ["Premiere", "has a premiere starting on YouTube!", "The movie: one year of building", "Premiere", ["#6a3fb5", "#241148"]],
        ["Live", "is live on YouTube!", "Last one standing wins", "LIVE", ["#1f8a55", "#0b3322"]],
      ];
      let live = null;
      const end = B("End the stream", "tool go", () => { if (!live) return; live.t.textContent = "The stream has ended"; live.e.style.setProperty("--k", "#7d879b"); live.b.textContent = "Watch the recording"; live.s.textContent = "Ended"; live = null; end.remove(); s.sys("Same message, edited. Nobody gets a second ping."); });
      s.tools.append(...kinds.map(([k, line, title, len, c]) => B(k, "tool", () => {
        const t = h("p", {}, h("span", { class: "ping" }, "@everyone"), " Your Channel " + line), sp = h("span", {}, len), w = B("Watch", "r", () => s.quiet("In Discord this opens the video on YouTube."));
        const e = h("div", { class: "emb", "--k": c[0] }, h("p", { class: "small", style: "margin:0 0 4px" }, "Your Channel"), h("b", {}, title), h("div", { class: "thumb" + (k === "Short" ? " tall" : ""), style: `background:radial-gradient(circle at 78% 20%, ${c[0]}, transparent 58%), linear-gradient(130deg, ${c[1]}, ${c[0]})` }, title, sp), h("div", { class: "btns" }, w));
        s.add(s.bot(t, e)); if (k === "Live") { live = { t, e, b: w, s: sp }; s.tools.append(end); }
      })));
      s.sys("Ghost is watching this channel.".replace("Ghost", p.name)); return s.el;
    },
    tickets(p) {
      let n = 1, where = "help"; const s = shell(p, "You need help. Open a ticket:", ["help"]); const rooms = { help: [] }; const names = ["help"];
      const show = (c) => { rooms[where] = [...s.log.childNodes]; where = c; s.log.replaceChildren(...(rooms[c] || [])); s.setChans(names, c, show); s.down(); };
      const open = () => {
        if (s.log.querySelector(".form")) { s.log.querySelector(".form input").focus({ preventScroll: true }); return; }
        const i = h("input", { maxlength: "80", placeholder: "My role is missing", "aria-label": "What do you need help with?" });
        const f = h("form", { class: "form", onsubmit: (ev) => { ev.preventDefault(); f.remove(); room(i.value.trim() || "My role is missing"); } }, h("b", {}, "Open a ticket"), h("label", {}, "What do you need help with?"), i, h("div", { class: "row" }, h("button", { class: "tool go" }, "Send"), B("Cancel", "tool", () => f.remove())));
        s.add(f); i.focus({ preventScroll: true });
      };
      const room = (topic) => {
        const id = "ticket-" + String(n++).padStart(4, "0"); names.push(id); if (names.length > 5) { names.splice(1, 1); } s.quiet("Your ticket is ready: #" + id); show(id);
        const st = h("p", {}, "Topic: " + topic), claim = B("Claim", "g", () => { claim.remove(); st.after(h("p", {}, "Claimed by Mia, Moderator")); s.add(s.user("Mia", h("p", {}, "Hi! I'm on it, give me a second."))); });
        const close = B("Close", "r", () => { close.disabled = true; claim.disabled = true; s.sys("Ticket closed. The chat was saved and sent to the log channel."); s.add(s.bot(h("div", { class: "emb" }, h("b", {}, "#" + id + " closed"), h("p", {}, "Opened by you\nTopic: " + topic + "\nReason: solved"), h("div", { class: "btns" }, B("Open the transcript", "", () => s.quiet("The transcript is a page that looks just like this chat, with every message in it.")))))); });
        s.add(s.bot(h("div", { class: "emb" }, h("div", { class: "side" }, h("div", {}, h("b", {}, "Your private room"), st), gif("ghost_ticket")), h("p", { class: "small" }, "Only you and the staff can see this channel. Try the staff buttons too."), h("div", { class: "btns" }, claim, close))));
      };
      s.tools.append(B("Open a ticket", "tool go", () => { if (where !== "help") show("help"); open(); }));
      s.add(s.bot(h("div", { class: "emb" }, h("div", { class: "side" }, h("div", {}, h("b", {}, "Need help?"), h("p", {}, "Press the button. The staff will answer in a private channel.")), gif("ghost_claim")), h("div", { class: "btns" }, B("Open a ticket", "r", open))))); return s.el;
    },
    welcome(p) {
      const s = shell(p, "Type a name and walk in:", ["welcome"]); let count = 128; const i = h("input", { value: "Alex", maxlength: "24", "aria-label": "Your name", style: "width:150px" });
      const go = (inn) => { const name = i.value.trim() || "Alex"; count += inn ? 1 : -1; s.add(s.bot(inn ? h("p", {}, h("span", { class: "ping" }, "@" + name)) : null, h("div", { class: "emb", "--k": inn ? "" : "#7d879b" }, h("div", { class: "side" }, h("div", {}, h("b", {}, inn ? "Welcome, " + name + "!" : "Goodbye, " + name), h("p", {}, inn ? "You are member number " + count + ". Say hi and read the rules." : "We are " + count + " now. The door stays open.")), gif(inn ? "ghost_wave" : "ghost_leave"))))); if (inn) s.quiet(p.name + " also gave " + name + " the Member role."); };
      s.tools.append(i, B("Join", "tool go", () => go(true)), B("Leave", "tool", () => go(false))); i.addEventListener("keydown", (e) => { if (e.key === "Enter") go(true); }); s.sys("Somebody is standing at the door."); return s.el;
    },
    roles(p) {
      const s = shell(p, "Your roles:", ["pick-your-roles"]), mine = new Set(), box = h("div", { class: "chips" }), all = { Gamer: "#3fa7ff", Artist: "#ff8f3f", "Video alerts": "#ff5468", Verified: "#35c87d" };
      const draw = () => box.replaceChildren(...(mine.size ? [...mine].map((r) => h("span", { class: "chip", "--k": all[r] }, r)) : [h("span", { style: "color:var(--dim)" }, "None yet. Press a button below.")])); s.tools.append(box); draw();
      const flip = (r, b) => { if (mine.has(r)) { mine.delete(r); s.quiet("Role removed: " + r); } else { mine.add(r); s.quiet("You now have the role " + r); } b.classList.toggle("g", mine.has(r)); draw(); };
      const verify = (b) => { if (mine.has("Verified")) return flip("Verified", b); if (s.log.querySelector(".form")) return; const code = Array.from({ length: 4 }, () => "ACEHKMNPRTWXY347"[Math.floor(Math.random() * 16)]).join(""), i = h("input", { maxlength: "4", autocapitalize: "characters", autocomplete: "off", "aria-label": "Type the four characters", placeholder: "Type the four characters" }); const f = h("form", { class: "form", onsubmit: (e) => { e.preventDefault(); if (i.value.trim().toUpperCase() === code) { f.remove(); flip("Verified", b); } else { i.value = ""; i.placeholder = "Not quite. Look again and retry"; } } }, h("b", {}, "Are you human?"), h("div", { class: "code" }, code), i, h("button", { class: "tool go" }, "Check")); s.add(f); i.focus({ preventScroll: true }); };
      const bs = ["Gamer", "Artist", "Video alerts"].map((r) => { const b = B(r, "", () => flip(r, b)); return b; }), v = B("Verify me", "r", () => verify(v));
      s.add(s.bot(h("div", { class: "emb" }, h("div", { class: "side" }, h("div", {}, h("b", {}, "Pick your roles"), h("p", {}, "Press to get a role, press again to drop it.")), gif("ghost_yes")), h("div", { class: "btns" }, bs, v)))); return s.el;
    },
    message(p) {
      const s = shell(p, "Design a message, then send it:", ["announcements"]); let color = "#ff2f43"; const t = h("input", { value: "Movie night on Saturday", maxlength: "80", "aria-label": "Title" }), x = h("textarea", { maxlength: "400", "aria-label": "Text" }, "We start at 8. Bring popcorn and vote for the movie below."), b = h("input", { value: "I'm in", maxlength: "24", "aria-label": "Button label" });
      const make = () => { const e = h("div", { class: "emb", "--k": color }, h("b", {}, t.value || "Your title"), h("p", {}, x.value), b.value.trim() && h("div", { class: "btns" }, B(b.value, "", () => s.quiet("Your button can open a link, answer, give a role or open a ticket.")))); return s.bot(e); };
      let pre = null; const draw = () => { const n = make(); n.style.animation = "none"; n.style.opacity = ".72"; pre ? pre.replaceWith(n) : s.log.append(n); pre = n; s.down(); };
      const dots = h("div", { class: "dots" }, ["#ff2f43", "#ffb52e", "#35c87d", "#3fa7ff", "#b06bff"].map((c, i) => h("button", { type: "button", class: i ? "" : "on", "--k": c, "aria-label": "Color " + (i + 1), onclick: (e) => { color = c; dots.querySelectorAll("button").forEach((d) => d.classList.toggle("on", d === e.currentTarget)); draw(); } })));
      const send = B("Send", "tool go", () => { const m = make(); pre.before(m); draw(); s.down(); send.textContent = "Sent"; setTimeout(() => send.textContent = "Send", 1200); });
      s.tools.style.display = "grid"; s.tools.append(t, x, h("div", { class: "two" }, b, dots), send); [t, x, b].forEach((e) => e.addEventListener("input", draw)); s.log.append(h("p", { class: "sys" }, "The pale message is the live preview.")); draw(); return s.el;
    },
  };
  window.DEMOS = { h, make: D, names: Object.keys(D) };
})();
