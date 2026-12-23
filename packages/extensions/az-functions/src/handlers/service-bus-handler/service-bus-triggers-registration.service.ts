import { inject, injectable } from 'inversify';
import { LOGGER_FACTORY, LoggerFactory } from 'logger';
import {
  MessageRegisterCallback,
  MessageTriggerRegistration,
  MessageTriggersRegistrationService,
} from 'shared/message-handler';
import { ServiceBusHandlerClassMetadata, ServiceBusTriggerMetadata } from './decorators/index';
import { ServiceBusHandlerMetadataReader } from './service-bus-handler-metadata.reader';

export type ServiceBusTriggerRegistration = MessageTriggerRegistration<
  ServiceBusHandlerClassMetadata,
  ServiceBusTriggerMetadata
>;

export type RegisterCallback = MessageRegisterCallback<ServiceBusTriggerRegistration>;

@injectable()
export class ServiceBusTriggersRegistrationService extends MessageTriggersRegistrationService<
  ServiceBusHandlerClassMetadata,
  ServiceBusTriggerMetadata
> {
  protected readonly label = 'service bus';

  constructor(@inject(LOGGER_FACTORY) loggerFactory: LoggerFactory, metadataReader: ServiceBusHandlerMetadataReader) {
    super(loggerFactory(), metadataReader);
  }
}
