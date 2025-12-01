import db from "./db.js";

db.prepare(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_public INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`).run();

export const getNotes = () => db.prepare("SELECT * FROM notes").all();
export const getNoteById = (id) => db.prepare("SELECT * FROM notes WHERE id=?").get(id);
export const createNote = (user_id, title, content, is_public) =>
  db.prepare("INSERT INTO notes (user_id, title, content, is_public) VALUES (?,?,?,?)").run(user_id, title, content, is_public);
export const updateNote = (id, title, content, is_public) =>
  db.prepare("UPDATE notes SET title=?, content=?, is_public=? WHERE id=?").run(title, content, is_public, id);
export const deleteNote = (id) => db.prepare("DELETE FROM notes WHERE id=?").run(id);
