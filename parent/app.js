import { fb, $, t, esc, store, start, onLang, kidRow, watchChildren, doc, setDoc, updateDoc, collection, fillSelect, CLASSES, SECS, shrinkPhoto, save, toast, ask } from "../assets/common.js";

let kids = [];
// One check-in per phone: this device keeps the same entry, so a changed name or phone number replaces the old one.
function deviceId(phone){
  let id = store.get("lc_dev");
  if (!id) { id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); store.set("lc_dev", id); }
  return store.get("lc_dev") ? id : "p" + phone;
}
const me = () => { try { return JSON.parse(store.get("lc_parent") || "null"); } catch(e){ return null; } };

function render(){
  const p = me();
  $("pGate").classList.toggle("hide", !!p); $("reportGate").classList.toggle("hide", !!p); $("pList").classList.toggle("hide", !p);
  if (!p) return;
  $("pHi").textContent = p.name + " · " + p.phone;
  const q = $("pSearch").value.trim().toLowerCase();
  const w = kids.filter(k => k.status !== "reunited");
  const shown = w.filter(k => !q || String(k.name).toLowerCase().includes(q));
  $("pKids").innerHTML = shown.length ? shown.map(k => kidRow(k, "par")).join("") : `<div class="empty">${esc(w.length ? t("noMatch") : t("noKids"))}</div>`;
}

$("pForm").onsubmit = async e => {
  e.preventDefault();
  const name = $("pName").value.trim(), phone = $("pPhone").value.replace(/\D/g, "");
  if (!name) return $("pErr").textContent = t("needName");
  if (phone.length < 10 || phone.length > 13) return $("pErr").textContent = t("needPhone");
  $("pErr").textContent = "";
  store.set("lc_parent", JSON.stringify({ name, phone }));
  render();
  if (fb) try { await setDoc(doc(fb.db, "parents", deviceId(phone)), { name, phone, at: Date.now() }); } catch(err) {}
};
$("pChange").onclick = e => {
  e.preventDefault();
  const p = me(); if (p) { $("pName").value = p.name; $("pPhone").value = p.phone; }
  store.set("lc_parent", ""); render();
};
$("pSearch").oninput = render;

// ---- Report a lost child ----
let photo = "";
const mine = () => { try { return JSON.parse(store.get("lc_reports") || "[]"); } catch(e){ return []; } };
function renderMine(){
  const m = mine();
  $("mine").classList.toggle("hide", !m.length);
  $("mineList").innerHTML = m.map(r => `<div class="kid"><i class="dot lost" aria-hidden="true"></i><div class="who"><div class="nm">${esc(r.name)} <span class="tag">${esc(t("class"))} ${esc(r.cls)}-${esc(r.sec)}</span></div></div><div class="acts"><button class="btn ok sm" data-mine="${esc(r.id)}">${esc(t("lrFoundBtn"))}</button></div></div>`).join("");
}
$("rPhoto").onchange = async () => {
  const f = $("rPhoto").files[0]; photo = ""; $("rThumb").classList.add("hide"); $("rErr").textContent = "";
  if (!f) return;
  try { photo = await shrinkPhoto(f); $("rThumb").src = photo; $("rThumb").classList.remove("hide"); }
  catch(e){ $("rPhoto").value = ""; $("rErr").textContent = t("photoBig"); }
};
$("rForm").onsubmit = async e => {
  e.preventDefault();
  const p = me(), name = $("rName").value.trim(), cls = $("rClass").value, sec = $("rSec").value;
  if (!name || !cls || !sec) return $("rErr").textContent = t("needLr");
  $("rErr").textContent = ""; $("rBtn").disabled = true;
  const id = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  const ok = await save(() => setDoc(doc(fb.db, "lostReports", id), { name, cls, sec, photo, parentName: p.name, parentPhone: p.phone, status: "lost", at: Date.now() }));
  $("rBtn").disabled = false;
  if (!ok) return;
  store.set("lc_reports", JSON.stringify([...mine(), { id, name, cls, sec }]));
  $("rName").value = ""; $("rPhoto").value = ""; photo = ""; $("rThumb").classList.add("hide");
  toast(t("lrSent")); renderMine();
};
$("mineList").onclick = e => {
  const b = e.target.closest("[data-mine]"); if (!b) return;
  const r = mine().find(x => x.id === b.dataset.mine); if (!r) return;
  ask(t("lrRemoveQ"), r.name, async () => {
    const ok = await save(() => updateDoc(doc(fb.db, "lostReports", r.id), { status: "found", closedAt: Date.now() }));
    // If a volunteer already removed it, just forget it here too.
    store.set("lc_reports", JSON.stringify(mine().filter(x => x.id !== r.id)));
    renderMine(); if (ok) toast(t("lrRemoved"));
  });
};
onLang(() => { fillSelect($("rClass"), CLASSES, "choose"); fillSelect($("rSec"), SECS, "choose"); renderMine(); });

onLang(render);
start();
watchChildren(list => { kids = list; render(); });
setInterval(render, 60000);
