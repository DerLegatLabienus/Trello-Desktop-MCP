// src/utils.ts

export function hasUrgencyKeyword(text: string): boolean {
  const keywords = ['asap', 'urgent', 'deadline', 'critical'];
  const lower = text.toLowerCase();
  return keywords.some(kw => lower.includes(kw));
}

export function extractUrgencyKeywords(text: string): string[] {
  const keywords = ['ASAP', 'URGENT', 'DEADLINE', 'CRITICAL'];
  return keywords.filter(kw => text.toUpperCase().includes(kw));
}

export function formatDate(date: Date | null): string {
  if (!date) return 'No due date';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function parseDueDate(trelloDate: string | null): Date | null {
  if (!trelloDate) return null;
  try {
    return new Date(trelloDate);
  } catch {
    return null;
  }
}

export function isOverdue(dueDate: Date): boolean {
  return dueDate < new Date();
}

export function daysUntilDue(dueDate: Date): number {
  const now = new Date();
  const diff = dueDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export function escapeICSText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n');
}

export function sanitizeCardName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function isMixedLanguage(text: string): boolean {
  const hasHebrew = /[֐-׿]/.test(text);
  const hasEnglish = /[a-zA-Z]/.test(text);
  return hasHebrew && hasEnglish;
}
