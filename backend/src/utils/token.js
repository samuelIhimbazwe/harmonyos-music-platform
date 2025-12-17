import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export const signAccessToken = (payload) => {
  return jwt.sign({ ...payload, type: 'access' }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
};

export const signResetToken = (payload) => {
  return jwt.sign({ ...payload, type: 'reset' }, config.jwtSecret, { expiresIn: config.resetExpiresIn });
};

export const verifyToken = (token, expectedType = 'access') => {
  const decoded = jwt.verify(token, config.jwtSecret);
  if (decoded.type !== expectedType) throw new Error('Invalid token type');
  return decoded;
};

