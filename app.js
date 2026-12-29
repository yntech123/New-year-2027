const $ = s => document.querySelector(s);
const TARGET = Date.parse("2027-01-01T00:00:00+05:30"); // midnight IST
// ---------- Effects ----------
const cv = $("#fx"), c = cv.getContext("2d");
let W, H, sparks = [], audio, musicOn = false, timer, step = 0;
const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
addEventListener("resize", size); size();
const dust = Array.from({length: 60}, () => ({x: Math.random()*W, y: Math.random()*H, v: .2+Math.random()*.6}));
function burst() {
  const x = Math.random()*W, y = H*(.1+Math.random()*.5), hue = [45, 38, 52, 10][Math.random()*4|0];
  for (let i = 0; i < 60; i++) { const a = Math.random()*6.28, v = Math.random()*5; sparks.push({x, y, dx: Math.cos(a)*v, dy: Math.sin(a)*v, life: 80, col: `hsl(${hue} 95% 62%)`}); }
  boom();
}
(function draw() {
  c.clearRect(0, 0, W, H); c.fillStyle = "#f5c45199";
  for (const p of dust) { p.y -= p.v; if (p.y < 0) p.y = H; c.fillRect(p.x, p.y, 2, 2); }
  sparks = sparks.filter(p => --p.life > 0);
  for (const p of sparks) { p.x += p.dx; p.y += p.dy; p.dy += p.confetti ? 0 : .05; c.globalAlpha = Math.min(1, p.life/40); c.fillStyle = p.col; c.fillRect(p.x, p.y, p.confetti ? 7 : 3, p.confetti ? 4 : 3); }
  c.globalAlpha = 1; requestAnimationFrame(draw);
})();
// ---------- Sound (generated, so no copyrighted files). Starts only on tap ----------
function tone(f, len, vol) {
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t+len);
  o.connect(g).connect(audio.destination); o.start(); o.stop(t+len);
}
function boom() {
  if (!musicOn) return;
  const b = audio.createBuffer(1, audio.sampleRate*.6, audio.sampleRate), d = b.getChannelData(0);
  d.forEach((_, i) => d[i] = (Math.random()*2-1) * (1-i/d.length)**3);
  const s = audio.createBufferSource(), g = audio.createGain(); g.gain.value = .25; s.buffer = b; s.connect(g).connect(audio.destination); s.start();
}
$("#music").onclick = e => {
  audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
  musicOn = !musicOn; e.target.textContent = "Music " + (musicOn ? "on" : "off");
  clearInterval(timer);
  if (musicOn) timer = setInterval(() => tone([523,659,784,1047,784,659,587,880][step++ % 8], .5, .08), 320);
};
// ---------- Countdown ----------
let done = false;
function tick() {
  const left = Math.max(0, TARGET - Date.now()), s = Math.floor(left/1000);
  [s/86400, s/3600%24, s/60%60, s%60].forEach((v, i) => $("#"+"dhms"[i]).textContent = String(Math.floor(v)).padStart(2, "0"));
  if (!left && !done) {
    done = true; $("#title").textContent = "HAPPY NEW YEAR 2027"; $("#sub").textContent = "Wishing you a brilliant year from YN TECH";
    for (let i = 0; i < 200; i++) sparks.push({x: Math.random()*W, y: -Math.random()*H, dx: Math.random()-.5, dy: 2+Math.random()*3, life: 500, confetti: 1, col: i%2 ? "#f5c451" : "#fff3c4"});
    let n = 0; const f = setInterval(() => { burst(); if (++n > 40) clearInterval(f); }, 400);
  }
}
tick(); setInterval(tick, 250);
// ---------- Share ----------
document.querySelectorAll("[data-share]").forEach(b => b.onclick = async () => {
  const u = encodeURIComponent(location.href), k = b.dataset.share;
  if (k === "wa") open("https://wa.me/?text=" + u, "_blank");
  else if (k === "fb") open("https://www.facebook.com/sharer/sharer.php?u=" + u, "_blank");
  else try { await navigator.clipboard.writeText(location.href); b.textContent = "Link copied"; } catch { prompt("Copy this link", location.href); }
});
// ---------- Firebase (loaded separately so the page works even if it fails) ----------
const msg = t => $("#msg").textContent = t;
let fb;
function show(data = {}) {
  const {safe, videoId} = fb;
  $("#info").textContent = data.info || "";
  if (data.winners) $("#winners").textContent = data.winners;
  const links = [...[0,1,2].map(i => ["📸 Instagram " + (i+1), data.instagram?.[i] || ["https://www.instagram.com/mr_princen_cute_boy","https://www.instagram.com/yn_affiliated","https://www.instagram.com/yn_family_life_journey"][i]]), ["👍 Facebook", data.facebook || "https://www.facebook.com/share/1CQyHYBuqq/"], ["▶️ YouTube 1", data.youtube || "https://youtube.com/channel/UCezGmngXRQL1j_g6gTVYURA"], ["▶️ @mcynmrprincen", "https://youtube.com/@mcynmrprincen"], ["▶️ @yntech12", "https://youtube.com/@yntech12"]];
  $("#socials").replaceChildren(...links.map(([name, url]) => {
    const a = document.createElement(safe(url) ? "a" : "button"); a.className = "btn"; a.textContent = name;
    if (safe(url)) { a.href = url; a.target = "_blank"; a.rel = "noopener"; } else a.onclick = () => a.textContent = "Link coming soon";
    return a;
  }));
  const vids = (data.videos || []).filter(v => videoId(v.url));
  $("#vids").replaceChildren(...vids.map(v => {
    const d = document.createElement("article"), img = new Image(), t = document.createElement("h3"), a = document.createElement("a");
    d.className = "card"; img.src = `https://i.ytimg.com/vi/${videoId(v.url)}/hqdefault.jpg`; img.alt = t.textContent = v.title;
    a.className = "btn"; a.textContent = "Watch now"; a.href = `https://www.youtube.com/watch?v=${videoId(v.url)}`; a.target = "_blank"; a.rel = "noopener";
    d.append(img, t, a); return d;
  }));
  if (!vids.length) $("#vids").textContent = "Videos will appear here soon.";
}
const ready = import("./firebase.js").then(m => {
  fb = m; show();
  m.onSnapshot(m.doc(m.db, "settings", "public"), s => show(s.data()), () => msg("Could not load giveaway details. Please refresh."));
}).catch(() => msg("Could not connect. Check your internet and refresh."));
$("#form").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector("button"), name = f.elements.name.value.trim();
  const ig = f.elements.instagram.value.trim().replace(/^@/, "").toLowerCase();
  let contact = f.elements.contact.value.trim().toLowerCase();
  if (!contact.includes("@")) contact = contact.replace(/[\s-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");
  if (name.length < 2) return msg("Enter your full name.");
  if (!/^[^\s@\/]+@[^\s@\/]+\.[a-z]{2,}$/.test(contact) && !/^[6-9]\d{9}$/.test(contact)) return msg("Enter a valid email or 10-digit mobile number.");
  if (/^\.|\.$|\.\./.test(ig) || /^__.*__$/.test(ig)) return msg("Enter a valid Instagram username.");
  btn.disabled = true; msg("Submitting…");
  try {
    await ready;
    const {db, doc, writeBatch, serverTimestamp} = fb, batch = writeBatch(db);
    batch.set(doc(db, "registrations", ig), {name, instagram: ig, contact, followedInstagram: true, followedFacebook: true, watchedVideos: true, agreed: true, createdAt: serverTimestamp()});
    batch.set(doc(db, "contacts", contact), {instagram: ig});
    await batch.commit(); // resolves only after the server accepts
    f.reset(); msg("Entry confirmed. Good luck!"); burst(); burst();
  } catch (err) {
    msg(err.code === "permission-denied" ? "Entry not accepted. This username or contact may already be registered." : "Could not submit. Check your connection and try again.");
  }
  btn.disabled = false;
};
