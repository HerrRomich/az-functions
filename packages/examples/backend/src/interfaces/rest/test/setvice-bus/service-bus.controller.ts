import { ServiceBusService } from '@fleet-sight/shared/service-bus/service-bus.service';
import { Body, HttpController, Post } from '@herrromich/az-functions';
import { TruckTelemetryDto, TruckTelemetryDtoSchema } from '../event-hub/event-hub.dto';
import { TEST_API } from '../test-api.application';

@HttpController({
  application: TEST_API,
  path: '/service-bus',
  tags: ['ServiceBus'],
})
export class ServiceBusController {
  constructor(private readonly serviceBusService: ServiceBusService) {}

  @Post({
    path: '/queue',
    directResponse: {
      description: 'Send a message to the Service Bus Queue',
      status: 204,
    },
  })
  async sendQueueMessage(
    @Body({
      schema: TruckTelemetryDtoSchema,
    })
    message: TruckTelemetryDto,
  ): Promise<void> {
    await this.serviceBusService.sendQueueMessage(message);
  }

  @Post({
    path: '/topic',
    directResponse: {
      description: 'Send a message to the Service Bus Topic',
      status: 204,
    },
  })
  async sendTopicMessage(
    @Body({
      schema: TruckTelemetryDtoSchema,
    })
    message: TruckTelemetryDto,
  ): Promise<void> {
    await this.serviceBusService.sendTopicMessage(message);
  }
}
