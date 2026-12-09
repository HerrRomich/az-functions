import { AppConfigModule } from '@fleet-sight/shared/app-config/index';
import { ApplicationCustomersModule } from '@fleet-sight/shared/domain/customers/index';
import { ApplicationFleetModule } from '@fleet-sight/shared/domain/fleet/index';
import { ApplicationOrdersModule } from '@fleet-sight/shared/domain/orders/index';
import { LoggerModule } from '@fleet-sight/shared/logger/index';
import { PersistenceModule } from '@fleet-sight/shared/persistence/index';
import { SecurityModule } from '@fleet-sight/shared/security/index';
import { StartupModule } from '@fleet-sight/shared/startup/index';
import { UtilitiesModule } from '@fleet-sight/shared/utils/index';
import { startPlatform } from '@herrromich/az-functions';
import { platformContainer } from './index';
import { ConsoleRestModule, OrdersRestModule } from './interfaces/rest';

jest.mock('@herrromich/az-functions', () => {
  const originalModule = jest.requireActual('@herrromich/az-functions');
  return {
    ...originalModule,
    startPlatform: jest.fn(),
  };
});

describe('start', () => {
  beforeAll(async () => {
    await import('.');
  });

  it('should load the platform container', () => {
    expect(platformContainer.load).toHaveBeenCalledWith(
      AppConfigModule,
      PersistenceModule,
      StartupModule,
      SecurityModule,
      UtilitiesModule,
      LoggerModule,
      ConsoleRestModule,
      OrdersRestModule,
      ApplicationFleetModule,
      ApplicationOrdersModule,
      ApplicationCustomersModule,
    );
  });

  it('should start the platform', () => {
    expect(startPlatform).toHaveBeenCalledWith(platformContainer);
  });
});
