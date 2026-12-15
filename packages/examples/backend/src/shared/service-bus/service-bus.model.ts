import { ServiceBusClient } from '@azure/service-bus';
import { serviceIdentifier } from '@herrromich/az-functions';

export const SERVICE_BUS_CLIENT = serviceIdentifier<ServiceBusClient>('FleetSight.ServiceBusClient');
export const SERVICE_BUS_QUEUE_NAME = 'sbq-fleet-sight';
export const SERVICE_BUS_TOPIC_NAME = 'sbt-fleet-sight';
export const SERVICE_BUS_SUBSCRIPTION_NAME = 'sbs-fleet-sight';
