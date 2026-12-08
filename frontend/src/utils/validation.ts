export function validateRequired(value: string, fieldName: string): string | null {
  if (!value || !value.trim()) return `${fieldName} є обов'язковим`;
  return null;
}

export function validateMinLength(value: string, min: number, fieldName: string): string | null {
  if (value.trim().length < min) return `${fieldName} повинен містити мінімум ${min} символів`;
  return null;
}

export function validateFileSize(file: File | null, maxMB: number): string | null {
  if (!file) return null;
  if (file.size > maxMB * 1024 * 1024) return `Файл занадто великий (макс. ${maxMB} МБ)`;
  return null;
}
