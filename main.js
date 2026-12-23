(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- the 17 labs (from f7-7.github.io) ---------- */
  const LABS = [
    ["ftp", "FTP", "#ffb454", "COS 370", "Capturing and analysing an FTP session", "التقاط جلسة FTP وتحليلها"],
    ["ftp-bulk", "FTP", "#ffb454", "COS 370", "Transferring a 10 KB file over FTP", "نقل ملف 10KB عبر FTP"],
    ["smtp-pop3", "SMTP/POP3", "#ff9ecb", "COS 370", "Mail server: sending with SMTP, receiving with POP3", "خادم بريد: إرسال بـ SMTP واستلام بـ POP3"],
    ["telnet", "TELNET", "#ff9580", "COS 370", "Dissecting a Telnet session", "تفكيك جلسة Telnet"],
    ["tcp-piggybacking", "TCP", "#b9a8ff", "COS 370", "A TCP piggybacking scenario", "سيناريو TCP Piggybacking"],
    ["tcp-retransmission", "TCP", "#b9a8ff", "COS 370", "Two lost segments and their retransmission", "ضياع مقطعين وإعادة إرسالهما"],
    ["dhcp", "DHCP", "#7cc4ff", "COS 370", "DHCP: how a machine gets its address", "DHCP: كيف يحصل الجهاز على عنوانه"],
    ["dns", "DNS", "#63d8f2", "COS 370", "DNS: turning a name into an address", "DNS: تحويل الاسم إلى عنوان"],
    ["voip", "SIP/RTP", "#5be0bd", "COS 370", "VoIP: a phone call with SIP and RTP", "VoIP: مكالمة هاتفية بـ SIP و RTP"],
    ["arp-icmp", "ARP/ICMP", "#f7a1ee", "COS 372", "What happens when you ping? ARP and ICMP", "ماذا يحدث عند تنفيذ ping؟ ARP و ICMP"],
    ["vlan-intervlan", "802.1Q", "#a9e070", "COS 372", "VLANs and inter-VLAN routing in GNS3", "VLAN و InterVLAN على GNS3"],
    ["ethernet-history", "ETHERNET", "#c3cddd", "COS 372", "How Ethernet evolved", "تطور تقنيات Ethernet"],
    ["ospf-wan", "OSPF", "#ffd75e", "COS 372", "A WAN with OSPF in GNS3", "شبكة WAN بـ OSPF في GNS3"],
    ["ip-fragmentation", "IPv4", "#9db8ff", "COS 372", "IP fragmentation across three routers", "تجزئة IP عبر ثلاثة راوترات"],
    ["ospf-header", "OSPF", "#ffd75e", "COS 372", "Inside the OSPF header", "داخل هيدر OSPF"],
    ["ip-options", "IPv4", "#9db8ff", "COS 372", "IP options: Record Route and Timestamp", "خيارات IP: Record Route و Timestamp"],
    ["conclusion", "OSPF", "#ffd75e", "COS 370", "Conclusion project: one complete network", "مشروع الكونكلوجن: شبكة كاملة"],
  ];

  // the first time the rows arrive one by one, like packets in a capture; a language switch only swaps the text
  let labsFirst = true, labSel = -1;
  const labList = document.getElementById("labList"), capView = document.getElementById("capView"), capShots = document.getElementById("capShots"), capUrl = document.getElementById("capUrl");
  const labUrl = i => `https://f7-7.github.io/${root.lang === "ar" ? "ar/" : ""}guides/${LABS[i][0]}/`;
  function renderLabs(lang) {
    const cls = labsFirst ? "reveal" : "reveal in";
    labsFirst = false;
    labList.innerHTML = LABS.map(([slug, proto, colour, course, en, ar], i) =>
      `<li class="${cls}" style="--p:${colour}"><a href="${labUrl(i)}" target="_blank" rel="noopener">
        <span class="n">${i + 1}</span>
        <span class="p">${proto}</span>
        <span class="t">${lang === "ar" ? ar : en}</span>
        <span class="c">${course}</span></a></li>`).join("");
    capShots.innerHTML = LABS.map(([slug]) => `<img src="assets/shots/labs/${slug}-${lang}.webp" alt="" loading="lazy" width="1000" height="625">`).join("");
    const keep = Math.max(0, labSel); labSel = -1; selectLab(keep);
  }
  function selectLab(i) {
    if (i === labSel) return;
    if (labSel >= 0) { labList.children[labSel].classList.remove("sel"); capShots.children[labSel].classList.remove("on"); }
    labSel = i;
    labList.children[i].classList.add("sel"); capShots.children[i].classList.add("on");
    capView.href = labUrl(i); capUrl.textContent = labUrl(i).replace("https://", "");
  }

  /* ---------- language ---------- */
  function setLang(lang) {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = "Fahad Awad · Portfolio";
    try { localStorage.setItem("lang", lang); } catch (e) {}
    renderLabs(lang);
  }
  document.getElementById("lang").addEventListener("click", () => {
    const next = () => setLang(root.lang === "ar" ? "en" : "ar");
    // cross-fade instead of an instant jump when the browser supports it
    if (document.startViewTransition && !reduce) document.startViewTransition(next); else next();
  });
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  // first visit: follow the language of the visitor's device; a language they chose before always wins
  const deviceAr = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]).some(l => /^ar\b/i.test(l));
  setLang(saved === "ar" || (saved === null && deviceAr) ? "ar" : "en");

  /* ---------- split the first paragraph into words (whole words, so Arabic letters stay joined) ---------- */
  const lead = document.getElementById("lead");
  const wordSets = [...lead.querySelectorAll("[data-l]")].map(span => {
    const words = span.textContent.trim().split(/\s+/);
    span.textContent = "";
    return words.map((t, i) => {
      const w = document.createElement("span");
      w.className = "w"; w.textContent = t; w.style.setProperty("--i", i);
      span.append(w, " ");
      return w;
    });
  });

  /* ---------- stagger siblings that reveal together (70ms apart, max 5 steps) ---------- */
  document.querySelectorAll(".reveal:not(.lab-list li)").forEach(el => {
    let i = 0, prev = el.previousElementSibling;
    while (prev && prev.classList.contains("reveal") && prev.tagName === el.tagName && i < 5) { i++; prev = prev.previousElementSibling; }
    if (i) el.style.setProperty("--d", (i * 0.07).toFixed(2) + "s");
  });

  /* ---------- project cards: scroll the real page inside the frame ---------- */
  if (!reduce) {
    const cards = document.querySelectorAll(".card");
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      cards.forEach(c => {
        c.addEventListener("pointerenter", () => { if (!root.classList.contains("pin")) c.classList.add("play"); });
        c.addEventListener("pointerleave", () => { if (!root.classList.contains("pin")) c.classList.remove("play"); });
      });
    }   // phones: the screenshot stays still (auto-scrolling while you swipe was distracting)
  }

  /* ---------- scroll-linked: big titles ----------
     Browsers with CSS scroll-driven animations (Chrome, Edge, Safari 26+) do this in style.css,
     on the scrolling thread, so it never lags behind the finger. This JS version is only a fallback
     for older desktop browsers. */
  const clamp = v => Math.max(0, Math.min(1, v));
  const stages = [...document.querySelectorAll(".stage")];
  const onScroll = [];
  const cssScroll = window.CSS && CSS.supports("animation-timeline: view()");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!reduce && !cssScroll && finePointer && !root.classList.contains("touch")) {
    onScroll.push(() => stages.forEach(s => {
      const r = s.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight * 0.6));
      const el = s.firstElementChild;
      el.style.opacity = p.toFixed(3);
      el.style.transform = `translateY(${((1 - p) * 90).toFixed(1)}px) scale(${(0.8 + 0.2 * p).toFixed(3)})`;
    }));
  }
  /* the hero photo travels into the About card while the name splits apart */
  const photo = document.querySelector(".hero-photo");
  const card = document.querySelector(".about-card");
  const heroText = document.querySelector(".hero-text");
  const [first, last] = document.querySelectorAll(".hero-name span");
  let geo = null;
  const measure = () => {
    const was = photo.style.transform;
    photo.style.transform = "";
    const a = photo.getBoundingClientRect(), b = card.getBoundingClientRect();
    geo = {
      dx: (b.left + b.width / 2) - (a.left + a.width / 2),
      dy: b.top - a.top,
      s: b.height / a.height,
      crop: Math.max(0, (b.height - b.width) / 2 / b.height * 100),
      end: Math.max(200, b.top + scrollY - Math.max(80, (innerHeight - b.height) / 2)),
    };
    photo.style.transform = was;
  };
  /* phones and iPads: the photo does not travel (see ".touch" in style.css) */
  const touch = root.classList.contains("touch");
  const travel = () => {
    if (!geo) measure();
    const t = reduce ? (scrollY > geo.end / 2 ? 1 : 0) : clamp(scrollY / geo.end);
    const p = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const s = 1 + (geo.s - 1) * p;
    photo.style.transform = `translate(calc(-50% + ${(geo.dx * p).toFixed(1)}px), ${(geo.dy * p).toFixed(1)}px) scale(${s.toFixed(4)})`;
    photo.style.clipPath = `inset(0 ${(geo.crop * p).toFixed(2)}% round ${(22 * p / s).toFixed(1)}px)`;
    const m = clamp((p - .8) / .2);   // the soft lower edge stays until the photo has reached its card
    const mask = `linear-gradient(to bottom,#000 ${(58 + 42 * m).toFixed(0)}%,transparent ${(92 + 28 * m).toFixed(0)}%)`;
    photo.style.maskImage = mask; photo.style.webkitMaskImage = mask;
    if (reduce) return;
    const q = clamp(scrollY / (innerHeight * 0.55));
    first.style.translate = `${(-q * 22).toFixed(2)}vw 0`;
    last.style.translate = `${(q * 22).toFixed(2)}vw 0`;
    heroText.style.opacity = Math.max(0, 1 - q * 2.2).toFixed(3);   // gone before it crosses the face
    heroText.style.pointerEvents = q > 0.3 ? "none" : "";
  };
  if (!touch) onScroll.push(travel);
  const remeasure = () => { geo = null; queue(); };
  // phone address bars fire "resize" while scrolling: only react to a real width change
  let width = innerWidth;
  addEventListener("resize", () => { if (!touch || innerWidth !== width) { width = innerWidth; remeasure(); } });
  addEventListener("load", remeasure);
  document.fonts && document.fonts.ready.then(remeasure);
  new ResizeObserver(remeasure).observe(document.querySelector(".about"));

  /* the "seeking co-op" bar: appears once the intro is behind, and steps aside at the contact panel */
  const avail = document.getElementById("avail"), availX = document.getElementById("availX");
  let availOff = false; try { availOff = sessionStorage.getItem("availOff") === "1"; } catch (e) {}
  availX.addEventListener("click", () => { availOff = true; avail.classList.remove("on"); try { sessionStorage.setItem("availOff", "1"); } catch (e) {} });
  onScroll.push(() => {
    const hero = document.querySelector(".hero").offsetHeight, c = document.getElementById("contact").getBoundingClientRect().top;
    avail.classList.toggle("on", !availOff && scrollY > hero * 0.8 && c > innerHeight * 0.82);
  });

  let queued = false;
  const frame = () => { queued = false; onScroll.forEach(f => f()); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", queue, { passive: true });
  queue();

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    let k = 0;   // lab rows that enter together rise one after another: 60ms apart, at most 900ms
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.parentElement.id === "labList") e.target.style.setProperty("--d", Math.min(k++ * 0.06, 0.9).toFixed(2) + "s");
      e.target.classList.add("in"); io.unobserve(e.target);
    });
  }, { rootMargin: touch ? "0px 0px -7% 0px" : "0px", threshold: 0.01 });   // touch: start once the part is really on screen
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
  if (touch) {
    document.querySelectorAll(".stage-in,.words,.panel").forEach(el => io.observe(el));
  }

  /* iOS Safari only shows :active (the press feedback) when the page listens for touches */
  addEventListener("touchstart", () => {}, { passive: true });

  /* ---------- copy email ---------- */
  const copyBtn = document.getElementById("copyEmail");
  const copyStatus = document.getElementById("copyStatus");
  let copyTimer;
  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
    document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    ta.remove(); return ok;
  };
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    if (!(await copyText(email))) { location.href = "mailto:" + email; return; }
    copyBtn.classList.add("done");
    copyStatus.textContent = root.lang === "ar" ? "تم نسخ الإيميل" : "Email copied";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copyBtn.classList.remove("done"); copyStatus.textContent = ""; }, 1800);
  });

  /* ---------- top nav: mark the section being read (desktop; phones show only "Contact") ---------- */
  const nav = document.querySelector(".nav");
  const mark = nav.querySelector(".nav-mark");
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const navSecs = navLinks.map(a => document.querySelector(a.getAttribute("href")));
  let navActive;
  const updateNav = force => {
    if (innerWidth <= 680) return;
    const line = innerHeight * 0.45;
    let idx = -1;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) idx = navLinks.length - 1;   // page bottom = Contact
    else navSecs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) idx = i; });
    if (idx === navActive && !force) return;
    navActive = idx;
    navLinks.forEach((a, i) => i === idx ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
    if (idx < 0) { mark.classList.remove("on"); return; }
    const a = navLinks[idx], label = a.querySelector(`[data-l="${root.lang}"]`) || a;
    const n = nav.getBoundingClientRect(), r = label.getBoundingClientRect();
    const wasOn = mark.classList.contains("on");
    if (!wasOn) mark.style.transition = "opacity 200ms ease";   // first appearance: fade in place, don't slide from the edge
    mark.style.transform = `translateX(${(r.left - n.left).toFixed(1)}px) scaleX(${r.width.toFixed(1)})`;
    if (!wasOn) { mark.getBoundingClientRect(); mark.style.transition = ""; }
    mark.classList.add("on");
  };
  onScroll.push(() => updateNav());
  addEventListener("resize", () => updateNav(true));
  new MutationObserver(() => updateNav(true)).observe(root, { attributes: true, attributeFilter: ["lang"] });
  document.fonts && document.fonts.ready.then(() => updateNav(true));
  updateNav(true);

  /* Once the first screen has loaded, fetch the remaining screenshots in the background,
     so they are already there when the visitor scrolls to them (no blank frame that pops in late). */
  addEventListener("load", () => {
    const go = () => document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = "eager"; });
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 600);
  });

  /* ---------- conclusion project: show the path a packet takes ----------
     Paths follow the project's own routing tables and its tracert results. */
  const AT = {"c1": [190, 36], "dns": [370, 36], "c3": [54, 190], "mail": [54, 370], "c2": [506, 190], "web": [506, 370], "c4": [110, 524], "voip": [280, 524], "ftp": [450, 524], "r1": [280, 165], "r2": [395, 280], "r3": [165, 280], "r4": [280, 395], "s1": [280, 95], "s2": [480, 280], "s3": [80, 280], "s4": [280, 462]};
  const PATHS = {
    web:  ["c1 s1 r1 r2 s2 web",  "Client 1 opens the website: R1 → R2 → web server.", "الجهاز 1 يفتح الموقع: R1 ثم R2 ثم خادم الويب."],
    dns:  ["c1 s1 dns",           "Client 1 asks for a name: the DNS server is on the same LAN, so no router is needed.", "الجهاز 1 يسأل عن اسم: خادم DNS في نفس الشبكة المحلية، فما يحتاج راوتر."],
    mail: ["c1 s1 r1 r3 s3 mail", "Client 1 sends an email: R1 → R3 → mail server.", "الجهاز 1 يرسل بريد: R1 ثم R3 ثم خادم البريد."],
    ftp:  ["c1 s1 r1 r4 s4 ftp",  "Client 1 downloads a file: R1 → R4 → FTP server.", "الجهاز 1 يحمّل ملف: R1 ثم R4 ثم خادم FTP."],
    voip: ["c1 s1 r1 r4 s4 voip", "Client 1 starts a call: R1 → R4 → VoIP server.", "الجهاز 1 يبدأ مكالمة: R1 ثم R4 ثم خادم VoIP."],
    down: ["c1 s1 r1 r3 r2 s2 c2","The R1–R2 link is down: Client 1 still reaches Client 2 through R3.", "الوصلة بين R1 و R2 مقطوعة: الجهاز 1 يوصل للجهاز 2 عبر R3."],
  };
  const net = document.getElementById("net"), flow = document.getElementById("flow"), say = document.getElementById("netSay");
  const packet = document.getElementById("packet");
  const feature = document.getElementById("conclusion");
  const nodes = Object.fromEntries([...net.querySelectorAll("[data-n]")].map(g => [g.dataset.n, g]));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  let picked = "web", manual = false;

  /* hops of a path with how far along the cable each one sits (0..1) */
  const path = key => {
    const hops = PATHS[key][0].split(" "), at = [0];
    for (let k = 1; k < hops.length; k++) at.push(at[k - 1] + Math.hypot(AT[hops[k]][0] - AT[hops[k - 1]][0], AT[hops[k]][1] - AT[hops[k - 1]][1]));
    return { hops, at: at.map(d => d / at[at.length - 1]) };
  };
  /* the packet stops at the edge of a box, so it never covers the label */
  const edge = (n, from) => { const a = AT[n], b = AT[from], k = 34 / Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  let cur = null, tip = [190, 36];
  const usePath = key => {
    picked = key; cur = path(key);
    flow.setAttribute("d", "M" + cur.hops.map(h => AT[h].join(" ")).join("L"));
    net.querySelectorAll("[data-p]").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === key));
    net.classList.toggle("down", key === "down");
    say.textContent = root.lang === "ar" ? PATHS[key][2] : PATHS[key][1];
  };
  /* t = how much of the path is drawn; the packet rides on its tip */
  const drawPath = t => {
    flow.style.opacity = t > 0 ? 1 : 0;
    flow.style.strokeDashoffset = (1 - t).toFixed(4);
    cur.hops.forEach((h, k) => nodes[h].classList.toggle("on", t > 0 && t >= cur.at[k] - .002));
    Object.keys(nodes).forEach(h => { if (!cur.hops.includes(h)) nodes[h].classList.remove("on"); });
    const moving = t > 0 && t < 1;
    packet.style.opacity = moving && (manual || !root.classList.contains("pin")) ? 1 : 0;
    if (moving) {
      let k = 1; while (cur.at[k] < t) k++;
      const f = (t - cur.at[k - 1]) / (cur.at[k] - cur.at[k - 1]), a = AT[cur.hops[k - 1]], b = AT[cur.hops[k]];
      tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      const n = cur.hops.length - 1, near = (q, e) => Math.hypot(tip[0] - q[0], tip[1] - q[1]) < 34 ? e : tip;
      if (k === 1) tip = near(AT[cur.hops[0]], edge(cur.hops[0], cur.hops[1]));
      if (k === n) tip = near(AT[cur.hops[n]], edge(cur.hops[n], cur.hops[n - 1]));
      packet.setAttribute("cx", tip[0].toFixed(1)); packet.setAttribute("cy", tip[1].toFixed(1));
    } else { const n = cur.hops.length - 1; tip = t > 0 ? edge(cur.hops[n], cur.hops[n - 1]) : edge(cur.hops[0], cur.hops[1]); }
  };

  /* ---------- the network is built in five parts; p runs from 0 (empty) to 1 (finished) ---------- */
  const STEPS = [0, .22, .43, .61, .79];
  const cable = g => [...net.querySelectorAll(`[data-g=${g}]`)];
  const parts = [];   // [from, to, element, "line" | "node"]
  const add = (els, a, b, kind) => els.forEach((el, k) => { const w = (b - a) * .5, o = els.length > 1 ? k * (b - a - w) / (els.length - 1) : 0; parts.push([a + o, a + o + w, el, kind]); });
  add(["r1", "r2", "r4", "r3"].map(n => nodes[n]), 0, .09, "node");
  add(cable("mesh"), .05, .2, "line");
  add(cable("sw"), .22, .29, "line");
  add(["s1", "s2", "s3", "s4"].map(n => nodes[n]), .25, .32, "node");
  add(cable("cli"), .30, .37, "line");
  add(["c1", "c2", "c3", "c4"].map(n => nodes[n]), .33, .41, "node");
  add(cable("srv"), .43, .53, "line");
  add(["dns", "web", "mail", "voip", "ftp"].map(n => nodes[n]), .47, .59, "node");
  const stepEls = [...feature.querySelectorAll(".step")], rail = feature.querySelector(".rail b");
  const factsEl = feature.querySelector(".facts"), facts = [...factsEl.children];
  let lastP = -1;
  const build = p => {
    if (Math.abs(p - lastP) < .0002) return;
    lastP = p;
    parts.forEach(q => {
      const t = ease(seg(p, q[0], q[1]));
      if (q[4] === t) return;
      q[4] = t;
      if (q[3] === "line") { q[2].style.strokeDashoffset = (1 - t).toFixed(3); q[2].style.opacity = t > 0 ? 1 : 0; }
      else { q[2].style.opacity = t.toFixed(3); q[2].style.transform = `scale(${(.5 + .5 * t).toFixed(3)})`; }
    });
    rail.style.transform = `scaleY(${p.toFixed(4)})`;
    let at = 0; STEPS.forEach((from, k) => { if (p >= from - .001) at = k; });
    stepEls.forEach((el, k) => { el.classList.toggle("on", k === at); el.classList.toggle("past", k < at); });
    facts.forEach((li, k) => li.classList.toggle("on", p >= (k < 3 ? .63 : .84)));
    factsEl.classList.toggle("on", p >= .63);
    net.classList.toggle("ready", p > .95);
    if (manual && p > .95) return;   // the visitor picked a path: leave it alone
    manual = false;
    const key = p < .795 ? "web" : "down";
    if (!cur || picked !== key) usePath(key);
    drawPath(key === "web" ? seg(p, .63, .75) : seg(p, .83, .94));
  };

  /* picking a path by hand: it draws itself once */
  let raf = 0;
  const pick = key => {
    manual = true; cancelAnimationFrame(raf); usePath(key);
    if (reduce) { drawPath(1); return; }
    const t0 = performance.now();
    const go = now => { const t = Math.min(1, (now - t0) / 900); drawPath(t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); if (t < 1) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
  };
  net.querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => { play.done = true; build(1); say.setAttribute("aria-live", "polite"); pick(b.dataset.p); }));
  new MutationObserver(() => { say.textContent = root.lang === "ar" ? PATHS[picked][2] : PATHS[picked][1]; }).observe(root, { attributes: true, attributeFilter: ["lang"] });

  /* ---------- pinned project list: light up the name you reached ---------- */
  const track = document.getElementById("cardsTrack"), list = [...track.querySelectorAll(".card")];
  let active = -1, playTimer;
  const setActive = n => {
    if (n === active) return;
    active = n; clearTimeout(playTimer);
    list.forEach((c, k) => { c.classList.toggle("on", k === n); c.classList.toggle("past", k < n); c.classList.remove("play"); });
    if (!touch) playTimer = setTimeout(() => list[n].classList.add("play"), 900);   // then scroll through the real page
  };
  list.forEach((c, k) => c.addEventListener("focus", () => { if (root.classList.contains("pin") && c.matches(":focus-visible")) setActive(k); }));

  /* ---------- one loop for everything that follows the scroll ----------
     Computers: each value glides towards the scroll position (about half a second behind), which is what makes it feel soft.
     iPads: nothing follows the finger. Reaching a part sets a goal and the drawing plays to it at its own speed,
     so a slow frame can only make it late, never leave it half-way. */
  const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  const play = { done: false, on: false };   // phones: the drawing plays by itself once
  const val = {};
  const panel = document.getElementById("panel"), wordsOn = !touch && !reduce;
  const goals = () => {
    const pin = root.classList.contains("pin"), g = {};
    if (pin) {
      const r = feature.getBoundingClientRect();
      const p = clamp((innerHeight * .35 - r.top) / Math.max(1, r.height - innerHeight * .9));
      if (touch) { let k = 0; STEPS.forEach((from, n) => { if (p >= from) k = n; }); g.net = r.top > innerHeight * .5 ? 0 : k === 4 ? 1 : STEPS[k + 1] - .012; }
      else g.net = p;
      setActive(Math.min(list.length - 1, Math.floor(progress(track) * list.length * .999)));
    } else g.net = reduce || play.done || play.on ? 1 : 0;
    if (wordsOn) {
      if (!geo) measure();
      g.words = clamp((scrollY - geo.end * .7) / (geo.end * .3 + innerHeight * .14));   // the words start once the photo is out of their way
      g.panel = clamp((innerHeight - docTop(panel) + scrollY) / Math.min(innerHeight * .7, panel.offsetHeight));
    }
    if (!reduce) {
      if (!map) survey();
      const y = scrollY, from = map.y5 - map.mid;
      g.go = touch ? (y > innerHeight * .12 ? 1 : 0) : clamp(y / (map.y3 - map.mid));
      g.end = (val.go || 0) < .997 ? 0 : touch ? (y > from + (map.max - from) * .5 ? 1 : 0) : clamp((y - from) / Math.max(1, map.max - from - 2));
    }
    return g;
  };
  const apply = {
    go: () => {}, end: () => {},
    net: build,
    words: p => wordSets.forEach(set => set.forEach((w, i) => {
      const t = clamp((p * (set.length + 7) - i) / 7);
      if (w._t === t) return;
      w._t = t;
      w.style.opacity = (.1 + .9 * t).toFixed(3); w.style.filter = t < 1 ? `blur(${((1 - t) * 7).toFixed(1)}px)` : ""; w.style.transform = t < 1 ? `translateY(${((1 - t) * 12).toFixed(1)}px)` : "";
    })),
    panel: p => { const t = ease(p); val.panelY = (1 - t) * 130; panel.style.transform = t < .999 ? `translateY(${val.panelY.toFixed(1)}px) scale(${(.88 + .12 * t).toFixed(4)})` : ""; },
  };

  /* ---------- the packet that travels with the visitor ----------
     It waits under the name, follows the cable in the margin, goes through the project's network, and ends on the email button.
     The browser itself scrolls it (see .ride in style.css); only the short flights are animated here. */
  const trav = document.getElementById("trav"), dotPath = document.getElementById("dotPath"), dotRail = document.getElementById("dotRail"), railBox = document.getElementById("railBox"), railStick = document.getElementById("railStick"), wire = railStick.querySelector(".wire"), route = document.getElementById("route");
  const mail = document.querySelector("#contact .btn.primary"), svgEl = net.querySelector("svg"), heroEl = document.querySelector(".hero");
  const line = id => document.getElementById(id);
  const stopAt = ["#about .eyebrow", "#work .stage-in", "#capture", "#education .big"].map(q => document.querySelector(q));
  const stops = stopAt.map(() => route.appendChild(Object.assign(document.createElement("i"), { className: "stop" })));
  /* position on a cable: the path itself is asked, so the packet is always exactly on the line */
  const along = (id, t) => { const p = line(id), q = p.getPointAtLength(t * map[id]); return [q.x, q.y]; };
  const docTop = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };   // ignores transforms
  const docLeft = el => { let x = 0; for (let e = el; e; e = e.offsetParent) x += e.offsetLeft; return x; };
  let map = null;
  const survey = () => {
    const w = root.clientWidth, about = document.querySelector(".about"), rtl = root.dir === "rtl";
    // the phone's address bar comes and goes while scrolling: use the two fixed heights, so the packet does not jump with it
    const h = document.querySelector(".svh").offsetHeight || innerHeight, tall = Math.max(h, document.querySelector(".lvh").offsetHeight);
    const left = docLeft(about), right = left + about.offsetWidth, margin = w - right, off = Math.min(36, margin / 2);
    const x = Math.round(rtl ? left - off : right + off), mid = Math.round(h * .5), max = root.scrollHeight - tall;
    const y0 = docTop(heroEl) + heroEl.offsetHeight - 26, y3 = y0 + h * .42;
    const bx = Math.round(docLeft(mail) + mail.offsetWidth / 2), by = Math.round(docTop(mail) - 3), y5 = Math.round(Math.min(max - h * .3 + mid, by - 70));
    const cx = Math.round(w / 2), s = x > cx ? 1 : -1, r = Math.min(34, (Math.abs(x - bx)) / 3), g = by - 24;   // cable with rounded corners, only through empty space
    const start = `M${cx} ${Math.round(y0)}H${x - s * 34}Q${x} ${Math.round(y0)} ${x} ${Math.round(y0) + 34}V${Math.round(y3)}`;
    const end = `M${x} ${y5}V${g - r}Q${x} ${g} ${x - s * r} ${g}H${bx + s * 14}Q${bx} ${g} ${bx} ${g + 14}V${by}`;
    map = { w, h, x, mid, max, y3, y5, stops: stopAt.map(el => docTop(el) + Math.min(el.offsetHeight / 2, 40)) };
    line("r0").setAttribute("d", start); line("l0").setAttribute("d", start);
    line("r1").setAttribute("d", `M${x} ${y3}V${y5}`);
    line("r2").setAttribute("d", end); line("l2").setAttribute("d", end);
    map.r0 = line("r0").getTotalLength(); map.r2 = line("r2").getTotalLength();
    stops.forEach((s, i) => { s.style.left = x + "px"; s.style.top = map.stops[i] + "px"; });
    railBox.style.left = x + "px"; railBox.style.top = Math.round(y3) - 20 + "px"; railBox.style.height = y5 - Math.round(y3) + 40 + "px"; railStick.style.top = mid + "px";
  };
  const onNet = () => { const r = svgEl.getBoundingClientRect(), k = r.width / 560; return [r.left + tip[0] * k, r.top + tip[1] * k]; };
  const hop = (a, b, t) => { const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 46]; };
  const at = n => { const r = svgEl.getBoundingClientRect(), k = r.width / 560, e = EDGE[n]; return [r.left + e[0] * k, r.top + e[1] * k]; };
  const EDGE = { c1: edge("c1", "s1"), c2: edge("c2", "s2"), web: edge("web", "s2") };
  const soft = t => !touch ? t : t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;   // timed flights start and stop gently
  let landed = false, mode = "", here = null;
  const show = (el, on) => el.classList.toggle("show", on);
  /* returns true while the packet is still on its way to where it should be */
  const place = dt => {
    let chasing = false;
    const y = scrollY, m = map, a = val.go || 0, z = val.end || 0, p = val.net || 0, pinned = root.classList.contains("pin");
    const was = mode, railY = Math.min(Math.max(m.mid, m.y3 - y), m.y5 - y);
    mode = a < .997 ? "out" : z > .003 ? "in" : pinned && (p > .57 && p < 1 || was === "net" && Math.hypot(here[0] - m.x, here[1] - railY) > 5) ? "net" : "rail";
    if (mode === "out" || mode === "in") {
      const q = mode === "out" ? along("r0", soft(a)) : along("r2", soft(z));
      dotPath.style.transform = `translate3d(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px,0)`;
    } else if (mode === "net") {
      const rail = [m.x, railY];
      const goal = p <= .57 || p >= 1 ? rail : p < .63 ? hop(rail, at("c1"), seg(p, .57, .63)) : p < .79 ? onNet() : p < .83 ? hop(at("web"), at("c1"), seg(p, .79, .83)) : p < .95 ? onNet() : hop(at("c2"), rail, seg(p, .95, 1));
      // it never moves faster than the eye can follow, even when the visitor scrolls the whole scene in one go
      if (was !== "net") { const r = dotRail.getBoundingClientRect(); here = [r.left + 7, r.top + 7]; }
      const dx = goal[0] - here[0], dy = goal[1] - here[1], far = Math.hypot(dx, dy), step = Math.max(1500, far * 5) * dt;
      const pos = here = far <= step ? goal : [here[0] + dx / far * step, here[1] + dy / far * step];
      chasing = true;
      trav.style.transform = `translate3d(${pos[0].toFixed(1)}px,${pos[1].toFixed(1)}px,0)`;
    }
    show(dotPath, mode === "out" || mode === "in"); show(trav, mode === "net"); show(dotRail, mode === "rail"); show(wire, mode !== "out");
    dotPath.classList.toggle("wait", a < .02);
    // the visitor scrolled on while the packet was still on the first cable: it runs down the straight cable to catch up
    if (was === "out" && mode === "rail" && railStick.animate) {
      const gap = Math.max(m.y3 - y - railY, -railY - 20);
      if (gap < -3) railStick.animate([{ transform: `translateY(${gap}px)` }, { transform: "none" }], { duration: Math.min(1000, 350 - gap * 1.4), easing: "cubic-bezier(.45,0,.2,1)" });
    }
    line("l0").style.strokeDashoffset = (1 - soft(a)).toFixed(4);
    line("l2").style.strokeDashoffset = (1 - soft(z)).toFixed(4);
    stops.forEach((s, i) => s.classList.toggle("on", mode !== "out" && y + m.mid >= m.stops[i]));
    if (z > .985 !== landed) { landed = z > .985; mail.classList.toggle("hit", landed); }
    return chasing;
  };
  /* phones and iPads: one flight takes two seconds; if its cable is already off the screen it hurries */
  const flight = (k, v, d) => d < 0 ? 1.4 : k === "go" && v > 0 && map && along("r0", soft(v))[1] < scrollY - 30 ? 2.5 : .5;
  /* the lab level with the packet is the selected one; moving the mouse over a row selects that one instead */
  const pickRow = () => {
    const r = labList.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const n = Math.floor((innerHeight * .5 - r.top) / r.height * LABS.length);
    selectLab(Math.max(0, Math.min(LABS.length - 1, n)));
  };
  addEventListener("scroll", pickRow, { passive: true });
  let mx = -1, my = -1;
  labList.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || (e.clientX === mx && e.clientY === my)) return;   // scrolling under a still mouse is not a choice
    mx = e.clientX; my = e.clientY;
    const li = e.target.closest("li"); if (li) selectLab([...labList.children].indexOf(li));
  });
  labList.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) selectLab([...labList.children].indexOf(e.target.closest("li"))); });

  /* phones and iPads: the network itself is drawn quickly, then the packet takes its time (about two seconds per trip) */
  const netSpeed = (p, d) => {
    if (d < 0) return .9;
    if (root.classList.contains("pin") && feature.getBoundingClientRect().bottom < innerHeight * .7) return 1.2;   // already scrolled past: finish
    if (p < .57) return !root.classList.contains("pin") ? 1.1 : d < .25 ? .3 : .5;
    return d > .25 && root.classList.contains("pin") ? .13 : .062;
  };
  let then = 0, ticking = false;
  const tick = now => {
    const dt = Math.min(.05, (now - then) / 1000 || .016); then = now;
    const g = goals(); let busy = false;
    for (const k in g) {
      let v = val[k];
      if (v === undefined || reduce) v = k === "net" && !reduce ? 0 : g[k];
      const d = g[k] - v;
      if (k === "net" && (touch || !root.classList.contains("pin"))) v += Math.sign(d) * Math.min(Math.abs(d), dt * netSpeed(v, d));
      else if (touch && (k === "go" || k === "end")) v += Math.sign(d) * Math.min(Math.abs(d), dt * flight(k, v, d));
      else {
        const step = d * (1 - Math.exp(-dt / .14)), most = k === "go" || k === "end" ? dt * 1.5 : 1;   // a fast fling to the end must not throw the packet across the screen
        v += Math.max(-most, Math.min(most, step));
      }
      if (Math.abs(g[k] - v) < .0006) v = g[k]; else busy = true;
      val[k] = v; apply[k](v);
    }
    if (!reduce && place(dt)) busy = true;
    ticking = busy;
    if (busy) requestAnimationFrame(tick);
  };
  const wake = () => { if (!ticking) { ticking = true; then = performance.now(); requestAnimationFrame(tick); } };
  addEventListener("scroll", wake, { passive: true });
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { play.on = true; o.disconnect(); wake(); } }, { rootMargin: "0px 0px -2% 0px" }).observe(net.querySelector("svg"));
  /* rotating an iPad or resizing the window can switch between the pinned and the plain layout */
  const pinQuery = matchMedia("(min-width: 981px) and (min-height: 600px) and (prefers-reduced-motion: no-preference), (min-width: 681px) and (min-height: 900px) and (prefers-reduced-motion: no-preference)");
  const relayout = () => { root.classList.toggle("pin", pinQuery.matches); if (!pinQuery.matches) { active = -1; clearTimeout(playTimer); list.forEach(c => c.classList.remove("on", "past", "play")); } remeasure(); wake(); };
  pinQuery.addEventListener("change", relayout);
  addEventListener("resize", wake);
  /* anything that changes the page height moves the cable */
  const resurvey = () => { map = null; wake(); };
  const sizes = new ResizeObserver(resurvey);
  [document.body, ...document.querySelectorAll("#contact .btn")].forEach(el => sizes.observe(el));   // the buttons shift when the web font arrives
  document.fonts && document.fonts.ready.then(resurvey);
  addEventListener("resize", resurvey);
  // a language switch mirrors the page, so the photo's landing place has to be measured again too
  new MutationObserver(() => { remeasure(); resurvey(); }).observe(root, { attributes: true, attributeFilter: ["lang", "dir", "class"] });
  wake();

})();
