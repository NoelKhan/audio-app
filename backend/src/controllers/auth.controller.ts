import jwt from 'jsonwebtoken';

import { jwtSecret } from '../config/env';
import { handle, HttpError, text } from '../http';
import type { IUser } from '../models/User.model';
import User from '../models/User.model';

const session = (user: IUser) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  token: jwt.sign({ id: user._id.toString() }, jwtSecret(), { expiresIn: '7d' }),
});

export const register = handle(async (req, res) => {
  const user = await User.create({
    username: text(req.body, 'username'),
    email: text(req.body, 'email'),
    password: text(req.body, 'password'),
  });
  res.status(201).json({ success: true, data: session(user) });
});

export const login = handle(async (req, res) => {
  const email = text(req.body, 'email').trim().toLowerCase();
  const password = text(req.body, 'password');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new HttpError(401, 'Invalid credentials');
  }
  res.json({ success: true, data: session(user) });
});

export const getMe = handle(async (req, res) => {
  res.json({ success: true, data: req.user });
});
