# GLOBAL-14 · Listening library

The five existing /gramatica/{br,es,fr,de,ru}/beginner-listening-practice pages include #audio-library. Free materials links to each one. One language deck loads at a time. MP3s are requested on play. The originals may be synthetic. The Russian кот override uses the human CC0 file. Device speech is a separate fallback on travel pages, never counted as a recording.

| Language | Public clips in library | Travel phrases with MP3 / 80 |
|---|---:|---:|
| Brazilian Portuguese | 158 | 1 |
| Spanish | 186 | 18 |
| French | 167 | 6 |
| German | 211 | 17 |
| Russian | 204 | 17 |
| Total | 926 | 59 |

## Audit

Run node --import tsx scripts/audioteca-global14.ts to compare the generated assets. Use --write only after reviewing a content change. LINVUU_RELATORIOS selects the output directory. The CSV inventory covers 2,412 occurrences from 15 existing listening scenes, 400 travel phrases, 450 role-play turns, contrast pairs, 1,000 pocket entries and eligible words or dialogue lines in days 1–8. This scope is not the private course or every asset in the repository. Of these, 1,325 distinct language/hash pairs need review. This is not an instruction to commission recordings.

The lookup checks the language, accented display, normalized speech and hash, special overrides, public indexes and files. Version 2 additionally requires matching manifest bytes. Local FFmpeg decoding succeeded on 926 files. No external voice credits used. No paid bucket accessed.

## Listening review

No human listening approval recorded for this release. Assistant audio spot checks on the first travel clip per language matched the intended phrase: A conta, por favor. / ¿Puede hablar más despacio, por favor? / Voici mon passeport. / Hier ist mein Reisepass. / Вот мой па́спорт. These samples do not certify accent, all homographs or all 926 clips.

## Verification

Run node scripts/qa-global14.mjs with LIVE=1 after release. Repeat with KIT=1 for Playwright WebKit with iPhone settings. Chromium uses a Pixel profile at 390px, plus 320px and 1440px. These are emulations. No connected Android device or AVD was available. Chromium blocks a media request. WebKit uses a simulated rejected play promise because the request interception test was inconclusive there. Device speech absent and present are simulated. Automated accessibility checks on the five lab sections found no violations at 320px.

Scores count only first answers after completed playback without prior transcript in the three dialogues. Library rounds are self-reported. Typed comparisons ignore case, punctuation and stress marks. They are not pronunciation grading. No speech is recorded. Real learning outcomes need separate observation.
