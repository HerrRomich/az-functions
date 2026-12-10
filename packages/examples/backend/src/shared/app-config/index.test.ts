import { Container } from 'inversify';
import { APP_CONFIG, AppConfigModule, ConfigError } from './index';

describe('App config', () => {
  const OLD_ENV = process.env;
  let container: Container;

  beforeEach(() => {
    process.env = { ...OLD_ENV };
    container = new Container({ defaultScope: 'Singleton' });
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  it('should bind and retrieve APP_CONFIG correctly', () => {
    process.env = {
      PersistenceConnectionString: 'test-connection-string',
      PersistenceSecureConnection: 'false',
      PersistenceSchema: 'test-schema',
      EventHubConnection__fullyQualifiedNamespace: 'test.servicebus.windows.net',
      ApiClientId: '00000000-0000-4000-8000-000000000001',
      TenantId: '00000000-0000-4000-8000-000000000002',
    };
    container.loadSync(AppConfigModule);

    const appConfig = container.get(APP_CONFIG);

    expect(appConfig).toEqual({
      persistence: {
        connectionString: 'test-connection-string',
        secureConnection: false,
        schema: 'test-schema',
      },
      eventHubNamespace: 'test.servicebus.windows.net',
      apiClientId: '00000000-0000-4000-8000-000000000001',
      tenantId: '00000000-0000-4000-8000-000000000002',
    });
  });

  it('should throw error if environment variables are missing', () => {
    process.env = {};
    expect(() => {
      container.loadSync(AppConfigModule);
      container.get(APP_CONFIG);
    }).toThrowWithMessage(ConfigError, /^Invalid environment configuration:/);
  });
});
