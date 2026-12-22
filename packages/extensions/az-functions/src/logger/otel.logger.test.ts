import { TraceContext } from '@azure/functions';
import { Context, ROOT_CONTEXT, trace } from '@opentelemetry/api';
import { Logger } from '@opentelemetry/api-logs';
import { LoggerProvider } from '@opentelemetry/sdk-logs';
import { getPartialFixture } from 'test-utilities';
import { mock, MockProxy } from 'vitest-mock-extended';
import { PlatformLogInfo } from './logger.model';
import { OtelLogger } from './otel.logger';

vi.mock('@opentelemetry/api', async () => {
  const originalModule = await vi.importActual<typeof import('@opentelemetry/api')>('@opentelemetry/api');
  return {
    ...originalModule,
    trace: {
      ...originalModule.trace,
      setSpanContext: vi.fn(),
    },
  };
});
vi.mock('@opentelemetry/api-logs', async () => {
  const originalModule = await vi.importActual<typeof import('@opentelemetry/api-logs')>('@opentelemetry/api-logs');
  return {
    ...originalModule,
    Logger: vi.fn().mockImplementation(() => ({
      emit: vi.fn(),
    })),
  };
});

describe('OtelLogger', () => {
  const testTraceContext: TraceContext = {
    traceParent: '00-abcdef1234567890abcdef1234567890-1234567890abcdef-01',
    attributes: {
      Category: 'TestCategory',
      HostInstanceId: 'Host123',
      ProcessId: '6789',
      AdditionalAttribute: 'AdditionalValue',
    },
  };
  const testLogInfo = getPartialFixture<PlatformLogInfo>({
    timestamp: new Date('2024-01-01T00:00:00Z'),
    level: 'info',
    message: 'Test Message',
    loggerName: 'TestLogger',
    metadata: { key: 'value' },
    invocationId: '12345',
  });

  let mockLoggerProvider: MockProxy<LoggerProvider>;
  let mockLogger: MockProxy<Logger>;
  let subject: OtelLogger;

  beforeEach(() => {
    mockLoggerProvider = mock<LoggerProvider>();
    subject = new OtelLogger(mockLoggerProvider);

    mockLogger = mock<Logger>();
    mockLoggerProvider.getLogger.calledWith('default').mockReturnValue(mockLogger);
  });

  describe('flush', () => {
    it('should flush without shutting down and not throw on failure', async () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      await subject.flush();
      mockLoggerProvider.forceFlush.mockRejectedValue(new Error('x'));
      await expect(subject.flush()).resolves.toBeUndefined();

      expect(mockLoggerProvider.shutdown).not.toHaveBeenCalled();
      consoleError.mockRestore();
    });
  });

  describe('shutdown', () => {
    it('should flush and then shut down the provider only once', async () => {
      await subject.shutdown();
      await subject.shutdown();

      expect(mockLoggerProvider.forceFlush).toHaveBeenCalledTimes(1);
      expect(mockLoggerProvider.shutdown).toHaveBeenCalledTimes(1);
      expect(mockLoggerProvider.forceFlush.mock.invocationCallOrder[0]).toBeLessThan(
        mockLoggerProvider.shutdown.mock.invocationCallOrder[0]!,
      );
    });

    it('should not throw when flushing fails', async () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      mockLoggerProvider.forceFlush.mockRejectedValue(new Error('flush failed'));

      await expect(subject.shutdown()).resolves.toBeUndefined();
      expect(consoleError).toHaveBeenCalled();
      consoleError.mockRestore();
    });
  });

  it('should log to the underlying LoggerProvider with invocationContext', () => {
    const mockContext = mock<Context>();
    vi.mocked(trace.setSpanContext).mockReturnValue(mockContext);

    subject.log({ ...testLogInfo, traceContext: testTraceContext });

    expect(trace.setSpanContext).toHaveBeenCalledWith(ROOT_CONTEXT, {
      traceId: 'abcdef1234567890abcdef1234567890',
      spanId: '1234567890abcdef',
      traceFlags: 1,
    });
    expect(mockLoggerProvider.getLogger).toHaveBeenCalledWith('default');
    expect(mockLogger.emit).toHaveBeenCalledWith(
      expect.objectContaining({
        timestamp: testLogInfo.timestamp,
        body: 'Test Message',
        severityText: 'info',
        severityNumber: 9,
        context: mockContext,
        attributes: {
          Category: 'TestCategory',
          HostInstanceId: 'Host123',
          ProcessId: '6789',
          AdditionalAttribute: 'AdditionalValue',
          LogLevel: 'info',
          InvocationId: '12345',
          LoggerName: 'TestLogger',
          Metadata: {
            key: 'value',
          },
        },
      }),
    );
  });

  it.each<{ traceParent?: string; message: string }>([
    {
      traceParent: 'invalid-trace-parent',
      message: 'invalid traceParent format',
    },
    {
      traceParent: '00-abcdef1234567890abcdef1234567890-1234567890abcdef', // missing last part
      message: 'missing last part of traceParent',
    },
    {
      traceParent: '00-abcdef1234567890abcdef1234567890-1234567890abcdef-01-extra', // extra part
      message: 'extra part in traceParent',
    },
    {
      traceParent: '00-abcdef1234567890abcdef1234567890-1234567890abcdef-01-invalid', // invalid last part
      message: 'invalid last part in traceParent',
    },
    {
      traceParent: undefined,
      message: 'undefined traceParent',
    },
  ])('should log to the underlying LoggerProvider without invocationContext if $message', ({ traceParent }) => {
    const invalidTraceContext: TraceContext = {
      traceParent,
      attributes: {
        Category: 'TestCategory',
        HostInstanceId: 'Host123',
        ProcessId: '6789',
      },
    };

    subject.log({ ...testLogInfo, traceContext: invalidTraceContext });

    expect(trace.setSpanContext).not.toHaveBeenCalled();
    expect(mockLoggerProvider.getLogger).toHaveBeenCalledWith('default');
    expect(mockLogger.emit).toHaveBeenCalledWith(
      expect.objectContaining({
        timestamp: testLogInfo.timestamp,
        body: 'Test Message',
        severityText: 'info',
        severityNumber: 9,
        attributes: {
          Category: 'TestCategory',
          HostInstanceId: 'Host123',
          ProcessId: '6789',
          LogLevel: 'info',
          InvocationId: '12345',
          LoggerName: 'TestLogger',
          Metadata: {
            key: 'value',
          },
        },
      }),
    );
  });

  it('should log to the underlying LoggerProvider without invocationContext if traceContext is undefined', () => {
    subject.log({ ...testLogInfo });

    expect(mockLoggerProvider.getLogger).toHaveBeenCalledWith('default');
    expect(mockLogger.emit).toHaveBeenCalledWith(
      expect.objectContaining({
        timestamp: testLogInfo.timestamp,
        body: 'Test Message',
        severityText: 'info',
        severityNumber: 9,
        attributes: {
          ProcessId: process.pid,
          LogLevel: 'info',
          InvocationId: '12345',
          LoggerName: 'TestLogger',
          Metadata: {
            key: 'value',
          },
        },
      }),
    );
  });

  it('should log to the underlying LoggerProvider without metadata if metadata is empty', () => {
    subject.log({ ...testLogInfo, metadata: {} });

    expect(mockLoggerProvider.getLogger).toHaveBeenCalledWith('default');
    expect(mockLogger.emit).toHaveBeenCalledWith(
      expect.objectContaining({
        timestamp: testLogInfo.timestamp,
        body: 'Test Message',
        severityText: 'info',
        severityNumber: 9,
        attributes: {
          ProcessId: process.pid,
          LogLevel: 'info',
          InvocationId: '12345',
          LoggerName: 'TestLogger',
        },
      }),
    );
  });
});
