export const featureFlags = {
  payments: false,
  notifications: true,
} as const;

export type FeatureFlags = typeof featureFlags;