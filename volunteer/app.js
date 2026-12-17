import { fb, $, t, esc, start, mountReports, confirmHandover, watchParents, parentRows, onLang, kidRow, watchChildren, fillSelect, CLASSES, SECS, toast, save, loginGate, logout, collection, addDoc, doc, updateDoc, deleteDoc } from "../assets/common.js";

let kids = [], parents = [], user = null, unwatch = null, reports = null;

function render(){
  $("gate").classList.toggle("hide", !!user); $("body").classList.toggle("hide", !user); $("outBtn").classList.toggle("hide", !user);
  const w = kids.filter(k => k.status !== "reunited");
  $("vParents").innerHTML = parentRows(parents, $("vpSearch").value);
  $("vKids").innerHTML = w.length ? w.map(k => kidRow(k, "vol")).join("") : `<div class="empty">${esc(t("noKids"))}</div>`;
}

$("vForm").onsubmit = async e => {
  e.preventDefault();
  const name = $("cName").value.trim(), cls = $("cClass").value, sec = $("cSec").value, note = $("cNote").value.trim();
  if (!name || !cls || !sec) return $("vErr").textContent = t("needChild");
  $("vErr").textContent = "";
  let ref;
  if (await save(async () => { ref = await addDoc(collection(fb.db, "children"), { name, cls, sec, note, status: "waiting", addedAt: Date.now(), addedBy: user.email }); })) {
    $("cName").value = ""; $("cNote").value = ""; $("cName").focus();
    toast(name + " " + t("added"), () => save(() => deleteDoc(ref)));
  }
};

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act=found]"); if (!b) return;
  const k = kids.find(x => x.id === b.dataset.id); if (!k) return;
  const ref = doc(fb.db, "children", k.id);
  confirmHandover(k, () => save(() => updateDoc(ref, { status: "reunited", foundAt: Date.now(), foundBy: user.email }))
    .then(ok => ok && toast(k.name + " " + t("handed"), () => save(() => updateDoc(ref, { status: "waiting" })))));
});
$("outBtn").onclick = logout;
$("vpSearch").oninput = render;

onLang(() => { fillSelect($("cClass"), CLASSES, "choose"); fillSelect($("cSec"), SECS, "choose"); render(); });
start();
loginGate($("gate"), "signInV", u => {
  user = u; render();
  if (u && !reports) { reports = mountReports($("lrList"), id => deleteDoc(doc(fb.db, "lostReports", id))); }
  if (u && !unwatch) { unwatch = watchChildren(list => { kids = list; render(); }); watchParents(list => { parents = list; render(); }); }
});
setInterval(render, 60000);
new MutationObserver(() => { $("lrCount").textContent = $("lrList").querySelectorAll(".kid").length; }).observe($("lrList"), { childList: true });
