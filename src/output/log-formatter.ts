import { EventLogEntry } from '../types';

export class LogFormatter {
  formatLogEntry(entry: EventLogEntry): string {
    const timestamp = entry.timestamp.toISOString();
    const cardInfo =
      entry.cardIds && entry.cardIds.length > 0
        ? ` (cards: ${entry.cardIds.join(', ')})`
        : '';
    return `[${timestamp}] ${entry.action.toUpperCase()}: ${entry.details}${cardInfo}`;
  }

  formatLogEntries(entries: EventLogEntry[]): string {
    return entries.map(e => this.formatLogEntry(e)).join('\n');
  }

  createLogEntry(
    action: 'created' | 'modified' | 'exported' | 'audited',
    details: string,
    cardIds?: string[]
  ): EventLogEntry {
    return {
      timestamp: new Date(),
      action,
      details,
      cardIds,
    };
  }
}
