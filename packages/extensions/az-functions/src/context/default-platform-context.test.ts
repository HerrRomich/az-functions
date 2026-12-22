import { InvocationContext } from '@azure/functions';
import { mock, MockProxy } from 'vitest-mock-extended';
import * as winston from 'winston';
import { DefaultPlatformContext } from './default-platform-context';
import { LoggingInvocationContext } from './logging-invocation-context';
import { createPlatformContextValueKey, ORIGINAL_INVOCATION_CONTEXT_KEY } from './platform-context';

vi.mock('./logging-invocation-context', () => ({
  LoggingInvocationContext: vi.fn(),
}));

describe('DefaultPlatformContext', () => {
  const TEST_VALUE_KEY = createPlatformContextValueKey<string>('Test Value Key');

  let mockLogger: MockProxy<winston.Logger>;
  let mockChildLogger: MockProxy<winston.Logger>;
  let mockInvocationContext: MockProxy<InvocationContext>;
  const mockWrappedContextConstructor = vi.mocked(LoggingInvocationContext);

  beforeEach(() => {
    mockLogger = mock<winston.Logger>();
    mockChildLogger = mock<winston.Logger>();
    mockLogger.child.mockReturnValue(mockChildLogger);
    mockInvocationContext = mock<InvocationContext>();
    mockWrappedContextConstructor.mockImplementation(function () {
      return mock<LoggingInvocationContext>();
    });
  });

  it('should create a DefaultPlatformContext with the provided invocation invocationContext and logger', () => {
    const context = new DefaultPlatformContext(mockInvocationContext, mockLogger);

    expect(context.getValue(ORIGINAL_INVOCATION_CONTEXT_KEY)).toBe(mockInvocationContext);
    expect(context.invocationContext).toBe(mockWrappedContextConstructor.mock.results[0]!.value);
    expect(mockWrappedContextConstructor).toHaveBeenCalledWith(mockInvocationContext, mockChildLogger);
  });

  describe('methods', () => {
    let subject: DefaultPlatformContext;
    beforeEach(() => {
      subject = new DefaultPlatformContext(mockInvocationContext, mockLogger);
      mockWrappedContextConstructor.mockClear();
    });

    describe('clone', () => {
      it('should clone the DefaultPlatformContext and preserve its values', () => {
        const clonedContext = subject.clone();

        expect(clonedContext).not.toBe(subject);
        expect(clonedContext.getValue(ORIGINAL_INVOCATION_CONTEXT_KEY)).toBe(mockInvocationContext);
        expect(clonedContext.invocationContext).toBe(mockWrappedContextConstructor.mock.results[0]!.value);
        expect(mockWrappedContextConstructor).toHaveBeenCalledWith(mockInvocationContext, mockChildLogger);
      });

      it('should still clone when the original invocation context key was deleted', () => {
        subject.deleteValue(ORIGINAL_INVOCATION_CONTEXT_KEY);

        const clonedContext = subject.clone();

        expect(clonedContext.getValue(ORIGINAL_INVOCATION_CONTEXT_KEY)).toBe(mockInvocationContext);
        expect(mockWrappedContextConstructor).toHaveBeenCalledWith(mockInvocationContext, mockChildLogger);
      });
    });

    describe('getValue', () => {
      it('should return the value associated with the provided key', () => {
        const value = 'test-value';
        subject.setValue(TEST_VALUE_KEY, value);

        expect(subject.getValue(TEST_VALUE_KEY)).toBe(value);
      });

      it('should return undefined for a key that has not been set', () => {
        expect(subject.getValue(TEST_VALUE_KEY)).toBeUndefined();
      });
    });

    describe('setValue', () => {
      it('should set the value for the provided key and return the invocationContext', () => {
        const value = 'test-value';
        expect(subject.getValue(TEST_VALUE_KEY)).toBeUndefined();

        const returnedContext = subject.setValue(TEST_VALUE_KEY, value);

        expect(subject.getValue(TEST_VALUE_KEY)).toBe(value);
        expect(returnedContext).toBe(subject);
      });

      it('should overwrite the value for an existing key', () => {
        const initialValue = 'initial-value';
        const newValue = 'new-value';
        subject.setValue(TEST_VALUE_KEY, initialValue);

        expect(subject.getValue(TEST_VALUE_KEY)).toBe(initialValue);

        subject.setValue(TEST_VALUE_KEY, newValue);

        expect(subject.getValue(TEST_VALUE_KEY)).toBe(newValue);
      });
    });

    describe('deleteValue', () => {
      it('should delete the value for the provided key and return the invocationContext', () => {
        const value = 'test-value';
        subject.setValue(TEST_VALUE_KEY, value);

        expect(subject.getValue(TEST_VALUE_KEY)).toBe(value);

        const returnedContext = subject.deleteValue(TEST_VALUE_KEY);

        expect(subject.getValue(TEST_VALUE_KEY)).toBeUndefined();
        expect(returnedContext).toBe(subject);
      });
    });
  });
});
