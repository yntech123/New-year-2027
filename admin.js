import {app, db, doc, getDoc, setDoc, collection, query, orderBy, onSnapshot} from "./firebase.js";
import {getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
const $ = s => document.querySelector(s), auth = getAuth(app), msg = t => $("#msg").textContent = t;
const field = n => $("#edit").elements[n];
let all = [], stop;
const when = r => r.createdAt?.toDate().toLocaleString("en-IN", {timeZone: "Asia/Kolkata"}) || "";
const list = () => all.filter(r => `${r.name} ${r.instagram} ${r.contact}`.toLowerCase().includes($("#q").value.toLowerCase()));
function render() {
  $("#n").textContent = all.length;
  $("#rows").replaceChildren(...list().map(r => {
    const tr = document.createElement("tr");
    for (const v of [r.name, r.instagram, r.contact, "Instagram, Facebook, videos, rules", when(r)]) tr.insertCell().textContent = v;
    return tr;
  }));
}
$("#q").oninput = render;
$("#login").onsubmit = async e => { e.preventDefault(); msg("Signing in…"); try { await signInWithEmailAndPassword(auth, $("#email").value, $("#pass").value); } catch { msg("Sign in failed. Check email and password."); } };
$("#out").onclick = () => signOut(auth);
onAuthStateChanged(auth, async user => {
  stop?.(); all = []; render(); $("#panel").hidden = true; $("#out").hidden = !user; $("#login").hidden = !!user; msg("");
  if (!user) return;
  try {
    if (!(await getDoc(doc(db, "admins", user.uid))).exists()) return msg("This account is not an administrator. UID: " + user.uid);
    const d = (await getDoc(doc(db, "settings", "public"))).data() || {};
    for (const k of ["info", "facebook", "youtube", "winners"]) field(k).value = d[k] || {facebook: "https://www.facebook.com/share/1CQyHYBuqq/", youtube: "https://youtube.com/channel/UCezGmngXRQL1j_g6gTVYURA"}[k] || "";
    [0,1,2].forEach(i => { field("ig"+i).value = d.instagram?.[i] || ["https://www.instagram.com/mr_princen_cute_boy","https://www.instagram.com/yn_affiliated","https://www.instagram.com/yn_family_life_journey"][i] || ""; field("t"+i).value = d.videos?.[i]?.title || ""; field("v"+i).value = d.videos?.[i]?.url || ""; });
    $("#panel").hidden = false;
    stop = onSnapshot(query(collection(db, "registrations"), orderBy("createdAt", "desc")), s => { all = s.docs.map(x => x.data()); render(); }, () => msg("Could not load entries."));
  } catch { msg("Could not load the dashboard. Check rules and connection."); }
});
$("#edit").onsubmit = async e => {
  e.preventDefault(); const v = n => field(n).value.trim();
  try {
    await setDoc(doc(db, "settings", "public"), {info: v("info"), facebook: v("facebook"), youtube: v("youtube"), winners: v("winners"), instagram: [0,1,2].map(i => v("ig"+i)), videos: [0,1,2].map(i => ({title: v("t"+i), url: v("v"+i)}))});
    msg("Saved and published."); alert("Saved and published.");
  } catch { alert("Save failed. Try again."); }
};
$("#csv").onclick = () => {
  // Leading quote stops spreadsheet formula injection
  const cell = x => `"${String(x).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [["Name","Instagram","Contact","Registered (IST)"], ...list().map(r => [r.name, r.instagram, r.contact, when(r)])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\n")], {type: "text/csv"}));
  a.download = "yn-tech-entries.csv"; a.click();
};
