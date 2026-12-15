import { Container, inject, injectable } from 'inversify';
import { LOGGER_FACTORY, LoggerFactory } from 'logger';
import { PLATFORM_CONTAINER } from 'shared';
import { MessageAsyncArgsProvider, MessageHandlerFactory, MessageTriggerHandler } from 'shared/message-handler';
import { ServiceBusTriggerSupportFactory } from './service-bus-trigger-support.factory';
import { ServiceBusTriggerRegistration } from './service-bus-triggers-registration.service';

export type ServiceBusTriggerHandler = MessageTriggerHandler;

@injectable()
export class ServiceBusHandlerFactory extends MessageHandlerFactory<ServiceBusTriggerRegistration> {
  protected readonly label = 'Service Bus message';

  constructor(
    @inject(LOGGER_FACTORY) loggerFactory: LoggerFactory,
    @inject(PLATFORM_CONTAINER) platformContainer: Container,
    private readonly serviceBusTriggerService: ServiceBusTriggerSupportFactory,
  ) {
    super(loggerFactory(), platformContainer);
  }

  protected buildArgsProvider({ triggerMetadata }: ServiceBusTriggerRegistration): MessageAsyncArgsProvider {
    return this.serviceBusTriggerService.buildArgProviders(triggerMetadata.args, triggerMetadata.cardinality);
  }
}
