import { EVENT_HUB_NAME } from '@fleet-sight/shared/event-nub';
import {
  EventHubHandler,
  EventHubMessage,
  EventHubMessageWrapper,
  LOGGER_FACTORY,
  LoggerFactory,
  OnEventHubTrigger,
} from '@herrromich/az-functions';
import { inject } from 'inversify';
import {
  TruckTelemetryApplicationProperties,
  TruckTelemetryApplicationPropertiesSchema,
  TruckTelemetryPayload,
  TruckTelemetryPayloadSchema,
} from './truck-telemetry.model';

@EventHubHandler({
  connection: 'EventHubConnection',
  eventHubName: EVENT_HUB_NAME,
})
export class TruckTelemetryEventHubHandler {
  private readonly logger;
  constructor(@inject(LOGGER_FACTORY) loggerFactory: LoggerFactory) {
    this.logger = loggerFactory();
  }

  @OnEventHubTrigger()
  async handleTruckTelemetryEventHub(
    @EventHubMessage({
      withPayload: TruckTelemetryPayloadSchema,
      withProperties: TruckTelemetryApplicationPropertiesSchema,
      withMessageData: true,
    })
    message: EventHubMessageWrapper<TruckTelemetryPayload, TruckTelemetryApplicationProperties, undefined, true>,
  ): Promise<void> {
    this.logger.info('Received message from Event Hub', {
      message: {
        body: message.payload,
        enqueuedTimeUtc: message.messageData.enqueuedTimeUtc,
      },
    });
  }
}
