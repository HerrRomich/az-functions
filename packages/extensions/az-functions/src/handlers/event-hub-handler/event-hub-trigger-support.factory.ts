import { TriggerMetadata } from '@azure/functions';
import { injectable } from 'inversify';
import { MessageTriggerSupportFactory } from 'shared/message-handler';
import { EventHubHandlerDataArgMetadata } from './decorators/index';
import { EventHubMessageDataSchema, EventHubTriggerDefinitionError } from './event-hub-handler.model';
import {
  TriggerMetadataMany,
  triggerMetadataManySchema,
  TriggerMetadataOne,
  triggerMetadataOneSchema,
} from './event-hub-trigger.model';

@injectable()
export class EventHubTriggerSupportFactory extends MessageTriggerSupportFactory<
  EventHubHandlerDataArgMetadata,
  TriggerMetadataOne,
  TriggerMetadataMany
> {
  protected createDefinitionError(message: string, details: Record<string, unknown>): EventHubTriggerDefinitionError {
    return new EventHubTriggerDefinitionError(message, { details });
  }

  protected parseTriggerMetadataOne(triggerMetadata: TriggerMetadata): TriggerMetadataOne {
    return triggerMetadataOneSchema.parse(triggerMetadata);
  }

  protected parseTriggerMetadataMany(triggerMetadata: TriggerMetadata): TriggerMetadataMany {
    return triggerMetadataManySchema.parse(triggerMetadata);
  }

  protected splitTriggerMetadata(triggerMetadata: TriggerMetadataMany, index: number): TriggerMetadataOne {
    return {
      enqueuedTimeUtc: triggerMetadata.enqueuedTimeUtcArray[index]!,
      offset: triggerMetadata.offsetArray[index]!,
      partitionKey: triggerMetadata.partitionKeyArray[index],
      sequenceNumber: triggerMetadata.sequenceNumberArray[index]!,
      partitionContext: triggerMetadata.partitionContext,
      properties: triggerMetadata.propertiesArray[index]!,
      systemProperties: triggerMetadata.systemPropertiesArray[index]!,
    };
  }

  protected buildExtendedMessage(payload: unknown, triggerMetadata: TriggerMetadataOne): Record<string, unknown> {
    const messageData = {
      partitionContext: triggerMetadata.partitionContext,
      enqueuedTimeUtc: triggerMetadata.enqueuedTimeUtc,
      offset: triggerMetadata.offset,
      partitionKey: triggerMetadata.partitionKey,
      sequenceNumber: triggerMetadata.sequenceNumber,
    };
    return {
      payload,
      properties: triggerMetadata.properties,
      systemProperties: triggerMetadata.systemProperties,
      messageData,
      eventData: messageData,
    };
  }

  protected override provideAdditionalSchemaShape(
    argMetadata: EventHubHandlerDataArgMetadata,
  ): Record<string, EventHubMessageDataSchema> {
    return argMetadata.isMessageData
      ? { messageData: EventHubMessageDataSchema, eventData: EventHubMessageDataSchema }
      : {};
  }
}
