import { injectable } from 'inversify';
import { TriggerHandlerClass, TriggerHandlerMetadataReader } from 'shared';
import { EVENT_HUB_HANDLER_TYPE, EventHubHandlerMetadata, EventHubTriggerMetadata } from './decorators/index';

@injectable()
export class EventHubHandlerMetadataReader {
  constructor(private readonly metadataReader: TriggerHandlerMetadataReader) {}

  getHandlerClassMetadata(azureFunction: TriggerHandlerClass): EventHubHandlerMetadata {
    return this.metadataReader.getTypedHandlerClassMetadata<EventHubHandlerMetadata>(azureFunction, [
      EVENT_HUB_HANDLER_TYPE,
    ]);
  }

  getTriggerMetadata(azureFunction: TriggerHandlerClass, operation: string): EventHubTriggerMetadata {
    return this.metadataReader.getTypedTriggerMetadata<EventHubTriggerMetadata>(
      azureFunction,
      operation,
      EVENT_HUB_HANDLER_TYPE,
    );
  }
}
