import { TextFormatter } from '../src/output/text-formatter';
import { DayPlanItem, FormattingIssue, ShoppingItem } from '../src/types';

describe('TextFormatter', () => {
  it('should format day plan as readable output', () => {
    const dayPlan: DayPlanItem[] = [
      {
        task: {
          id: 'task1',
          name: 'Taxes 2024',
          description: 'URGENT',
          dueDate: new Date('2026-05-29'),
          list: 'Active Assignments',
          url: 'https://trello.com/c/abc',
          urgencyKeywords: ['URGENT'],
        },
        priority: 'high',
        reason: 'Priority: high (URGENT)',
        suggestedTime: 'Morning (ASAP)',
      },
    ];

    const formatter = new TextFormatter();
    const output = formatter.formatDayPlan(dayPlan);
    expect(output).toContain('Taxes 2024');
    expect(output).toContain('Morning (ASAP)');
    expect(output).toContain('high');
  });

  it('should format formatting issues as readable list', () => {
    const issues: FormattingIssue[] = [
      {
        cardId: 'card1',
        cardName: 'Some task',
        type: 'missing-due-date',
        priority: 'high',
        suggestion: 'Add a due date',
      },
    ];

    const formatter = new TextFormatter();
    const output = formatter.formatIssues(issues);
    expect(output).toContain('missing-due-date');
    expect(output).toContain('Some task');
    expect(output).toContain('Add a due date');
  });

  it('should format shopping list with location info', () => {
    const items: ShoppingItem[] = [
      {
        cardId: 'card1',
        cardName: 'Buy tires',
        location: 'hardware store',
        matchType: 'inferred',
        formattingIssues: [],
      },
    ];

    const formatter = new TextFormatter();
    const output = formatter.formatShoppingList(items);
    expect(output).toContain('Buy tires');
    expect(output).toContain('hardware store');
  });
});
