import type { Logger } from 'logger';
import { TriggerHandlerClass, TriggerHandlerClassMetadata } from '../platform.model';
import { TriggerHandlerMetadataError } from '../trigger-handler-metadata.reader';

export interface MessageTriggerRegistration<
  HANDLER_METADATA extends TriggerHandlerClassMetadata,
  TRIGGER_METADATA extends { triggerId?: string },
> {
  triggerId: string;
  triggerMethod: string;
  handlerMetadata: HANDLER_METADATA;
  triggerMetadata: TRIGGER_METADATA;
}

export type MessageRegisterCallback<TRIGGER_REGISTRATION> = (triggerRegistration: TRIGGER_REGISTRATION) => void;

export interface MessageTriggerMetadataReader<
  HANDLER_METADATA extends TriggerHandlerClassMetadata,
  TRIGGER_METADATA extends { triggerId?: string },
> {
  getHandlerClassMetadata(handlerClass: TriggerHandlerClass): HANDLER_METADATA;
  getTriggerMetadata(handlerClass: TriggerHandlerClass, operation: string): TRIGGER_METADATA;
}

export abstract class MessageTriggersRegistrationService<
  HANDLER_METADATA extends TriggerHandlerClassMetadata,
  TRIGGER_METADATA extends { triggerId?: string },
> {
  /** Human readable handler kind used in log messages, e.g. `event hub`. */
  protected abstract readonly label: string;

  /**
   * @param logger logger instance
   * @param metadataReader reader of the handler class and trigger metadata
   */
  protected constructor(
    protected readonly logger: Logger,
    protected readonly metadataReader: MessageTriggerMetadataReader<HANDLER_METADATA, TRIGGER_METADATA>,
  ) {}

  registerTriggers(
    handlerClass: TriggerHandlerClass,
    registerCallback: MessageRegisterCallback<MessageTriggerRegistration<HANDLER_METADATA, TRIGGER_METADATA>>,
  ): void {
    const handlerMetadata = this.metadataReader.getHandlerClassMetadata(handlerClass);
    const prototype = handlerClass.prototype;
    this.logger.debug(`Registering operations for ${this.label} handler started`, {
      class: handlerClass.name,
      metadata: handlerMetadata,
    });
    let operationsCount = 0;
    for (const triggerMethod of Object.getOwnPropertyNames(prototype)) {
      const triggerMetadata = this.getOperationMetadata(handlerClass, triggerMethod);
      if (triggerMetadata === undefined) {
        continue;
      }
      const triggerId = triggerMetadata.triggerId ?? triggerMethod;
      const triggerRegistration: MessageTriggerRegistration<HANDLER_METADATA, TRIGGER_METADATA> = {
        triggerId,
        triggerMethod,
        handlerMetadata,
        triggerMetadata,
      };
      registerCallback(triggerRegistration);
      operationsCount++;
      this.logger.debug(
        `Trigger ${triggerId} for method ${triggerMethod} in handler class ${handlerClass.name} registered`,
        {
          class: handlerClass.name,
          ...triggerRegistration,
        },
      );
    }
    this.logger.verbose(`${operationsCount} operation(s) for handler ${handlerClass.name} registered`);
  }

  private getOperationMetadata(handlerClass: TriggerHandlerClass, handlerMethod: string): TRIGGER_METADATA | undefined {
    try {
      return this.metadataReader.getTriggerMetadata(handlerClass, handlerMethod);
    } catch (error) {
      // the method is not a trigger of this handler kind
      if (error instanceof TriggerHandlerMetadataError) {
        return undefined;
      }
      throw error;
    }
  }
}
