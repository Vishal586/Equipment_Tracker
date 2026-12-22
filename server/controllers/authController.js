import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import env from '../config/env.js';

const session = (user) => ({
  username: user.username,
  token: jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: '8h' }),
});

// Type checks also block query-operator injection such as {"$ne": null}.
function credentials(body = {}) {
  const { username, password } = body;
  if (typeof username !== 'string' || typeof password !== 'string') return null;
  return { username: username.trim().toLowerCase(), password };
}

export async function register(req, res) {
  const input = credentials(req.body);
  if (!input || input.password.length < 8 || Buffer.byteLength(input.password) > 72) {
    return res.status(400).json({ error: 'Enter a username and a password of 8 to 72 characters' });
  }
  const user = await User.create({ username: input.username, passwordHash: await bcrypt.hash(input.password, 12) });
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const input = credentials(req.body);
  const user = input && await User.findOne({ username: input.username }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  res.json(session(user));
}
