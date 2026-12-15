import { AppConfigModule } from '@fleet-sight/shared/app-config/index';
import { ApplicationCustomersModule } from '@fleet-sight/shared/domain/customers/index';
import { ApplicationFleetModule } from '@fleet-sight/shared/domain/fleet/index';
import { ApplicationOrdersModule } from '@fleet-sight/shared/domain/orders/index';
import { EventHubModule } from '@fleet-sight/shared/event-nub/index';
import { LoggerModule } from '@fleet-sight/shared/logger/index';
import { PersistenceModule } from '@fleet-sight/shared/persistence/index';
import { RedisModule } from '@fleet-sight/shared/redis';
import { SecurityModule } from '@fleet-sight/shared/security/index';
import { ServiceBusModule } from '@fleet-sight/shared/service-bus';
import { StartupModule } from '@fleet-sight/shared/startup/index';
import { UtilitiesModule } from '@fleet-sight/shared/utils/index';
import { startPlatform } from '@herrromich/az-functions';
import { EventHubHandlers } from './interfaces/event-hub';
import { ConsoleRestModule, HttpControllers, OrdersRestModule, RestApplications } from './interfaces/rest';
import { ServiceBusHandlers } from './interfaces/service-bus';

vi.mock('@herrromich/az-functions', async () => {
  const originalModule = await vi.importActual('@herrromich/az-functions');
  return {
    ...originalModule,
    startPlatform: vi.fn(),
  };
});

describe('start', () => {
  beforeAll(async () => {
    await import('./index');
  });

  it('should register all application modules', () => {
    const [platformConfig] = vi.mocked(startPlatform).mock.calls[0]!;
    expect(platformConfig.modules).toEqual([
      AppConfigModule,
      PersistenceModule,
      StartupModule,
      SecurityModule,
      UtilitiesModule,
      LoggerModule,
      RedisModule,
      EventHubModule,
      ServiceBusModule,
      ConsoleRestModule,
      OrdersRestModule,
      ApplicationFleetModule,
      ApplicationOrdersModule,
      ApplicationCustomersModule,
    ]);
  });

  it('should register all trigger handlers and REST applications', () => {
    const [platformConfig] = vi.mocked(startPlatform).mock.calls[0]!;
    expect(platformConfig.triggerHandlerClasses).toEqual([
      ...HttpControllers,
      ...EventHubHandlers,
      ...ServiceBusHandlers,
    ]);
    expect(platformConfig.restApplications).toEqual(RestApplications);
  });
});
