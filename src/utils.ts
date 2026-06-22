export function sha256Mock(message: string): string {
  let hash1 = 5381;
  let hash2 = 89;
  for (let i = 0; i < message.length; i++) {
    hash1 = ((hash1 << 5) + hash1) + message.charCodeAt(i);
    hash2 = ((hash2 << 4) + hash2) ^ message.charCodeAt(i);
  }
  const part1 = Math.abs(hash1).toString(16).padStart(8, '0');
  const part2 = Math.abs(hash2).toString(16).padStart(8, '0');
  const part3 = Math.abs(hash1 ^ hash2).toString(16).padStart(8, '0');
  const part4 = Math.abs(hash1 * 31 + hash2).toString(16).padStart(8, '0');
  return (part1 + part2 + part3 + part4).repeat(2).substring(0, 64);
}
