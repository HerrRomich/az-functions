import { AzFunctionsRuntimeError, serviceIdentifier } from '@herrromich/az-functions';
import { ContainerModule } from 'inversify';
import { z } from 'zod';

export class ConfigError extends AzFunctionsRuntimeError {}

const ProcessEnvSchema = z.object({
  PersistenceConnectionString: z.string(),
  PersistenceSecureConnection: z.string().transform(value => value.toLowerCase() === 'true'),
  EventHubConnection__fullyQualifiedNamespace: z.string(),
  ServiceBusConnection__fullyQualifiedNamespace: z.string(),
  PersistenceSchema: z.string(),
  ApiClientId: z.uuid(),
  TenantId: z.uuid(),
});

export interface AppConfig {
  persistence: {
    connectionString: string;
    secureConnection: boolean;
    schema: string;
  };
  eventHubNamespaceFullyQualified: string;
  serviceBusNamespaceFullyQualified: string;
  apiClientId: string;
  tenantId: string;
}

export const APP_CONFIG = serviceIdentifier<AppConfig>('FleetSight.Config');

export const AppConfigModule = new ContainerModule(({ bind }) => {
  bind(APP_CONFIG).toDynamicValue(() => {
    const processEnvData = ProcessEnvSchema.safeParse(process.env);
    if (!processEnvData.success) {
      throw new ConfigError(`Invalid environment configuration: ${processEnvData.error.message}`);
    }
    const envData = processEnvData.data;
    return {
      persistence: {
        connectionString: envData.PersistenceConnectionString,
        secureConnection: envData.PersistenceSecureConnection,
        schema: envData.PersistenceSchema,
      },
      eventHubNamespaceFullyQualified: envData.EventHubConnection__fullyQualifiedNamespace,
      serviceBusNamespaceFullyQualified: envData.ServiceBusConnection__fullyQualifiedNamespace,
      apiClientId: envData.ApiClientId,
      tenantId: envData.TenantId,
    };
  });
});
