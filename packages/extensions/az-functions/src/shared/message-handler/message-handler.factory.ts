import { InvocationContext } from '@azure/functions';
import { PLATFORM_CONTEXT_MANAGER, PLATFORM_CONTEXT_PROVIDER } from 'context';
import { Container } from 'inversify';
import type { Logger } from 'logger';
import { adjustContextLoggerMetadata } from 'logger';
import { MessageAsyncArgsProvider, MessageTriggerHandler } from './message-handler.model';

/**
 * Base class for the handler factories of messaging triggers (Event Hub, Service Bus, ...).
 * It wraps a handler method with platform context setup, argument resolution and logging.
 * Subclasses only provide the trigger-specific argument providers.
 *
 * @typeParam REGISTRATION trigger registration data of the concrete trigger type
 */
export abstract class MessageHandlerFactory<REGISTRATION extends { triggerId: string }> {
  /** Human readable name of the handled item used in log messages, e.g. `Event Hub event`. */
  protected abstract readonly label: string;

  /**
   * @param logger logger instance
   * @param platformContainer platform container providing the context manager and provider
   */
  protected constructor(
    private readonly logger: Logger,
    private readonly platformContainer: Container,
  ) {}

  createHandler(
    registrationData: REGISTRATION,
    method: (...args: unknown[]) => Promise<unknown>,
  ): MessageTriggerHandler {
    const { triggerId } = registrationData;
    const argsProvider = this.buildArgsProvider(registrationData);
    const contextManager = this.platformContainer.get(PLATFORM_CONTEXT_MANAGER);
    const contextProvider = this.platformContainer.get(PLATFORM_CONTEXT_PROVIDER);
    return async (messages: unknown, invocationContext: InvocationContext): Promise<void> => {
      return contextManager.runWith(contextProvider.providePlatformContext(invocationContext), async () => {
        adjustContextLoggerMetadata(contextManager, {
          error: {
            registrationData,
          },
          warn: {
            triggerId,
          },
          silly: {
            registrationData,
          },
        });
        try {
          const args = await argsProvider(messages, invocationContext);
          this.logger.debug(`Processing ${this.label} started`);
          this.logger.silly(`Processing ${this.label} started`, {
            args,
            triggerMetadata: invocationContext.triggerMetadata,
            messages,
          });
          await method(...args);
        } catch (e) {
          this.logger.error(`Error processing ${this.label}`, {
            triggerMetadata: invocationContext.triggerMetadata,
            messages,
            error: e,
          });
        }
      });
    };
  }

  protected abstract buildArgsProvider(registrationData: REGISTRATION): MessageAsyncArgsProvider;
}
