import { TrelloCard, QueryFilter, DayPlanItem, FormattingIssue, ShoppingItem } from './types';
import { QueryEngine } from './query-engine';
import { DayPlanner } from './analysis/day-planner';
import { FormattingAuditor } from './analysis/formatting-auditor';
import { LocationMatcher } from './analysis/location-matcher';
import { ICSExporter } from './output/ics-exporter';
import { TextFormatter } from './output/text-formatter';
import { LogFormatter } from './output/log-formatter';
import { TrelloWriter } from './trello-writer';

export class TrelloTaskAgent {
  private queryEngine: QueryEngine;
  private dayPlanner: DayPlanner;
  private auditor: FormattingAuditor;
  private locationMatcher: LocationMatcher;
  private icsExporter: ICSExporter;
  private textFormatter: TextFormatter;
  private logFormatter: LogFormatter;
  private trelloWriter: TrelloWriter;

  constructor(cards: TrelloCard[], trelloClient: any) {
    this.queryEngine = new QueryEngine(cards);
    const tasks = this.queryEngine.cardsToTasks(cards);
    this.dayPlanner = new DayPlanner(tasks);
    this.auditor = new FormattingAuditor(cards);
    this.locationMatcher = new LocationMatcher(cards);
    this.icsExporter = new ICSExporter(tasks);
    this.textFormatter = new TextFormatter();
    this.logFormatter = new LogFormatter();
    this.trelloWriter = new TrelloWriter(trelloClient);
  }

  /**
   * Plan the day based on tasks in a specific list
   */
  async planDay(listName: string): Promise<{
    plan: DayPlanItem[];
    textSummary: string;
  }> {
    const filter: QueryFilter = { listName, archived: false };
    const cards = this.queryEngine.query(filter);
    const tasks = this.queryEngine.cardsToTasks(cards);

    const planner = new DayPlanner(tasks);
    const plan = planner.planDay();

    const textSummary = this.textFormatter.formatDayPlan(plan);

    // Log the action
    const logEntry = this.logFormatter.createLogEntry(
      'audited',
      `Planned day with ${tasks.length} tasks`,
      tasks.map(t => t.id)
    );

    return { plan, textSummary };
  }

  /**
   * Find shopping items by location
   */
  async findShoppingByLocation(location: string): Promise<{
    items: ShoppingItem[];
    textSummary: string;
  }> {
    const items = this.locationMatcher.findByLocation(location);
    const textSummary = this.textFormatter.formatShoppingList(items);

    return { items, textSummary };
  }

  /**
   * Audit a list for formatting issues
   */
  async auditList(listId: string): Promise<{
    issues: FormattingIssue[];
    textSummary: string;
  }> {
    const issues = this.auditor.audit();
    const textSummary = this.textFormatter.formatIssues(issues);

    return { issues, textSummary };
  }

  /**
   * Export all tasks with due dates to ICS calendar format
   */
  async exportCalendar(): Promise<{
    icsContent: string;
    taskCount: number;
  }> {
    const icsContent = this.icsExporter.exportToString();
    // Count VEVENT entries
    const taskCount = (icsContent.match(/BEGIN:VEVENT/g) || []).length;

    return { icsContent, taskCount };
  }

  /**
   * Get suggested locations for shopping
   */
  getSuggestedLocations(): string[] {
    return this.locationMatcher.getSuggestedLocations();
  }
}
