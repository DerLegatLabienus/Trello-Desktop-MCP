import { Task, DayPlanItem } from '../types';
import { daysUntilDue, isOverdue } from '../utils';

export class DayPlanner {
  private tasks: Task[];

  constructor(tasks: Task[]) {
    this.tasks = tasks;
  }

  planDay(): DayPlanItem[] {
    const taskItems = this.tasks.map(task => {
      const priority = this.calculatePriority(task);
      const reason = this.generateReason(task, priority);

      return {
        task,
        priority,
        reason,
        suggestedTime: this.suggestTimeBlock(task, priority),
      };
    });

    // Sort by priority (high → medium → low), then by due date
    return taskItems.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];

      if (priorityDiff !== 0) return priorityDiff;

      // Within same priority, sort by due date
      if (a.task.dueDate && b.task.dueDate) {
        return a.task.dueDate.getTime() - b.task.dueDate.getTime();
      }

      // Tasks without due dates come last
      if (a.task.dueDate) return -1;
      if (b.task.dueDate) return 1;
      return 0;
    });
  }

  private calculatePriority(
    task: Task
  ): 'high' | 'medium' | 'low' {
    if (!task.dueDate) {
      return 'low';
    }

    if (task.urgencyKeywords.length > 0) {
      return 'high';
    }

    const daysLeft = daysUntilDue(task.dueDate);
    if (isOverdue(task.dueDate)) {
      return 'high';
    } else if (daysLeft <= 3) {
      return 'high';
    } else if (daysLeft <= 7) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  private generateReason(task: Task, priority: 'high' | 'medium' | 'low'): string {
    const reasons: string[] = [];

    if (task.urgencyKeywords.length > 0) {
      reasons.push(`marked with urgency (${task.urgencyKeywords.join(', ')})`);
    }

    if (task.dueDate) {
      const daysLeft = daysUntilDue(task.dueDate);
      if (isOverdue(task.dueDate)) {
        reasons.push('overdue');
      } else {
        reasons.push(`due in ${daysLeft} days`);
      }
    } else {
      reasons.push('no due date set');
    }

    return `Priority: ${priority} (${reasons.join(', ')})`;
  }

  private suggestTimeBlock(
    task: Task,
    priority: 'high' | 'medium' | 'low'
  ): string {
    if (priority === 'high') {
      return 'Morning (ASAP)';
    } else if (priority === 'medium') {
      return 'Afternoon';
    } else {
      return 'Evening/Flexible';
    }
  }
}
