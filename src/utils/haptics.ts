import * as Haptics from 'expo-haptics';
import { AccessibilityInfo } from 'react-native';

let reduceMotion = false;

AccessibilityInfo.isReduceMotionEnabled()
  .then((enabled) => {
    reduceMotion = enabled;
  })
  .catch(() => undefined);

AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
  reduceMotion = enabled;
});

const canVibrate = () => !reduceMotion;

const run = (promise: Promise<void>) => {
  if (!canVibrate()) return;
  promise.catch(() => undefined);
};

export const haptics = {
  tap: () => run(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  select: () => run(Haptics.selectionAsync()),
  success: () => run(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => run(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error: () => run(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
