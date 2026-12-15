import {
  defineHandlerClassMetadata,
  defineTriggerMethodMetadata,
  messageArgDecorator,
  rawMessageArgDecorator,
} from 'shared';
import {
  OnServiceBusQueueTriggerConfig,
  OnServiceBusTopicTriggerConfig,
  SERVICE_BUS_HANDLER_TYPE,
  SERVICE_BUS_QUEUE_TRIGGER_TYPE,
  SERVICE_BUS_TOPIC_TRIGGER_TYPE,
  ServiceBusHandlerConfig,
  ServiceBusHandlerDataArgMetadata,
  ServiceBusQueueTriggerMetadata,
  ServiceBusTopicTriggerMetadata,
  ServiceBusTriggerMessageArgConfig,
} from './decorators.model';

/**
 * Class decorator to define a Service Bus function handler.
 *
 * @param config Configuration shared by the handler's Service Bus triggers.
 *
 * @example
 * ```ts
 * @ServiceBusHandler({ connection: 'ServiceBusConnectionString' })
 * class MyServiceBusHandler {
 *   @OnServiceBusQueueTrigger({ queueName: 'my-queue', cardinality: 'many' })
 *   async handle(
 *     @ServiceBusMessages({ withPayload: z.object({ id: z.string(), value: z.number() }) }) messages: ServiceBusMessageWrapper<{ id: string; value: number }>[],
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     for (const message of messages) {
 *       context.log(`Received message with id: ${message.payload.id}`);
 *     }
 *   }
 * }
 * ```
 */
export function ServiceBusHandler(config: ServiceBusHandlerConfig): ClassDecorator {
  return defineHandlerClassMetadata({ type: SERVICE_BUS_HANDLER_TYPE, ...config });
}

/**
 * Method decorator to define a Service Bus queue trigger.
 *
 * @param config Configuration for the queue trigger.
 *
 * @example
 * ```ts
 * @ServiceBusHandler({ connection: 'ServiceBusConnectionString' })
 * class MyQueueHandler {
 *   @OnServiceBusQueueTrigger({ queueName: 'my-queue', triggerId: 'my-queue-trigger' })
 *   async handle(
 *     @ServiceBusMessage({ withPayload: z.object({ id: z.string() }) }) message: ServiceBusMessageWrapper<{ id: string }>,
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     context.log(`Received message with id: ${message.payload.id}`);
 *   }
 * }
 * ```
 */
export function OnServiceBusQueueTrigger(config: OnServiceBusQueueTriggerConfig): MethodDecorator {
  const metadata: Omit<ServiceBusQueueTriggerMetadata, 'args'> = {
    type: SERVICE_BUS_QUEUE_TRIGGER_TYPE,
    ...config,
  };
  return defineTriggerMethodMetadata(metadata);
}

/**
 * Method decorator to define a Service Bus topic subscription trigger.
 *
 * @param config Configuration for the topic subscription trigger.
 *
 * @example
 * ```ts
 * @ServiceBusHandler({ connection: 'ServiceBusConnectionString' })
 * class MyTopicHandler {
 *   @OnServiceBusTopicTrigger({
 *     topicName: 'my-topic',
 *     subscriptionName: 'my-subscription',
 *     triggerId: 'my-topic-trigger',
 *   })
 *   async handle(
 *     @ServiceBusMessage({ withPayload: z.object({ id: z.string() }) }) message: ServiceBusMessageWrapper<{ id: string }>,
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     // ...
 *   }
 * }
 * ```
 */
export function OnServiceBusTopicTrigger(config: OnServiceBusTopicTriggerConfig): MethodDecorator {
  const metadata: Omit<ServiceBusTopicTriggerMetadata, 'args'> = {
    type: SERVICE_BUS_TOPIC_TRIGGER_TYPE,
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
 * - `withMessageData`: If true, includes the message data (`messageId`, `deliveryCount`, `enqueuedTimeUtc`, `sequenceNumber`, `expiresAtUtc`, `partitionKey?`) as `messageData`.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(
 *     @ServiceBusMessage({ withPayload: payloadSchema, withProperties: propertiesSchema })
 *     message: ServiceBusMessageWrapper<Payload, Properties>,
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     context.log(`Received message with id: ${message.payload.id}`);
 *   }
 * }
 * ```
 */
export function ServiceBusMessage(messageConfig: ServiceBusTriggerMessageArgConfig): ParameterDecorator {
  return serviceBusMessageArg('message', messageConfig);
}

/**
 * Parameter decorator to inject multiple Service Bus messages into the handler method
 * (use together with `cardinality: 'many'`). Accepts the same configuration as {@link ServiceBusMessage}.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(
 *     @ServiceBusMessages({ withPayload: payloadSchema }) messages: ServiceBusMessageWrapper<Payload>[],
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     for (const message of messages) {
 *       context.log(`Received message with id: ${message.payload.id}`);
 *     }
 *   }
 * }
 * ```
 */
export function ServiceBusMessages(messagesConfig: ServiceBusTriggerMessageArgConfig): ParameterDecorator {
  return serviceBusMessageArg('messages', messagesConfig);
}

/**
 * Parameter decorator to inject the raw Service Bus message into the handler method.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(@ServiceBusRawMessage() message: unknown, @InvocationCtx() context: InvocationContext): Promise<void> {
 *     context.log(`Received raw message: ${JSON.stringify(message)}`);
 *   }
 * }
 * ```
 */
export function ServiceBusRawMessage(): ParameterDecorator {
  return rawMessageArgDecorator('rawMessage');
}

/**
 * Parameter decorator to inject multiple raw Service Bus messages into the handler method.
 *
 * @example
 * ```ts
 * class MyHandler {
 *   async handle(@ServiceBusRawMessages() messages: unknown[], @InvocationCtx() context: InvocationContext): Promise<void> {
 *     for (const message of messages) {
 *       context.log(`Received raw message: ${JSON.stringify(message)}`);
 *     }
 *   }
 * }
 * ```
 */
export function ServiceBusRawMessages(): ParameterDecorator {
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
