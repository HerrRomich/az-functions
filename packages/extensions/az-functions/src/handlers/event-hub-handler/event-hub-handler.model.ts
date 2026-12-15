import { MessageBaseWrapper, MessageTriggerDefinitionError, SafeWrapper } from 'shared/message-handler';
import { z } from 'zod';

export class EventHubTriggerDefinitionError extends MessageTriggerDefinitionError {}

export const EventHubMessageDataSchema = z.object({
  partitionContext: z.object({
    fullyQualifiedNamespace: z.string(),
    consumerGroup: z.string(),
    eventHubName: z.string(),
    partitionId: z.string(),
  }),
  enqueuedTimeUtc: z.iso.datetime({ local: true }),
  offset: z.int(),
  partitionKey: z.string().optional(),
  sequenceNumber: z.int(),
});

export type EventHubMessageDataSchema = typeof EventHubMessageDataSchema;

/** @deprecated Use `EventHubMessageDataSchema`. */
export const EventHubEventDataSchema = EventHubMessageDataSchema;

/**
 * Metadata associated with a single Event Hub message.
 *
 * @property partitionContext Identifies the namespace, consumer group, Event Hub, and partition.
 * @property enqueuedTimeUtc ISO datetime string for when the event was enqueued.
 * @property offset Numeric offset within the partition.
 * @property partitionKey Optional key used to route the event to a partition.
 * @property sequenceNumber Sequence number assigned to the event within the partition.
 *
 * @example
 * ```ts
 * const messageData: EventHubMessageData = {
 *   partitionContext: {
 *     fullyQualifiedNamespace: 'my-namespace.servicebus.windows.net',
 *     consumerGroup: '$Default',
 *     eventHubName: 'my-event-hub',
 *     partitionId: '0',
 *   },
 *   enqueuedTimeUtc: '2023-10-01T12:00:00Z',
 *   offset: 12345,
 *   partitionKey: 'my-partition-key',
 *   sequenceNumber: 67890,
 * };
 * ```
 */
export type EventHubMessageData = z.infer<typeof EventHubMessageDataSchema>;

/** @deprecated Use `EventHubMessageData`. */
export type EventHubEventData = EventHubMessageData; // eslint-disable-line sonarjs/redundant-type-aliases -- Preserve deprecated imports.

export type EventHubMessageBaseWrapper<
  PAYLOAD = unknown,
  PROPERTIES = undefined,
  SYSTEM_PROPERTIES = undefined,
> = MessageBaseWrapper<PAYLOAD, PROPERTIES, SYSTEM_PROPERTIES>;

export type SafeEventHubMessageWrapper<
  PAYLOAD = unknown,
  PROPERTIES = undefined,
  SYSTEM_PROPERTIES = undefined,
> = SafeWrapper<
  EventHubMessageBaseWrapper<PAYLOAD, PROPERTIES, SYSTEM_PROPERTIES>,
  EventHubMessageBaseWrapper<unknown, unknown, unknown>
>;

/**
 * Wrapper for Event Hub messages, including payload, properties, system properties, and optionally message data.
 * It allows for flexible typing of the Message components. Can be used to strongly type the Message structure in handler methods.
 *
 * Type Parameters:
 * - `PAYLOAD`: The type of the Message payload.
 * - `PROPERTIES`: The type of the custom properties of the Message. If not provided, properties will be omitted.
 * - `SYSTEM_PROPERTIES`: The type of the system properties of the Message. If not provided, system properties will be omitted.
 * - `MESSAGE_DATA`: If set to true, includes Event Hub message metadata in the wrapper.
 *
 * @example
 * ```ts
 * const eventPayloadSchema = z.object({ id: z.string(), value: z.number() });
 * type EventPayload = z.infer<typeof eventPayloadSchema>;
 *
 * const eventPropertiesSchema = z.object({ source: z.string() });
 * type EventProperties = z.infer<typeof eventPropertiesSchema>;
 *
 * type MyEventHubMessage = EventHubMessageWrapper<EventPayload, EventProperties, undefined, true>;
 */
export type EventHubMessageWrapper<
  PAYLOAD = unknown,
  PROPERTIES = undefined,
  SYSTEM_PROPERTIES = undefined,
  MESSAGE_DATA extends true | undefined = undefined,
> = SafeEventHubMessageWrapper<PAYLOAD, PROPERTIES, SYSTEM_PROPERTIES> &
  (MESSAGE_DATA extends undefined
    ? object
    : {
        messageData: EventHubMessageData;
        /** @deprecated Use `messageData`. */
        eventData: EventHubMessageData;
      });
