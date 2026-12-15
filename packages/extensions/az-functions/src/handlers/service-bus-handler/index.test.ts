import {
  BindInWhenOnFluentSyntax,
  BindOnFluentSyntax,
  BindToFluentSyntax,
  ContainerModuleLoadOptions,
  MetadataName,
} from 'inversify';
import { TRIGGER_HANDLER_REGISTRATION_SERVICE } from 'shared';
import type { Mock } from 'vitest';
import { mock, MockProxy } from 'vitest-mock-extended';
import { SERVICE_BUS_HANDLER_TYPE, ServiceBusHandlersModule } from './index';
import { ServiceBusHandlerMetadataReader } from './service-bus-handler-metadata.reader';
import { ServiceBusHandlerRegistrationService } from './service-bus-handler-registration.service';
import { ServiceBusHandlerFactory } from './service-bus-handler.factory';
import { ServiceBusTriggerSupportFactory } from './service-bus-trigger-support.factory';
import { ServiceBusTriggersRegistrationService } from './service-bus-triggers-registration.service';

describe('service-bus-handler', () => {
  let mockLoadOptions: MockProxy<ContainerModuleLoadOptions>;
  let mockWhenNamed: Mock<(name: MetadataName) => BindOnFluentSyntax<any>>;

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

  it('should register 5 bindings', async () => {
    await ServiceBusHandlersModule.load(mockLoadOptions);

    expect(mockLoadOptions.bind).toHaveBeenCalledTimes(5);
  });

  it.each([
    [1, ServiceBusTriggerSupportFactory],
    [2, ServiceBusHandlerMetadataReader],
    [3, ServiceBusHandlerFactory],
    [5, ServiceBusTriggersRegistrationService],
  ])('should bind service %i to itself', async (position, service) => {
    await ServiceBusHandlersModule.load(mockLoadOptions);

    expect(mockLoadOptions.bind).toHaveBeenNthCalledWith(position, service);
    const mockBindSyntax = mockLoadOptions.bind.mock.results[position - 1]!.value as MockProxy<
      BindToFluentSyntax<unknown>
    >;
    expect(mockBindSyntax.toSelf).toHaveBeenCalled();
  });

  it('should register the handler registration service for the common Service Bus handler type', async () => {
    await ServiceBusHandlersModule.load(mockLoadOptions);

    expect(mockLoadOptions.bind).toHaveBeenNthCalledWith(4, TRIGGER_HANDLER_REGISTRATION_SERVICE);
    const mockBindSyntax = mockLoadOptions.bind.mock.results[3]!.value as MockProxy<BindToFluentSyntax<unknown>>;
    expect(mockBindSyntax.to).toHaveBeenCalledWith(ServiceBusHandlerRegistrationService);
    expect(mockWhenNamed).toHaveBeenCalledWith(SERVICE_BUS_HANDLER_TYPE);
  });
});
