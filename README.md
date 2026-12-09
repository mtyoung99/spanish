# Spanish

Learn Mexican Spanish on your phone, aimed at a beginner who is moving to (or retiring in) Mexico.

- **Talk** (the first tab): everyday scenes in Mexico played as a conversation: tacos at a stand, fruit at the tianguis, a taxi, the pharmacy, meeting a neighbor, asking directions, a café, renting an apartment, the doctor, a phone top-up, calling the plumber, changing dollars at the bank. Each scene gives you goals; you say or type your lines in Spanish. Names, prices, items and twists change every time (sold out, no change, a misheard phone number...). Stuck? **Help** gives a key word, then a sentence starter, then the whole phrase with English, then choices. Less help earns more stars. "¿Mande?" or "más despacio" makes them say it again slowly. Each scene ends with a recap, and its phrases join your daily review. No AI or internet needed: scenes are branching scripts that match key words.
- **Course**: 17 units, 62 short lessons, 550 words and phrases: greetings, people, numbers, food and ordering, how and where (estar), family, around town and directions, days and time, everyday verbs, shopping and prices, travel, home and renting, likes and weather, health and emergencies, errands (bank, phone, paperwork), the past tense, neighbors and small talk. Each lesson starts with a short tip.
- **Exercises**: new-word cards, pick the meaning, listen and choose, type the Spanish (with accent keys; missing accents and small typos still count, with a note), el or la, build sentences from word tiles, type what you hear, match pairs, and say it out loud (checked by speech recognition).
- **Reviews**: every word you learn comes back just before you'd forget it (1 day, ~3 days, ~a week, ~2 weeks...). Misses come back sooner.
- **Practice**: Review, Weak words, Speed match, Verbs (present, past, "used to", future; 65 verbs), Listening, Speaking, Numbers and prices by ear, Telling time, Verb tables.
- **Unit tests**: already know a unit? Pass a short test and it's marked done.
- **Daily goal and streak** (with streak freezes), progress, milestones, a searchable word list with look-ups, Copy CSV and Import, four styles, sound effects and optional music. Tap any Spanish word in an exercise to see its meaning and hear it.
- **Mexican Spanish**: Mexican vocabulary (carro, camión, jugo, celular, recámara, ¿mande?), ustedes (no vosotros), and a Mexican voice where the phone has one.

Use it: https://mtyoung99.github.io/spanish/ (Samsung Internet: ≡ > Add page to > Apps screen)

Android app: https://github.com/mtyoung99/spanish/releases/latest (download Spanish.apk on the phone and open it). The app uses the phone's own Spanish voice and speech recogniser.

## Voices
The app speaks with the phone's text-to-speech. For the best Mexican accent on a Samsung phone: Settings > General management > Text-to-speech > Preferred engine: Google, then its settings > Install voice data > Spanish (Mexico, or United States).

## How it's organised
```
index.html          page and styles
js/content.js       the course: lessons, words, example sentences, tips (plain text, easy to edit)
js/course.js        turns content.js into lessons, items and the look-up word list
js/exercises.js     the exercise types
js/session.js       runs a lesson, review or game and the summary screen
js/scenes.js        the Talk scenes (branching scripts: steps, what each accepts, help, twists)
js/talk.js          plays a scene: matching your line, help ladder, stars, saving mid-scene
js/app.js           screens: Talk, Learn, Practice, Words, Progress, settings; saving, Copy CSV/Import, Claude sync
js/srs.js           the review schedule (spaced repetition)
js/check.js         answer marking (accents, typos, speech)
js/conj.js          verb endings (present, preterite, imperfect, future)
js/numbers.js       numbers, prices and clock times in Spanish words
js/voice.js         Spanish voice; js/listen.js speech recognition
js/settings.js      saved settings and helpers; js/ui.js shared screen pieces; js/sound.js sound effects and music
sw.js               offline support (bump CACHE with every update)
android/            the Android app: shows the web app from inside the APK, with speech bridges
test/               node test/engine.test.js (course, verbs, numbers, marking, schedule);
                    node test/scenes.test.js (every scene: links, help phrases accepted, plays to the end, look-ups);
                    ui.js plays everything in a headless phone browser (needs Playwright, serve on :8770)
tools/icons.js      draws the icons
```
Changing a word's Spanish spelling in content.js resets its review history (words are keyed by their Spanish).

In scenes.js, a step's `need` lists word groups that must all be in what you say: `a|b` means either, `abc*` a word starting with abc, `{var}` the random detail's key words. Accents, ñ, capitals and punctuation are ignored, and digits count as their Spanish words. Run the scene test after editing a scene.
