import { MessageBaseWrapper, MessageTriggerDefinitionError, SafeWrapper } from 'shared/message-handler';
import { z } from 'zod';

export { SafeWrapper };

export class ServiceBusTriggerDefinitionError extends MessageTriggerDefinitionError {}

export const ServiceBusMessageDataSchema = z.object({
  enqueuedTimeUtc: z.iso.datetime({ local: true }),
  deliveryCount: z.int(),
  messageId: z.string(),
});

/**
 * Schema representing the raw Service Bus message data.
 * Includes metadata such as enqueue time, delivery count, and message ID.
 * Can be used to strongly type the raw message data in handler methods.
 *
 * ```ts
 * type ServiceBusMessageData = {
 *  enqueuedTimeUtc: string;
 *  deliveryCount: number;
 *  messageId: string;
 *  };
 * ```
 * properties:
 * - `enqueuedTimeUtc`: The UTC time when the message was enqueued, in ISO string format.
 * - `deliveryCount`: The number of times the message has been delivered.
 * - `messageId`: The unique identifier of the message.
 *
 * @example
 * ```ts
 * const messageData: ServiceBusMessageData = {
 *   enqueuedTimeUtc: '2023-10-01T12:00:00Z',
 *   deliveryCount: 1,
 *   messageId: 'abc123',
 * };
 * ```
 */
export type ServiceBusMessageData = z.infer<typeof ServiceBusMessageDataSchema>;

export type ServiceBusMessageBaseWrapper<
  PAYLOAD = unknown,
  PROPERTIES = undefined,
  SYSTEM_PROPERTIES = undefined,
> = MessageBaseWrapper<PAYLOAD, PROPERTIES, SYSTEM_PROPERTIES>;

export type SafeServiceBusMessageWrapper<
  PAYLOAD = unknown,
  PROPERTIES = undefined,
  SYSTEM_PROPERTIES = undefined,
> = SafeWrapper<
  ServiceBusMessageBaseWrapper<PAYLOAD, PROPERTIES, SYSTEM_PROPERTIES>,
  ServiceBusMessageBaseWrapper<unknown, unknown, unknown>
>;

/**
 * Wrapper for Service Bus messages, including payload, application properties and system properties.
 * The result is a discriminated union on `valid`: when validation fails, `error` holds the reason and
 * the unparsed values are available.
 *
 * Type Parameters:
 * - `PAYLOAD`: The type of the message payload.
 * - `PROPERTIES`: The type of the application (user) properties. If not provided, properties are omitted.
 * - `SYSTEM_PROPERTIES`: The type of the system properties. If not provided, system properties are omitted.
 */
export type ServiceBusMessageWrapper<
  PAYLOAD = unknown,
  PROPERTIES = undefined,
  SYSTEM_PROPERTIES = undefined,
  MESSAGE_DATA extends true | undefined = undefined,
> = SafeServiceBusMessageWrapper<PAYLOAD, PROPERTIES, SYSTEM_PROPERTIES> &
  (MESSAGE_DATA extends undefined ? object : { messageData: ServiceBusMessageData });
