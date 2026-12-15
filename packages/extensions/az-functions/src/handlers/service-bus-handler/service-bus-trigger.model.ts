import * as z from 'zod';

export const triggerMetadataOneSchema = z.object({
  messageId: z.string(),
  deliveryCount: z.number(),
  sessionId: z.string().optional(),
  correlationId: z.string().optional(),
  contentType: z.string().optional(),
  enqueuedTimeUtc: z.iso.datetime({ local: true }),
  expiresAtUtc: z.iso.datetime({ local: true }),
  partitionKey: z.string().optional(),
  sequenceNumber: z.number(),
  applicationProperties: z.record(z.string(), z.any()),
});
export type TriggerMetadataOne = z.infer<typeof triggerMetadataOneSchema>;

export const triggerMetadataManySchema = z.object({
  messageIdArray: z.string().array(),
  deliveryCountArray: z.number().array(),
  sessionIdArray: z.string().array(),
  correlationIdArray: z.string().array(),
  contentTypeArray: z.string().array(),
  enqueuedTimeUtcArray: z.iso.datetime({ local: true }).array(),
  expiresAtUtcArray: z.iso.datetime({ local: true }).array(),
  partitionKeyArray: z.string().array(),
  sequenceNumberArray: z.number().array(),
  applicationPropertiesArray: z.record(z.string(), z.any()).array(),
});
export type TriggerMetadataMany = z.infer<typeof triggerMetadataManySchema>;
