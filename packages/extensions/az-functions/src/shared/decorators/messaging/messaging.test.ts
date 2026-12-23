import { z } from 'zod';
import { FUNCTION_HANDLER_METADATA } from '../../platform.model';
import {
  defineHandlerClassMetadata,
  defineTriggerMethodMetadata,
  messageArgDecorator,
  rawMessageArgDecorator,
} from './messaging';

const payload = z.object({ id: z.string() });

@defineHandlerClassMetadata({ type: 'test-handler' })
class TestHandler {
  @defineTriggerMethodMetadata({ type: 'test-trigger', triggerId: 'id' })
  handle(
    @messageArgDecorator('message', { withPayload: payload }) _message: unknown,
    @rawMessageArgDecorator('rawMessages') _raw: unknown,
    _other: string,
  ) {
    return;
  }
}

describe('messaging decorators', () => {
  it('should define class metadata', () => {
    expect(Reflect.getOwnMetadata(FUNCTION_HANDLER_METADATA, TestHandler)).toEqual({ type: 'test-handler' });
  });

  it('should define trigger metadata with argument metadata', () => {
    const metadata = Reflect.getOwnMetadata(FUNCTION_HANDLER_METADATA, TestHandler.prototype, 'handle');
    expect(metadata).toEqual({
      type: 'test-trigger',
      triggerId: 'id',
      args: [
        {
          type: 'message',
          payloadSchema: payload,
          systemPropertiesSchema: undefined,
          propertiesSchema: undefined,
        },
        { type: 'rawMessages' },
        { type: 'undefined' },
      ],
    });
  });
});
