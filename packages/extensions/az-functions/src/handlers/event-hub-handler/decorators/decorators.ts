import {
  defineHandlerClassMetadata,
  defineTriggerMethodMetadata,
  messageArgDecorator,
  rawMessageArgDecorator,
} from 'shared';
import {
  EVENT_HUB_HANDLER_TYPE,
  EventHubHandlerConfig,
  EventHubHandlerDataArgMetadata,
  EventHubHandlerMetadata,
  EventHubTriggerMessageArgConfig,
  EventHubTriggerMetadata,
  OnEventHubTriggerConfig,
} from './decorators.model';

/**
 * Class decorator to define an Event Hub function handler.
 * This decorator registers the class as an Event Hub handler with the specified configuration.
 *
 * @param config Configuration for the Event Hub handler, including the name and event hub details.
 *
 * @example
 * ```ts
 * @EventHubHandler({
 *   eventHubName: 'my-event-hub',
 *   connection: 'EventHubConnectionString',
 *   consumerGroup: '$Default',
 * })
 * class MyEventHubHandler implements OnEventHubTrigger {
 *
 *   @OnEventHubTrigger({ cardinality: 'many' })
 *   async handle(
 *     @EventHubMessages({ withPayload: z.object({ id: z.string(), value: z.number() }) }) messages: EventHubMessageWrapper<{ id: string; value: number }>[],
 *     InvocationCtx: InvocationContext
 *   ): Promise<void> {
 *     for (const message of messages) {
 *       console.log(`Received Message with id: ${message.payload.id} and value: ${message.payload.value}`);
 *     }
 *   }
 * }
 * ```
 */
export function EventHubHandler(config: EventHubHandlerConfig): ClassDecorator {
  const metadata: EventHubHandlerMetadata = {
    type: EVENT_HUB_HANDLER_TYPE,
    ...config,
  };
  return defineHandlerClassMetadata(metadata);
}

/**
 * Class decorator to define an Event Hub function handler.
 * This decorator registers the class as an Event Hub handler with the specified configuration.
 *
 * @param config Configuration for the Event Hub handler, including the name and event hub details.
 *
 * @example
 * ```ts
 * const eventPayloadSchema = z.object({ id: z.string(), value: z.number() });
 * type EventPayload = z.infer<typeof eventPayloadSchema>;
 *
 * @EventHubHandler({
 *   eventHubName: 'my-event-hub',
 *   connection: 'EventHubConnectionString',
 *   consumerGroup: '$Default',
 * })
 * class MyEventHubHandler {
 *   @OnEventHubTrigger({
 *     triggerId: 'my-event-hub-trigger',
 *     cardinality: 'many'
 *   })
 *   async handle(
 *     @EventHubMessages({ withPayload: eventPayloadSchema, withMessageData: true }) messages: EventHubMessageWrapper<EventPayload, undefined, undefined, true>[],
 *     InvocationCtx: InvocationContext
 *   ): Promise<void> {
 *     for (const message of messages) {
 *       console.log(`Received Message with id: ${message.payload.id} and value: ${message.payload.value}, enqueued at: ${message.messageData.enqueuedTimeUtc}`);
 *     }
 *   }
 * }
 * ```
 */
export function OnEventHubTrigger(config?: OnEventHubTriggerConfig): MethodDecorator {
  const metadata: Omit<EventHubTriggerMetadata, 'args'> = {
    type: EVENT_HUB_HANDLER_TYPE,
    ...config,
  };
  return defineTriggerMethodMetadata(metadata);
}

/**
 * Parameter decorator to inject Event Hub Message data into the handler method.
 *
 * This decorator can be used to specify the structure of the Event Hub Message payload,
 * system properties, and custom properties using Zod schemas.
 *
 * @param messageConfig
 * Configuration for the Event Hub Message argument, including optional Zod schemas for payload, system properties, and custom properties.
 * - `withPayload`: A Zod schema to validate and parse the Message payload.
 * - `withSystemProperties`: A Zod schema to validate and parse the system properties of the Message. If not provided, system properties will not be included.
 * - `withProperties`: A Zod schema to validate and parse custom properties of the Message. If not provided, custom properties will not be included.
 * - `withMessageData`: If set to true, includes Event Hub message metadata in the argument.
 *
 * @example
 * ```ts
 * const eventPayloadSchema = z.object({ id: z.string(), value: z.number() });
 * type EventPayload = z.infer<typeof eventPayloadSchema>;
 *
 * const eventAppPropertiesSchema = z.object({ APP_REGISTRATION_ID: z.string() });
 * type EventAppProperties = z.infer<typeof eventAppPropertiesSchema>;
 *
 * class MyEventHubHandler implements OnEventHubTrigger {
 *  async handle(
 *     @EventHubMessage({ withPayload: eventPayloadSchema, withProperties: eventAppPropertiesSchema
 *     }) Message: EventHubMessageWrapper<EventPayload, undefined, EventAppProperties>,
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     context.log(`Received Message with id: ${Message.payload.id} and value: ${Message.payload.value}`);
 *   }
 * }
 * ```
 */
