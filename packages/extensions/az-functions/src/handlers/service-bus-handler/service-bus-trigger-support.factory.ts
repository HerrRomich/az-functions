import { TriggerMetadata } from '@azure/functions';
import { injectable } from 'inversify';
import { MessageTriggerSupportFactory } from 'shared/message-handler';
import { ServiceBusHandlerDataArgMetadata } from './decorators/index';
import { ServiceBusMessageDataSchema, ServiceBusTriggerDefinitionError } from './service-bus-handler.model';
import {
  TriggerMetadataMany,
  triggerMetadataManySchema,
  TriggerMetadataOne,
  triggerMetadataOneSchema,
} from './service-bus-trigger.model';

@injectable()
export class ServiceBusTriggerSupportFactory extends MessageTriggerSupportFactory<
  ServiceBusHandlerDataArgMetadata,
  TriggerMetadataOne,
  TriggerMetadataMany
> {
  protected createDefinitionError(message: string, details: Record<string, unknown>): ServiceBusTriggerDefinitionError {
    return new ServiceBusTriggerDefinitionError(message, { details });
  }

  protected parseTriggerMetadataOne(triggerMetadata: TriggerMetadata): TriggerMetadataOne {
    return triggerMetadataOneSchema.parse(triggerMetadata);
  }

  protected parseTriggerMetadataMany(triggerMetadata: TriggerMetadata): TriggerMetadataMany {
    return triggerMetadataManySchema.parse(triggerMetadata);
  }

  protected splitTriggerMetadata(triggerMetadata: TriggerMetadataMany, index: number): TriggerMetadataOne {
    return {
      messageId: triggerMetadata.messageIdArray[index]!,
      deliveryCount: triggerMetadata.deliveryCountArray[index]!,
      sessionId: triggerMetadata.sessionIdArray[index],
      correlationId: triggerMetadata.correlationIdArray[index],
      contentType: triggerMetadata.contentTypeArray[index],
      enqueuedTimeUtc: triggerMetadata.enqueuedTimeUtcArray[index]!,
      expiresAtUtc: triggerMetadata.expiresAtUtcArray[index]!,
      partitionKey: triggerMetadata.partitionKeyArray[index],
      sequenceNumber: triggerMetadata.sequenceNumberArray[index]!,
      applicationProperties: triggerMetadata.applicationPropertiesArray[index]!,
    };
  }

  protected buildExtendedMessage(payload: unknown, triggerMetadata: TriggerMetadataOne): Record<string, unknown> {
    return {
      payload,
      properties: triggerMetadata.applicationProperties ?? {},
      systemProperties: triggerMetadata,
      messageData: {
        messageId: triggerMetadata.messageId,
        deliveryCount: triggerMetadata.deliveryCount,
        enqueuedTimeUtc: triggerMetadata.enqueuedTimeUtc,
        expiresAtUtc: triggerMetadata.expiresAtUtc,
        partitionKey: triggerMetadata.partitionKey,
        sequenceNumber: triggerMetadata.sequenceNumber,
      },
    };
  }

  protected override provideAdditionalSchemaShape(
    argMetadata: ServiceBusHandlerDataArgMetadata,
  ): Record<string, ServiceBusMessageDataSchema> {
    return argMetadata.isMessageData ? { messageData: ServiceBusMessageDataSchema } : {};
  }
}
