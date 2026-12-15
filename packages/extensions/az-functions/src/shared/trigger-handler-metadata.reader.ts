import { injectable } from 'inversify';
import {
  AzFunctionsSystemError,
  FUNCTION_HANDLER_METADATA,
  TriggerHandlerClass,
  TriggerHandlerClassMetadata,
} from './platform.model';

export class TriggerHandlerMetadataError extends AzFunctionsSystemError {}

@injectable()
export class TriggerHandlerMetadataReader {
  getHandlerClassMetadata(triggerHandlerClass: TriggerHandlerClass): TriggerHandlerClassMetadata {
    const metadata = Reflect.getMetadata(FUNCTION_HANDLER_METADATA, triggerHandlerClass);
    if (metadata === undefined) {
      throw new TriggerHandlerMetadataError(
        `No trigger handler metadata found for triggerHandlerClass=${triggerHandlerClass.name}`,
        {
          details: {
            triggerHandlerClassName: triggerHandlerClass.name,
          },
        },
      );
    }
    return metadata as TriggerHandlerClassMetadata;
  }

  getTypedHandlerClassMetadata<T extends TriggerHandlerClassMetadata>(
    triggerHandlerClass: TriggerHandlerClass,
    expectedTypes: string[],
  ): T {
    const metadata = this.getHandlerClassMetadata(triggerHandlerClass);
    if (!expectedTypes.includes(metadata.type)) {
      throw new TriggerHandlerMetadataError(
        `Invalid type for handler class ${triggerHandlerClass.name}. Expected ${expectedTypes
          .map(type => `'${type}'`)
          .join(' or ')}, but got '${metadata.type}'`,
      );
    }
    return metadata as T;
  }

  getTypedTriggerMetadata<T extends TriggerHandlerClassMetadata>(
    triggerHandlerClass: TriggerHandlerClass,
    operation: string,
    expectedTypes: string | string[],
  ): T {
    const metadata = Reflect.getOwnMetadata(FUNCTION_HANDLER_METADATA, triggerHandlerClass.prototype, operation);
    if (metadata === undefined) {
      throw new TriggerHandlerMetadataError(
        `No metadata found for operation ${operation} in handler class ${triggerHandlerClass.name}.`,
      );
    }
    const acceptedTypes = Array.isArray(expectedTypes) ? expectedTypes : [expectedTypes];
    if (!acceptedTypes.includes(metadata.type)) {
      throw new TriggerHandlerMetadataError(
        `Invalid type for operation ${operation} in handler class ${triggerHandlerClass.name}. Expected ${acceptedTypes
          .map(type => `'${type}'`)
          .join(' or ')}, but got '${metadata.type}'.`,
      );
    }
    return metadata as T;
  }
}
