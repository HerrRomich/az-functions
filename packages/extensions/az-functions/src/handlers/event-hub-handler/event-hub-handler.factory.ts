import { Container, inject, injectable } from 'inversify';
import { LOGGER_FACTORY, LoggerFactory } from 'logger';
import { PLATFORM_CONTAINER } from 'shared';
import { MessageAsyncArgsProvider, MessageHandlerFactory, MessageTriggerHandler } from 'shared/message-handler';
import { EventHubTriggerSupportFactory } from './event-hub-trigger-support.factory';
import { EventhubTriggerRegistration } from './event-hub-triggers-registration.service';

export type EventHubTriggerHandler = MessageTriggerHandler;

@injectable()
export class EventHubHandlerFactory extends MessageHandlerFactory<EventhubTriggerRegistration> {
  protected readonly label = 'Event Hub event';

  constructor(
    @inject(LOGGER_FACTORY) loggerFactory: LoggerFactory,
    @inject(PLATFORM_CONTAINER) platformContainer: Container,
    private readonly eventHubTriggerService: EventHubTriggerSupportFactory,
  ) {
    super(loggerFactory(), platformContainer);
  }

  protected buildArgsProvider({ triggerMetadata }: EventhubTriggerRegistration): MessageAsyncArgsProvider {
    return this.eventHubTriggerService.buildArgProviders(triggerMetadata.args, triggerMetadata.cardinality);
  }
}
