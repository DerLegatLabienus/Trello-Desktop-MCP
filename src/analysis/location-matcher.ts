import type { TrelloCard, ShoppingItem, FormattingIssue } from '../types';
import { FormattingAuditor } from './formatting-auditor';

export class LocationMatcher {
  private cards: TrelloCard[];
  private auditor: FormattingAuditor;

  // Keyword mappings for common locations
  private locationKeywords: Map<string, string[]> = new Map([
    ['hardware store', ['צמיגים', 'tire', 'windshield', 'swiper', 'car', 'auto']],
    ['grocery', ['milk', 'bread', 'vegetables', 'grocery', 'food']],
    ['pharmacy', ['medicine', '药', 'aspirin', 'pharmacy']],
    ['clothing store', ['shoes', 'shirt', 'pants', 'dress', 'sandler', 'נעליים']],
    ['electronics', ['computer', 'phone', 'samsung', 'laptop', 'device']],
  ]);

  constructor(cards: TrelloCard[]) {
    this.cards = cards;
    this.auditor = new FormattingAuditor(cards);
  }

  findByLocation(location: string): ShoppingItem[] {
    const locationLower = location.toLowerCase();
    const results: ShoppingItem[] = [];

    // Find cards that mention this location or related keywords
    for (const card of this.cards) {
      if (card.closed) continue; // Skip archived cards

      const cardText = `${card.name} ${card.description}`.toLowerCase();
      let matchType: 'direct' | 'inferred' = 'inferred';
      let isMatch = false;

      // Direct match: location keyword in card
      if (cardText.includes(locationLower)) {
        isMatch = true;
        matchType = 'direct';
      }

      // Inferred match: look for related keywords
      if (!isMatch) {
        const keywordsForLocation = this.locationKeywords.get(locationLower) || [];
        if (keywordsForLocation.some(kw => cardText.includes(kw.toLowerCase()))) {
          isMatch = true;
          matchType = 'inferred';
        }
      }

      if (isMatch) {
        // Get formatting issues for this card
        const allIssues = this.auditor.audit();
        const cardIssues = allIssues.filter(i => i.cardId === card.id);

        results.push({
          cardId: card.id,
          cardName: card.name,
          location,
          matchType,
          formattingIssues: cardIssues,
        });
      }
    }

    return results;
  }

  getSuggestedLocations(): string[] {
    return Array.from(this.locationKeywords.keys());
  }
}
