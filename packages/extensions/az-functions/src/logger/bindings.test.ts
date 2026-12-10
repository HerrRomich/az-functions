import { AzureMonitorLogExporter } from '@azure/monitor-opentelemetry-exporter';
import { Resource, resourceFromAttributes } from '@opentelemetry/resources';
import { BatchLogRecordProcessor, LoggerProvider } from '@opentelemetry/sdk-logs';
import { ATTR_SERVICE_INSTANCE_ID, ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { ResolutionContext } from 'inversify';
import { getPartialFixture } from 'test-utilities';
import type { Mock } from 'vitest';
import { mock, MockProxy } from 'vitest-mock-extended';
import * as winston from 'winston';
import { bindLoggerFactory, bindOtelLoggerProvider, bindWinstonLogger } from './bindings';
import { AzFunctionsTransport } from './log-transport.service';
import { LOG_LEVELS, LOGGER_NAME_PROVIDER, LoggerNameProvider } from './logger.model';

vi.mock('./log-transport.service');
vi.mock('winston', async () => {
  const actual = await vi.importActual<typeof import('winston')>('winston');
  return {
    ...actual,
    createLogger: vi.fn(),
    format: {
      combine: vi.fn(),
      timestamp: vi.fn(),
      splat: vi.fn(),
      metadata: vi.fn(),
    },
  };
});
vi.mock('@opentelemetry/sdk-logs');
vi.mock('@opentelemetry/resources');
vi.mock('@azure/monitor-opentelemetry-exporter');

describe('logger bindings', () => {
  let mockContext: MockProxy<ResolutionContext>;

  beforeEach(() => {
    mockContext = mock<ResolutionContext>();
  });

  describe('bindWinstonLogger', () => {
    it('should create a winston logger with the provided transport', () => {
      const mockTransport = mock<AzFunctionsTransport>();
      const mockLogger = mock<winston.Logger>();
      mockLogger.child.mockReturnValue(mockLogger);

      mockContext.get.calledWith(winston.Logger).mockReturnValue(mockLogger);
      mockContext.get.calledWith(AzFunctionsTransport).mockReturnValue(mockTransport);

      const mockLoggerCreator = vi.mocked(winston.createLogger).mockImplementation(() => mockLogger);
      const mockCombinedFormat = mock<winston.Logform.Format>();
      const mockFormatter = vi.mocked(winston.format.combine).mockImplementation(() => mockCombinedFormat);
      const mockSplatFormat = mock<winston.Logform.Format>();
      vi.mocked(winston.format.splat).mockImplementation(() => mockSplatFormat);
      const mockTimestampFormat = mock<winston.Logform.Format>();
      vi.mocked(winston.format.timestamp).mockImplementation(() => mockTimestampFormat);
      const mockMetadataFormat = mock<winston.Logform.Format>();
      vi.mocked(winston.format.metadata).mockImplementation(() => mockMetadataFormat);

      const logger = bindWinstonLogger(mockContext);

      expect(logger).toBe(mockLogger);
      expect(mockLoggerCreator).toHaveBeenCalledWith({
        level: 'silly',
        levels: LOG_LEVELS,
        format: mockCombinedFormat,
        transports: [mockTransport],
      });
      expect(mockFormatter).toHaveBeenCalledWith(mockTimestampFormat, mockSplatFormat, mockMetadataFormat);
    });
  });

  describe('bindLoggerFactory', () => {
    let mockLogger: MockProxy<winston.Logger>;
    let mockExpectedLogger: MockProxy<winston.Logger>;
    let nameProvider: Mock<LoggerNameProvider>;
    let mockContext: MockProxy<ResolutionContext>;

    beforeEach(() => {
      mockLogger = mock<winston.Logger>();
      nameProvider = vi.fn<LoggerNameProvider>().mockReturnValue('testLogger');

      mockContext = mock<ResolutionContext>();
      mockContext.get.calledWith(winston.Logger).mockReturnValue(mockLogger);
      mockContext.get
        .calledWith(LOGGER_NAME_PROVIDER, expect.objectContaining({ optional: true }))
        .mockReturnValue(nameProvider);

      mockExpectedLogger = mock<winston.Logger>();
      mockLogger.child.mockReturnValue(mockExpectedLogger);
    });

    it('should provide a logger factory with name provider', () => {
      const loggerFactory = bindLoggerFactory(mockContext);

      const actualLogger = loggerFactory();

      expect(actualLogger).toBe(mockExpectedLogger);
      expect(nameProvider).toHaveBeenCalled();
      expect(mockLogger.child).toHaveBeenCalledWith({ loggerName: 'testLogger' });
    });

    it('should provide a logger factory with name provider but using custom logger name', () => {
      const loggerFactory = bindLoggerFactory(mockContext);

      const actualLogger = loggerFactory('customLogger');

      expect(actualLogger).toBe(mockExpectedLogger);
      expect(nameProvider).not.toHaveBeenCalled();
      expect(mockLogger.child).toHaveBeenCalledWith({ loggerName: 'customLogger' });
    });

    it('should provide a logger factory without name provider', () => {
      mockContext.get
        .calledWith(LOGGER_NAME_PROVIDER, expect.objectContaining({ optional: true }))
        .mockReturnValue(undefined);
      const loggerFactory = bindLoggerFactory(mockContext);

      const actualLogger = loggerFactory();

      expect(actualLogger).toBe(mockExpectedLogger);
      expect(nameProvider).not.toHaveBeenCalled();
      expect(mockLogger.child).toHaveBeenCalledWith({ loggerName: '' });
    });
  });

  describe('bindOtelLoggerProvider', () => {
    it('should bind logger provider with the provided configuration', () => {
      const mockLoggerProvider = mock<LoggerProvider>();
      const mockProviderCreator = vi.mocked(LoggerProvider).mockImplementation(function () {
        return mockLoggerProvider;
      });
      const mockResource = getPartialFixture<Resource>();
      const mockResourceCreator = vi.mocked(resourceFromAttributes).mockReturnValue(mockResource);
      const mockBatchProcessor = mock<BatchLogRecordProcessor>();
      const mockProcessorCreator = vi.mocked(BatchLogRecordProcessor).mockImplementation(function () {
        return mockBatchProcessor;
      });
      const mockExporter = mock<AzureMonitorLogExporter>();
      const mockExporterCreator = vi.mocked(AzureMonitorLogExporter).mockImplementation(function () {
        return mockExporter;
      });

      const testOtelConfiguration = {
        applicationInsightsConnectionString: 'test-connection-string',
        serviceName: 'test-service',
        serviceInstanceId: 'test-instance-id',
        serviceVersion: '1.0.0',
      };

      const loggerProvider = bindOtelLoggerProvider(testOtelConfiguration);

      expect(loggerProvider).toBe(mockLoggerProvider);
      expect(mockProviderCreator).toHaveBeenCalledWith({ resource: mockResource, processors: [mockBatchProcessor] });
      expect(mockResourceCreator).toHaveBeenCalledWith({
        [ATTR_SERVICE_NAME]: testOtelConfiguration.serviceName,
        [ATTR_SERVICE_INSTANCE_ID]: testOtelConfiguration.serviceInstanceId,
        [ATTR_SERVICE_VERSION]: testOtelConfiguration.serviceVersion,
      });
      expect(mockProcessorCreator).toHaveBeenCalledWith(mockExporter);
      expect(mockExporterCreator).toHaveBeenCalledWith({
        connectionString: testOtelConfiguration.applicationInsightsConnectionString,
      });
    });
  });
});
