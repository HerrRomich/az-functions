import { EventHubControllers } from './event-hub/index';
import { ServiceBusControllers } from './setvice-bus/index';

export { TEST_REST_APPLICATION } from './test-api.application';
export const TestControllers = [...EventHubControllers, ...ServiceBusControllers];
