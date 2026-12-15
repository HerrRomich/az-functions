import { InvocationContext } from '@azure/functions';
import { PLATFORM_CONTEXT_MANAGER, PLATFORM_CONTEXT_PROVIDER, PlatformContextManager } from 'context';
import { Container } from 'inversify';
import { Logger } from 'logger';
import { getPartialFixture } from 'test-utilities';
import { mock, mockFn, MockProxy } from 'vitest-mock-extended';
import { ServiceBusHandlerFactory } from './service-bus-handler.factory';
import { ServiceBusTriggerSupportFactory } from './service-bus-trigger-support.factory';
import { ServiceBusTriggerRegistration } from './service-bus-triggers-registration.service';

describe('ServiceBusHandlerFactory', () => {
  const testRegistrationData = getPartialFixture<ServiceBusTriggerRegistration>({
    triggerMetadata: {
      args: [
        {
          type: 'invocationContext',
        },
        {
          type: 'messages',
        },
      ],
      cardinality: 'many',
    },
  });

  let mockLogger: MockProxy<Logger>;
  let mockPlatformContainer: MockProxy<Container>;
  let mockContextManager: MockProxy<PlatformContextManager>;
  let mockContextProvider: MockProxy<PlatformContextManager>;
  let mockServiceBusTriggerService: MockProxy<ServiceBusTriggerSupportFactory>;
  let subject: ServiceBusHandlerFactory;

  const mockContext = mock<InvocationContext>();
  let mockMethod: ReturnType<typeof mockFn<(...args: unknown[]) => Promise<void>>>;

  beforeEach(() => {
    mockLogger = mock<Logger>();
    mockContextManager = mock<PlatformContextManager>();
    mockContextManager.runWith.mockImplementation((context, fn) => fn());

    mockContextProvider = mock<PlatformContextManager>();

    mockPlatformContainer = mock<Container>();
    mockPlatformContainer.get.calledWith(PLATFORM_CONTEXT_MANAGER).mockReturnValue(mockContextManager);
    mockPlatformContainer.get.calledWith(PLATFORM_CONTEXT_PROVIDER).mockReturnValue(mockContextProvider);

    mockServiceBusTriggerService = mock<ServiceBusTriggerSupportFactory>();

    subject = new ServiceBusHandlerFactory(() => mockLogger, mockPlatformContainer, mockServiceBusTriggerService);

    mockMethod = mockFn<(...args: unknown[]) => Promise<void>>().mockResolvedValue(undefined);
  });

  describe('createHandler', () => {
    it('should create a handler that invokes the provided method with the correct arguments', async () => {
      const mockMessages = ['message1', 'message2'];

      const mockArgsProvider = vi.fn().mockResolvedValue(['arg1Value', 'arg2Value']);
      mockServiceBusTriggerService.buildArgProviders.mockReturnValue(mockArgsProvider);

      const handler = subject.createHandler(testRegistrationData, mockMethod);
      await handler(mockMessages, mockContext);

      expect(mockServiceBusTriggerService.buildArgProviders).toHaveBeenCalledWith(
        testRegistrationData.triggerMetadata.args,
        testRegistrationData.triggerMetadata.cardinality,
      );
      expect(mockArgsProvider).toHaveBeenCalledWith(mockMessages, mockContext);
      expect(mockMethod).toHaveBeenCalledWith('arg1Value', 'arg2Value');
    });

    it('should log errors if the method throws an error', async () => {
      const mockMessages = ['message1', 'message2'];
      const testError = new Error('Test error');

      const mockArgsProvider = vi.fn().mockResolvedValue(['arg1Value', 'arg2Value']);
      mockServiceBusTriggerService.buildArgProviders.mockReturnValue(mockArgsProvider);
      mockMethod.mockRejectedValue(testError);

      const handler = subject.createHandler(testRegistrationData, mockMethod);
      await handler(mockMessages, mockContext);

      expect(mockMethod).toHaveBeenCalledWith('arg1Value', 'arg2Value');
      expect(mockLogger.error).toHaveBeenCalledWith('Error processing Service Bus message', {
        messages: mockMessages,
        triggerMetadata: mockContext.triggerMetadata,
        error: testError,
      });
    });
  });
});
