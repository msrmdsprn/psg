import {
  getFirestore,
  collection,
  getCountFromServer
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import { db } from "./firebase.js";

window.onDashboardLoaded = async function () {
  const totalChatsEl = document.getElementById("totalChats");
  const totalKnowledgeEl = document.getElementById("totalKnowledge");
  const totalAdminsEl = document.getElementById("totalAdmins");

  if (!totalChatsEl) return;

  try {
    totalChatsEl.innerText =
      (await getCountFromServer(collection(db, "chats"))).data().count;

    totalKnowledgeEl.innerText =
      (await getCountFromServer(collection(db, "ptc_knowledge"))).data().count;

    totalAdminsEl.innerText =
      (await getCountFromServer(collection(db, "admins"))).data().count;

  } catch (e) {
    console.error("Dashboard load failed", e);
  }
};
