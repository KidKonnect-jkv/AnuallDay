// STEP 2 of the README: paste your own Firebase web app settings here.
// Firebase console > Project settings > General > Your apps > Web app > "SDK setup and configuration" > Config.
export const firebaseConfig = {
  apiKey: "AIzaSyBLSMYsztzFqRromKOvvzR6Vljqi3NdIL0",
  authDomain: "kidkonnect-e23c9.firebaseapp.com",
  projectId: "kidkonnect-e23c9",
  storageBucket: "kidkonnect-e23c9.firebasestorage.app",
  messagingSenderId: "88476020342",
  appId: "1:88476020342:web:4e502fcae0289462cf7957"
};

// The ONE shared login for teachers and the principal (admin dashboard).
// Use the SAME email in firestore.rules (function isAdmin).
export const ADMIN_EMAILS = [
  "principal@yourschool.in"
];
