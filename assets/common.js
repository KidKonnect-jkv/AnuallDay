// Shared code for the parent, volunteer and admin apps.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, collection, doc, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot, query, where, getDocs, writeBatch } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, EmailAuthProvider, reauthenticateWithCredential } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { firebaseConfig, ADMIN_EMAILS } from "./firebase-config.js";

export const configured = !String(firebaseConfig.apiKey).includes("PASTE");
let app = null;
export const fb = configured ? (app = initializeApp(firebaseConfig), { db: getFirestore(app), auth: getAuth(app) }) : null;
export { collection, doc, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot, query, where, getDocs, writeBatch, signInWithEmailAndPassword, signOut, onAuthStateChanged, ADMIN_EMAILS };
// Check the signed-in person's password again before a big action.
export const checkPassword = pw => reauthenticateWithCredential(fb.auth.currentUser, EmailAuthProvider.credential(fb.auth.currentUser.email, pw));

export const CLASSES = ["Pre-KG","LKG","UKG","1","2","3","4","5","6","7","8","9","10"];
export const SECS = ["A","B","C","D","E","F"];

const T = {
 en:{app:"Lost child help desk",parentApp:"Annual Day · Parents",volunteerApp:"Annual Day · Volunteer desk",adminApp:"Annual Day · Teachers dashboard",
  setup:"This app is not connected to Firebase yet. Follow step 2 in the README.",noconn:"Could not reach the live list. Check the internet and refresh.",
  pWelcome:"Looking for your child?",pIntro:"Enter your name and phone number to see the children waiting safely at the help desk.",yourName:"Your name",phone:"Phone number",see:"See the list",
  pHead:"Children at the help desk",pHow:"If your child is on this list, please come to the help desk with this screen. A volunteer is taking care of them.",change:"Change",search:"Search by name",live:"Updates live",
  noKids:"No children are waiting right now.",noMatch:"No child with that name.",
  vHead:"Add a found child",cName:"Child's name",class:"Class",section:"Section",note:"Where found (optional)",add:"Add to list",waitingNow:"Waiting now",
  waiting:"Waiting",reunited:"Reunited",parents:"Parents checked in",filter:"Filter",all:"All",allC:"All classes",allS:"All sections",choose:"Choose",time:"Time",
  reset:"Clear everything after the event",undo:"Undo",cancel:"Cancel",confirm:"Yes",found:"Handed to parent",del:"Delete",back:"Back to waiting",
  signIn:"Sign in",signInV:"Sign in with the volunteer username and password given by the school.",signInA:"Sign in with the teacher/admin username and password.",email:"Username",password:"Password",signOut:"Sign out",
  wrongLogin:"Wrong username or password.",notAdmin:"This account is not on the teacher list. Sign out and use a teacher account.",
  needName:"Please enter your name.",needPhone:"Please enter a 10-digit phone number.",needChild:"Please enter the child's name, class and section.",
  added:"added to the list",handed:"marked as handed to parent",ago:"min ago",now:"just now",
  resetQ:"Clear everything?",resetT:"This deletes all children and parent check-ins. Use it only after the event is over.",
  delQ:"Delete this entry?",delT:"Use this only for a mistake. For a child who has gone home, tap Handed to parent instead.",
  cleared:"Everything cleared",saveFail:"Could not save. Check the internet and try again.",noWrite:"This account is not allowed to do that.",
  qrHead:"Parent QR code",qrHelp:"Print this page and put it at the entrance and the help desk. Parents scan it with the phone camera.",print:"Print",edit:"Edit",editHead:"Edit child",save:"Save",saved:"Saved",aAdd:"Add a child",searchP:"Search parent name or phone",noParents:"No parents have checked in yet.",noMatchP:"No parent matches that search.",hand1Q:"Hand this child to the parent?",hand1T:"Check that the parent is the right person.",hand1Yes:"Yes, continue",hand2Q:"Please confirm again",hand2T:"Is {name} now with their parent? This removes the name from the parent list.",hand2Yes:"Yes, handed over",foundAt:"Found at",lrHead:"Is your child lost?",lrIntro:"Can't find your child? Tell the volunteers here. They will look out for your child.",lrName:"Child's full name",lrPhoto:"Child's photo (optional)",lrSend:"Report lost child",lrSent:"Reported to the volunteers",lrMine:"Your reports",lrRemoveNote:"If you have found your child, please remove the name here.",lrFoundBtn:"Found, remove",lrRemoved:"Removed",lrList:"Lost-child reports from parents",lrNone:"No lost-child reports.",lrBy:"Parent",lrRemoveQ:"Remove this report?",lrRemoveT:"Only do this if the child has been found.",needLr:"Please enter the child's full name, class and section.",photoBig:"Could not use this photo. Try another one.",reportHead:"Found someone else's child?",reportText:"Please do not take the child away. Bring the child to the help desk or tell any volunteer straight away.",pwHead:"Enter the admin password",pwText:"To clear everything, type the admin password again.",wrongPw:"Wrong password. Nothing was deleted.",clearNow:"Clear everything"},
 kn:{app:"ಕಳೆದುಹೋದ ಮಕ್ಕಳ ಸಹಾಯ ಕೇಂದ್ರ",parentApp:"ವಾರ್ಷಿಕೋತ್ಸವ · ಪೋಷಕರು",volunteerApp:"ವಾರ್ಷಿಕೋತ್ಸವ · ಸ್ವಯಂಸೇವಕರ ಕೇಂದ್ರ",adminApp:"ವಾರ್ಷಿಕೋತ್ಸವ · ಶಿಕ್ಷಕರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
  setup:"ಈ ಆ್ಯಪ್ ಇನ್ನೂ Firebase ಗೆ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ. README ನ ಹಂತ 2 ಅನುಸರಿಸಿ.",noconn:"ಪಟ್ಟಿಗೆ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.",
  pWelcome:"ನಿಮ್ಮ ಮಗುವನ್ನು ಹುಡುಕುತ್ತಿದ್ದೀರಾ?",pIntro:"ಸಹಾಯ ಕೇಂದ್ರದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಕಾಯುತ್ತಿರುವ ಮಕ್ಕಳನ್ನು ನೋಡಲು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",yourName:"ನಿಮ್ಮ ಹೆಸರು",phone:"ಫೋನ್ ಸಂಖ್ಯೆ",see:"ಪಟ್ಟಿ ನೋಡಿ",
  pHead:"ಸಹಾಯ ಕೇಂದ್ರದಲ್ಲಿರುವ ಮಕ್ಕಳು",pHow:"ನಿಮ್ಮ ಮಗು ಈ ಪಟ್ಟಿಯಲ್ಲಿದ್ದರೆ, ಈ ಪರದೆಯೊಂದಿಗೆ ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಬನ್ನಿ. ಸ್ವಯಂಸೇವಕರು ಮಗುವನ್ನು ನೋಡಿಕೊಳ್ಳುತ್ತಿದ್ದಾರೆ.",change:"ಬದಲಿಸಿ",search:"ಹೆಸರಿನಿಂದ ಹುಡುಕಿ",live:"ತಕ್ಷಣ ನವೀಕರಣಗೊಳ್ಳುತ್ತದೆ",
  noKids:"ಈಗ ಯಾವುದೇ ಮಕ್ಕಳು ಕಾಯುತ್ತಿಲ್ಲ.",noMatch:"ಆ ಹೆಸರಿನ ಮಗು ಇಲ್ಲ.",
  vHead:"ಸಿಕ್ಕ ಮಗುವನ್ನು ಸೇರಿಸಿ",cName:"ಮಗುವಿನ ಹೆಸರು",class:"ತರಗತಿ",section:"ವಿಭಾಗ",note:"ಎಲ್ಲಿ ಸಿಕ್ಕಿತು (ಐಚ್ಛಿಕ)",add:"ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ",waitingNow:"ಈಗ ಕಾಯುತ್ತಿರುವವರು",
  waiting:"ಕಾಯುತ್ತಿದ್ದಾರೆ",reunited:"ಪೋಷಕರಿಗೆ ಒಪ್ಪಿಸಲಾಗಿದೆ",parents:"ನೋಂದಾಯಿಸಿದ ಪೋಷಕರು",filter:"ಫಿಲ್ಟರ್",all:"ಎಲ್ಲಾ",allC:"ಎಲ್ಲಾ ತರಗತಿಗಳು",allS:"ಎಲ್ಲಾ ವಿಭಾಗಗಳು",choose:"ಆಯ್ಕೆಮಾಡಿ",time:"ಸಮಯ",
  reset:"ಕಾರ್ಯಕ್ರಮದ ನಂತರ ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ",undo:"ರದ್ದುಮಾಡಿ",cancel:"ರದ್ದು",confirm:"ಹೌದು",found:"ಪೋಷಕರಿಗೆ ಒಪ್ಪಿಸಲಾಗಿದೆ",del:"ಅಳಿಸಿ",back:"ಮತ್ತೆ ಕಾಯುವಿಕೆಗೆ",
  signIn:"ಸೈನ್ ಇನ್",signInV:"ಶಾಲೆ ನೀಡಿದ ಸ್ವಯಂಸೇವಕರ ಬಳಕೆದಾರ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ನಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.",signInA:"ಶಿಕ್ಷಕರ/ನಿರ್ವಾಹಕರ ಬಳಕೆದಾರ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ನಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.",email:"ಬಳಕೆದಾರ ಹೆಸರು",password:"ಪಾಸ್‌ವರ್ಡ್",signOut:"ಸೈನ್ ಔಟ್",
  wrongLogin:"ತಪ್ಪಾದ ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್.",notAdmin:"ಈ ಖಾತೆ ಶಿಕ್ಷಕರ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ. ಸೈನ್ ಔಟ್ ಮಾಡಿ ಶಿಕ್ಷಕರ ಖಾತೆ ಬಳಸಿ.",
  needName:"ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",needPhone:"ದಯವಿಟ್ಟು 10 ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",needChild:"ಮಗುವಿನ ಹೆಸರು, ತರಗತಿ ಮತ್ತು ವಿಭಾಗವನ್ನು ನಮೂದಿಸಿ.",
  added:"ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ",handed:"ಪೋಷಕರಿಗೆ ಒಪ್ಪಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ",ago:"ನಿಮಿಷಗಳ ಹಿಂದೆ",now:"ಈಗಷ್ಟೇ",
  resetQ:"ಎಲ್ಲವನ್ನೂ ಅಳಿಸಬೇಕೆ?",resetT:"ಇದು ಎಲ್ಲಾ ಮಕ್ಕಳು ಮತ್ತು ಪೋಷಕರ ನೋಂದಣಿಗಳನ್ನು ಅಳಿಸುತ್ತದೆ. ಕಾರ್ಯಕ್ರಮ ಮುಗಿದ ನಂತರ ಮಾತ್ರ ಬಳಸಿ.",
  delQ:"ಈ ನಮೂದನ್ನು ಅಳಿಸಬೇಕೆ?",delT:"ತಪ್ಪಾದ ನಮೂದಿಗೆ ಮಾತ್ರ ಬಳಸಿ. ಮನೆಗೆ ಹೋದ ಮಗುವಿಗೆ 'ಪೋಷಕರಿಗೆ ಒಪ್ಪಿಸಲಾಗಿದೆ' ಒತ್ತಿ.",
  cleared:"ಎಲ್ಲವನ್ನೂ ಅಳಿಸಲಾಗಿದೆ",saveFail:"ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",noWrite:"ಈ ಖಾತೆಗೆ ಅದನ್ನು ಮಾಡಲು ಅನುಮತಿ ಇಲ್ಲ.",
  qrHead:"ಪೋಷಕರ QR ಕೋಡ್",qrHelp:"ಈ ಪುಟವನ್ನು ಮುದ್ರಿಸಿ ಪ್ರವೇಶದ್ವಾರ ಮತ್ತು ಸಹಾಯ ಕೇಂದ್ರದಲ್ಲಿ ಇಡಿ. ಪೋಷಕರು ಫೋನ್ ಕ್ಯಾಮೆರಾದಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡುತ್ತಾರೆ.",print:"ಮುದ್ರಿಸಿ",edit:"ತಿದ್ದು",editHead:"ಮಗುವಿನ ವಿವರ ತಿದ್ದಿ",save:"ಉಳಿಸಿ",saved:"ಉಳಿಸಲಾಗಿದೆ",aAdd:"ಮಗುವನ್ನು ಸೇರಿಸಿ",searchP:"ಪೋಷಕರ ಹೆಸರು ಅಥವಾ ಫೋನ್ ಹುಡುಕಿ",noParents:"ಇನ್ನೂ ಯಾವುದೇ ಪೋಷಕರು ನೋಂದಾಯಿಸಿಲ್ಲ.",noMatchP:"ಈ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಪೋಷಕರು ಸಿಗಲಿಲ್ಲ.",hand1Q:"ಈ ಮಗುವನ್ನು ಪೋಷಕರಿಗೆ ಒಪ್ಪಿಸಬೇಕೆ?",hand1T:"ಪೋಷಕರು ಸರಿಯಾದ ವ್ಯಕ್ತಿಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.",hand1Yes:"ಹೌದು, ಮುಂದುವರಿಸಿ",hand2Q:"ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಖಚಿತಪಡಿಸಿ",hand2T:"{name} ಈಗ ಪೋಷಕರ ಜೊತೆ ಇದ್ದಾರೆಯೇ? ಇದು ಹೆಸರನ್ನು ಪೋಷಕರ ಪಟ್ಟಿಯಿಂದ ತೆಗೆದುಹಾಕುತ್ತದೆ.",hand2Yes:"ಹೌದು, ಒಪ್ಪಿಸಲಾಗಿದೆ",foundAt:"ಸಿಕ್ಕ ಸ್ಥಳ",lrHead:"ನಿಮ್ಮ ಮಗು ಕಳೆದುಹೋಗಿದೆಯೇ?",lrIntro:"ನಿಮ್ಮ ಮಗು ಸಿಗುತ್ತಿಲ್ಲವೇ? ಇಲ್ಲಿ ಸ್ವಯಂಸೇವಕರಿಗೆ ತಿಳಿಸಿ. ಅವರು ನಿಮ್ಮ ಮಗುವನ್ನು ಹುಡುಕುತ್ತಾರೆ.",lrName:"ಮಗುವಿನ ಪೂರ್ಣ ಹೆಸರು",lrPhoto:"ಮಗುವಿನ ಫೋಟೋ (ಐಚ್ಛಿಕ)",lrSend:"ಕಳೆದುಹೋದ ಮಗುವಿನ ಬಗ್ಗೆ ತಿಳಿಸಿ",lrSent:"ಸ್ವಯಂಸೇವಕರಿಗೆ ತಿಳಿಸಲಾಗಿದೆ",lrMine:"ನಿಮ್ಮ ವರದಿಗಳು",lrRemoveNote:"ನಿಮ್ಮ ಮಗು ಸಿಕ್ಕಿದ್ದರೆ, ದಯವಿಟ್ಟು ಇಲ್ಲಿಂದ ಹೆಸರನ್ನು ತೆಗೆದುಹಾಕಿ.",lrFoundBtn:"ಸಿಕ್ಕಿದೆ, ತೆಗೆದುಹಾಕಿ",lrRemoved:"ತೆಗೆದುಹಾಕಲಾಗಿದೆ",lrList:"ಪೋಷಕರಿಂದ ಕಳೆದುಹೋದ ಮಕ್ಕಳ ವರದಿಗಳು",lrNone:"ಯಾವುದೇ ವರದಿಗಳಿಲ್ಲ.",lrBy:"ಪೋಷಕರು",lrRemoveQ:"ಈ ವರದಿಯನ್ನು ತೆಗೆದುಹಾಕಬೇಕೆ?",lrRemoveT:"ಮಗು ಸಿಕ್ಕಿದ್ದರೆ ಮಾತ್ರ ಇದನ್ನು ಮಾಡಿ.",needLr:"ಮಗುವಿನ ಪೂರ್ಣ ಹೆಸರು, ತರಗತಿ ಮತ್ತು ವಿಭಾಗವನ್ನು ನಮೂದಿಸಿ.",photoBig:"ಈ ಫೋಟೋ ಬಳಸಲಾಗಲಿಲ್ಲ. ಬೇರೆ ಫೋಟೋ ಪ್ರಯತ್ನಿಸಿ.",reportHead:"ಬೇರೆಯವರ ಮಗು ನಿಮಗೆ ಸಿಕ್ಕಿತೇ?",reportText:"ದಯವಿಟ್ಟು ಮಗುವನ್ನು ಕರೆದುಕೊಂಡು ಹೋಗಬೇಡಿ. ಮಗುವನ್ನು ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಕರೆತನ್ನಿ ಅಥವಾ ತಕ್ಷಣ ಯಾವುದೇ ಸ್ವಯಂಸೇವಕರಿಗೆ ತಿಳಿಸಿ.",pwHead:"ನಿರ್ವಾಹಕರ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ",pwText:"ಎಲ್ಲವನ್ನೂ ಅಳಿಸಲು, ನಿರ್ವಾಹಕರ ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ಮತ್ತೊಮ್ಮೆ ನಮೂದಿಸಿ.",wrongPw:"ತಪ್ಪಾದ ಪಾಸ್‌ವರ್ಡ್. ಏನನ್ನೂ ಅಳಿಸಲಾಗಿಲ್ಲ.",clearNow:"ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ"}
};

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
let lang = store.get("lc_lang") === "kn" ? "kn" : "en";
export const t = k => T[lang][k] ?? T.en[k] ?? k;
const listeners = [];
export const onLang = fn => listeners.push(fn);

