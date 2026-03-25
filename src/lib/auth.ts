const PASSWORD = 'dinner123';

export function verifyPassword(input: string): boolean {
  return input === PASSWORD;
}

export function getPasswordHint(): string {
  return 'hint: dinner time!';
}
