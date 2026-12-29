// Public web config (safe in frontend). Paste yours from Firebase console > Project settings.
// NEVER put an Admin SDK service-account key in this project.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
export * from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
export const app = initializeApp({
  apiKey: "AIzaSyC75_ifIrFM5erMB9IOINv1151v-Y8hoL4",
  authDomain: "yn-tech-portfolio.firebaseapp.com",
  projectId: "yn-tech-portfolio",
  appId: "1:858932790269:web:af57ce1d1629b2ac468f94"
});
export const db = getFirestore(app);
// Only https links are ever used
export const safe = u => /^https:\/\//i.test(u || "") ? u : "";
export const videoId = u => (u || "").match(/(?:v=|youtu\.be\/|shorts\/|live\/)([\w-]{11})/)?.[1];