function applyLang(){
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll("[data-tp]").forEach(e => e.placeholder = t(e.dataset.tp));
  $("lEn").setAttribute("aria-pressed", lang === "en"); $("lKn").setAttribute("aria-pressed", lang === "kn");
  document.title = t("app") + " · " + t(document.body.dataset.role + "App");
  listeners.forEach(f => f());
}
export function start(){
  $("lEn").onclick = () => { lang = "en"; store.set("lc_lang","en"); applyLang(); };
  $("lKn").onclick = () => { lang = "kn"; store.set("lc_lang","kn"); applyLang(); };
  $("mNo").onclick = () => $("modal").classList.add("hide");
  $("tUndo").onclick = () => { $("toast").classList.add("hide"); if (undoFn) undoFn(); };
  if (!configured) banner("setup");
  applyLang();
}
export function banner(key){ const b = $("conn"); if (!key) return b.classList.add("hide"); b.dataset.t = key; b.textContent = t(key); b.classList.remove("hide"); }

export function fillSelect(sel, list, firstKey){ const v = sel.value; sel.innerHTML = `<option value="">${esc(t(firstKey))}</option>` + list.map(x => `<option>${esc(x)}</option>`).join(""); sel.value = v; }

export const ago = ms => { const m = Math.floor((Date.now() - ms) / 60000); return m < 1 ? t("now") : m + " " + t("ago"); };
export const clock = ms => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// One child card. mode: "par" (parent, read only), "vol", "adm".
export function kidRow(k, mode){
  const done = k.status === "reunited", id = esc(k.id);
  let acts = "";
  if (mode === "vol") acts = `<div class="acts"><button class="btn ok sm" data-act="found" data-id="${id}">${esc(t("found"))}</button></div>`;
  if (mode === "adm") acts = `<div class="acts">${done ? `<button class="btn sec sm" data-act="back" data-id="${id}">${esc(t("back"))}</button>` : `<button class="btn ok sm" data-act="found" data-id="${id}">${esc(t("found"))}</button>`}<button class="btn sec sm" data-act="edit" data-id="${id}">${esc(t("edit"))}</button><button class="btn sec sm" data-act="del" data-id="${id}">${esc(t("del"))}</button></div>`;
  const when = mode === "adm" ? (done ? t("reunited") + " " + clock(k.foundAt || k.addedAt) : ago(k.addedAt)) : ago(k.addedAt);
  const where = k.note ? `<b>${esc(t("foundAt"))}:</b> ${esc(k.note)} · ` : "";
  return `<div class="kid${done ? " done" : ""}${mode === "adm" ? " adm" : ""}"><i class="dot" aria-hidden="true"></i><div class="who"><div class="nm">${esc(k.name)} <span class="tag">${esc(t("class"))} ${esc(k.cls)}-${esc(k.sec)}</span></div><div class="meta">${where}<span class="st">${esc(when)}</span></div></div>${acts}</div>`;
}

