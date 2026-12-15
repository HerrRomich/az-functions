import { injectable } from 'inversify';
import { TriggerHandlerClass, TriggerHandlerMetadataReader } from 'shared';
import {
  SERVICE_BUS_HANDLER_TYPE,
  SERVICE_BUS_QUEUE_HANDLER_TYPE,
  SERVICE_BUS_TOPIC_HANDLER_TYPE,
  ServiceBusHandlerClassMetadata,
  ServiceBusTriggerMetadata,
} from './decorators/index';

@injectable()
export class ServiceBusHandlerMetadataReader {
  constructor(private readonly metadataReader: TriggerHandlerMetadataReader) {}

  getHandlerClassMetadata(azureFunction: TriggerHandlerClass): ServiceBusHandlerClassMetadata {
    return this.metadataReader.getTypedHandlerClassMetadata<ServiceBusHandlerClassMetadata>(azureFunction, [
      SERVICE_BUS_QUEUE_HANDLER_TYPE,
      SERVICE_BUS_TOPIC_HANDLER_TYPE,
    ]);
  }

  getTriggerMetadata(azureFunction: TriggerHandlerClass, operation: string): ServiceBusTriggerMetadata {
    return this.metadataReader.getTypedTriggerMetadata<ServiceBusTriggerMetadata>(
      azureFunction,
      operation,
      SERVICE_BUS_HANDLER_TYPE,
    );
  }
}
