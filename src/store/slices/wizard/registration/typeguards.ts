import type { Customizations, Subscription } from '@/store/api/backend';

export const hasSubscription = (
  customizations: Customizations,
): customizations is Customizations & { subscription: Subscription } => {
  return customizations.subscription !== undefined;
};
