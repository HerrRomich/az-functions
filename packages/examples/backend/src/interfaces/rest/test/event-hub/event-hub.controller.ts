import { EventHubService } from '@fleet-sight/shared/event-nub/index';
import { Body, HttpController, Post } from '@herrromich/az-functions';
import { TEST_API } from '../test-api.application';
import { TruckTelemetryDto, TruckTelemetryDtoSchema } from './event-hub.dto';

@HttpController({
  application: TEST_API,
  path: '/event-hub',
  tags: ['EventHub'],
})
export class EventHubController {
  constructor(private readonly eventHubService: EventHubService) {}

  @Post({
    directResponse: {
      description: 'Send a message to the Event Hub',
      status: 204,
    },
  })
  async sendMessage(
    @Body({
      schema: TruckTelemetryDtoSchema,
    })
    message: TruckTelemetryDto,
  ): Promise<void> {
    await this.eventHubService.sendMessage(message);
  }
}
