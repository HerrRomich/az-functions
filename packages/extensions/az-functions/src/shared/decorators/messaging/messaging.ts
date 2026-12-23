import { decorate, injectable } from 'inversify';
import { FUNCTION_HANDLER_METADATA } from '../../platform.model';
import { adjustMetadata, getCommonArg, initializeMetadata } from '../decorators';
import { ArgMetadata, ArgsMetadata } from '../decorators.model';
import {
  MessageArgConfig,
  MessageDataArgMetadata,
  MessageRawDataArgMetadata,
  MessagingArgMetadata,
} from './messaging.model';

/**
 * Defines class-level handler metadata and makes the class injectable.
 */
export function defineHandlerClassMetadata(metadata: object): ClassDecorator {
  return target => {
    Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, metadata, target);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    decorate(injectable(), target as Function);
  };
}

/**
 * Defines method-level trigger metadata, merging `metadata` with the arguments metadata collected from parameter
 * decorators (or initialized from the method's design types).
 */
export function defineTriggerMethodMetadata<T extends ArgMetadata = MessagingArgMetadata>(
  metadata: object,
): MethodDecorator {
  return (target, propertyKey) => {
    const ownMetadata = Reflect.getOwnMetadata(FUNCTION_HANDLER_METADATA, target, propertyKey) as
      | ArgsMetadata<T>
      | undefined;
    const argsMetadata = ownMetadata ?? initializeMetadata<T>(target, propertyKey, getCommonArg as () => T);
    Reflect.defineMetadata(FUNCTION_HANDLER_METADATA, { ...metadata, ...argsMetadata }, target, propertyKey);
  };
}

/**
 * Creates a parameter decorator for a (possibly multiple) parsed message argument.
 * `extra` allows handler-specific metadata to be merged in.
 */
export function messageArgDecorator<T extends MessageDataArgMetadata = MessageDataArgMetadata>(
  type: T['type'],
  config: MessageArgConfig,
  extra?: Omit<T, keyof MessageDataArgMetadata>,
): ParameterDecorator {
  const arg = {
    type,
    payloadSchema: config.withPayload,
    systemPropertiesSchema: config.withSystemProperties,
    propertiesSchema: config.withProperties,
    ...extra,
  } as T;
  return adjustMessagingMetadata<MessagingArgMetadata>(arg);
}

/**
 * Creates a parameter decorator for a raw (possibly multiple) message argument.
 */
export function rawMessageArgDecorator(type: MessageRawDataArgMetadata['type']): ParameterDecorator {
  return adjustMessagingMetadata<MessagingArgMetadata>({ type });
}

function adjustMessagingMetadata<T extends MessagingArgMetadata>(arg: T): ParameterDecorator {
  return adjustMetadata<MessagingArgMetadata>(FUNCTION_HANDLER_METADATA, arg, getCommonArg);
}
