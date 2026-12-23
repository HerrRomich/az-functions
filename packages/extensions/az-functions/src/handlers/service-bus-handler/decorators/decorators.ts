import {
  defineHandlerClassMetadata,
  defineTriggerMethodMetadata,
  messageArgDecorator,
  rawMessageArgDecorator,
} from 'shared';
import {
  OnServiceBusTriggerConfig,
  SERVICE_BUS_HANDLER_TYPE,
  SERVICE_BUS_QUEUE_HANDLER_TYPE,
  SERVICE_BUS_TOPIC_HANDLER_TYPE,
  ServiceBusHandlerDataArgMetadata,
  ServiceBusQueueHandlerConfig,
  ServiceBusTopicHandlerConfig,
  ServiceBusTriggerMessageArgConfig,
  ServiceBusTriggerMetadata,
} from './decorators.model';

/**
 * Class decorator to define a Service Bus queue function handler.
 *
 * @param config Configuration for the handler, including the connection and queue name.
 *
 * @example
 * ```ts
 * @ServiceBusQueueHandler({
 *   queueName: 'my-queue',
 *   connection: 'ServiceBusConnectionString',
 * })
 * class MyQueueHandler {
 *   @OnServiceBusTrigger({ cardinality: 'many' })
 *   async handle(
 *     @Messages({ withPayload: z.object({ id: z.string(), value: z.number() }) }) messages: ServiceBusMessageWrapper<{ id: string; value: number }>[],
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     for (const message of messages) {
 *       context.log(`Received message with id: ${message.payload.id}`);
 *     }
 *   }
 * }
 * ```
 */
export function ServiceBusQueueHandler(config: ServiceBusQueueHandlerConfig): ClassDecorator {
  return defineHandlerClassMetadata({ type: SERVICE_BUS_QUEUE_HANDLER_TYPE, ...config });
}

/**
 * Class decorator to define a Service Bus topic subscription function handler.
 *
 * @param config Configuration for the handler, including the connection, topic and subscription names.
 *
 * @example
 * ```ts
 * @ServiceBusTopicHandler({
 *   topicName: 'my-topic',
 *   subscriptionName: 'my-subscription',
 *   connection: 'ServiceBusConnectionString',
 * })
 * class MyTopicHandler {
 *   @OnServiceBusTrigger({ triggerId: 'my-topic-trigger' })
 *   async handle(
 *     @Message({ withPayload: z.object({ id: z.string() }) }) message: ServiceBusMessageWrapper<{ id: string }>,
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     context.log(`Received message with id: ${message.payload.id}`);
 *   }
 * }
 * ```
 */
export function ServiceBusTopicHandler(config: ServiceBusTopicHandlerConfig): ClassDecorator {
  return defineHandlerClassMetadata({ type: SERVICE_BUS_TOPIC_HANDLER_TYPE, ...config });
}

/**
 * Method decorator to define a Service Bus trigger on a handler method.
 *
 * @param config Configuration for the trigger (trigger id, cardinality, extra inputs/outputs).
 *
 * @example
 * ```ts
 * @ServiceBusQueueHandler({ queueName: 'my-queue', connection: 'ServiceBusConnectionString' })
 * class MyQueueHandler {
 *   @OnServiceBusTrigger({ triggerId: 'my-queue-trigger', cardinality: 'many' })
 *   async handle(
 *     @Messages({ withPayload: payloadSchema }) messages: ServiceBusMessageWrapper<Payload>[],
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     // ...
 *   }
 * }
 * ```
 */
export function OnServiceBusTrigger(config: OnServiceBusTriggerConfig): MethodDecorator {
  const metadata: Omit<ServiceBusTriggerMetadata, 'args'> = {
    type: SERVICE_BUS_HANDLER_TYPE,
    ...config,
  };
  return defineTriggerMethodMetadata(metadata);
}

/**
 * Parameter decorator to inject a Service Bus message into the handler method.
 *
 * @param messageConfig
 * - `withPayload`: A Zod schema to validate and parse the message payload.
 * - `withSystemProperties`: A Zod schema for the system properties. If not provided, they are not included.
 * - `withProperties`: A Zod schema for the application properties. If not provided, they are not included.
 * - `withMessageData`: If true, includes the message data (`messageId`, `deliveryCount`, `enqueuedTimeUtc`) as `messageData`.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(
 *     @Message({ withPayload: payloadSchema, withProperties: propertiesSchema })
 *     message: ServiceBusMessageWrapper<Payload, undefined, Properties>,
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     context.log(`Received message with id: ${message.payload.id}`);
 *   }
 * }
 * ```
 */
export function Message(messageConfig: ServiceBusTriggerMessageArgConfig): ParameterDecorator {
  return serviceBusMessageArg('message', messageConfig);
}

/**
 * Parameter decorator to inject multiple Service Bus messages into the handler method
 * (use together with `cardinality: 'many'`). Accepts the same configuration as {@link Message}.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(
 *     @Messages({ withPayload: payloadSchema }) messages: ServiceBusMessageWrapper<Payload>[],
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     for (const message of messages) {
 *       context.log(`Received message with id: ${message.payload.id}`);
 *     }
 *   }
 * }
 * ```
 */
export function Messages(messagesConfig: ServiceBusTriggerMessageArgConfig): ParameterDecorator {
  return serviceBusMessageArg('messages', messagesConfig);
}

/**
 * Parameter decorator to inject the raw Service Bus message into the handler method.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(@RawMessage() message: unknown, @InvocationCtx() context: InvocationContext): Promise<void> {
 *     context.log(`Received raw message: ${JSON.stringify(message)}`);
 *   }
 * }
 * ```
 */
export function RawMessage(): ParameterDecorator {
  return rawMessageArgDecorator('rawMessage');
}

/**
 * Parameter decorator to inject multiple raw Service Bus messages into the handler method.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(@RawMessages() messages: unknown[], @InvocationCtx() context: InvocationContext): Promise<void> {
 *     for (const message of messages) {
 *       context.log(`Received raw message: ${JSON.stringify(message)}`);
 *     }
 *   }
 * }
 * ```
 */
export function RawMessages(): ParameterDecorator {
  return rawMessageArgDecorator('rawMessages');
}

function serviceBusMessageArg(
  type: ServiceBusHandlerDataArgMetadata['type'],
  config: ServiceBusTriggerMessageArgConfig,
): ParameterDecorator {
  return messageArgDecorator<ServiceBusHandlerDataArgMetadata>(type, config, {
    isMessageData: config.withMessageData,
  });
}
