import { InvocationContext } from '@azure/functions';
import { injectable } from 'inversify';
import { serviceIdentifier } from 'shared';
import * as winston from 'winston';
import { DefaultPlatformContext } from './default-platform-context';
import { PlatformContext } from './platform-context';

/**
 * A unique identifier for the PlatformContextProvider service.
 * This identifier can be used for dependency injection and service resolution.
 */
export const PLATFORM_CONTEXT_PROVIDER = serviceIdentifier<PlatformContextProvider>(
  'AzFunctions.PlatformContextProvider',
);

/**
 * Interface representing a provider for PlatformContext instances.
 * The provider is responsible for creating and providing PlatformContext instances based on the given InvocationContext.
 *
 * - `provide(invocationContext)`: Creates and returns a PlatformContext instance for the provided InvocationContext.
 */
export interface PlatformContextProvider {
  provide(invocationContext: InvocationContext): PlatformContext;
}

@injectable()
export class DefaultPlatformContextProvider implements PlatformContextProvider {
  constructor(private readonly logger: winston.Logger) {}

  provide(invocationContext: InvocationContext): PlatformContext {
    return new DefaultPlatformContext(invocationContext, this.logger);
  }
}
