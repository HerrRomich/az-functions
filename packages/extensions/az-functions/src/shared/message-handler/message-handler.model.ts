import { InvocationContext } from '@azure/functions';
import { AzFunctionsSystemError } from '../platform.model';

export class MessageTriggerDefinitionError extends AzFunctionsSystemError {}

export interface MessageArgProviderInput {
  context: InvocationContext;
  messages: unknown;
}

export type MessageArgProvider = (input: MessageArgProviderInput) => unknown;
export type MessageAsyncArgsProvider = (messages: unknown, context: InvocationContext) => Promise<unknown[]>;

export type MessageBaseWrapper<PAYLOAD = unknown, PROPERTIES = undefined, SYSTEM_PROPERTIES = undefined> = {
  payload: PAYLOAD;
} & (PROPERTIES extends undefined ? object : { properties: PROPERTIES }) &
  (SYSTEM_PROPERTIES extends undefined ? object : { systemProperties: SYSTEM_PROPERTIES });

export type SafeWrapper<T, P> = ({ valid: true } & T) | ({ valid: false; error: unknown } & P);

export type MessageTriggerHandler = (messages: unknown, invocationContext: InvocationContext) => Promise<void>;
