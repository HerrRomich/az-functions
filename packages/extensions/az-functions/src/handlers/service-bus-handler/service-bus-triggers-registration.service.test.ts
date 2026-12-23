import { Logger } from 'logger';
import { TriggerHandlerMetadataError } from 'shared';
import { getPartialFixture } from 'test-utilities';
import { mock, mockFn, MockProxy } from 'vitest-mock-extended';
import { ServiceBusHandlerClassMetadata, ServiceBusTriggerMetadata } from './decorators/index';
import { ServiceBusHandlerMetadataReader } from './service-bus-handler-metadata.reader';
import { RegisterCallback, ServiceBusTriggersRegistrationService } from './service-bus-triggers-registration.service';

describe('ServiceBusTriggersRegistrationService', () => {
  let mockMetadataReader: MockProxy<ServiceBusHandlerMetadataReader>;
  let subject: ServiceBusTriggersRegistrationService;

  beforeEach(() => {
    mockMetadataReader = mock<ServiceBusHandlerMetadataReader>();
    subject = new ServiceBusTriggersRegistrationService(() => mock<Logger>(), mockMetadataReader);
  });

  describe('registerOperation', () => {
    class TestHandlerClass {
      testTriggerMethod1() {
        /* empty */
      }
      testTriggerMethod2() {
        /* empty */
      }
      testNonTriggerMethod() {
        /* empty */
      }
    }
    const testMetadata = getPartialFixture<ServiceBusHandlerClassMetadata>({});

    beforeEach(() => {
      mockMetadataReader.getHandlerClassMetadata.calledWith(TestHandlerClass).mockReturnValue(testMetadata);
    });

    it('should register trigger', () => {
      const testControllerOp1Metadata = getPartialFixture<ServiceBusTriggerMetadata>({
        triggerId: 'my-operation',
      });
      mockMetadataReader.getTriggerMetadata
        .calledWith(TestHandlerClass, 'testTriggerMethod1')
        .mockReturnValue(testControllerOp1Metadata);
      const testControllerOp2Metadata = getPartialFixture<ServiceBusTriggerMetadata>({});
      mockMetadataReader.getTriggerMetadata
        .calledWith(TestHandlerClass, 'testTriggerMethod2')
        .mockReturnValue(testControllerOp2Metadata);
      mockMetadataReader.getTriggerMetadata
        .calledWith(TestHandlerClass, 'testNonTriggerMethod')
        .mockImplementation(() => {
          throw new TriggerHandlerMetadataError('No trigger metadata found for method testNonTriggerMethod');
        });
      const mockRegisterCallBack = mockFn<RegisterCallback>();

      subject.registerTriggers(TestHandlerClass, mockRegisterCallBack);

      expect(mockMetadataReader.getHandlerClassMetadata).toHaveBeenCalledWith(TestHandlerClass);
      expect(mockMetadataReader.getTriggerMetadata).toHaveBeenCalledWith(TestHandlerClass, 'testTriggerMethod1');
      expect(mockMetadataReader.getTriggerMetadata).toHaveBeenCalledWith(TestHandlerClass, 'testTriggerMethod2');
      expect(mockRegisterCallBack).toHaveBeenCalledTimes(2);
      expect(mockRegisterCallBack).toHaveBeenCalledWith({
        triggerId: 'my-operation',
        handlerMetadata: testMetadata,
        triggerMetadata: testControllerOp1Metadata,
        triggerMethod: 'testTriggerMethod1',
      });
      expect(mockRegisterCallBack).toHaveBeenCalledWith({
        triggerId: 'testTriggerMethod2',
        handlerMetadata: testMetadata,
        triggerMetadata: testControllerOp2Metadata,
        triggerMethod: 'testTriggerMethod2',
      });
    });

    it('should throw if an error is thrown while getting trigger metadata', () => {
      const testError = new Error('Unexpected error while getting trigger metadata');
      mockMetadataReader.getTriggerMetadata
        .calledWith(TestHandlerClass, 'testTriggerMethod1')
        .mockImplementation(() => {
          throw testError;
        });
      const mockRegisterCallBack = mockFn<RegisterCallback>();

      expect(() => {
        subject.registerTriggers(TestHandlerClass, mockRegisterCallBack);
      }).toThrow(testError);
    });
  });
});
