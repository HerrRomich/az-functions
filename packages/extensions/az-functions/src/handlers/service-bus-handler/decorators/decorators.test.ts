import { FUNCTION_HANDLER_METADATA } from 'shared';
import { z } from 'zod';
import {
  Message,
  Messages,
  OnServiceBusTrigger,
  RawMessage,
  RawMessages,
  ServiceBusQueueHandler,
  ServiceBusTopicHandler,
} from './decorators';

@ServiceBusQueueHandler({
  connection: 'test-connection',
  queueName: 'test-queue',
  isSessionsEnabled: true,
})
class TestQueueHandler {
  @OnServiceBusTrigger({
    triggerId: 'test-queue-handler',
  })
  async handle(
    @Message({
      withPayload: z.object({ text: z.string() }),
      withProperties: z.object({ number: z.number() }),
    })
    _message: unknown,
    @RawMessage() _rawMessage: unknown,
  ): Promise<void> {
    // test implementation
  }
}

@ServiceBusTopicHandler({
  connection: 'test-connection',
  topicName: 'test-topic',
  subscriptionName: 'test-subscription',
})
class TestTopicHandler {
  @OnServiceBusTrigger({
    triggerId: 'test-topic-handler',
    cardinality: 'many',
  })
  async handle(
    @Messages({
      withPayload: z.object({ text: z.string() }),
      withProperties: z.object({ number: z.number() }),
    })
    _messages: unknown,
    @RawMessages() _rawMessages: unknown,
  ): Promise<void> {
    // test implementation
  }
}

describe('decorators', () => {
  describe('queue handler with single message', () => {
    it('should provide class with metadata', () => {
      const metadataKeys = Reflect.getMetadataKeys(TestQueueHandler);
      expect(metadataKeys).toEqual([FUNCTION_HANDLER_METADATA, '@inversifyjs/core/classIsInjectableFlagReflectKey']);
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, TestQueueHandler)).toEqual({
        type: 'service-bus-queue-handler',
        connection: 'test-connection',
        queueName: 'test-queue',
        isSessionsEnabled: true,
      });
    });

    it('should provide handler method with metadata', () => {
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, new TestQueueHandler(), 'handle')).toEqual({
        type: 'service-bus-handler',
        triggerId: 'test-queue-handler',
        args: [
          expect.objectContaining({
            type: 'message',
            payloadSchema: expect.anything(),
            propertiesSchema: expect.anything(),
          }),
          expect.objectContaining({
            type: 'rawMessage',
          }),
        ],
      });
    });
  });

  describe('topic handler with multiple messages', () => {
    it('should provide class with metadata', () => {
      const metadataKeys = Reflect.getMetadataKeys(TestTopicHandler);
      expect(metadataKeys).toEqual([FUNCTION_HANDLER_METADATA, '@inversifyjs/core/classIsInjectableFlagReflectKey']);
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, TestTopicHandler)).toEqual({
        type: 'service-bus-topic-handler',
        connection: 'test-connection',
        topicName: 'test-topic',
        subscriptionName: 'test-subscription',
      });
    });

    it('should provide handler method with metadata', () => {
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, new TestTopicHandler(), 'handle')).toEqual({
        type: 'service-bus-handler',
        triggerId: 'test-topic-handler',
        cardinality: 'many',
        args: [
          expect.objectContaining({
            type: 'messages',
            payloadSchema: expect.anything(),
            propertiesSchema: expect.anything(),
          }),
          expect.objectContaining({
            type: 'rawMessages',
          }),
        ],
      });
    });
  });
});
