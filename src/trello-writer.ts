import { EventLogEntry } from './types';

export class TrelloWriter {
  private trelloClient: any;

  constructor(trelloClient: any) {
    this.trelloClient = trelloClient;
  }

  async appendLogEntry(
    cardId: string,
    currentDescription: string,
    logEntry: EventLogEntry
  ): Promise<void> {
    const logLine = this.formatLogForCard(logEntry);
    const newDescription = currentDescription
      ? `${currentDescription}\n\n${logLine}`
      : logLine;

    await this.trelloClient.update_card({
      cardId,
      desc: newDescription,
    });
  }

  async createCard(
    listId: string,
    name: string,
    description: string,
    dueDate?: Date
  ): Promise<string> {
    const params: any = {
      idList: listId,
      name,
      desc: description,
    };

    if (dueDate) {
      params.due = dueDate.toISOString();
    }

    const response = await this.trelloClient.create_card(params);
    return response.id;
  }

  formatLogForCard(logEntry: EventLogEntry): string {
    const timestamp = logEntry.timestamp.toISOString().substring(0, 16);
    const cardInfo =
      logEntry.cardIds && logEntry.cardIds.length > 0
        ? ` (affected: ${logEntry.cardIds.join(', ')})`
        : '';
    return `[Agent ${timestamp}] ${logEntry.action.toUpperCase()}: ${logEntry.details}${cardInfo}`;
  }

  async updateCardWithLabels(cardId: string, labelIds: string[]): Promise<void> {
    await this.trelloClient.update_card({
      cardId,
      idLabels: labelIds,
    });
  }
}
