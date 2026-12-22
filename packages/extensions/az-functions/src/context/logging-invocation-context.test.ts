import { InvocationContext } from '@azure/functions';
import { getPartialFixture } from 'test-utilities';
import { mock, MockProxy } from 'vitest-mock-extended';
import * as winston from 'winston';
import { LoggingInvocationContext } from './logging-invocation-context';

describe('LoggingInvocationContext', () => {
  const testParentInvocationContext = getPartialFixture<InvocationContext>({
    invocationId: 'test-invocation-id',
    functionName: 'test-function-name',
  });

  let subject: LoggingInvocationContext;
  let mockLogger: MockProxy<winston.Logger>;

  beforeEach(() => {
    mockLogger = mock<winston.Logger>();
    subject = new LoggingInvocationContext(testParentInvocationContext, mockLogger);
  });

  it('should have same properties as parent invocation InvocationCtx', () => {
    expect(subject.invocationId).toBe(testParentInvocationContext.invocationId);
    expect(subject.functionName).toBe(testParentInvocationContext.functionName);
  });

  it('should log Messages using provided logger', () => {
    const testMessage = 'Test log Message';
    const testMeta = { key: 'value' };

    subject.info(testMessage, testMeta);

    expect(mockLogger.log).toHaveBeenCalledWith('info', testMessage, testMeta);
  });
});
