import { BindInWhenOnFluentSyntax, BindToFluentSyntax, ContainerModuleLoadOptions } from 'inversify';
import { TRIGGER_HANDLER_REGISTRATION_SERVICE } from 'shared';
import { mock, MockProxy } from 'vitest-mock-extended';
import { SERVICE_BUS_QUEUE_HANDLER_TYPE, SERVICE_BUS_TOPIC_HANDLER_TYPE, ServiceBusHandlersModule } from './index';
import { ServiceBusHandlerMetadataReader } from './service-bus-handler-metadata.reader';
import { ServiceBusHandlerRegistrationService } from './service-bus-handler-registration.service';
import { ServiceBusHandlerFactory } from './service-bus-handler.factory';
import { ServiceBusTriggerSupportFactory } from './service-bus-trigger-support.factory';
import { ServiceBusTriggersRegistrationService } from './service-bus-triggers-registration.service';

describe('service-bus-handler', () => {
  let mockLoadOptions: MockProxy<ContainerModuleLoadOptions>;
  let mockWhenNamed: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockLoadOptions = mock<ContainerModuleLoadOptions>();
    mockWhenNamed = vi.fn();
    mockLoadOptions.bind.mockImplementation(() => {
      const mockBinding = mock<BindToFluentSyntax<any>>();
      const mockInWhenOn = mock<BindInWhenOnFluentSyntax<any>>();
      mockInWhenOn.whenNamed.mockImplementation(mockWhenNamed);
      mockBinding.to.mockImplementation(() => mockInWhenOn);
      return mockBinding;
    });
  });

  it('should register 6 bindings', async () => {
    await ServiceBusHandlersModule.load(mockLoadOptions);

    expect(mockLoadOptions.bind).toHaveBeenCalledTimes(6);
  });

  it.each([
    [1, ServiceBusTriggerSupportFactory],
    [2, ServiceBusHandlerMetadataReader],
    [3, ServiceBusHandlerFactory],
    [6, ServiceBusTriggersRegistrationService],
  ])('should bind service %i to itself', async (position, service) => {
    await ServiceBusHandlersModule.load(mockLoadOptions);

    expect(mockLoadOptions.bind).toHaveBeenNthCalledWith(position, service);
    const mockBindSyntax = mockLoadOptions.bind.mock.results[position - 1]!.value as MockProxy<
      BindToFluentSyntax<unknown>
    >;
    expect(mockBindSyntax.toSelf).toHaveBeenCalled();
  });

  it.each([
    [4, SERVICE_BUS_QUEUE_HANDLER_TYPE],
    [5, SERVICE_BUS_TOPIC_HANDLER_TYPE],
  ])('should register registration service for handler type (binding %i)', async (position, type) => {
    await ServiceBusHandlersModule.load(mockLoadOptions);

    expect(mockLoadOptions.bind).toHaveBeenNthCalledWith(position, TRIGGER_HANDLER_REGISTRATION_SERVICE);
    const mockBindSyntax = mockLoadOptions.bind.mock.results[position - 1]!.value as MockProxy<
      BindToFluentSyntax<unknown>
    >;
    expect(mockBindSyntax.to).toHaveBeenCalledWith(ServiceBusHandlerRegistrationService);
    expect(mockWhenNamed).toHaveBeenCalledWith(type);
  });
});
