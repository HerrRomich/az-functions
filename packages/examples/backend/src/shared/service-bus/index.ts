import { DefaultAzureCredential } from '@azure/identity';
import { ServiceBusClient } from '@azure/service-bus';
import { ContainerModule } from 'inversify';
import { APP_CONFIG } from '../app-config/index';
import { SERVICE_BUS_CLIENT } from './service-bus.model';
import { ServiceBusService } from './service-bus.service';

export * from './service-bus.model';

export const ServiceBusModule = new ContainerModule(({ bind }) => {
  bind(ServiceBusService).toSelf();
  bind(SERVICE_BUS_CLIENT).toDynamicValue(context => {
    const serviceBusNamespace = context.get(APP_CONFIG).serviceBusNamespaceFullyQualified;
    const credential = new DefaultAzureCredential();
    return new ServiceBusClient(serviceBusNamespace, credential);
  });
});
