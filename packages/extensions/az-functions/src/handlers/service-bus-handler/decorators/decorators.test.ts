import { FUNCTION_HANDLER_METADATA } from 'shared';
import { z } from 'zod';
import {
  OnServiceBusQueueTrigger,
  OnServiceBusTopicTrigger,
  ServiceBusHandler,
  ServiceBusMessage,
  ServiceBusMessages,
  ServiceBusRawMessage,
  ServiceBusRawMessages,
} from './decorators';

@ServiceBusHandler({
  connection: 'test-connection',
})
class TestQueueHandler {
  @OnServiceBusQueueTrigger({
    triggerId: 'test-queue-handler',
    queueName: 'test-queue',
    isSessionsEnabled: true,
  })
  async handle(
    @ServiceBusMessage({
      withPayload: z.object({ text: z.string() }),
      withProperties: z.object({ number: z.number() }),
    })
    _message: unknown,
    @ServiceBusRawMessage() _rawMessage: unknown,
  ): Promise<void> {
    // test implementation
  }
}

@ServiceBusHandler({ connection: 'test-connection' })
class TestTopicHandler {
  @OnServiceBusTopicTrigger({
    triggerId: 'test-topic-handler',
    topicName: 'test-topic',
    subscriptionName: 'test-subscription',
    cardinality: 'many',
  })
  async handle(
    @ServiceBusMessages({
      withPayload: z.object({ text: z.string() }),
      withProperties: z.object({ number: z.number() }),
    })
    _messages: unknown,
    @ServiceBusRawMessages() _rawMessages: unknown,
  ): Promise<void> {
    // test implementation
  }
}

describe('decorators', () => {
  describe('queue trigger with single message', () => {
    it('should provide class with metadata', () => {
      const metadataKeys = Reflect.getMetadataKeys(TestQueueHandler);
      expect(metadataKeys).toEqual([FUNCTION_HANDLER_METADATA, '@inversifyjs/core/classIsInjectableFlagReflectKey']);
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, TestQueueHandler)).toEqual({
        type: 'service-bus-handler',
        connection: 'test-connection',
      });
    });

    it('should provide handler method with metadata', () => {
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, new TestQueueHandler(), 'handle')).toEqual({
        type: 'service-bus-queue-trigger',
        triggerId: 'test-queue-handler',
        queueName: 'test-queue',
        isSessionsEnabled: true,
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

  describe('topic trigger with multiple messages', () => {
    it('should provide class with metadata', () => {
      const metadataKeys = Reflect.getMetadataKeys(TestTopicHandler);
      expect(metadataKeys).toEqual([FUNCTION_HANDLER_METADATA, '@inversifyjs/core/classIsInjectableFlagReflectKey']);
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, TestTopicHandler)).toEqual({
        type: 'service-bus-handler',
        connection: 'test-connection',
      });
    });

    it('should provide handler method with metadata', () => {
      expect(Reflect.getMetadata(FUNCTION_HANDLER_METADATA, new TestTopicHandler(), 'handle')).toEqual({
        type: 'service-bus-topic-trigger',
        triggerId: 'test-topic-handler',
        topicName: 'test-topic',
        subscriptionName: 'test-subscription',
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
