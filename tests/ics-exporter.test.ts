import { ICSExporter } from '../src/output/ics-exporter';
import type { Task } from '../src/types';

describe('ICSExporter', () => {
  const mockTasks: Task[] = [
    {
      id: 'task1',
      name: 'Taxes 2024',
      description: 'Annual tax filing',
      dueDate: new Date('2026-05-29'),
      list: 'list1',
      url: 'https://trello.com/c/abc',
      urgencyKeywords: ['URGENT'],
    },
    {
      id: 'task2',
      name: 'Skipper course',
      description: 'Complete the course by end of month',
      dueDate: null,
      list: 'list1',
      url: 'https://trello.com/c/def',
      urgencyKeywords: [],
    },
  ];

  it('should generate valid ICS format', () => {
    const exporter = new ICSExporter(mockTasks);
    const ics = exporter.exportToString();
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('END:VEVENT');
  });

  it('should include only tasks with due dates', () => {
    const exporter = new ICSExporter(mockTasks);
    const ics = exporter.exportToString();
    expect(ics).toContain('Taxes 2024');
    expect(ics).not.toContain('Skipper course');
  });

  it('should format dates in ISO 8601 format', () => {
    const exporter = new ICSExporter(mockTasks);
    const ics = exporter.exportToString();
    // May 29, 2026 should be 20260529
    expect(ics).toMatch(/DTSTART.*20260529/);
  });

  it('should escape special characters in ICS', () => {
    const tasksWithSpecialChars: Task[] = [
      {
        id: 'task1',
        name: 'Buy; items, and stuff',
        description: 'Test\\escaping',
        dueDate: new Date('2026-05-29'),
        list: 'list1',
        url: 'https://trello.com/c/abc',
        urgencyKeywords: [],
      },
    ];
    const exporter = new ICSExporter(tasksWithSpecialChars);
    const ics = exporter.exportToString();
    expect(ics).toContain('Buy\\; items\\, and stuff');
  });

  it('should generate unique UIDs for each event', () => {
    const exporter = new ICSExporter(mockTasks);
    const ics = exporter.exportToString();
    const uidMatches = ics.match(/UID:[^\n]+/g);
    const uids = uidMatches?.map(u => u.split(':')[1]) || [];
    const uniqueUids = new Set(uids);
    expect(uniqueUids.size).toBe(uids.length);
  });
});
