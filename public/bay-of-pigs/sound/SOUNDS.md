# Bay of Pigs | Music and recorded sound

Original music for the two games. The main theme rises a fourth, steps down a semitone and returns to the first note. The bass often gets to the next chord a beat before the other players. In the parody the Pig gets a grand entrance. The tuba knows the tune, the rest of the band tries to catch up, and the grand entrance has to start over.

## Playing the files

Read `cues.json` and look up `cues[id]`. Both filenames are relative to this folder. Choose one encoding per cue. Ogg contains Vorbis and M4A contains AAC-LC. All times are in seconds. All files are stereo at 44,100 Hz. Gains and dynamics are already printed.

After a user gesture, decode the chosen file into a Web Audio buffer. Set a new buffer source's loop flag from the cue. Loop the entire decoded buffer for music and ambience. The first and last samples already include the join treatment. A short gain ramp when changing cues avoids a cut through a note. Allow the previous music to fade before a close. Play a close once, with no automatic restart.

Keep Watch going through ordinary orders. Reserve Causeway for a stretch of night play. Use one ambience at a time, one foreground effect per action and a shared volume control. Keep the Pig's four props and the raspberry in the parody. For a quieter setting, take all levels down together.

| ID | Cue | Suggested use | Seconds | Loop | LUFS Ogg / M4A |
| --- | --- | --- | ---: | --- | ---: |
| `title` | Lights across the bay | Historical title screen | 120.00 | yes | -20.6 / -20.6 |
| `watch` | A skiff at anchor | Ordinary play and planning | 126.32 | yes | -23.6 / -23.6 |
| `causeway` | Across black water | Night turns and the approach down the roads | 125.23 | yes | -22.4 / -22.4 |
| `pig` | The grand entrance | Parody title and play | 60.00 | yes | -22.6 / -22.6 |
| `cuba` | On the shore | Cuba holds | 13.19 | no | -22.5 / -22.5 |
| `brigade` | Last boat | Brigade holds | 13.91 | no | -22.5 / -22.5 |
| `raspberry` | One last word | Either result in the parody | 10.80 | no | -24.0 / -24.0 |
| `surf` | Sandy shore | Beach or title ambience | 15.70 | yes | -34.2 / -33.7 |
| `fighter` | Propeller dive | Air attack | 6.87 | no | -29.8 / -29.8 |
| `ship` | Transport engine | Convoy or supply by sea | 5.50 | no | -30.6 / -30.6 |
| `trucks` | Diesels passing | Road reinforcement | 5.22 | no | -30.2 / -30.1 |
| `tank` | Steel tracks | Armour moving | 4.55 | no | -29.7 / -29.7 |
| `rifles` | Distant rifles | Small arms | 2.11 | no | -31.9 / -31.9 |
| `machine-gun` | Distant Bren burst | Sustained fire | 3.39 | no | -30.9 / -30.8 |
| `field-guns` | Field guns | Artillery | 3.53 | no | -30.8 / -30.8 |
| `swamp` | Frogs and insects | Night ambience | 16.70 | yes | -35.2 / -35.1 |
| `die` | Die on wood | Die rolled | 0.88 | no | -33.5 / -33.3 |
| `paper` | Page turn | Card, message or headline | 0.51 | no | -31.7 / -31.6 |
| `grunt` | Pig grunt | Pig acts | 1.09 | no | -28.9 / -28.9 |
| `mud` | Mud splash | Pig lands | 1.37 | no | -30.2 / -30.1 |
| `dominoes` | Shuffle and knock | Domino table | 1.16 | no | -31.6 / -31.5 |
| `chair` | Chair unfolding | Folding chair | 1.02 | no | -30.4 / -30.3 |

## Sources for the music

