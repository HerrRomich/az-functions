import {
  AsyncLocalStoragePlatformContextManager,
  DefaultPlatformContextProvider,
  PLATFORM_CONTEXT_MANAGER,
  PLATFORM_CONTEXT_PROVIDER,
} from 'context';
import { Container } from 'inversify';
import { LoggerConfiguration, provideLoggerModule } from 'logger';
import { SecurityContext } from 'security';

export function providePlatformContainer(loggerConfiguration: LoggerConfiguration | undefined) {
  const platformContainer = new Container({
    defaultScope: 'Singleton',
  });
  platformContainer.bind(PLATFORM_CONTEXT_MANAGER).to(AsyncLocalStoragePlatformContextManager);
  platformContainer.loadSync(provideLoggerModule(loggerConfiguration));
  platformContainer.get(PLATFORM_CONTEXT_MANAGER);
  platformContainer.bind(SecurityContext).toSelf();
  platformContainer.bind(PLATFORM_CONTEXT_PROVIDER).to(DefaultPlatformContextProvider);
  return platformContainer;
}
