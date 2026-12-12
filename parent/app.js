import { fb, $, t, esc, store, start, onLang, kidRow, watchChildren, collection, addDoc } from "../assets/common.js";

let kids = [];
const me = () => { try { return JSON.parse(store.get("lc_parent") || "null"); } catch(e){ return null; } };

function render(){
  const p = me();
  $("pGate").classList.toggle("hide", !!p); $("pList").classList.toggle("hide", !p);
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
  if (fb) try { await addDoc(collection(fb.db, "parents"), { name, phone, at: Date.now() }); } catch(err) {}
};
$("pChange").onclick = e => {
  e.preventDefault();
  const p = me(); if (p) { $("pName").value = p.name; $("pPhone").value = p.phone; }
  store.set("lc_parent", ""); render();
};
$("pSearch").oninput = render;

onLang(render);
start();
watchChildren(list => { kids = list; render(); });
setInterval(render, 60000);
