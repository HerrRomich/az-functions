import { AUTHENTICATION_SERVICE } from '@herrromich/az-functions';
import { Container } from 'inversify';
import { APP_CONFIG, AppConfig } from '../app-config';
import { BearerAuthenticationService } from './bearer-authentication.service';
import { BEARER_HTTP_AUTHENTICATION, SecurityModule } from './index';

describe('Security', () => {
  describe('SecurityModule', () => {
    let container: Container;

    beforeEach(() => {
      container = new Container({ defaultScope: 'Singleton' });
      container.bind(APP_CONFIG).toConstantValue({
        persistence: {
          connectionString: 'test-connection-string',
          secureConnection: false,
          schema: 'test-schema',
        },
        eventHubNamespaceFullyQualified: 'test.servicebus.windows.net',
        apiClientId: '00000000-0000-4000-8000-000000000001',
        tenantId: '00000000-0000-4000-8000-000000000002',
      } satisfies AppConfig);
    });

    it('should load SecurityModule without errors', () => {
      container.loadSync(SecurityModule);

      const authenticationService = container.get(AUTHENTICATION_SERVICE, {
        name: BEARER_HTTP_AUTHENTICATION,
      });

      expect(authenticationService).toBeInstanceOf(BearerAuthenticationService);
    });
  });
});
