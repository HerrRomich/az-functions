import { InvocationContext } from '@azure/functions';
import * as winston from 'winston';
import { LoggingInvocationContext } from './logging-invocation-context';
import { ORIGINAL_INVOCATION_CONTEXT_KEY, PlatformContext, PlatformContextValueKey } from './platform-context';

export class DefaultPlatformContext implements PlatformContext {
  private readonly data = new Map<PlatformContextValueKey, unknown>();
  readonly invocationContext: InvocationContext;

  constructor(
    private readonly originalInvocationContext: InvocationContext,
    private readonly logger: winston.Logger,
  ) {
    this.invocationContext = new LoggingInvocationContext(originalInvocationContext, logger.child({}));
    this.data.set(ORIGINAL_INVOCATION_CONTEXT_KEY, originalInvocationContext);
  }

  getValue<T>(key: PlatformContextValueKey<T>): T | undefined {
    return this.data.get(key) as T | undefined;
  }

  setValue<T>(key: PlatformContextValueKey<T>, value: T): PlatformContext {
    this.data.set(key, value);
    return this;
  }

  deleteValue(key: PlatformContextValueKey): PlatformContext {
    this.data.delete(key);
    return this;
  }

  clone(): PlatformContext {
    const clonedContext = new DefaultPlatformContext(this.originalInvocationContext, this.logger);
    for (const [key, value] of this.data.entries()) {
      clonedContext.setValue(key, value);
    }
    return clonedContext;
  }
}
