// The secret that signs the login tokens. A short secret could be guessed.
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Set JWT_SECRET in .env to a random value of at least 32 characters.");
  }
  return secret;
}
