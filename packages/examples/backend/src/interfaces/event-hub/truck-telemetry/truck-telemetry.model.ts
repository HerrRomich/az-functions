import { z } from 'zod';

export const TruckTelemetryPayloadSchema = z.object({
  speed: z.number(),
});
export type TruckTelemetryPayload = z.infer<typeof TruckTelemetryPayloadSchema>;

export const TruckTelemetryApplicationPropertiesSchema = z.object({
  type: z.literal('TruckTelemetry'),
});
export type TruckTelemetryApplicationProperties = z.infer<typeof TruckTelemetryApplicationPropertiesSchema>;
