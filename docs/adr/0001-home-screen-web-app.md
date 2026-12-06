# Home-screen web app, not a native app

The tracker is a web app installed to the phone's home screen (a PWA), not a native iOS/Android app. This means steps, sleep and workouts are logged by hand with one tap each, rather than imported from Apple Health or Google Fit, which only a native app can read. We accepted that because a native app is slower to build and change, and a personal iPhone install needs a paid developer account or re-signing every 7 days. A handful of taps a day is a small price compared with that. Logging friction is the main thing that killed past attempts, so every Habit stays done/not-done to keep each log to a single tap.

## Considered Options

- **Native app (Expo/React Native) with health import**: removes manual logging for steps, sleep and workouts, but costs install hassle and build speed. Worth revisiting once the habit of using the app has stuck.