The compositions and arrangements were written for this game. The recordings listed below carry the [CC0 1.0 dedication](https://creativecommons.org/publicdomain/zero/1.0/). That dedication covers the source recordings. No pre-existing song recording is used.

* Roberto, FreePats, [Spanish classical guitar](https://github.com/freepats/spanish-classical-guitar/tree/6f4eb1b092acc88f5448cea1a0001bd07b971af8). Two sets of single tones. One player rolls the chords. The other uses octave pairs low and close unison pairs high to suggest a tres. Packs `pigs-s652-guitar` and `pigs-s652-courses`.
* Xavimart, Gonzalo and Roberto, [FreePats World Percussion](https://github.com/freepats/world-percussion/tree/e54eb2912a0d6d4444ab205d52f778e27da0fc96). Bongos and maracas, plus Versilian Community Sample Library claves and low conga edited by Roberto. Pack `pigs-s652-hands`.
* Versilian Studios, Sam Gossner and Simon Dalzell, [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e). Soft Harmon-muted trumpet and plucked contrabass in `gitc-s607-harmon-trumpet` and `gitc-s607-upright-pizz`. The Pig adds the open solo trumpet, tenor trombone and bass tuba in `auf-s644-cornet`, `auf-s644-tenor-horn` and `auf-s644-tuba`.

## Sources for the effects

Each link goes to the recording and its uploader's license declaration on Freesound. All are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The edits use the high-quality MP3 previews. Source times below are the start and length in seconds before changes in speed, level, EQ, fades or layering. The sounds represent actions on the board. The equipment, sites and dates of the recordings differ from those of April 1961.

| ID | Recordist and recording | Source start + length | Terms | Edit |
| --- | --- | --- | --- | --- |
| `surf` | [Alex_hears_things, Gentle small waves lapping on shore.wav](https://freesound.org/people/Alex_hears_things/sounds/352356/) | 134 + 17 | CC0 1.0 | Sandy beach, looped on the wash. |
| `swamp` | [Bansemer, Frogs in Alliagtor Creek at 4am.mp3](https://freesound.org/people/Bansemer/sounds/35245/) | 14 + 18 | CC0 1.0 | Creek frogs over swamp insects, looped together. |
| `swamp` | [mariethompson, swamp at night with crickets and cicadas.mp3](https://freesound.org/people/mariethompson/sounds/516927/) | 5 + 18 | CC0 1.0 |  |
| `fighter` | [beerbelly38, spitfire close 1.wav](https://freesound.org/people/beerbelly38/sounds/160242/) | 13.3 + 8.7 | CC0 1.0 | Spitfire pass. The falling engine pitch and a faster pass across the stereo field suggest the dive. |
| `ship` | [ivolipa, engine_vibrations_of_ferry_2.WAV](https://freesound.org/people/ivolipa/sounds/344948/) | 15 + 5.5 | CC0 1.0 | Open ferryboat vibration under a second ship engine. |
| `ship` | [monotraum, ship engine.wav](https://freesound.org/people/monotraum/sounds/253606/) | 3 + 5.5 | CC0 1.0 |  |
| `trucks` | [kyles, truck big diesel engine work up a hill sustained rev and pass by2.flac](https://freesound.org/people/kyles/sounds/637914/) | 6.45 + 4.9, 6.7 + 3.5 | CC0 1.0 | Two staggered passes from one uphill truck, the second a little slower. |
| `tank` | [greatmganga, t26_moving_01.wav](https://freesound.org/people/greatmganga/sounds/329800/) | 7.23 + 4.32 | CC0 1.0 | A moving T-26 at Parola. |
| `rifles` | [felix.blume, Rifle Gun Shot AK47. close recording in a shooting range.](https://freesound.org/people/felix.blume/sounds/136399/) | 4.5 + 0.87, 10 + 0.96, 14.62 + 1.1 | CC0 1.0 | Three outdoor AK shots softened for distance. |
| `machine-gun` | [craigsmith, S20-23 distant sound of a Bren machine gun.wav](https://freesound.org/people/craigsmith/sounds/675591/) | 11.57 + 3.38 | CC0 1.0 | One burst, recorded at distance. |
| `field-guns` | [craigsmith, R12-36-155mm Howitzer Fires.wav](https://freesound.org/people/craigsmith/sounds/486030/) | 13.33 + 3.52 | CC0 1.0 | 155 mm howitzer with the report left to decay. |
| `die` | [Christopherderp, Dice Rolling Sound - WOOD SURFACE](https://freesound.org/people/Christopherderp/sounds/342202/) | 0.16 + 0.86 | CC0 1.0 | Single roll on wood. |
| `paper` | [LilMati, Page Turn 01](https://freesound.org/people/LilMati/sounds/397548/) | 0 + 0.5 | CC0 1.0 | One magazine page. |
| `grunt` | [JarredGibb, Pig - Multiple Snorts 2 (2 pigs) - 96kHz.wav](https://freesound.org/people/JarredGibb/sounds/233183/) | 0.22 + 1.07 | CC0 1.0 | Short group of snorts. |
| `mud` | [walthamstow_walker, walking through thick wet mud.wav](https://freesound.org/people/walthamstow_walker/sounds/543775/) | 11.69 + 1.36 | CC0 1.0 | Wet marsh mud and a puddle splash. |
| `mud` | [ahill86, PuddleSplash.wav](https://freesound.org/people/ahill86/sounds/207139/) | 1 + 1 | CC0 1.0 |  |
| `dominoes` | [Millavsb, domino shuffle.WAV](https://freesound.org/people/Millavsb/sounds/197868/) | 0.16 + 0.81 | CC0 1.0 | Tiles shuffled, then one played. |
| `dominoes` | [Millavsb, domino stone on the table.WAV](https://freesound.org/people/Millavsb/sounds/197867/) | 7.35 + 0.49 | CC0 1.0 |  |
| `chair` | [SpliceSound, Unfolding metal chair.wav](https://freesound.org/people/SpliceSound/sounds/188219/) | 0.165 + 1.02 | CC0 1.0 | Metal chair snapping open. |
| `raspberry` | [flowerdove2168, BlowingRaspberry.mp3](https://freesound.org/people/flowerdove2168/sounds/466900/) | 0 + 0.95 | CC0 1.0 | A real mouth raspberry under the last brass chord. |
