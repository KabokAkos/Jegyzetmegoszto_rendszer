import { Router } from "express";
import * as Notes from "../data/note.js";
import { auth } from "./usersRoutes.js";

const router = Router();

router.get("/", auth, (req, res) => {
  const allNotes = Notes.getNotes();
  const visibleNotes = allNotes.filter(
    (n) => n.is_public === 1 || n.user_id === req.userId
  );
  res.json(visibleNotes);
});

router.get("/:id", auth, (req, res) => {
  const note = Notes.getNoteById(req.params.id);
  if (!note) return res.status(404).json({ message: "Note not found" });

  if (note.is_public !== 1 && note.user_id !== req.userId)
    return res.status(403).json({ message: "Forbidden" });

  res.json(note);
});

router.post("/", auth, (req, res) => {
  const { title, content, is_public } = req.body;
  if (!title || !content)
    return res.status(400).json({ message: "Missing fields" });

  const note = Notes.createNote(req.userId, title, content, is_public ? 1 : 0);
  res.status(201).json(note);
});

router.put("/:id", auth, (req, res) => {
  const note = Notes.getNoteById(req.params.id);
  if (!note) return res.status(404).json({ message: "Note not found" });
  if (note.user_id !== req.userId) return res.status(403).json({ message: "Forbidden" });

  const { title, content, is_public } = req.body;
  Notes.updateNote(req.params.id, title, content, is_public ? 1 : 0);
  res.json({ message: "Note updated" });
});

router.delete("/:id", auth, (req, res) => {
  const note = Notes.getNoteById(req.params.id);
  if (!note) return res.status(404).json({ message: "Note not found" });
  if (note.user_id !== req.userId) return res.status(403).json({ message: "Forbidden" });

  Notes.deleteNote(req.params.id);
  res.json({ message: "Note deleted" });
});


export default router;
