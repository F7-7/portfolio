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

  function renderLabs(lang) {
    const base = lang === "ar" ? "https://f7-7.github.io/ar/guides/" : "https://f7-7.github.io/guides/";
    document.getElementById("labList").innerHTML = LABS.map(([slug, course, en, ar], i) =>
      `<li class="reveal in"><a href="${base}${slug}/" target="_blank" rel="noopener">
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
  document.querySelectorAll(".reveal").forEach(el => {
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
  if (!reduce && !cssScroll && finePointer) {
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
  /* Phones: moving the photo on every scroll event lags a frame behind the finger and shakes.
     There it moves ONCE with a CSS transition (runs on the GPU), at a scroll threshold. */
  const touch = matchMedia("(pointer: coarse), (max-width: 680px)").matches;
  let docked = null;
  const dock = () => {
    const on = scrollY > geo.end * (docked ? 0.2 : 0.32);
    if (on === docked) return;
    const firstRun = docked === null;
    docked = on;
    if (firstRun || reduce) photo.style.transition = "none";
    photo.style.transform = on ? `translate(calc(-50% + ${geo.dx.toFixed(1)}px), ${geo.dy.toFixed(1)}px) scale(${geo.s.toFixed(4)})` : "";
    photo.style.clipPath = on ? `inset(0 ${geo.crop.toFixed(2)}% round ${(22 / geo.s).toFixed(1)}px)` : "";
    heroText.classList.toggle("gone", on && !reduce);
    if (firstRun) { photo.getBoundingClientRect(); photo.style.transition = ""; }
  };
  const travel = () => {
    if (!geo) measure();
    if (touch) return dock();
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
  onScroll.push(travel);
  const remeasure = () => { geo = null; docked = null; queue(); };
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
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px 0px 0px", threshold: 0.01 });
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));

  /* Once the first screen has loaded, fetch the remaining screenshots in the background,
     so they are already there when the visitor scrolls to them (no blank frame that pops in late). */
  addEventListener("load", () => {
    const go = () => document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = "eager"; });
    (window.requestIdleCallback || setTimeout)(go, 600);
  });

})();