export function EventHubMessage(messageConfig: EventHubTriggerMessageArgConfig): ParameterDecorator {
  return eventHubMessageArg('message', messageConfig);
}

/**
 * Parameter decorator to inject multiple Event Hub Messages into the handler method.
 *
 * This decorator can be used to specify the structure of the Event Hub Message payload,
 * system properties, and custom properties using Zod schemas.
 * @param messagesConfig
 * Configuration for the Event Hub Messages argument, including optional Zod schemas for payload, system properties, and custom properties.
 * - `withPayload`: A Zod schema to validate and parse the Message payload.
 * - `withSystemProperties`: A Zod schema to validate and parse the system properties of the Message. If not provided, system properties will not be included.
 * - `withProperties`: A Zod schema to validate and parse custom properties of the Message. If not provided, custom properties will not be included.
 * - `withMessageData`: If set to true, includes Event Hub message metadata in the argument.
 *
 * @example
 * ```ts
const eventPayloadSchema = z.object({ id: z.string(), value: z.number() });
type EventPayload = z.infer<typeof eventPayloadSchema>;

 * class MyEventHubHandler implements OnEventHubTrigger {
 *  async handle(
 *     @EventHubMessages({ withPayload: eventPayloadSchema }) messages: EventHubMessageWrapper<EventPayload>[],
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *   for (const message of messages) {
 *    context.log(`Received Message with id: ${message.payload.id} and value: ${message.payload.value}`);
 *   }
 *  }
 * }
 * ```
 */
export function EventHubMessages(messagesConfig: EventHubTriggerMessageArgConfig): ParameterDecorator {
  return eventHubMessageArg('messages', messagesConfig);
}

/**
 * Parameter decorator to inject the raw Event Hub Message into the handler method.
 * This decorator can be used when you need access to the complete Event Hub Message object,
 *
 * @example
 * ```ts
 * class MyEventHubHandler implements OnEventHubTrigger {
 *  async handle(
 *     @EventHubRawMessage() message: unknown,
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     context.log(`Received raw Message: ${JSON.stringify(message)}`);
 *   }
 * }
 * ```
 */
export function EventHubRawMessage(): ParameterDecorator {
  return rawMessageArgDecorator('rawMessage');
}

/**
 * Parameter decorator to inject multiple raw Event Hub Messages into the handler method.
 * This decorator can be used when you need access to the complete Event Hub Message objects,
 *
 * @example
 * ```ts
 * class MyEventHubHandler implements OnEventHubTrigger {
 *  async handle(
 *     @EventHubRawMessages() messages: unknown[],
 *     @InvocationCtx() context: InvocationContext
 *   ): Promise<void> {
 *     for (const message of messages) {
 *       context.log(`Received raw Message: ${JSON.stringify(message)}`);
 *     }
 *   }
 * }
 * ```
 */
export function EventHubRawMessages(): ParameterDecorator {
  return rawMessageArgDecorator('rawMessages');
}

/** @deprecated Use {@link EventHubMessage}. */
export const Message = EventHubMessage;

/** @deprecated Use {@link EventHubMessages}. */
export const Messages = EventHubMessages;

/** @deprecated Use {@link EventHubRawMessage}. */
export const RawMessage = EventHubRawMessage;

/** @deprecated Use {@link EventHubRawMessages}. */
export const RawMessages = EventHubRawMessages;

function eventHubMessageArg(
  type: EventHubHandlerDataArgMetadata['type'],
  config: EventHubTriggerMessageArgConfig,
): ParameterDecorator {
  return messageArgDecorator<EventHubHandlerDataArgMetadata>(type, config, {
    // The old field remains supported while callers migrate.
    // eslint-disable-next-line sonarjs/deprecation
    isMessageData: config.withMessageData ?? config.withEventData,
  });
}
