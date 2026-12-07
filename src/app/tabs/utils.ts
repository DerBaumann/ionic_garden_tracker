export function todo(msg?: string): never {
  const baseMsg = 'not yet implemented';
  throw new Error(msg !== undefined ? `${baseMsg}: ${msg}` : baseMsg);
}
