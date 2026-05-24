// src/utils.ts

export const URGENCY_KEYWORDS = ['ASAP', 'URGENT', 'DEADLINE', 'CRITICAL'];

export function hasUrgencyKeyword(text: string): boolean {
  const lower = text.toLowerCase();
  return URGENCY_KEYWORDS.some(kw => lower.includes(kw.toLowerCase()));
}

export function extractUrgencyKeywords(text: string): string[] {
  return URGENCY_KEYWORDS.filter(kw => text.toUpperCase().includes(kw));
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
    const date = new Date(trelloDate);
    // Validate that the date was parsed successfully
    if (isNaN(date.getTime())) {
      return null;
    }
    return date;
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
  // Detects if text mixes Hebrew and English characters
  // Useful for identifying cards that should use consistent language
  const hasHebrew = /[֐-׿]/.test(text);
  const hasEnglish = /[a-zA-Z]/.test(text);
  return hasHebrew && hasEnglish;
}
