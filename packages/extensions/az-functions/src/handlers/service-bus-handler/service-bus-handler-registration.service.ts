import { app } from '@azure/functions';
import { Container, inject, injectable } from 'inversify';
import { PLATFORM_CONTAINER, TriggerHandlerClass, TriggerHandlerRegistrationService } from 'shared';
import { SERVICE_BUS_QUEUE_HANDLER_TYPE } from './decorators/index';
import { ServiceBusHandlerFactory } from './service-bus-handler.factory';
import {
  ServiceBusTriggerRegistration,
  ServiceBusTriggersRegistrationService,
} from './service-bus-triggers-registration.service';

@injectable()
export class ServiceBusHandlerRegistrationService implements TriggerHandlerRegistrationService {
  constructor(
    @inject(PLATFORM_CONTAINER) private readonly platformContainer: Container,
    private readonly serviceBusHandlerFactory: ServiceBusHandlerFactory,
    private readonly triggersRegistrationService: ServiceBusTriggersRegistrationService,
  ) {}

  register(serviceBusHandlerClass: TriggerHandlerClass) {
    this.platformContainer.bind(serviceBusHandlerClass).toSelf();
    const handler = this.platformContainer.get(serviceBusHandlerClass);

    this.triggersRegistrationService.registerTriggers(serviceBusHandlerClass, triggerRegistration =>
      this.registerTrigger(handler, triggerRegistration),
    );
  }

  private registerTrigger(handler: object, triggerRegistration: ServiceBusTriggerRegistration) {
    const { triggerId, triggerMethod, handlerMetadata, triggerMetadata } = triggerRegistration;

    const handlersPrototype = handler.constructor.prototype;
    const method = async (...args: unknown[]): Promise<unknown> => {
      return await handlersPrototype[triggerMethod].call(handler, ...args);
    };
    const serviceBusHandler = this.serviceBusHandlerFactory.createHandler(triggerRegistration, method);
    const common = {
      cardinality: triggerMetadata.cardinality,
      extraInputs: triggerMetadata.extraInputs,
      extraOutputs: triggerMetadata.extraOutputs,
      handler: serviceBusHandler,
    };
    if (handlerMetadata.type === SERVICE_BUS_QUEUE_HANDLER_TYPE) {
      app.serviceBusQueue(triggerId, {
        connection: handlerMetadata.connection,
        queueName: handlerMetadata.queueName,
        isSessionsEnabled: handlerMetadata.isSessionsEnabled,
        autoCompleteMessages: handlerMetadata.autoCompleteMessages,
        sdkBinding: handlerMetadata.sdkBinding,
        ...common,
      });
    } else {
      app.serviceBusTopic(triggerId, {
        connection: handlerMetadata.connection,
        topicName: handlerMetadata.topicName,
        subscriptionName: handlerMetadata.subscriptionName,
        isSessionsEnabled: handlerMetadata.isSessionsEnabled,
        ...common,
      });
    }
  }
}
