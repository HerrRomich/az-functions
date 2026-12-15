import { ServiceBusClient } from '@azure/service-bus';
import { inject, injectable } from 'inversify';
import { TruckTelemetry } from '../model/index';
import { SERVICE_BUS_CLIENT, SERVICE_BUS_QUEUE_NAME, SERVICE_BUS_TOPIC_NAME } from './service-bus.model';

@injectable()
export class ServiceBusService {
  constructor(@inject(SERVICE_BUS_CLIENT) private readonly serviceBusClient: ServiceBusClient) {}

  async sendQueueMessage(message: TruckTelemetry): Promise<void> {
    const sender = this.serviceBusClient.createSender(SERVICE_BUS_QUEUE_NAME);
    const batch = await sender.createMessageBatch();
    batch.tryAddMessage({ body: message, applicationProperties: { type: 'TruckTelemetry' } });
    batch.tryAddMessage({ body: message, applicationProperties: { type: 'TruckTelemetry' } });
    batch.tryAddMessage({ body: message, applicationProperties: { type: 'TruckTelemetry' } });
    await sender.sendMessages(batch);
  }

  async sendTopicMessage(message: TruckTelemetry): Promise<void> {
    const sender = this.serviceBusClient.createSender(SERVICE_BUS_TOPIC_NAME);
    const batch = await sender.createMessageBatch();
    batch.tryAddMessage({ body: message, applicationProperties: { type: 'TruckTelemetry' } });
    batch.tryAddMessage({ body: message, applicationProperties: { type: 'TruckTelemetry' } });
    batch.tryAddMessage({ body: message, applicationProperties: { type: 'TruckTelemetry' } });
    await sender.sendMessages(batch);
  }
}
