import { TriggerHandlerMetadataReader } from 'shared';
import { mock, MockProxy } from 'vitest-mock-extended';
import {
  SERVICE_BUS_HANDLER_TYPE,
  SERVICE_BUS_QUEUE_TRIGGER_TYPE,
  SERVICE_BUS_TOPIC_TRIGGER_TYPE,
  ServiceBusHandlerMetadata,
  ServiceBusTriggerMetadata,
} from './decorators/index';
import { ServiceBusHandlerMetadataReader } from './service-bus-handler-metadata.reader';

describe('ServiceBusHandlerMetadataReader', () => {
  class TestController {}

  let mockMetadataReader: MockProxy<TriggerHandlerMetadataReader>;

  let subject: ServiceBusHandlerMetadataReader;

  beforeEach(() => {
    mockMetadataReader = mock<TriggerHandlerMetadataReader>();

    subject = new ServiceBusHandlerMetadataReader(mockMetadataReader);
  });

  it('should read the common service bus handler class metadata', () => {
    const metadata = { type: SERVICE_BUS_HANDLER_TYPE } as ServiceBusHandlerMetadata;
    mockMetadataReader.getTypedHandlerClassMetadata.mockReturnValue(metadata);

    const result = subject.getHandlerClassMetadata(TestController);

    expect(result).toBe(metadata);
    expect(mockMetadataReader.getTypedHandlerClassMetadata).toHaveBeenCalledWith(TestController, [
      SERVICE_BUS_HANDLER_TYPE,
    ]);
  });

  it('should read queue and topic trigger metadata', () => {
    const metadata = { type: SERVICE_BUS_QUEUE_TRIGGER_TYPE } as ServiceBusTriggerMetadata;
    mockMetadataReader.getTypedTriggerMetadata.mockReturnValue(metadata);

    const result = subject.getTriggerMetadata(TestController, 'test-trigger');

    expect(result).toBe(metadata);
    expect(mockMetadataReader.getTypedTriggerMetadata).toHaveBeenCalledWith(TestController, 'test-trigger', [
      SERVICE_BUS_QUEUE_TRIGGER_TYPE,
      SERVICE_BUS_TOPIC_TRIGGER_TYPE,
    ]);
  });
});
