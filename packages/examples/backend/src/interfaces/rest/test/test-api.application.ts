import { RestApplication } from '@herrromich/az-functions';

export const TEST_API = 'test-api';
export const TEST_REST_APPLICATION: RestApplication = {
  name: TEST_API,
  context: '/test-api',
  openApiConfig: {
    openapi: '3.0.1',
    info: {
      title: 'Test API',
      version: '1.0.0',
      description: 'API for Test purposes',
    },
    tags: [
      {
        name: 'EventHub',
        description: 'Operations for testing of Event Hub',
      },
      {
        name: 'ServiceBus',
        description: 'Operations for testing of Service Bus',
      },
    ],
  },
};
