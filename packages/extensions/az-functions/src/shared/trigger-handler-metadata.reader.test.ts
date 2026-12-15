import { FUNCTION_HANDLER_METADATA } from './platform.model';
import { TriggerHandlerMetadataError, TriggerHandlerMetadataReader } from './trigger-handler-metadata.reader';

describe('Trigger handler metadata reader', () => {
  let metadataReader: TriggerHandlerMetadataReader;

  beforeEach(() => {
    metadataReader = new TriggerHandlerMetadataReader();
  });

  it('should throw an error if metadata is not found', () => {
    class TestTriggerHandler {}
    expect(() => metadataReader.getHandlerClassMetadata(TestTriggerHandler)).toThrowWithMessage(
      TriggerHandlerMetadataError,
      `No trigger handler metadata found for triggerHandlerClass=${TestTriggerHandler.name}`,
    );
  });

  it('should return metadata if found', () => {
    const metadata = { type: 'test' };
    class TestTriggerHandler {}
    Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, metadata, TestTriggerHandler);
    const result = metadataReader.getHandlerClassMetadata(TestTriggerHandler);
    expect(result).toEqual(metadata);
  });

  describe('getTypedHandlerClassMetadata', () => {
    class TestTriggerHandler {}

    it('should return metadata when its type is one of the expected types', () => {
      Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, { type: 'b' }, TestTriggerHandler);

      expect(metadataReader.getTypedHandlerClassMetadata(TestTriggerHandler, ['a', 'b'])).toEqual({ type: 'b' });
    });

    it('should throw an error when the type is not expected', () => {
      Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, { type: 'c' }, TestTriggerHandler);

      expect(() => metadataReader.getTypedHandlerClassMetadata(TestTriggerHandler, ['a', 'b'])).toThrowWithMessage(
        TriggerHandlerMetadataError,
        `Invalid type for handler class ${TestTriggerHandler.name}. Expected 'a' or 'b', but got 'c'`,
      );
    });
  });

  describe('getTypedTriggerMetadata', () => {
    class TestTriggerHandler {
      trigger() {}
    }

    it('should return operation metadata when its type is expected', () => {
      Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, { type: 'a' }, TestTriggerHandler.prototype, 'trigger');

      expect(metadataReader.getTypedTriggerMetadata(TestTriggerHandler, 'trigger', 'a')).toEqual({ type: 'a' });
    });

    it('should return operation metadata when its type matches one of multiple expected types', () => {
      Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, { type: 'b' }, TestTriggerHandler.prototype, 'trigger');

      expect(metadataReader.getTypedTriggerMetadata(TestTriggerHandler, 'trigger', ['a', 'b'])).toEqual({ type: 'b' });
    });

    it('should throw an error when the operation has no metadata', () => {
      expect(() => metadataReader.getTypedTriggerMetadata(TestTriggerHandler, 'other', 'a')).toThrowWithMessage(
        TriggerHandlerMetadataError,
        `No metadata found for operation other in handler class ${TestTriggerHandler.name}.`,
      );
    });

    it('should throw an error when the operation type is not expected', () => {
      Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, { type: 'b' }, TestTriggerHandler.prototype, 'trigger');

      expect(() => metadataReader.getTypedTriggerMetadata(TestTriggerHandler, 'trigger', 'a')).toThrowWithMessage(
        TriggerHandlerMetadataError,
        `Invalid type for operation trigger in handler class ${TestTriggerHandler.name}. Expected 'a', but got 'b'.`,
      );
    });

    it('should report all expected types when none match', () => {
      Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, { type: 'c' }, TestTriggerHandler.prototype, 'trigger');

      expect(() =>
        metadataReader.getTypedTriggerMetadata(TestTriggerHandler, 'trigger', ['a', 'b']),
      ).toThrowWithMessage(
        TriggerHandlerMetadataError,
        `Invalid type for operation trigger in handler class ${TestTriggerHandler.name}. Expected 'a' or 'b', but got 'c'.`,
      );
    });
  });
});
