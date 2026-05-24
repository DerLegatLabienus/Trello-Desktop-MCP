// src/query-engine.ts

import { TrelloCard, QueryFilter, Task } from './types';
import {
  parseDueDate,
  extractUrgencyKeywords,
  sanitizeCardName,
} from './utils';

export class QueryEngine {
  private cards: TrelloCard[];

  constructor(cards: TrelloCard[]) {
    this.cards = cards;
  }

  query(filter: QueryFilter): TrelloCard[] {
    let results = this.cards;

    // Filter archived
    if (filter.archived === false) {
      results = results.filter(c => !c.closed);
    } else if (filter.archived === true) {
      results = results.filter(c => c.closed);
    }

    // Filter by list name
    if (filter.listName) {
      const pattern = new RegExp(filter.listName, 'i');
      // Note: listId is numeric, we'd need to fetch list names from Trello
      // For now, filter by card name as proxy
      results = results.filter(c => pattern.test(c.name));
    }

    // Filter by due date range
    if (filter.dueDateRange) {
      results = results.filter(c => {
        if (!c.due) return false;
        const dueDate = parseDueDate(c.due);
        return (
          dueDate &&
          dueDate >= filter.dueDateRange!.start &&
          dueDate <= filter.dueDateRange!.end
        );
      });
    }

    // Filter by card name pattern
    if (filter.cardNamePattern) {
      const pattern = new RegExp(filter.cardNamePattern, 'i');
      results = results.filter(c => pattern.test(c.name));
    }

    // Filter by labels
    if (filter.labelIds && filter.labelIds.length > 0) {
      results = results.filter(c =>
        c.labels.some(l => filter.labelIds!.includes(l.id))
      );
    }

    return results;
  }

  cardToTask(card: TrelloCard): Task {
    const dueDate = parseDueDate(card.due);
    const keywords = extractUrgencyKeywords(`${card.name} ${card.description}`);

    return {
      id: card.id,
      name: sanitizeCardName(card.name),
      description: card.description,
      dueDate,
      list: card.listId,
      url: card.url,
      urgencyKeywords: keywords,
    };
  }

  cardsToTasks(cards: TrelloCard[]): Task[] {
    return cards.map(c => this.cardToTask(c));
  }
}
