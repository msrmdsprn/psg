import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import { db } from "./firebase.js";

let table;
let modal;

/* 🔁 Called by router AFTER HTML is loaded */
window.onKnowledgeLoaded = async function () {
  initModal();
  await loadKnowledge();
};

/* 🧠 Init Bootstrap modal */
function initModal() {
  const modalEl = document.getElementById("knowledgeModal");
  modal = new bootstrap.Modal(modalEl);

  document.getElementById("saveKnowledgeBtn")
    .addEventListener("click", saveKnowledge);
}

/* 📚 Load table */
async function loadKnowledge() {
  const tableEl = document.getElementById("knowledgeTable");
  const tbody = tableEl.querySelector("tbody");

  tbody.innerHTML = "";

  const snap = await getDocs(collection(db, "ptc_knowledge"));

  snap.forEach(d => {
    const data = d.data();

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${data.category}</td>
      <td>${data.content}</td>
      <td>${data.createdAt?.toDate().toLocaleString() || "-"}</td>
      <td>
        <button class="btn btn-sm btn-warning edit-btn"
          data-id="${d.id}">
          Edit
        </button>
        <button class="btn btn-sm btn-danger delete-btn"
          data-id="${d.id}">
          Delete
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  initDataTable();
  attachRowActions();
}

/* 📊 DataTable init */
function initDataTable() {
  if ($.fn.DataTable.isDataTable("#knowledgeTable")) {
    $("#knowledgeTable").DataTable().destroy();
  }

  table = $("#knowledgeTable").DataTable({
    pageLength: 10,
    order: [[0, "asc"]]
  });
}

/* ✏️ Edit + 🗑 Delete buttons */
function attachRowActions() {
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => editKnowledge(btn.dataset.id));
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => deleteKnowledge(btn.dataset.id));
  });
}

/* ➕➕ SAVE (ADD / EDIT) */
async function saveKnowledge() {
  const id = document.getElementById("knowledgeId").value;
  const category = document.getElementById("categoryInput").value;
  const content = document.getElementById("contentInput").value.trim();

  if (!category || !content) {
    alert("Please fill all fields.");
    return;
  }

  if (id) {
    await updateDoc(doc(db, "ptc_knowledge", id), {
      category,
      content
    });
  } else {
    await addDoc(collection(db, "ptc_knowledge"), {
      category,
      content,
      createdAt: serverTimestamp()
    });
  }

  resetForm();
  modal.hide();
  loadKnowledge();
}

/* ✏️ Edit */
async function editKnowledge(id) {
  const snap = await getDocs(collection(db, "ptc_knowledge"));
  snap.forEach(d => {
    if (d.id === id) {
      const data = d.data();
      document.getElementById("knowledgeId").value = id;
      document.getElementById("categoryInput").value = data.category;
      document.getElementById("contentInput").value = data.content;
      document.getElementById("modalTitle").innerText = "Edit Knowledge";
      modal.show();
    }
  });
}

/* 🗑 Delete */
async function deleteKnowledge(id) {
  if (!confirm("Delete this knowledge entry?")) return;

  await deleteDoc(doc(db, "ptc_knowledge", id));
  loadKnowledge();
}

/* 🧼 Reset form */
function resetForm() {
  document.getElementById("knowledgeId").value = "";
  document.getElementById("categoryInput").value = "";
  document.getElementById("contentInput").value = "";
  document.getElementById("modalTitle").innerText = "Add Knowledge";
}
