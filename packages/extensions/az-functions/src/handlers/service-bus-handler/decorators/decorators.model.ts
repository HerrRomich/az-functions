import {
  ServiceBusQueueFunctionOptions,
  ServiceBusQueueTriggerOptions,
  ServiceBusTopicTriggerOptions,
} from '@azure/functions';
import {
  MessageArgConfig,
  MessageArgSchemasMetadata,
  MessageDataArgMetadata,
  MessageRawDataArgMetadata,
  MessagingArgMetadata,
  MessagingTriggerArgsMetadata,
  TriggerHandlerClassMetadata,
} from 'shared';

/**
 * Configuration shared by all Service Bus triggers in a handler.
 * - `connection`: The name of the app setting that contains the Service Bus connection string.
 */
export type ServiceBusHandlerConfig = Pick<ServiceBusQueueTriggerOptions, 'connection'>;

export const SERVICE_BUS_HANDLER_TYPE = 'service-bus-handler';
export const SERVICE_BUS_QUEUE_TRIGGER_TYPE = 'service-bus-queue-trigger';
export const SERVICE_BUS_TOPIC_TRIGGER_TYPE = 'service-bus-topic-trigger';

export interface ServiceBusHandlerMetadata extends TriggerHandlerClassMetadata, ServiceBusHandlerConfig {
  type: typeof SERVICE_BUS_HANDLER_TYPE;
}

export type ServiceBusHandlerCardinality = NonNullable<ServiceBusQueueTriggerOptions['cardinality']>;

type ServiceBusTriggerCommonConfig = {
  triggerId?: string;
  cardinality?: ServiceBusHandlerCardinality;
} & Pick<ServiceBusQueueFunctionOptions, 'extraInputs' | 'extraOutputs'>;

/**
 * Configuration for a Service Bus queue trigger method.
 * - `queueName`: The name of the queue to listen to.
 * - `isSessionsEnabled`: (Optional) `true` if connecting to a session-aware queue. Defaults to `false`.
 * - `autoCompleteMessages`: (Optional) Whether messages are completed automatically after successful processing.
 * - `sdkBinding`: (Optional) Whether to use SDK binding for the message.
 * - `triggerId`: (Optional) A unique identifier for the trigger.
 * - `cardinality`: (Optional) The cardinality of the messages, either 'one' or 'many'. Defaults to 'one'.
 * - `extraInputs` and `extraOutputs`: (Optional) Additional function inputs and outputs.
 */
export type OnServiceBusQueueTriggerConfig = ServiceBusTriggerCommonConfig &
  Pick<ServiceBusQueueTriggerOptions, 'queueName' | 'isSessionsEnabled' | 'autoCompleteMessages' | 'sdkBinding'>;

/**
 * Configuration for a Service Bus topic subscription trigger method.
 * - `topicName`: The name of the topic to listen to.
 * - `subscriptionName`: The name of the subscription to listen to.
 * - `isSessionsEnabled`: (Optional) `true` if connecting to a session-aware subscription. Defaults to `false`.
 * - `triggerId`: (Optional) A unique identifier for the trigger.
 * - `cardinality`: (Optional) The cardinality of the messages, either 'one' or 'many'. Defaults to 'one'.
 * - `extraInputs` and `extraOutputs`: (Optional) Additional function inputs and outputs.
 */
export type OnServiceBusTopicTriggerConfig = ServiceBusTriggerCommonConfig &
  Pick<ServiceBusTopicTriggerOptions, 'topicName' | 'subscriptionName' | 'isSessionsEnabled'>;

/**
 * Configuration for a Service Bus trigger message argument.
 * - `withPayload`: (Optional) A Zod schema for the payload of the message. If not provided, the payload will be of type `unknown`.
 * - `withSystemProperties`: (Optional) A Zod schema for the system properties of the message. If not provided, they won't be included.
 * - `withProperties`: (Optional) A Zod schema for the application properties of the message. If not provided, they won't be included.
 * - `withMessageData`: (Optional) If true, includes the message data (`messageId`, `deliveryCount`, `enqueuedTimeUtc`, `sequenceNumber`, `expiresAtUtc`, `partitionKey?`) in the message argument.
 */
export interface ServiceBusTriggerMessageArgConfig extends MessageArgConfig {
  withMessageData?: true;
}

export interface ServiceBusHandlerMessageArgMetadata extends MessageArgSchemasMetadata {
  isMessageData?: true;
}
export interface ServiceBusHandlerDataArgMetadata extends MessageDataArgMetadata, ServiceBusHandlerMessageArgMetadata {}
export type ServiceBusHandlerRawDataArgMetadata = MessageRawDataArgMetadata;
export type ServiceBusHandlerArgMetadata = MessagingArgMetadata;
export type ServiceBusTriggerArgsMetadata = MessagingTriggerArgsMetadata<ServiceBusHandlerArgMetadata>;

export type ServiceBusQueueTriggerMetadata = {
  type: typeof SERVICE_BUS_QUEUE_TRIGGER_TYPE;
} & OnServiceBusQueueTriggerConfig &
  ServiceBusTriggerArgsMetadata;

export type ServiceBusTopicTriggerMetadata = {
  type: typeof SERVICE_BUS_TOPIC_TRIGGER_TYPE;
} & OnServiceBusTopicTriggerConfig &
  ServiceBusTriggerArgsMetadata;

export type ServiceBusTriggerMetadata = ServiceBusQueueTriggerMetadata | ServiceBusTopicTriggerMetadata;
