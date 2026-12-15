import { inject, injectable } from 'inversify';
import { LOGGER_FACTORY, LoggerFactory } from 'logger';
import {
  MessageRegisterCallback,
  MessageTriggerRegistration,
  MessageTriggersRegistrationService,
} from 'shared/message-handler';
import { EventHubHandlerMetadata, EventHubTriggerMetadata } from './decorators/index';
import { EventHubHandlerMetadataReader } from './event-hub-handler-metadata.reader';

export type EventhubTriggerRegistration = MessageTriggerRegistration<EventHubHandlerMetadata, EventHubTriggerMetadata>;

export type RegisterCallback = MessageRegisterCallback<EventhubTriggerRegistration>;

@injectable()
export class EventHubTriggersRegistrationService extends MessageTriggersRegistrationService<
  EventHubHandlerMetadata,
  EventHubTriggerMetadata
> {
  protected readonly label = 'event hub';

  constructor(@inject(LOGGER_FACTORY) loggerFactory: LoggerFactory, metadataReader: EventHubHandlerMetadataReader) {
    super(loggerFactory(), metadataReader);
  }
}
