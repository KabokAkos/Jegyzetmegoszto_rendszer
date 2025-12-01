import express from "express";
import * as Users from "../data/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();

router.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: "Missing fields" });

  if (Users.getUserByUsername(username)) return res.status(400).json({ message: "Username already taken" });

  const password_hash = bcrypt.hashSync(password, 12);
  const saved = Users.saveUser(username, password_hash);
  const user = Users.getUserById(saved.lastInsertRowid);

  delete user.password;
  res.status(201).json(user);
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: "Missing fields" });

  const user = Users.getUserByUsername(username);
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  if (!bcrypt.compareSync(password, user.password)) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user.id, username: user.username }, "secret_key", { expiresIn: "30m" });
  res.json({ token });
});

router.get("/me", auth, (req, res) => {
  const user = Users.getUserById(req.userId);
  delete user.password;
  res.json(user);
});

function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: "Unauthorized" });

    const token = header.split(" ")[1];
    const data = jwt.verify(token, "secret_key");

    req.userId = data.id;
    req.username = data.username;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
}

export default router;
export { auth };
