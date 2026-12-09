import { InvocationContext } from '@azure/functions';
import { injectable } from 'inversify';
import * as winston from 'winston';
import { PlatformContext, PlatformContextProvider } from './platform-context.model';
import { PlatformExecutionContext } from './platform.execution.context';

@injectable()
export class PlatformExecutionContextProvider implements PlatformContextProvider {
  constructor(private readonly logger: winston.Logger) {}

  providePlatformContext(invocationContext: InvocationContext): PlatformContext {
    return new PlatformExecutionContext(invocationContext, this.logger);
  }
}
