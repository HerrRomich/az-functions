import { APP_CONFIG, AppConfig } from '@fleet-sight/shared/app-config';
import { Logger, LOGGER_FACTORY, STARTUP_SERVICE } from '@herrromich/az-functions';
import { Container } from 'inversify';
import { mock, MockProxy } from 'vitest-mock-extended';
import { StartupModule } from '.';
import { FleetSightDatasource } from '../persistence';
import { HashUtilitiesService } from '../utils';
import { MIGRATION } from './migration.model';
import { InitialMigration } from './migrations/2024-06-01T12_00_00-initial/2024-06-01T12_00_00-initial.migration';
import { StartupService } from './startup.service';

describe('StartupModule', () => {
  let mockLogger: MockProxy<Logger>;
  let container: Container;

  beforeEach(() => {
    mockLogger = mock<Logger>();
    container = new Container();
    container.bind(LOGGER_FACTORY).toFactory(() => () => mockLogger);
    container.bind(APP_CONFIG).toConstantValue({
      persistence: {
        connectionString: 'test-connection-string',
        secureConnection: false,
        schema: 'test-schema',
      },
      eventHubNamespaceFullyQualified: 'test.servicebus.windows.net',
      serviceBusNamespaceFullyQualified: 'test.servicebus.windows.net',
      apiClientId: '00000000-0000-4000-8000-000000000001',
      tenantId: '00000000-0000-4000-8000-000000000002',
    } satisfies AppConfig);

    container.bind(FleetSightDatasource).toConstantValue(mock<FleetSightDatasource>());
    container.bind(HashUtilitiesService).toConstantValue(mock<HashUtilitiesService>());
  });

  it('should load StartupModule without errors', () => {
    container.loadSync(StartupModule);
    const startupService = container.get(STARTUP_SERVICE);
    const migrations = container.getAll(MIGRATION);

    expect(container.isBound(STARTUP_SERVICE)).toBe(true);
    expect(startupService).toBeInstanceOf(StartupService);

    expect(migrations.length).toEqual(1);
    expect(migrations[0]).toBeInstanceOf(InitialMigration);
  });
});
