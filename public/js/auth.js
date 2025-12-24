import { auth, db } from "./firebase.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

export function initAuth() {
  console.log("🔐 Auth initialized");

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      console.warn("🚫 No user, redirecting to login");
      window.location.href = "login.html";
      return;
    }

    const email = user.email;
    const adminRef = doc(db, "admins", email);
    const adminSnap = await getDoc(adminRef);

    if (!adminSnap.exists() || adminSnap.data().active !== true) {
      await signOut(auth);
      window.location.href = "login.html";
      return;
    }

    document.getElementById("adminName").innerText =
      user.displayName || "Admin";

    document.getElementById("adminEmail").innerText =
      `${email} • ${adminSnap.data().role || "admin"}`;

    console.log("✅ Admin authenticated:", email);
  });

  document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "login.html";
  });
}