let toastTimer, undoFn = null;
export function toast(msg, undo){ $("tMsg").textContent = msg; undoFn = undo || null; $("tUndo").classList.toggle("hide", !undo); $("toast").classList.remove("hide"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.add("hide"), 6000); }
export function ask(title, text, yes, yesKey){ $("mTitle").textContent = title; $("mText").textContent = text; $("mYes").textContent = t(yesKey || "confirm"); $("mYes").className = yesKey ? "btn ok" : "btn bad"; $("modal").classList.remove("hide"); $("mYes").onclick = () => { $("modal").classList.add("hide"); yes(); }; }

// "Handed to parent" asks twice before it saves.
export function confirmHandover(k, done){
  const who = `${k.name} (${t("class")} ${k.cls}, ${t("section")} ${k.sec})`;
  ask(t("hand1Q"), who + " — " + t("hand1T"), () =>
    ask(t("hand2Q"), t("hand2T").replace("{name}", k.name), done, "hand2Yes"), "hand1Yes");
}
export async function save(fn){
  if (!fb) { toast(t("setup")); return false; }
  try { await fn(); return true; }
  catch(e){ toast(e && e.code === "permission-denied" ? t("noWrite") : t("saveFail")); return false; }
}

// Live list of children, newest first. cb(list) on every change.
export function watchChildren(cb){
  if (!fb) return;
  const timer = setTimeout(() => banner("noconn"), 10000);
  return onSnapshot(collection(fb.db, "children"), s => { clearTimeout(timer); banner(null); cb(s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a,b) => b.addedAt - a.addedAt)); }, () => { clearTimeout(timer); banner("noconn"); });
}

