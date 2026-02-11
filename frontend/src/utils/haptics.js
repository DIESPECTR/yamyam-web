export const triggerHaptic = (style = 'light') => {
  if (window.Telegram?.WebApp?.HapticFeedback) {
    // style: 'light', 'medium', 'heavy', 'rigid', 'soft'
    window.Telegram.WebApp.HapticFeedback.impactOccurred(style);
  }
};
