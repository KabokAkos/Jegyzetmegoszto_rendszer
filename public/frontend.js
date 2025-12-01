const apiUrl = "/api";

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("btn-register")) setupAuth();
  if (document.getElementById("btn-create")) loadDashboard();
});

function setupAuth() {
  const btnReg = document.getElementById("btn-register");
  const btnLogin = document.getElementById("btn-login");

  btnReg.addEventListener("click", async () => {
    const username = document.getElementById("reg-username").value;
    const password = document.getElementById("reg-password").value;
    if (!username || !password) return alert("Please fill all fields!");

    const res = await fetch(`${apiUrl}/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);

    document.getElementById("reg-username").value = "";
    document.getElementById("reg-password").value = "";
    alert("Registration successful! Please log in.");
  });

  btnLogin.addEventListener("click", async () => {
    const username = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;
    if (!username || !password) return alert("Please fill all fields!");

    const res = await fetch(`${apiUrl}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);

    document.getElementById("login-username").value = "";
    document.getElementById("login-password").value = "";

    localStorage.setItem("token", data.token);
    window.location.href = "/dashboard.html";
  });
}

function loadDashboard() {
  const token = localStorage.getItem("token");
  if (!token) return (window.location.href = "index.html");

  const btnLogout = document.getElementById("btn-logout");
  const btnCreate = document.getElementById("btn-create");
  const notesList = document.getElementById("notes-list");

  btnLogout.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "index.html";
  });

  async function fetchNotes() {
    const res = await fetch(`${apiUrl}/notes`, {
      headers: { Authorization: "Bearer " + token },
    });
    const notes = await res.json();

    notesList.innerHTML = notes
      .filter((n) => n.is_public || n.user_id === parseJwt(token).id)
      .map(
        (n) => `
      <li>
        <strong>${n.title}</strong><br>
        ${n.content}<br>
        Public: ${n.is_public ? "Yes" : "No"}
        ${
          n.user_id === parseJwt(token).id
            ? `
          <button onclick="editNote(${n.id})">Edit</button>
          <button onclick="deleteNote(${n.id})">Delete</button>`
            : ""
        }
      </li>
    `
      )
      .join("");
  }

  btnCreate.addEventListener("click", async () => {
    const title = document.getElementById("note-title").value;
    const content = document.getElementById("note-content").value;
    const is_public = document.getElementById("note-public").checked ? 1 : 0;
    if (!title || !content) return alert("Please fill all fields!");

    await fetch(`${apiUrl}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ title, content, is_public }),
    });

    document.getElementById("note-title").value = "";
    document.getElementById("note-content").value = "";
    document.getElementById("note-public").checked = false;

    fetchNotes();
  });

  fetchNotes();
  window.fetchNotes = fetchNotes;
}

async function deleteNote(id) {
  const token = localStorage.getItem("token");
  await fetch(`${apiUrl}/notes/${id}`, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token },
  });
  window.fetchNotes();
}

function editNote(id) {
  const title = prompt("New title:");
  const content = prompt("New content:");
  const is_public = confirm("Make it public?");
  const token = localStorage.getItem("token");
  fetch(`${apiUrl}/notes/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify({ title, content, is_public: is_public ? 1 : 0 }),
  }).then(() => window.fetchNotes());
}

function parseJwt(token) {
  const base64Url = token.split(".")[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(atob(base64));
}
