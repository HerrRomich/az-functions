import { ContainerModule } from 'inversify';
import { TRIGGER_HANDLER_REGISTRATION_SERVICE } from 'shared';
import { SERVICE_BUS_QUEUE_HANDLER_TYPE, SERVICE_BUS_TOPIC_HANDLER_TYPE } from './decorators/index';
import { ServiceBusHandlerMetadataReader } from './service-bus-handler-metadata.reader';
import { ServiceBusHandlerRegistrationService } from './service-bus-handler-registration.service';
import { ServiceBusHandlerFactory } from './service-bus-handler.factory';
import { ServiceBusTriggerSupportFactory } from './service-bus-trigger-support.factory';
import { ServiceBusTriggersRegistrationService } from './service-bus-triggers-registration.service';

export * from './decorators/index';
export { ServiceBusMessageWrapper } from './service-bus-handler.model';

export const ServiceBusHandlersModule = new ContainerModule(({ bind }) => {
  bind(ServiceBusTriggerSupportFactory).toSelf();
  bind(ServiceBusHandlerMetadataReader).toSelf();
  bind(ServiceBusHandlerFactory).toSelf();
  bind(TRIGGER_HANDLER_REGISTRATION_SERVICE)
    .to(ServiceBusHandlerRegistrationService)
    .whenNamed(SERVICE_BUS_QUEUE_HANDLER_TYPE);
  bind(TRIGGER_HANDLER_REGISTRATION_SERVICE)
    .to(ServiceBusHandlerRegistrationService)
    .whenNamed(SERVICE_BUS_TOPIC_HANDLER_TYPE);
  bind(ServiceBusTriggersRegistrationService).toSelf();
});
