import {
  SERVICE_BUS_QUEUE_NAME,
  SERVICE_BUS_SUBSCRIPTION_NAME,
  SERVICE_BUS_TOPIC_NAME,
} from '@fleet-sight/shared/service-bus';
import type { LoggerFactory, ServiceBusMessageWrapper } from '@herrromich/az-functions';
import {
  LOGGER_FACTORY,
  OnServiceBusQueueTrigger,
  OnServiceBusTopicTrigger,
  ServiceBusHandler,
  ServiceBusMessages,
} from '@herrromich/az-functions';
import { inject } from 'inversify';
import {
  TruckTelemetryApplicationProperties,
  TruckTelemetryApplicationPropertiesSchema,
  TruckTelemetryPayload,
  TruckTelemetryPayloadSchema,
} from './truck-telemetry.model';

@ServiceBusHandler({
  connection: 'ServiceBusConnection',
})
export class TruckTelemetryServiceBusHandler {
  private readonly logger;
  constructor(@inject(LOGGER_FACTORY) loggerFactory: LoggerFactory) {
    this.logger = loggerFactory();
  }

  @OnServiceBusQueueTrigger({ cardinality: 'many', queueName: SERVICE_BUS_QUEUE_NAME })
  async handleTruckTelemetryQueue(
    @ServiceBusMessages({
      withPayload: TruckTelemetryPayloadSchema,
      withProperties: TruckTelemetryApplicationPropertiesSchema,
      withMessageData: true,
    })
    messages: ServiceBusMessageWrapper<TruckTelemetryPayload, TruckTelemetryApplicationProperties, undefined, true>[],
  ): Promise<void> {
    this.logger.info(`Received ${messages.length} messages from Service Bus`, {
      messages: messages.map(msg => ({
        body: msg.payload,
        applicationProperties: msg.properties,
        enqueuedTimeUtc: msg.messageData.enqueuedTimeUtc,
      })),
    });
  }
  @OnServiceBusTopicTrigger({
    cardinality: 'many',
    topicName: SERVICE_BUS_TOPIC_NAME,
    subscriptionName: SERVICE_BUS_SUBSCRIPTION_NAME,
  })
  async handleTruckTelemetryTopic(
    @ServiceBusMessages({
      withPayload: TruckTelemetryPayloadSchema,
      withMessageData: true,
    })
    messages: ServiceBusMessageWrapper<TruckTelemetryPayload, undefined, undefined, true>[],
  ): Promise<void> {
    this.logger.info(`Received ${messages.length} messages from Service Bus`, {
      messages: messages.map(msg => ({
        body: msg.payload,
        enqueuedTimeUtc: msg.messageData.enqueuedTimeUtc,
      })),
    });
  }
}
