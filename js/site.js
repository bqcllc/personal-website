/* =========================================================
   EDIT HERE
   ========================================================= */

/* Upcoming performances (shown on Book the Show).
   Add one object per performance. Past dates hide automatically.
   When the list is empty, the "next run" ticket-alert panel shows.
   Example:
   { date:"2027-03-12", time:"7:30 PM", venue:"Your Theatre Name",
     city:"New York, NY", url:"https://link-to-tickets", soldOut:false } */
const SHOWS = [
];

/* Where every form sends. Swap for a form service later if you like. */
const CONTACT_EMAIL = "theantiyogishow@gmail.com";

/* Reels: paste a YouTube video ID (the part after "v=") to show the video. */
const REELS = { acting: "kFirUpxQMh8", entertainment: "" };

/* ========================================================= */

document.body.classList.remove("no-js");
document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

/* nav */
const nav = document.getElementById("nav");
const mbar = document.getElementById("mbar");
const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 30);
  if (mbar) mbar.classList.toggle("show", y > window.innerHeight * 0.8);
};
window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "Close" : "Menu";
});
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  navLinks.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); menuBtn.textContent = "Menu";
}));

/* reveal on scroll */
const io = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, {rootMargin:"0px 0px -8% 0px", threshold:.08}) : null;
document.querySelectorAll(".reveal").forEach((el,i) => {
  el.style.transitionDelay = (i % 4) * 60 + "ms";
  io ? io.observe(el) : el.classList.add("in");
});

/* streaming video (show footage is hosted as HLS) */
document.querySelectorAll("video[data-hls]").forEach(v => {
  const src = v.dataset.hls;
  if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
  else if (window.Hls && Hls.isSupported()) { const h = new Hls(); h.loadSource(src); h.attachMedia(v); }
});

/* tickets (Book the Show page) */
(function renderShows(){
  const list = document.getElementById("showList");
  if (!list) return;
  const empty = document.getElementById("emptyRun");
  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = SHOWS.filter(s => new Date(s.date + "T23:59:59") >= today)
                        .sort((a,b) => a.date.localeCompare(b.date));
  if (!upcoming.length) { list.style.display = "none"; return; }
  empty.querySelector(".empty-card h3").textContent = "Don't see your city?";
  list.style.marginBottom = "40px";
  list.innerHTML = upcoming.map(s => {
    const d = new Date(s.date + "T12:00:00");
    const mon = d.toLocaleString("en-US",{month:"short"});
    const day = d.getDate();
    const wk = d.toLocaleString("en-US",{weekday:"short"});
    const btn = s.soldOut
      ? '<span class="btn btn-ghost" aria-disabled="true">Sold out</span>'
      : `<a class="btn btn-primary" href="${s.url}" target="_blank" rel="noopener">Book tickets ↗</a>`;
    return `<div class="show-row"><div class="date">${mon} ${day}<small>${wk}${s.time ? " · " + s.time : ""}</small></div>
      <div class="venue"><b>${s.venue}</b><span>${s.city}</span></div>${btn}</div>`;
  }).join("");
})();

/* forms: build a pre-filled email */
document.querySelectorAll("form[data-subject]").forEach(form => {
  form.addEventListener("submit", e => {
    e.preventDefault();
    const req = [...form.querySelectorAll("[required]")];
    const bad = req.find(f => !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value)));
    const ok = form.querySelector(".form-ok");
    if (bad) {
      bad.focus();
      if (ok) { ok.textContent = "Please fill in " + (bad.closest("label")?.firstChild.textContent.trim() || "the required fields") + "."; ok.classList.add("show"); }
      return;
    }
    const data = new FormData(form);
    let body = "";
    for (const [k,v] of data.entries()) if (String(v).trim()) body += `${k}: ${v}\n`;
    let subject = form.dataset.subject;
    if (data.get("Topic")) subject = `${data.get("Topic")}: website message`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (ok) { ok.textContent = "Your email app should open with your message ready to send. If it doesn't, write to " + CONTACT_EMAIL + "."; ok.classList.add("show"); }
  });
});

/* preselect a contact topic or sponsorship tier from a link */
function pickOption(sel, text){ if (!sel) return; [...sel.options].forEach(o => { if (o.text === text) sel.value = o.value; }); }
const topicParam = new URLSearchParams(location.search).get("topic");
if (topicParam) pickOption(document.getElementById("topicSelect"), topicParam);
document.querySelectorAll("[data-sponsor]").forEach(a => a.addEventListener("click", () => pickOption(document.getElementById("sponsorSelect"), a.dataset.sponsor)));
document.querySelectorAll("[data-workshop]").forEach(a => a.addEventListener("click", () => pickOption(document.getElementById("workshopSelect"), a.dataset.workshop)));

/* tabs (reels) */
document.querySelectorAll("[data-tabs]").forEach(group => {
  const tabs = [...group.querySelectorAll('[role="tab"]')];
  const select = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
    t.focus();
  };
  tabs.forEach((t,i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") select(tabs[(i+1) % tabs.length]);
      if (e.key === "ArrowLeft") select(tabs[(i-1+tabs.length) % tabs.length]);
    });
  });
});

/* reel embeds */
document.querySelectorAll("[data-reel]").forEach(box => {
  const id = REELS[box.dataset.reel];
  if (!id) return;
  box.outerHTML = `<div class="video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${box.dataset.title || "Reel"}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
});

/* headshot slideshow */
document.querySelectorAll(".slides").forEach(box => {
  const imgs = [...box.querySelectorAll("img")];
  if (imgs.length < 2) { imgs[0]?.classList.add("on"); return; }
  const dots = box.querySelector(".dots");
  let i = 0, timer;
  imgs.forEach((im, n) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", "Show headshot " + (n+1));
    b.addEventListener("click", () => { go(n); restart(); });
    dots.appendChild(b);
  });
  const go = n => {
    imgs[i].classList.remove("on"); dots.children[i].removeAttribute("aria-current");
    i = n; imgs[i].classList.add("on"); dots.children[i].setAttribute("aria-current","true");
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const restart = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => go((i+1) % imgs.length), 3200); };
  imgs[0].classList.add("on"); dots.children[0].setAttribute("aria-current","true");
  restart();
});
