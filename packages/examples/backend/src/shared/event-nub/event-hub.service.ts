import { EventHubProducerClient } from '@azure/event-hubs';
import { TruckTelemetry } from '@fleet-sight/shared/model';
import { inject, injectable } from 'inversify';
import { EVENT_HUB_CLIENT } from './event-hub-model';

@injectable()
export class EventHubService {
  constructor(@inject(EVENT_HUB_CLIENT) private readonly eventHubClient: EventHubProducerClient) {}

  async sendMessage(message: TruckTelemetry): Promise<void> {
    const batch = await this.eventHubClient.createBatch();
    batch.tryAdd({ body: message, properties: { type: 'TruckTelemetry' } });
    batch.tryAdd({ body: message, properties: { type: 'TruckTelemetry' } });
    batch.tryAdd({ body: message, properties: { type: 'TruckTelemetry' } });
    await this.eventHubClient.sendBatch(batch);
  }
}
