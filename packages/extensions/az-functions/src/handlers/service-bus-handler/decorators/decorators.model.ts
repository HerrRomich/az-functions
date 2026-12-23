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
 * Configuration for a Service Bus queue handler.
 * - `connection`: The name of the app setting that contains the Service Bus connection string.
 * - `queueName`: The name of the queue to listen to.
 * - `isSessionsEnabled`: (Optional) `true` if connecting to a session-aware queue. Defaults to `false`.
 * - `autoCompleteMessages`: (Optional) Whether messages are completed automatically after successful processing.
 * - `sdkBinding`: (Optional) Whether to use SDK binding for the message.
 */
export type ServiceBusQueueHandlerConfig = Pick<
  ServiceBusQueueTriggerOptions,
  'connection' | 'queueName' | 'isSessionsEnabled' | 'autoCompleteMessages' | 'sdkBinding'
>;

/**
 * Configuration for a Service Bus topic subscription handler.
 * - `connection`: The name of the app setting that contains the Service Bus connection string.
 * - `topicName`: The name of the topic to listen to.
 * - `subscriptionName`: The name of the subscription to listen to.
 * - `isSessionsEnabled`: (Optional) `true` if connecting to a session-aware subscription. Defaults to `false`.
 */
export type ServiceBusTopicHandlerConfig = Pick<
  ServiceBusTopicTriggerOptions,
  'connection' | 'topicName' | 'subscriptionName' | 'isSessionsEnabled'
>;

export const SERVICE_BUS_QUEUE_HANDLER_TYPE = 'service-bus-queue-handler';
export const SERVICE_BUS_TOPIC_HANDLER_TYPE = 'service-bus-topic-handler';
export const SERVICE_BUS_HANDLER_TYPE = 'service-bus-handler';

export interface ServiceBusQueueHandlerMetadata extends TriggerHandlerClassMetadata, ServiceBusQueueHandlerConfig {
  type: typeof SERVICE_BUS_QUEUE_HANDLER_TYPE;
}

export interface ServiceBusTopicHandlerMetadata extends TriggerHandlerClassMetadata, ServiceBusTopicHandlerConfig {
  type: typeof SERVICE_BUS_TOPIC_HANDLER_TYPE;
}

export type ServiceBusHandlerClassMetadata = ServiceBusQueueHandlerMetadata | ServiceBusTopicHandlerMetadata;

export type ServiceBusHandlerCardinality = NonNullable<ServiceBusQueueTriggerOptions['cardinality']>;

/**
 * Configuration for a Service Bus trigger method.
 * - `triggerId`: A unique identifier for the trigger.
 * - `cardinality`: (Optional) The cardinality of the messages, either 'one' or 'many'. Defaults to 'one'.
 * - `extraInputs`: (Optional) Additional inputs for the function.
 * - `extraOutputs`: (Optional) Additional outputs for the function.
 */
export type OnServiceBusTriggerConfig = {
  triggerId?: string;
  cardinality?: ServiceBusHandlerCardinality;
} & Pick<ServiceBusQueueFunctionOptions, 'extraInputs' | 'extraOutputs'>;

/**
 * Configuration for a Service Bus trigger message argument.
 * - `withPayload`: (Optional) A Zod schema for the payload of the message. If not provided, the payload will be of type `unknown`.
 * - `withSystemProperties`: (Optional) A Zod schema for the system properties of the message. If not provided, they won't be included.
 * - `withProperties`: (Optional) A Zod schema for the application properties of the message. If not provided, they won't be included.
 * - `withMessageData`: (Optional) If true, includes the message data (`messageId`, `deliveryCount`, `enqueuedTimeUtc`) in the message argument.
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
export type OnServiceBusTriggerArgsMetadata = MessagingTriggerArgsMetadata<ServiceBusHandlerArgMetadata>;

export type ServiceBusTriggerMetadata = { type: typeof SERVICE_BUS_HANDLER_TYPE } & OnServiceBusTriggerConfig &
  OnServiceBusTriggerArgsMetadata;
