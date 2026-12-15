import { InvocationContext } from '@azure/functions';
import { z, ZodType } from 'zod';
import { CommonArgMetadata, MessageDataArgMetadata, MessageRawDataArgMetadata } from '../decorators';
import { HandlerArgsParseError } from '../platform.model';
import {
  MessageArgProvider,
  MessageArgProviderInput,
  MessageAsyncArgsProvider,
  MessageTriggerDefinitionError,
  SafeWrapper,
} from './message-handler.model';

type MessageCardinality = 'one' | 'many';

/**
 * Base class for the support factories of messaging triggers (Event Hub, Service Bus, ...).
 * It builds handler argument providers from decorator metadata and leaves only the
 * trigger-specific parts (trigger metadata parsing and message envelope) to the subclasses.
 *
 * @typeParam MESSAGE_ARG metadata type of the `message`/`messages` arguments
 * @typeParam TRIGGER_ONE parsed trigger metadata of a single message
 * @typeParam TRIGGER_MANY parsed trigger metadata of a batch of messages
 */
export abstract class MessageTriggerSupportFactory<
  MESSAGE_ARG extends MessageDataArgMetadata,
  TRIGGER_ONE,
  TRIGGER_MANY,
> {
  buildArgProviders(
    args: (CommonArgMetadata | MessageRawDataArgMetadata | MESSAGE_ARG)[],
    cardinality?: MessageCardinality,
  ): MessageAsyncArgsProvider {
    const argProviders: MessageArgProvider[] = [];
    for (const arg of args) {
      switch (arg.type) {
        case 'invocationContext':
          argProviders.push(({ context }) => context);
          break;
        case 'message':
          this.assertNotMany('Message', arg, cardinality);
          argProviders.push(this.getMessageProvider(arg as MESSAGE_ARG));
          break;
        case 'messages':
          this.assertMany('Messages', arg, cardinality);
          argProviders.push(this.getMessagesProvider(arg as MESSAGE_ARG));
          break;
        case 'rawMessage':
          this.assertNotMany('RawMessage', arg, cardinality);
          argProviders.push(({ messages }) => messages);
          break;
        case 'rawMessages':
          this.assertMany('RawMessages', arg, cardinality);
          argProviders.push(({ messages }) => messages);
          break;
        case 'undefined':
          argProviders.push(() => undefined);
          break;
      }
    }
    return this.getArgsProvider(argProviders);
  }

  protected abstract createDefinitionError(
    message: string,
    details: Record<string, unknown>,
  ): MessageTriggerDefinitionError;

  protected abstract parseTriggerMetadataOne(triggerMetadata: InvocationContext['triggerMetadata']): TRIGGER_ONE;

  protected abstract parseTriggerMetadataMany(triggerMetadata: InvocationContext['triggerMetadata']): TRIGGER_MANY;

  protected abstract splitTriggerMetadata(triggerMetadata: TRIGGER_MANY, index: number): TRIGGER_ONE;

  /** Builds the unvalidated message envelope, with `payload` and any optional parts to validate. */
  protected abstract buildExtendedMessage(payload: unknown, triggerMetadata: TRIGGER_ONE): Record<string, unknown>;

  /** Trigger-specific parts of the extended message schema, added next to payload and properties. */
  protected provideAdditionalSchemaShape(_argMetadata: MESSAGE_ARG): Record<string, ZodType> {
    return {};
  }

  private assertNotMany(
    decorator: string,
    arg: MessageRawDataArgMetadata | MessageDataArgMetadata,
    cardinality?: string,
  ) {
    if (cardinality === 'many') {
      throw this.createDefinitionError(`Decorator "${decorator}" is not allowed with cardinality "many"`, {
        arg,
        cardinality,
      });
    }
  }

  private assertMany(decorator: string, arg: MessageRawDataArgMetadata | MessageDataArgMetadata, cardinality?: string) {
    if (cardinality !== 'many') {
      throw this.createDefinitionError(`Decorator "${decorator}" is only allowed with cardinality "many"`, {
        arg,
        cardinality,
      });
    }
  }

  private getArgsProvider(argProviders: MessageArgProvider[]): MessageAsyncArgsProvider {
    return async (messages, context) => {
      return await Promise.allSettled(
        argProviders.map(argProvider => {
          const asyncArgProvider = async () => argProvider({ messages, context });
          return asyncArgProvider();
        }),
      ).then(results => {
        const splitResults = results.reduce(
          (aggregator, currentValue) => {
            if (currentValue.status === 'fulfilled') {
              aggregator.fulfilled.push(currentValue.value);
            } else {
              aggregator.rejected.push(currentValue.reason);
            }
            return aggregator;
          },
          { fulfilled: new Array<unknown>(), rejected: new Array<unknown>() },
        );
        if (splitResults.rejected.length === 0) {
          return splitResults.fulfilled;
        } else {
          throw new HandlerArgsParseError('Error parsing handler arguments', {
            details: {
              rejected: splitResults.rejected,
            },
          });
        }
      });
    };
  }

  private getMessageProvider(argMetadata: MESSAGE_ARG): (input: MessageArgProviderInput) => Promise<unknown> {
    const extendedMessageSchema = this.provideExtendedMessageSchema(argMetadata);
    return async (input): Promise<unknown> => {
      const { context, messages: payload } = input;
      let triggerMetadata: TRIGGER_ONE;
      try {
        triggerMetadata = this.parseTriggerMetadataOne(context.triggerMetadata);
      } catch (e) {
        throw new HandlerArgsParseError('Error parsing trigger metadata', {
          cause: e,
          details: {
            argMetadata,
          },
        });
      }
      return this.validateMessage(payload, triggerMetadata, extendedMessageSchema, argMetadata);
    };
  }

  private getMessagesProvider(argMetadata: MESSAGE_ARG): (input: MessageArgProviderInput) => unknown {
    const extendedMessageSchema = this.provideExtendedMessageSchema(argMetadata);
    return async ({ context, messages }): Promise<unknown> => {
      if (!Array.isArray(messages)) {
        throw new HandlerArgsParseError('Message should be an array for cardinality "many"', {
          details: {
            argMetadata,
            cardinality: 'many',
          },
        });
      }
      let triggerMetadata: TRIGGER_MANY;
      try {
        triggerMetadata = this.parseTriggerMetadataMany(context.triggerMetadata);
      } catch (e: unknown) {
        throw new HandlerArgsParseError('Error parsing trigger metadata', {
          cause: e,
          details: {
            argMetadata,
          },
        });
      }
      return messages.map((payload, index) =>
        this.validateMessage(
          payload,
          this.splitTriggerMetadata(triggerMetadata, index),
          extendedMessageSchema,
          argMetadata,
        ),
      );
    };
  }

  private validateMessage(
    payload: unknown,
    triggerMetadata: TRIGGER_ONE,
    schema: ZodType,
    argMetadata: MESSAGE_ARG,
  ): SafeWrapper<unknown, unknown> {
    const extendedMessage = this.buildExtendedMessage(payload, triggerMetadata);
    const safeParsed = schema.safeParse(extendedMessage);
    if (!safeParsed.success) {
      return {
        valid: false,
        error: new HandlerArgsParseError('Error parsing extended message', {
          cause: safeParsed.error,
          details: { argMetadata },
        }),
        ...extendedMessage,
      };
    }
    return {
      valid: true,
      ...(safeParsed.data as object),
    };
  }

  private provideExtendedMessageSchema(argMetadata: MESSAGE_ARG): ZodType {
    return z.object({
      payload: argMetadata.payloadSchema ?? z.unknown(),
      ...(argMetadata.propertiesSchema ? { properties: argMetadata.propertiesSchema } : {}),
      ...(argMetadata.systemPropertiesSchema ? { systemProperties: argMetadata.systemPropertiesSchema } : {}),
      ...this.provideAdditionalSchemaShape(argMetadata),
    });
  }
}
