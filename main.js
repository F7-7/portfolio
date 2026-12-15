(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- the 16 labs (from f7-7.github.io) ---------- */
  const LABS = [
    ["ftp", "COS 370", "Capturing and analysing an FTP session", "التقاط جلسة FTP وتحليلها"],
    ["ftp-bulk", "COS 370", "Transferring a 10 KB file over FTP", "نقل ملف 10KB عبر FTP"],
    ["smtp-pop3", "COS 370", "Mail server: sending with SMTP, receiving with POP3", "خادم بريد: إرسال بـ SMTP واستلام بـ POP3"],
    ["telnet", "COS 370", "Dissecting a Telnet session", "تفكيك جلسة Telnet"],
    ["tcp-piggybacking", "COS 370", "A TCP piggybacking scenario", "سيناريو TCP Piggybacking"],
    ["tcp-retransmission", "COS 370", "Two lost segments and their retransmission", "ضياع مقطعين وإعادة إرسالهما"],
    ["dhcp", "COS 370", "DHCP: how a machine gets its address", "DHCP: كيف يحصل الجهاز على عنوانه"],
    ["dns", "COS 370", "DNS: turning a name into an address", "DNS: تحويل الاسم إلى عنوان"],
    ["voip", "COS 370", "VoIP: a phone call with SIP and RTP", "VoIP: مكالمة هاتفية بـ SIP و RTP"],
    ["arp-icmp", "COS 372", "What happens when you ping? ARP and ICMP", "ماذا يحدث عند تنفيذ ping؟ ARP و ICMP"],
    ["vlan-intervlan", "COS 372", "VLANs and inter-VLAN routing in GNS3", "VLAN و InterVLAN على GNS3"],
    ["ethernet-history", "COS 372", "How Ethernet evolved", "تطور تقنيات Ethernet"],
    ["ospf-wan", "COS 372", "A WAN with OSPF in GNS3", "شبكة WAN بـ OSPF في GNS3"],
    ["ip-fragmentation", "COS 372", "IP fragmentation across three routers", "تجزئة IP عبر ثلاثة راوترات"],
    ["ospf-header", "COS 372", "Inside the OSPF header", "داخل هيدر OSPF"],
    ["ip-options", "COS 372", "IP options: Record Route and Timestamp", "خيارات IP: Record Route و Timestamp"],
  ];

  // the first time the list rises in row by row as it scrolls into view; a language switch only swaps the text
  let labsFirst = true;
  function renderLabs(lang) {
    const base = lang === "ar" ? "https://f7-7.github.io/ar/guides/" : "https://f7-7.github.io/guides/";
    const cls = labsFirst ? "reveal" : "reveal in";
    labsFirst = false;
    document.getElementById("labList").innerHTML = LABS.map(([slug, course, en, ar], i) =>
      `<li class="${cls}"><a href="${base}${slug}/" target="_blank" rel="noopener">
        <span class="n">${String(i + 1).padStart(2, "0")}</span>
        <span class="t">${lang === "ar" ? ar : en}</span>
        <span class="c">${course}</span></a></li>`).join("");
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
  setLang(saved === "ar" ? "ar" : "en");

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
        c.addEventListener("pointerenter", () => c.classList.add("play"));
        c.addEventListener("pointerleave", () => c.classList.remove("play"));
      });
    }   // phones: the screenshot stays still (auto-scrolling while you swipe was distracting)
  }

  /* ---------- scroll-linked: titles and lab columns ----------
     Browsers with CSS scroll-driven animations (Chrome, Edge, Safari 26+) do this in style.css,
     on the scrolling thread, so it never lags behind the finger. This JS version is only a fallback
     for older desktop browsers; on older phones the titles and columns simply stay still. */
  const clamp = v => Math.max(0, Math.min(1, v));
  const stages = [...document.querySelectorAll(".stage")];
  const gallery = document.querySelector(".gallery");
  const cols = [...document.querySelectorAll(".col")];
  const onScroll = [];
  const cssScroll = window.CSS && CSS.supports("animation-timeline: view()");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!reduce && !cssScroll && finePointer && !root.classList.contains("touch")) {
    onScroll.push(() => {
      stages.forEach(s => {
        const r = s.getBoundingClientRect();
        const p = clamp((innerHeight - r.top) / (innerHeight * 0.75));
        const el = s.firstElementChild;
        el.style.opacity = (0.1 + 0.9 * p).toFixed(3);
        el.style.transform = `translateY(${((1 - p) * 60).toFixed(1)}px) scale(${(0.86 + 0.14 * p).toFixed(3)})`;
      });
      const r = gallery.getBoundingClientRect();
      const q = clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5;
      cols.forEach((col, i) => col.style.transform = `translateY(${(q * (i === 1 ? -180 : 180)).toFixed(1)}px)`);
    });
  }
  /* the hero photo travels into the About card while the name splits apart */
  const photo = document.querySelector(".hero-photo");
  const card = document.querySelector(".about-card");
  const heroText = document.querySelector(".hero-text");
  const [first, last] = document.querySelectorAll(".hero-name span");
  let geo = null;
  const measure = () => {
    photo.style.transform = ""; photo.style.clipPath = "";
    const a = photo.getBoundingClientRect(), b = card.getBoundingClientRect();
    geo = {
      dx: (b.left + b.width / 2) - (a.left + a.width / 2),
      dy: b.top - a.top,
      s: b.height / a.height,
      crop: Math.max(0, (b.height - b.width) / 2 / b.height * 100),
      end: Math.max(200, b.top + scrollY - Math.max(80, (innerHeight - b.height) / 2)),
    };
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
    const mask = `linear-gradient(to bottom,#000 ${(80 + 20 * p).toFixed(0)}%,transparent ${(100 + 20 * p).toFixed(0)}%)`;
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

  let queued = false;
  const frame = () => { queued = false; onScroll.forEach(f => f()); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", queue, { passive: true });
  queue();

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    let k = 0;   // lab rows that enter together rise one after another: 40ms apart, at most 320ms
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.parentElement.id === "labList") e.target.style.setProperty("--d", Math.min(k++ * 0.04, 0.32).toFixed(2) + "s");
      e.target.classList.add("in"); io.unobserve(e.target);
    });
  }, { rootMargin: touch ? "0px 0px -7% 0px" : "0px", threshold: 0.01 });   // touch: start once the part is really on screen
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
  if (touch) {
    document.querySelectorAll(".col a").forEach((a, i) => a.style.setProperty("--d", (Math.floor(i / 2) * 0.09).toFixed(2) + "s"));
    document.querySelectorAll(".stage-in,.col a").forEach(el => io.observe(el));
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
  let picked = "web";
  const showPath = draw => {
    const [route, en, ar] = PATHS[picked], hops = route.split(" ");
    flow.setAttribute("d", "M" + hops.map(h => AT[h].join(" ")).join("L"));
    net.querySelectorAll("[data-n]").forEach(g => g.classList.toggle("on", hops.includes(g.dataset.n)));
    net.querySelectorAll("[data-p]").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === picked));
    net.classList.toggle("down", picked === "down");
    say.textContent = root.lang === "ar" ? ar : en;
    if (draw) { flow.classList.remove("draw"); flow.getBoundingClientRect(); flow.classList.add("draw"); }
  };
  net.querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => { stopTour(); picked = b.dataset.p; showPath(true); }));
  new MutationObserver(() => showPath(false)).observe(root, { attributes: true, attributeFilter: ["lang"] });
  showPath(false);
  /* the first time the diagram is seen it plays every path once, then rests on "Web"; any tap stops it */
  let tour = 0;
  const stopTour = () => { clearInterval(tour); tour = 0; say.setAttribute("aria-live", "polite"); };
  if (!reduce) new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    const order = ["web", "mail", "ftp", "voip", "dns", "down", "web"]; let i = 0;
    say.setAttribute("aria-live", "off");
    const step = () => { picked = order[i++]; showPath(true); if (i === order.length) stopTour(); };
    step(); tour = setInterval(step, 1900);
  }, { threshold: 0.5 }).observe(net.querySelector("svg"));

})();