// The "Username" box takes the full login, e.g. admin@jkv.in.
const toEmail = u => String(u).trim().toLowerCase();

// Username/password sign-in card for volunteers and teachers. onUser(user|null).
export function loginGate(gateEl, hintKey, onUser){
  gateEl.innerHTML = `<h1 data-t="signIn"></h1><p class="mute" data-t="${hintKey}"></p><form id="lf" novalidate><label for="lEmail" data-t="email"></label><input id="lEmail" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"><label for="lPass" data-t="password"></label><input id="lPass" type="password" autocomplete="current-password"><div class="err" id="lErr"></div><button class="btn" data-t="signIn"></button></form>`;
  applyLang();
  $("lf").onsubmit = async e => {
    e.preventDefault(); $("lErr").textContent = "";
    if (!fb) return $("lErr").textContent = t("setup");
    try { await signInWithEmailAndPassword(fb.auth, toEmail($("lEmail").value), $("lPass").value); }
    catch(err){ $("lErr").textContent = t("wrongLogin"); }
  };
  if (fb) onAuthStateChanged(fb.auth, u => onUser(u)); else onUser(null);
}
// Live parent check-ins, newest first.
export function watchParents(cb){
  if (!fb) return;
  return onSnapshot(collection(fb.db, "parents"), s => {
    const seen = new Set();
    cb(s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => b.at - a.at).filter(p => !seen.has(p.phone) && seen.add(p.phone)));
  }, () => {});
}
// Parent rows for a table, filtered by a search box value.
export function parentRows(list, q){
  q = String(q || "").trim().toLowerCase();
  const seen = new Set();
  list = list.filter(p => !seen.has(p.phone) && seen.add(p.phone));
  const shown = list.filter(p => !q || String(p.name).toLowerCase().includes(q) || String(p.phone).includes(q.replace(/\D/g, "") || "~"));
  if (!shown.length) return `<tr><td colspan="3" class="mute">${esc(t(list.length ? "noMatchP" : "noParents"))}</td></tr>`;
  return shown.map(p => `<tr><td>${esc(p.name)}</td><td style="white-space:nowrap">${esc(p.phone)}</td><td style="white-space:nowrap">${esc(clock(p.at))}</td></tr>`).join("");
}
// Lost-child reports made by parents (collection "lostReports"). Only open ones (status "lost").
export function watchReports(cb){
  if (!fb) return;
  return onSnapshot(collection(fb.db, "lostReports"), s => cb(s.docs.map(d => ({ ...d.data(), id: d.id })).filter(r => r.status === "lost").sort((a, b) => b.at - a.at)), () => {});
}
const safePhoto = p => typeof p === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p) ? p : "";
export function reportRow(r){
  const ph = safePhoto(r.photo);
  const pic = ph ? `<a href="#" class="pic" data-pic="${esc(r.id)}"><img src="${ph}" alt=""></a>` : `<i class="dot lost" aria-hidden="true"></i>`;
  return `<div class="kid">${pic}<div class="who"><div class="nm">${esc(r.name)} <span class="tag">${esc(t("class"))} ${esc(r.cls)}-${esc(r.sec)}</span></div><div class="meta"><b>${esc(t("lrBy"))}:</b> ${esc(r.parentName)} · ${esc(r.parentPhone)} · <span class="st">${esc(ago(r.at))}</span></div></div><div class="acts"><button class="btn sec sm" data-rm="${esc(r.id)}">${esc(t("del"))}</button></div></div>`;
}
// Volunteer/admin: show the reports list in el, with photo zoom and remove (with confirm).
export function mountReports(el, deleteFn){
  let list = [];
  const draw = () => { el.innerHTML = list.length ? list.map(reportRow).join("") : `<div class="empty">${esc(t("lrNone"))}</div>`; };
  el.addEventListener("click", e => {
    const p = e.target.closest("[data-pic]");
    if (p) { e.preventDefault(); const r = list.find(x => x.id === p.dataset.pic); if (r) { $("zoomImg").src = safePhoto(r.photo); $("zoom").classList.remove("hide"); } return; }
    const b = e.target.closest("[data-rm]"); if (!b) return;
    const r = list.find(x => x.id === b.dataset.rm); if (!r) return;
    ask(t("lrRemoveQ"), r.name + " — " + t("lrRemoveT"), () => save(() => deleteFn(r.id)).then(ok => ok && toast(t("lrRemoved"))));
  });
  $("zoom").onclick = () => $("zoom").classList.add("hide");
  onLang(draw);
  watchReports(l => { list = l; draw(); });
  return { get count(){ return list.length; } };
}
// Shrink a photo to a small JPEG (fits in the database).
export function shrinkPhoto(file){
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 480 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      let q = 0.75, d = cv.toDataURL("image/jpeg", q);
      while (d.length > 200000 && q > 0.3) { q -= 0.15; d = cv.toDataURL("image/jpeg", q); }
      d.length > 200000 ? rej(new Error("big")) : res(d);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("bad")); };
    img.src = url;
  });
}
export const logout = () => fb && signOut(fb.auth);
