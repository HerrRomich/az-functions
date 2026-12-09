import { AUTHENTICATION_SERVICE } from '@herrromich/az-functions';
import { Container } from 'inversify';
import { BearerAuthenticationService } from './bearer-authentication.service';
import { BEARER_HTTP_AUTHENTICATION, SecurityModule } from './index';

describe('Security', () => {
  describe('SecurityModule', () => {
    let container: Container;

    beforeEach(() => {
      container = new Container({ defaultScope: 'Singleton' });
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
