import * as crypto from 'crypto';

export function generatePassword(): string {
  const length = Math.floor(Math.random() * (12 - 8 + 1)) + 8;

  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  const bytes = crypto.randomBytes(length);

  let password = '';

  for (let i = 0; i < length; i++) {
    password += chars[bytes[i] % chars.length];
  }

  return password;
}