import type { TrelloCard, FormattingIssue } from '../types';
import { isMixedLanguage, hasUrgencyKeyword } from '../utils';

export class FormattingAuditor {
  private cards: TrelloCard[];

  constructor(cards: TrelloCard[]) {
    this.cards = cards;
  }

  audit(): FormattingIssue[] {
    const issues: FormattingIssue[] = [];

    for (const card of this.cards) {
      this.checkTitleClarity(card, issues);
      this.checkDescriptionLength(card, issues);
      this.checkDueDate(card, issues);
      this.checkLanguageMix(card, issues);
    }

    this.checkForDuplicates(issues);

    return issues.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  private checkTitleClarity(card: TrelloCard, issues: FormattingIssue[]): void {
    const name = card.name.trim();

    // Title too short or vague
    if (name.length < 5 || /^[\d.]+$/.test(name.split(' ')[0])) {
      issues.push({
        cardId: card.id,
        cardName: card.name,
        type: 'unclear-title',
        priority: 'medium',
        suggestion: `Rename to be more specific. Current: "${name}"`,
      });
    }
  }

  private checkDescriptionLength(card: TrelloCard, issues: FormattingIssue[]): void {
    if (card.description && card.description.length > 200) {
      issues.push({
        cardId: card.id,
        cardName: card.name,
        type: 'long-description',
        priority: 'medium',
        suggestion: `Description is ${card.description.length} chars. Consider breaking into subtasks or checklist.`,
      });
    }
  }

  private checkDueDate(card: TrelloCard, issues: FormattingIssue[]): void {
    // Check if card is in "Active Assignments" or has urgency keywords
    const isActiveAssignment = card.listId.includes('Active') || card.name.includes('Active');
    const hasUrgency = hasUrgencyKeyword(`${card.name} ${card.description}`);

    if ((isActiveAssignment || hasUrgency) && !card.due) {
      issues.push({
        cardId: card.id,
        cardName: card.name,
        type: 'missing-due-date',
        priority: 'high',
        suggestion: `Add a due date for tracking and planning.`,
      });
    }
  }

  private checkLanguageMix(card: TrelloCard, issues: FormattingIssue[]): void {
    if (isMixedLanguage(card.name)) {
      issues.push({
        cardId: card.id,
        cardName: card.name,
        type: 'language-mix',
        priority: 'low',
        suggestion: `Consider using consistent language (either Hebrew or English, not both).`,
      });
    }
  }

  private checkForDuplicates(issues: FormattingIssue[]): void {
    const nameGroups: Map<string, TrelloCard[]> = new Map();

    for (const card of this.cards) {
      const normalizedName = card.name.toLowerCase().replace(/\s+/g, ' ').trim();
      if (!nameGroups.has(normalizedName)) {
        nameGroups.set(normalizedName, []);
      }
      nameGroups.get(normalizedName)!.push(card);
    }

    for (const [_, cards] of nameGroups) {
      if (cards.length > 1) {
        for (const card of cards) {
          issues.push({
            cardId: card.id,
            cardName: card.name,
            type: 'duplicate',
            priority: 'medium',
            suggestion: `Possible duplicate: "${card.name}" appears ${cards.length} times. Review and consolidate if needed.`,
          });
        }
      }
    }
  }
}
