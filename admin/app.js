import { fb, $, t, esc, start, mountReports, checkPassword, confirmHandover, watchParents, parentRows, addDoc, onLang, kidRow, watchChildren, fillSelect, CLASSES, SECS, toast, ask, save, clock, loginGate, logout, ADMIN_EMAILS, collection, doc, updateDoc, deleteDoc, onSnapshot, getDocs, writeBatch } from "../assets/common.js";

let kids = [], parents = [], user = null, fStatus = "all", started = false;
const isAdmin = u => !!u && ADMIN_EMAILS.map(e => e.toLowerCase()).includes(String(u.email).toLowerCase());
const parentUrl = new URL("../parent/", location.href).href;

function render(){
  const ok = isAdmin(user);
  $("gate").classList.toggle("hide", !!user); $("outBtn").classList.toggle("hide", !user);
  $("notAdmin").classList.toggle("hide", !user || ok); $("body").classList.toggle("hide", !ok);
  const w = kids.filter(k => k.status !== "reunited");
  $("sW").textContent = w.length; $("sR").textContent = kids.length - w.length; $("sP").textContent = parents.length;
  const fc = $("fClass").value, fs = $("fSec").value;
  const list = kids.filter(k => (!fc || k.cls === fc) && (!fs || k.sec === fs) && (fStatus === "all" || (fStatus === "reunited") === (k.status === "reunited")))
    .sort((a, b) => (a.status === "reunited") - (b.status === "reunited") || b.addedAt - a.addedAt);
  $("aKids").innerHTML = list.length ? list.map(k => kidRow(k, "adm")).join("") : `<div class="empty">${esc(t("noKids"))}</div>`;
  $("aParents").innerHTML = parentRows(parents, $("apSearch").value);
}

function drawQr(){
  $("qrUrl").textContent = parentUrl;
  if (!window.qrcode) return;
  const q = window.qrcode(0, "M"); q.addData(parentUrl); q.make();
  $("qr").innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const k = kids.find(x => x.id === b.dataset.id); if (!k) return;
  const ref = doc(fb.db, "children", k.id);
  if (b.dataset.act === "found") confirmHandover(k, () => save(() => updateDoc(ref, { status: "reunited", foundAt: Date.now(), foundBy: user.email })));
  if (b.dataset.act === "back") save(() => updateDoc(ref, { status: "waiting" }));
  if (b.dataset.act === "edit") openEdit(k);
  if (b.dataset.act === "del") ask(t("delQ"), t("delT"), () => save(() => deleteDoc(ref)));
});
$("fClass").onchange = render; $("fSec").onchange = render;
$("fStat").onclick = e => { const b = e.target.closest("button"); if (!b) return; fStatus = b.dataset.v; $("fStat").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); render(); };
const readForm = pre => ({ name: $(pre + "Name").value.trim(), cls: $(pre + "Class").value, sec: $(pre + "Sec").value, note: $(pre + "Note").value.trim() });
$("aForm").onsubmit = async e => {
  e.preventDefault();
  const v = readForm("a");
  if (!v.name || !v.cls || !v.sec) return $("aErr").textContent = t("needChild");
  $("aErr").textContent = "";
  let ref;
  if (await save(async () => { ref = await addDoc(collection(fb.db, "children"), { ...v, status: "waiting", addedAt: Date.now(), addedBy: user.email }); })) {
    $("aName").value = ""; $("aNote").value = "";
    toast(v.name + " " + t("added"), () => save(() => deleteDoc(ref)));
  }
};
let editing = null;
function openEdit(k){
  editing = k.id; $("eErr").textContent = "";
  $("eName").value = k.name || ""; $("eNote").value = k.note || "";
  if (!CLASSES.includes(k.cls)) fillSelect($("eClass"), [...CLASSES, k.cls], "choose");
  $("eClass").value = k.cls || ""; $("eSec").value = k.sec || "";
  $("editModal").classList.remove("hide"); $("eName").focus();
}
$("eNo").onclick = () => $("editModal").classList.add("hide");
$("eForm").onsubmit = async e => {
  e.preventDefault();
  const v = readForm("e");
  if (!v.name || !v.cls || !v.sec) return $("eErr").textContent = t("needChild");
  if (await save(() => updateDoc(doc(fb.db, "children", editing), v))) { $("editModal").classList.add("hide"); toast(t("saved")); }
};
$("printBtn").onclick = () => window.print();
$("outBtn").onclick = logout;
$("apSearch").oninput = render;
$("resetBtn").onclick = () => ask(t("resetQ"), t("resetT"), () => {
  $("pwIn").value = ""; $("pwErr").textContent = ""; $("pwModal").classList.remove("hide"); $("pwIn").focus();
});
$("pwNo").onclick = () => $("pwModal").classList.add("hide");
$("pwForm").onsubmit = async e => {
  e.preventDefault();
  $("pwErr").textContent = ""; $("pwYes").disabled = true;
  try { await checkPassword($("pwIn").value); }
  catch(err){ $("pwYes").disabled = false; $("pwErr").textContent = t("wrongPw"); return; }
  $("pwYes").disabled = false; $("pwModal").classList.add("hide");
  const ok = await save(async () => {
    for (const name of ["children", "parents", "lostReports"]) {
      const snap = await getDocs(collection(fb.db, name));
      for (let i = 0; i < snap.docs.length; i += 400) {
        const batch = writeBatch(fb.db);
        snap.docs.slice(i, i + 400).forEach(d => batch.delete(d.ref));
        await batch.commit();
      }
    }
  });
  if (ok) toast(t("cleared"));
};

onLang(() => { fillSelect($("fClass"), CLASSES, "allC"); fillSelect($("fSec"), SECS, "allS"); ["aClass","eClass"].forEach(i => fillSelect($(i), CLASSES, "choose")); ["aSec","eSec"].forEach(i => fillSelect($(i), SECS, "choose")); render(); });
start();
drawQr();
loginGate($("gate"), "signInA", u => {
  user = u; render();
  if (isAdmin(u) && !started) {
    started = true;
    mountReports($("lrList"), id => deleteDoc(doc(fb.db, "lostReports", id)));
    watchChildren(list => { kids = list; render(); });
    watchParents(list => { parents = list; render(); });
  }
});
setInterval(render, 60000);
new MutationObserver(() => { $("lrCount").textContent = $("lrList").querySelectorAll(".kid").length; }).observe($("lrList"), { childList: true });
