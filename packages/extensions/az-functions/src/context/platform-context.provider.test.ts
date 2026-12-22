import { InvocationContext } from '@azure/functions';
import { mock, MockProxy } from 'vitest-mock-extended';
import * as winston from 'winston';
import { DefaultPlatformContext } from './default-platform-context';
import { DefaultPlatformContextProvider } from './platform-context.provider';

vi.mock('./default-platform-context');

describe('PlatformContextProvider', () => {
  let mockLogger: MockProxy<winston.Logger>;
  let subject: DefaultPlatformContextProvider;

  beforeEach(() => {
    mockLogger = mock<winston.Logger>();
    subject = new DefaultPlatformContextProvider(mockLogger);
  });

  it('should create a DefaultPlatformContext with the provided invocation invocationContext and logger', () => {
    const mockInvocationContext = mock<InvocationContext>();

    subject.provide(mockInvocationContext);

    expect(DefaultPlatformContext).toHaveBeenCalledWith(mockInvocationContext, mockLogger);
  });
});
