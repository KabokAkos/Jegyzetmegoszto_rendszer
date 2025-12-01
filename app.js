import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import notesRoutes from "./routes/notesRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import * as Users from "./data/user.js";
import * as Notes from "./data/note.js";
import bcrypt from "bcrypt";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

const initTestData = () => {
  const users = [
    { username: "user1", password: "123456" },
    { username: "user2", password: "abcdef" }
  ];

  for (const u of users) {
    if (!Users.getUserByUsername(u.username)) {
      const password_hash = bcrypt.hashSync(u.password, 12);
      Users.saveUser(u.username, password_hash);
      console.log("User added:", u.username);
    }
  }

  const user1 = Users.getUserByUsername("user1");
  const user2 = Users.getUserByUsername("user2");

  const notes = [
    { user_id: user1.id, title: "User1 public note", content: "This is a public note", is_public: 1 },
    { user_id: user1.id, title: "User1 private note", content: "This is a private note", is_public: 0 },
    { user_id: user2.id, title: "User2 public note", content: "Hello public world", is_public: 1 },
    { user_id: user2.id, title: "User2 private note", content: "Private content here", is_public: 0 }
  ];

  for (const n of notes) {
    const exists = Notes.getNotes().find(note => note.title === n.title && note.user_id === n.user_id);
    if (!exists) {
      Notes.createNote(n.user_id, n.title, n.content, n.is_public);
      console.log("Note added:", n.title);
    }
  }

  console.log("Sample data loaded!");
};

initTestData();

app.use(express.static(path.join(__dirname, "public")));

app.use("/api/notes", notesRoutes);
app.use("/api/users", usersRoutes);

app.use((err, req, res, next) => {
  if (err) res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
