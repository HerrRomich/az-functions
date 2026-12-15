import { ZodType } from 'zod';
import { ArgMetadata, ArgsMetadata, CommonArgMetadata } from '../decorators.model';

/**
 * Configuration for a messaging trigger message argument.
 * - `withPayload`: (Optional) A Zod schema for the payload of the message. If not provided, the payload will be of type `unknown`.
 * - `withSystemProperties`: (Optional) A Zod schema for the system properties of the message. If not provided, they won't be included.
 * - `withProperties`: (Optional) A Zod schema for the custom/application properties of the message. If not provided, they won't be included.
 */
export interface MessageArgConfig {
  withPayload?: ZodType<unknown>;
  withSystemProperties?: ZodType<unknown>;
  withProperties?: ZodType<unknown>;
}

export interface MessageArgSchemasMetadata {
  payloadSchema?: ZodType<unknown>;
  systemPropertiesSchema?: ZodType<unknown>;
  propertiesSchema?: ZodType<unknown>;
}

export interface MessageDataArgMetadata extends MessageArgSchemasMetadata, ArgMetadata {
  type: 'message' | 'messages';
}

export interface MessageRawDataArgMetadata extends ArgMetadata {
  type: 'rawMessage' | 'rawMessages';
}

export type MessagingArgMetadata = CommonArgMetadata | MessageRawDataArgMetadata | MessageDataArgMetadata;

export type MessagingTriggerArgsMetadata<T extends ArgMetadata = MessagingArgMetadata> = ArgsMetadata<T>;
