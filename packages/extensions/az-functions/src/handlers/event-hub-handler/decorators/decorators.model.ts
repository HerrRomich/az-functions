import { EventHubFunctionOptions, EventHubTriggerOptions } from '@azure/functions';
import {
  CommonArgMetadata,
  MessageArgConfig,
  MessageArgSchemasMetadata,
  MessageDataArgMetadata,
  MessageRawDataArgMetadata,
  MessagingTriggerArgsMetadata,
  TriggerHandlerClassMetadata,
} from 'shared';

/**
 * Configuration for an Event Hub handler.
 * - `connection`: The name of the app setting that contains the Event Hub connection string.
 * - `eventHubName`: The name of the Event Hub to listen to.
 */
export interface EventHubHandlerConfig {
  connection: string;
  eventHubName: string;
}

export const EVENT_HUB_HANDLER_TYPE = 'event-hub-handler';

export interface EventHubHandlerMetadata extends TriggerHandlerClassMetadata, EventHubHandlerConfig {
  type: typeof EVENT_HUB_HANDLER_TYPE;
}

export type EventHubHandlerCardinality = NonNullable<EventHubTriggerOptions['cardinality']>;
export type EventHubHandlerRetryOptions = NonNullable<EventHubFunctionOptions['retry']>;

/**
 * Configuration for an Event Hub handler.
 * - `triggerId`: A unique identifier for the trigger.
 * - `consumerGroup`: (Optional) The consumer group to use. Defaults to `$Default`.
 * - `cardinality`: (Optional) The cardinality of the Messages, either 'one' or 'many'. Defaults to 'many'.
 * - `retry`: (Optional) The retry options for the trigger.
 * - `extraInputs`: (Optional) Additional inputs for the function.
 * - `extraOutputs`: (Optional) Additional outputs for the function.
 */
export type OnEventHubTriggerConfig = {
  triggerId?: string;
  consumerGroup?: string;
  cardinality?: EventHubHandlerCardinality;
  retry?: EventHubHandlerRetryOptions;
} & Pick<EventHubFunctionOptions, 'extraInputs' | 'extraOutputs'>;

/**
 * Configuration for an Event Hub trigger message argument.
 * - `withPayload`: (Optional) A Zod schema for the payload of the message. If not provided, the payload will be of type `unknown`.
 * - `withSystemProperties`: (Optional) A Zod schema for the system properties of the message. If not provided, the system properties won't be included in the message argument.
 * - `withProperties`: (Optional) A Zod schema for the custom properties of the message. If not provided, the properties won't be included in the message argument.
 * - `withMessageData`: (Optional) If true, includes Event Hub message metadata in the message argument.
 */
export interface EventHubTriggerMessageArgConfig extends MessageArgConfig {
  withMessageData?: true;
  /** @deprecated Use `withMessageData`. */
  withEventData?: true;
}

export interface EventHubHandlerMessageArgMetadata extends MessageArgSchemasMetadata {
  isMessageData?: true;
}

export interface EventHubHandlerDataArgMetadata extends MessageDataArgMetadata, EventHubHandlerMessageArgMetadata {}

export type EventHubHandlerRawDataArgMetadata = MessageRawDataArgMetadata;

export type EventHubHandlerArgMetadata =
  | CommonArgMetadata
  | EventHubHandlerRawDataArgMetadata
  | EventHubHandlerDataArgMetadata;

export type OnEventHubTriggerArgsMetadata = MessagingTriggerArgsMetadata<EventHubHandlerArgMetadata>;

export type EventHubTriggerMetadata = { type: typeof EVENT_HUB_HANDLER_TYPE } & OnEventHubTriggerConfig &
  OnEventHubTriggerArgsMetadata;
