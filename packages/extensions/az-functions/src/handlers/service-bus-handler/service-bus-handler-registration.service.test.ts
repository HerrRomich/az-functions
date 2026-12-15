import { app } from '@azure/functions';
import { BindToFluentSyntax, Container } from 'inversify';
import { getPartialFixture } from 'test-utilities';
import { mock, mockFn, MockProxy } from 'vitest-mock-extended';
import { ServiceBusHandlerRegistrationService } from './service-bus-handler-registration.service';
import { ServiceBusHandlerFactory, ServiceBusTriggerHandler } from './service-bus-handler.factory';
import {
  ServiceBusTriggerRegistration,
  ServiceBusTriggersRegistrationService,
} from './service-bus-triggers-registration.service';

vi.mock('@azure/functions');

describe('ServiceBusHandlerRegistrationService', () => {
  const mockedAppServiceBusQueue = vi.mocked(app.serviceBusQueue);
  const mockedAppServiceBusTopic = vi.mocked(app.serviceBusTopic);

  let mockPlatformContainer: MockProxy<Container>;
  let mockFluentSyntax: MockProxy<BindToFluentSyntax<any>>;
  let mockHandlerFactory: MockProxy<ServiceBusHandlerFactory>;
  let mockTriggersRegistrationService: MockProxy<ServiceBusTriggersRegistrationService>;
  let subject: ServiceBusHandlerRegistrationService;

  beforeEach(() => {
    mockPlatformContainer = mock<Container>();
    mockFluentSyntax = mock<BindToFluentSyntax<any>>();
    mockPlatformContainer.bind.mockReturnValue(mockFluentSyntax);
    mockHandlerFactory = mock<ServiceBusHandlerFactory>();
    mockTriggersRegistrationService = mock<ServiceBusTriggersRegistrationService>();
    subject = new ServiceBusHandlerRegistrationService(
      mockPlatformContainer,
      mockHandlerFactory,
      mockTriggersRegistrationService,
    );
  });

  describe('register', () => {
    const mockTestMethod = mockFn<(rg1: string, rg2: string) => void>();
    class TestServiceBusHandler {
      async handleServiceBusTrigger(arg1: string, arg2: string): Promise<void> {
        mockTestMethod(arg1, arg2);
      }
    }

    const testRegistration = getPartialFixture<ServiceBusTriggerRegistration>({
      triggerId: 'test-trigger',
      handlerMetadata: {
        type: 'service-bus-handler',
        connection: 'test-connection',
      },
      triggerMetadata: {
        type: 'service-bus-queue-trigger',
        queueName: 'test-queue',
        isSessionsEnabled: true,
        cardinality: 'many',
        extraInputs: [],
        extraOutputs: [],
      },
      triggerMethod: 'handleServiceBusTrigger',
    });

    let mockHandler: ReturnType<typeof mockFn<ServiceBusTriggerHandler>>;
    let handlerInstance: TestServiceBusHandler;

    beforeEach(() => {
      mockHandler = mockFn<ServiceBusTriggerHandler>();
      mockPlatformContainer.get.calledWith(TestServiceBusHandler).mockReturnValue(new TestServiceBusHandler());
      mockHandlerFactory.createHandler.mockReturnValue(mockHandler);

      handlerInstance = new TestServiceBusHandler();
      mockPlatformContainer.get.calledWith(TestServiceBusHandler).mockReturnValue(handlerInstance);

      mockTriggersRegistrationService.registerTriggers.mockImplementation((_, registerFn) => {
        registerFn(testRegistration);
      });
    });

    it('should bind the service bus handler class to the platform container and register its triggers', () => {
      subject.register(TestServiceBusHandler);

      expect(mockPlatformContainer.bind).toHaveBeenCalledWith(TestServiceBusHandler);
      expect(mockFluentSyntax.toSelf).toHaveBeenCalled();
      expect(mockPlatformContainer.get).toHaveBeenCalledWith(TestServiceBusHandler);
      expect(mockTriggersRegistrationService.registerTriggers).toHaveBeenCalledWith(
        TestServiceBusHandler,
        expect.any(Function),
      );
    });

    it('should register the service bus triggers with the correct handler factory', async () => {
      subject.register(TestServiceBusHandler);

      const handlerFactoryFunction = mockTriggersRegistrationService.registerTriggers.mock.calls[0]![1];
      handlerFactoryFunction(testRegistration);

      expect(mockHandlerFactory.createHandler).toHaveBeenCalledWith(testRegistration, expect.any(Function));
      expect(mockedAppServiceBusQueue).toHaveBeenCalledWith('test-trigger', {
        connection: 'test-connection',
        queueName: 'test-queue',
        isSessionsEnabled: true,
        autoCompleteMessages: undefined,
        sdkBinding: undefined,
        cardinality: 'many',
        extraInputs: [],
        extraOutputs: [],
        handler: mockHandler,
      });
    });

    it('should register a topic trigger for a topic handler', () => {
      const topicRegistration = getPartialFixture<ServiceBusTriggerRegistration>({
        ...testRegistration,
        triggerMetadata: {
          type: 'service-bus-topic-trigger',
          topicName: 'test-topic',
          subscriptionName: 'test-subscription',
          cardinality: 'many',
          extraInputs: [],
          extraOutputs: [],
        },
      });

      subject.register(TestServiceBusHandler);
      mockTriggersRegistrationService.registerTriggers.mock.calls[0]![1](topicRegistration);

      expect(mockedAppServiceBusTopic).toHaveBeenCalledWith('test-trigger', {
        connection: 'test-connection',
        topicName: 'test-topic',
        subscriptionName: 'test-subscription',
        isSessionsEnabled: undefined,
        cardinality: 'many',
        extraInputs: [],
        extraOutputs: [],
        handler: mockHandler,
      });
    });

    it('should call the correct method on the handler instance when the trigger is invoked', async () => {
      const handlerInstance = new TestServiceBusHandler();
      mockPlatformContainer.get.calledWith(TestServiceBusHandler).mockReturnValue(handlerInstance);

      subject.register(TestServiceBusHandler);

      const handlerFactoryFunction = mockTriggersRegistrationService.registerTriggers.mock.calls[0]![1];
      handlerFactoryFunction(testRegistration);

      const method = mockHandlerFactory.createHandler.mock.calls[0]![1];
      await method('arg1', 'arg2');
      expect(mockTestMethod).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });
});
