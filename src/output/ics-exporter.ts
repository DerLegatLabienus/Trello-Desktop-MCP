import type { Task } from '../types';
import { generateUUID, escapeICSText } from '../utils';

export class ICSExporter {
  private tasks: Task[];

  constructor(tasks: Task[]) {
    this.tasks = tasks;
  }

  exportToString(): string {
    const lines: string[] = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Trello Task Agent//EN',
      `CALSCALE:GREGORIAN`,
      `METHOD:PUBLISH`,
      `X-WR-CALNAME:Trello Tasks`,
      `X-WR-TIMEZONE:UTC`,
    ];

    // Add events for tasks with due dates
    for (const task of this.tasks) {
      if (task.dueDate) {
        lines.push(this.generateEvent(task));
      }
    }

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  private generateEvent(task: Task): string {
    const uid = `${task.id}-${generateUUID()}@trello-task-agent`;
    const dtstart = this.formatDate(task.dueDate!);
    const dtstamp = this.formatDate(new Date());
    const summary = escapeICSText(task.name);
    const description = escapeICSText(
      task.description.substring(0, 100)
    );
    const url = escapeICSText(task.url);

    return [
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${dtstart}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      `URL:${url}`,
      `CREATED:${dtstamp}`,
      `LAST-MODIFIED:${dtstamp}`,
      'END:VEVENT',
    ].join('\r\n');
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  }

  async exportToFile(filePath: string): Promise<void> {
    const fs = await import('fs').then(m => m.promises);
    const content = this.exportToString();
    await fs.writeFile(filePath, content, 'utf8');
  }
}
