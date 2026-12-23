import { TriggerMetadata } from '@azure/functions';
import { injectable } from 'inversify';
import { MessageTriggerSupportFactory } from 'shared/message-handler';
import { ServiceBusHandlerDataArgMetadata } from './decorators/index';
import { ServiceBusMessageDataSchema, ServiceBusTriggerDefinitionError } from './service-bus-handler.model';
import {
  SYSTEM_PROPERTY_KEYS,
  TriggerMetadataMany,
  triggerMetadataManySchema,
  TriggerMetadataOne,
  triggerMetadataOneSchema,
} from './service-bus-trigger.model';

function pickSystemProperties(triggerMetadata: TriggerMetadataOne): Record<string, unknown> {
  return Object.fromEntries(
    SYSTEM_PROPERTY_KEYS.filter(key => triggerMetadata[key] !== undefined).map(key => [key, triggerMetadata[key]]),
  );
}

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
      ...Object.fromEntries(SYSTEM_PROPERTY_KEYS.map(key => [key, triggerMetadata[`${key}Array`]?.[index]])),
      userProperties: triggerMetadata.userPropertiesArray?.[index],
    };
  }

  protected buildExtendedMessage(payload: unknown, triggerMetadata: TriggerMetadataOne): Record<string, unknown> {
    return {
      payload,
      properties: triggerMetadata.userProperties ?? {},
      systemProperties: pickSystemProperties(triggerMetadata),
      messageData: {
        messageId: triggerMetadata.messageId,
        deliveryCount: triggerMetadata.deliveryCount,
        enqueuedTimeUtc: triggerMetadata.enqueuedTimeUtc,
      },
    };
  }

  protected override provideAdditionalSchemaShape(
    argMetadata: ServiceBusHandlerDataArgMetadata,
  ): Record<string, typeof ServiceBusMessageDataSchema> {
    return argMetadata.isMessageData ? { messageData: ServiceBusMessageDataSchema } : {};
  }
}
