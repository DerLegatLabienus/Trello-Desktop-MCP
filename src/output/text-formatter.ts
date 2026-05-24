import { DayPlanItem, FormattingIssue, ShoppingItem } from '../types';
import { formatDate } from '../utils';

export class TextFormatter {
  formatDayPlan(plan: DayPlanItem[]): string {
    const lines = ['📅 Daily Plan'];
    lines.push('='.repeat(50));

    for (const item of plan) {
      const priority = item.priority.toUpperCase();
      const dueDate = item.task.dueDate ? formatDate(item.task.dueDate) : 'No due date';
      lines.push(`\n[${priority}] ${item.task.name}`);
      lines.push(`  Due: ${dueDate}`);
      lines.push(`  Time: ${item.suggestedTime || 'Flexible'}`);
      lines.push(`  Reason: ${item.reason}`);
      lines.push(`  Link: ${item.task.url}`);
    }

    return lines.join('\n');
  }

  formatIssues(issues: FormattingIssue[]): string {
    if (issues.length === 0) {
      return '✅ No formatting issues found!';
    }

    const lines = [`🔍 Formatting Issues (${issues.length} found)`];
    lines.push('='.repeat(50));

    const byPriority: Record<string, FormattingIssue[]> = { high: [], medium: [], low: [] };
    for (const issue of issues) {
      byPriority[issue.priority].push(issue);
    }

    for (const priority of ['high', 'medium', 'low']) {
      const items = byPriority[priority];
      if (items.length > 0) {
        lines.push(`\n[${priority.toUpperCase()}] Priority Issues (${items.length})`);
        for (const issue of items) {
          lines.push(`  • ${issue.cardName}`);
          lines.push(`    Issue: ${issue.type}`);
          lines.push(`    Suggestion: ${issue.suggestion}`);
        }
      }
    }

    return lines.join('\n');
  }

  formatShoppingList(items: ShoppingItem[]): string {
    if (items.length === 0) {
      return '🛒 No items found for this location.';
    }

    const lines = [`🛒 Shopping List (${items.length} items)`];
    lines.push('='.repeat(50));

    for (const item of items) {
      const matchInfo = item.matchType === 'direct' ? '✓' : '~';
      lines.push(`\n${matchInfo} ${item.cardName}`);
      lines.push(`  Location: ${item.location}`);
      if (item.formattingIssues.length > 0) {
        lines.push(`  ⚠️ Formatting issues: ${item.formattingIssues.length}`);
      }
    }

    return lines.join('\n');
  }
}
