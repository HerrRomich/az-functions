import type { TriggerHandlerClass } from '@herrromich/az-functions';
import { RestApplication } from '@herrromich/az-functions';
import { CONSOLE_REST_APPLICATION, ConsoleControllers } from './console';
import { LOGGING_REST_APPLICATION, LoggingControllers } from './logging';
import { ORDERS_REST_APPLICATION, OrdersControllers } from './orders';
import { TEST_REST_APPLICATION, TestControllers } from './test/index';

export { ConsoleRestModule } from './console';
export { OrdersRestModule } from './orders';

export const HttpControllers: TriggerHandlerClass[] = [
  ...ConsoleControllers,
  ...OrdersControllers,
  ...LoggingControllers,
  ...TestControllers,
];
export const RestApplications: RestApplication[] = [
  CONSOLE_REST_APPLICATION,
  ORDERS_REST_APPLICATION,
  LOGGING_REST_APPLICATION,
  TEST_REST_APPLICATION,
];
