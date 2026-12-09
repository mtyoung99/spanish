# Spanish for Android

Spanish as a real Android app. Lessons work offline (speech checking may need internet), and settings and progress stay on the phone.

## Install or update
GitHub builds the app every time the app or this folder changes.

1. On your phone, open **https://github.com/mtyoung99/spanish/releases/latest**.
2. Tap **Spanish.apk** to download it, then open it.
3. The first time, Android asks you to allow installs from your browser. Allow it, then tap **Install**.

Later builds install over the old one and keep your progress.

## How it works
The app is the web app at the top of the repo. The build copies `index.html`, `js/` and `fonts/` into the app (`build/generated/web/www`), and `MainActivity.kt` shows it in a WebView with the back button and long-press shortcuts for Review and Next lesson.

The signing key (`app/spanish.keystore`) is kept in the repo so that every build can update the installed app. That's fine for a personal app. It would need to move to a private GitHub secret before publishing on the Play Store.

The Spanish voice uses the phone's own text-to-speech engine (Android web views have none of their own), and speaking practice uses the phone's speech recogniser, through a small bridge in `MainActivity.kt` (it asks for the microphone the first time you speak). If the voice is silent or sounds wrong, install a Spanish voice: Settings > General management > Text-to-speech > Google > Install voice data > Spanish (Mexico or United States).
