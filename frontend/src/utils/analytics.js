/**
 * Analytics utility for Khrum app (Phase 1: Closed Beta)
 * Uses PostHog for event tracking
 */

import posthog from 'posthog-js';

// PostHog configuration
const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY || '';
const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://eu.posthog.com';

let isInitialized = false;

/**
 * Initialize PostHog analytics
 * Call this once on app startup
 */
export const initAnalytics = (userId) => {
  if (!POSTHOG_KEY) {
    console.log('Analytics: PostHog key not configured, skipping init');
    return;
  }
  
  if (isInitialized) return;
  
  try {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      persistence: 'localStorage',
      autocapture: false, // We'll track events manually
      capture_pageview: false,
      disable_session_recording: true, // Enable later if needed
    });
    
    // Identify user if we have an ID
    if (userId) {
      posthog.identify(userId);
    }
    
    isInitialized = true;
    console.log('Analytics: PostHog initialized');
  } catch (e) {
    console.error('Analytics: Failed to initialize PostHog', e);
  }
};

/**
 * Track a custom event
 */
export const trackEvent = (eventName, properties = {}) => {
  if (!POSTHOG_KEY || !isInitialized) {
    console.log(`Analytics (dev): ${eventName}`, properties);
    return;
  }
  
  try {
    posthog.capture(eventName, properties);
  } catch (e) {
    console.error('Analytics: Failed to track event', e);
  }
};

/**
 * Identify user (call after login/onboarding)
 */
export const identifyUser = (userId, traits = {}) => {
  if (!POSTHOG_KEY || !isInitialized) {
    console.log(`Analytics (dev): identify ${userId}`, traits);
    return;
  }
  
  try {
    posthog.identify(userId, traits);
  } catch (e) {
    console.error('Analytics: Failed to identify user', e);
  }
};

// ============================================
// PREDEFINED EVENTS (Phase 1: Closed Beta)
// ============================================

/**
 * Track app opened event
 */
export const trackAppOpened = () => {
  trackEvent('app_opened', {
    timestamp: new Date().toISOString(),
    platform: window.Telegram?.WebApp ? 'telegram' : 'web'
  });
};

/**
 * Track onboarding completed
 */
export const trackOnboardingCompleted = (profile) => {
  trackEvent('onboarding_completed', {
    goal: profile.goal,
    gender: profile.gender,
    has_target_weight: !!profile.target_weight,
    has_target_date: !!profile.target_date
  });
};

/**
 * Track meal added
 */
export const trackMealAdded = (meal, wasEdited) => {
  trackEvent('meal_added', {
    meal_type: meal.type,
    calories: meal.calories,
    has_photo: !!meal.photo, // If we track this later
    input_type: meal.analysis === 'Manual entry' ? 'manual' : 'ai',
    was_edited: wasEdited,
    // AI accuracy tracking
    ai_calories: meal.ai_calories,
    user_calories: meal.calories,
    calorie_diff: meal.ai_calories ? meal.calories - meal.ai_calories : null
  });
};

/**
 * Track meal edited (user modified AI values)
 */
export const trackMealEdited = (originalValues, newValues) => {
  trackEvent('meal_edited', {
    calories_diff: newValues.calories - originalValues.ai_calories,
    proteins_diff: newValues.proteins - originalValues.ai_proteins,
    fats_diff: newValues.fats - originalValues.ai_fats,
    carbs_diff: newValues.carbs - originalValues.ai_carbs
  });
};

/**
 * Track weigh-in completed
 */
export const trackWeighInCompleted = (oldWeight, newWeight, targetWeight) => {
  trackEvent('weigh_in_completed', {
    weight_change: newWeight - oldWeight,
    current_weight: newWeight,
    distance_to_goal: targetWeight ? newWeight - targetWeight : null
  });
};

/**
 * Track AI analysis result
 */
export const trackAiAnalysis = (result, inputType) => {
  trackEvent('ai_analysis', {
    is_food: result.is_food,
    confidence: result.confidence,
    input_type: inputType, // 'photo', 'text', 'both'
    calories: result.calories
  });
};
