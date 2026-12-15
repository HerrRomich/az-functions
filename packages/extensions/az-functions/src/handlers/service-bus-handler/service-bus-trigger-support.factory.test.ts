import { InvocationContext } from '@azure/functions';
import { HandlerArgsParseError } from 'shared';
import { mock, MockProxy } from 'vitest-mock-extended';
import { z } from 'zod';
import { ServiceBusHandlerArgMetadata } from './decorators/index';
import { ServiceBusTriggerDefinitionError } from './service-bus-handler.model';
import { ServiceBusTriggerSupportFactory } from './service-bus-trigger-support.factory';

describe('ServiceBusTriggerSupportFactory', () => {
  let mockContext: MockProxy<InvocationContext>;
  let subject: ServiceBusTriggerSupportFactory;

  beforeEach(() => {
    mockContext = mock();
    subject = new ServiceBusTriggerSupportFactory();
  });

  const payloadSchema = z.object({ id: z.string() });
  const propertiesSchema = z.object({ source: z.string() });
  const systemPropertiesSchema = z.object({ messageId: z.string(), deliveryCount: z.number() });

  describe('buildArgProviders', () => {
    it('should provide invocation context, undefined and raw message for cardinality one', async () => {
      const args: ServiceBusHandlerArgMetadata[] = [
        { type: 'invocationContext' },
        { type: 'rawMessage' },
        { type: 'undefined' },
      ];
      const provider = subject.buildArgProviders(args, 'one');

      expect(await provider({ id: '1' }, mockContext)).toEqual([mockContext, { id: '1' }, undefined]);
    });

    it('should provide raw messages for cardinality many', async () => {
      const provider = subject.buildArgProviders([{ type: 'rawMessages' }], 'many');

      expect(await provider([{ id: '1' }], mockContext)).toEqual([[{ id: '1' }]]);
    });

    it('should provide a validated single message with properties and system properties', async () => {
      mockContext.triggerMetadata = {
        messageId: 'm1',
        deliveryCount: 2,
        sessionId: 's1',
        correlationId: 'c1',
        contentType: 'application/json',
        enqueuedTimeUtc: '2023-10-01T12:00:00Z',
        expiresAtUtc: '2023-10-01T13:00:00Z',
        partitionKey: 'p1',
        sequenceNumber: 123,
        applicationProperties: { source: 'test' },
      };
      const provider = subject.buildArgProviders(
        [{ type: 'message', payloadSchema, propertiesSchema, systemPropertiesSchema }],
        'one',
      );

      const [message] = await provider({ id: '1' }, mockContext);

      expect(message).toEqual({
        valid: true,
        payload: { id: '1' },
        properties: { source: 'test' },
        systemProperties: { messageId: 'm1', deliveryCount: 2 },
      });
    });

    it('should include message data only when isMessageData is set', async () => {
      mockContext.triggerMetadata = {
        messageId: 'm1',
        deliveryCount: 2,
        enqueuedTimeUtc: '2023-10-01T12:00:00Z',
        expiresAtUtc: '2023-10-01T13:00:00Z',
        partitionKey: 'p1',
        sequenceNumber: 123,
        applicationProperties: { source: 'test' },
      };
      const provider = subject.buildArgProviders(
        [
          { type: 'message', payloadSchema, isMessageData: true },
          { type: 'message', payloadSchema },
        ],
        'one',
      );

      const [withData, withoutData] = await provider({ id: '1' }, mockContext);

      expect(withData).toEqual({
        valid: true,
        payload: { id: '1' },
        messageData: {
          messageId: 'm1',
          deliveryCount: 2,
          enqueuedTimeUtc: '2023-10-01T12:00:00Z',
          expiresAtUtc: '2023-10-01T13:00:00Z',
          partitionKey: 'p1',
          sequenceNumber: 123,
        },
      });
      expect(withoutData).not.toHaveProperty('messageData');
    });

    it('should return an invalid wrapper when the payload does not match the schema', async () => {
      mockContext.triggerMetadata = {
        messageId: 'm1',
        deliveryCount: 2,
        enqueuedTimeUtc: '2023-10-01T12:00:00Z',
        expiresAtUtc: '2023-10-01T13:00:00Z',
        partitionKey: 'p1',
        sequenceNumber: 123,
        applicationProperties: { source: 'test' },
      };
      const provider = subject.buildArgProviders([{ type: 'message', payloadSchema }], 'one');

      const [message] = (await provider({ id: 1 }, mockContext)) as [{ valid: boolean; error: unknown }];

      expect(message.valid).toBe(false);
      expect(message.error).toBeInstanceOf(HandlerArgsParseError);
    });

    it('should provide validated messages for cardinality many', async () => {
      mockContext.triggerMetadata = {
        messageIdArray: ['m1', 'm2'],
        deliveryCountArray: [1, 2],
        enqueuedTimeUtcArray: ['2023-10-01T12:00:00Z', '2023-10-01T12:00:00Z'],
        expiresAtUtcArray: ['2023-10-01T13:00:00Z', '2023-10-01T13:00:00Z'],
        partitionKeyArray: ['p1', 'p1'],
        sequenceNumberArray: [123, 123],
        sessionIdArray: ['s1', 's2'],
        correlationIdArray: ['c1', 'c2'],
        contentTypeArray: ['application/json', 'application/json'],
        applicationPropertiesArray: [{ source: 'a' }, { source: 'b' }],
      };
      const provider = subject.buildArgProviders(
        [{ type: 'messages', payloadSchema, propertiesSchema, systemPropertiesSchema }],
        'many',
      );

      const [messages] = await provider([{ id: '1' }, { id: '2' }], mockContext);

      expect(messages).toEqual([
        {
          valid: true,
          payload: { id: '1' },
          properties: { source: 'a' },
          systemProperties: { messageId: 'm1', deliveryCount: 1 },
        },
        {
          valid: true,
          payload: { id: '2' },
          properties: { source: 'b' },
          systemProperties: { messageId: 'm2', deliveryCount: 2 },
        },
      ]);
    });

    it('should reject when messages is not an array for cardinality many', async () => {
      const provider = subject.buildArgProviders([{ type: 'messages' }], 'many');

      await expect(provider({ id: '1' }, mockContext)).rejects.toBeInstanceOf(HandlerArgsParseError);
    });

    it.each([
      ['message', 'many'],
      ['rawMessage', 'many'],
      ['messages', 'one'],
      ['rawMessages', 'one'],
    ] as const)('should throw for decorator %s with cardinality %s', (type, cardinality) => {
      expect(() => subject.buildArgProviders([{ type }], cardinality)).toThrow(ServiceBusTriggerDefinitionError);
    });
  });
});
