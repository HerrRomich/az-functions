import { TriggerHandlerMetadataReader } from 'shared';
import { mock, MockProxy } from 'vitest-mock-extended';
import { EVENT_HUB_HANDLER_TYPE, EventHubHandlerMetadata, EventHubTriggerMetadata } from './decorators/index';
import { EventHubHandlerMetadataReader } from './event-hub-handler-metadata.reader';

describe('EventHubHandlerMetadataReader', () => {
  class TestController {}

  let mockMetadataReader: MockProxy<TriggerHandlerMetadataReader>;

  let subject: EventHubHandlerMetadataReader;

  beforeEach(() => {
    mockMetadataReader = mock<TriggerHandlerMetadataReader>();

    subject = new EventHubHandlerMetadataReader(mockMetadataReader);
  });

  it('should read handler class metadata expecting the event hub handler type', () => {
    const metadata = { type: EVENT_HUB_HANDLER_TYPE } as EventHubHandlerMetadata;
    mockMetadataReader.getTypedHandlerClassMetadata.mockReturnValue(metadata);

    const result = subject.getHandlerClassMetadata(TestController);

    expect(result).toBe(metadata);
    expect(mockMetadataReader.getTypedHandlerClassMetadata).toHaveBeenCalledWith(TestController, [
      EVENT_HUB_HANDLER_TYPE,
    ]);
  });

  it('should read trigger metadata expecting the event hub handler type', () => {
    const metadata = { type: EVENT_HUB_HANDLER_TYPE } as unknown as EventHubTriggerMetadata;
    mockMetadataReader.getTypedTriggerMetadata.mockReturnValue(metadata);

    const result = subject.getTriggerMetadata(TestController, 'test-trigger');

    expect(result).toBe(metadata);
    expect(mockMetadataReader.getTypedTriggerMetadata).toHaveBeenCalledWith(
      TestController,
      'test-trigger',
      EVENT_HUB_HANDLER_TYPE,
    );
  });
});
