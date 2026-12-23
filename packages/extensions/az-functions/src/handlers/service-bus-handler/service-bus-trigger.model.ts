import * as z from 'zod';

const systemPropertiesShape = {
  messageId: z.string().optional(),
  deliveryCount: z.number().optional(),
  sessionId: z.string().optional(),
  correlationId: z.string().optional(),
  contentType: z.string().optional(),
  replyTo: z.string().optional(),
  replyToSessionId: z.string().optional(),
  to: z.string().optional(),
  subject: z.string().optional(),
  lockToken: z.string().optional(),
  enqueuedTimeUtc: z.string().optional(),
  expiresAtUtc: z.string().optional(),
  scheduledEnqueueTimeUtc: z.string().optional(),
  lockedUntilUtc: z.string().optional(),
  partitionKey: z.string().optional(),
  sequenceNumber: z.union([z.number(), z.string()]).optional(),
};

export const SYSTEM_PROPERTY_KEYS = Object.keys(systemPropertiesShape) as (keyof typeof systemPropertiesShape)[];

export const triggerMetadataOneSchema = z.object({
  ...systemPropertiesShape,
  userProperties: z.record(z.string(), z.any()).optional(),
});
export type TriggerMetadataOne = z.infer<typeof triggerMetadataOneSchema>;

export const triggerMetadataManySchema = z.object({
  ...Object.fromEntries(SYSTEM_PROPERTY_KEYS.map(key => [`${key}Array`, z.array(z.any()).optional()])),
  userPropertiesArray: z.array(z.record(z.string(), z.any())).optional(),
});
export type TriggerMetadataMany = {
  [K in (typeof SYSTEM_PROPERTY_KEYS)[number] as `${K}Array`]?: unknown[];
} & { userPropertiesArray?: Record<string, unknown>[] };
