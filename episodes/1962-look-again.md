# Episode 05 — Look Again

**You are:** Vasily Arkhipov, chief of staff of a Soviet submarine brigade
**When:** 27 October 1962, 16:39 to 21:20
**Where:** Submarine B-59, the Sargasso Sea
**Play time:** 8–10 minutes, 6 decisions, one of them timed
**Status:** script, first draft. Scene V, the tower, is built as a test and hidden on the live site: open the game with `?preview`. The rest is not built. In the test, "Get below!" always leads to **Quiet**, because the earlier scenes that decide between Quiet and Luck don't exist yet.

All dialogue is invented for this game. Nothing is taken from any film, series or book about submarines or the crisis. Lines shown to the player are marked `>`. Section 9 says, for every scene, what is recorded, what is disputed and what we made up.

---

## 1. The idea

Everyone who knows this story knows it as a vote: three officers underwater, two say fire, one says no.

The firsthand accounts do not really support that. What they describe is stranger and closer. The submarine had come **up**. It was night. The captain climbed the tower and was blinded by a searchlight as a plane opened fire past the boat. He believed the war had begun and turned to dive, with a nuclear torpedo aboard. By one account a signalman was blocking the ladder. In those few seconds the man behind him looked again, and saw that the Americans were signalling, not attacking.

So this episode is not about courage in a vote. It is about **reading a signal wrong**, and having one breath in which to read it again.

**The problem it has to solve:** nobody thinks they would start a nuclear war. If we ask "Fire? Yes / No", everyone presses No and learns nothing. So the game never asks that. It spends seven minutes giving the player honest reasons to believe they are under attack. Then it blinds them and offers two reasonable things to shout. One of them ends the world, and it does not say which.

### Rules for this script

- **Film first.** If the picture or the sound can carry it, there is no line. This draft is about 200 words on the path history took, against 1,300 to 1,800 in the earlier episodes, and about 40 before the first choice. Keep it there.
- **The player only knows what the boat knows.** No cut to Washington, no map, no narrator who knows better.
- **Nobody is a villain or a coward.** Savitsky was cut off, half-suffocated and being shot past. The player must be able to agree with him.

---

## 2. Two mechanics

### Is it war?

Three times, the picture holds and one question appears, with two buttons:

> Is it war?
>
> **[ Yes ]  [ Not yet ]**

It changes nothing, and the game says so: *"Nobody will act on this. Just answer."* It is there to be remembered. At the end the player sees their three answers in a row and how everyone else answered at the same moments.

### What you heard, what it was

Every sign of war in the episode is real, and every one has another explanation. The last screen lists them side by side. This is the twist, and the thing people will talk about.

### Meters

| Meter | Start | Notes |
|---|---|---|
| **Air** (hero number) | 40 | Falls each scene. Under 20 the picture narrows and the sound dulls. |
| **The captain** | 50 | How much of Savitsky is left. The player can steady him or lose him. |
| **The crew** | 60 | Men still on their feet. |

### Flags

`hid` (still / run / rise) · `heard` (counted: true) · `weapon` (ready / stowed) · `came_up` (chosen / forced) · `tower` (looked / dived) · `answer` (shipx / name / silence) · `war1`, `war2`, `war3` (yes / no)

---

## 3. Cold open (no menu text, about 20 seconds)

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | Black. Breathing. A slow drip. | — |
| 2 | One red bulb. Sweat running down a steel wall. The beam of light is thick with vapour. | `> 27 October 1962. Somewhere north-east of Cuba.` |
| 3 | We are looking at our own hands. They shake a little. | `> You are Vasily Arkhipov. You are second to nobody on this boat, and you are not its captain.` |
| 4 | A thermometer. The needle is past 45°. | — |
| 5 | A sonar ping, far away. Every head in the room lifts. | `> The Americans have found you.` |

---

## 4. The scenes

### Scene I — Contact

**16:39** · control room · red light, vapour, five men, nobody moving

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | Ping. Then a second, from the other side. Then a third. Faces follow them across the ceiling. | — |
| 2 | Orlov, headphones on, twenty-five years old. He holds up fingers instead of speaking. He runs out of fingers. | **Orlov:** `> Fourteen ships.` |
| 3 | The battery gauge. The needle lies almost flat. | — |
| 4 | Savitsky, soaked, close. He whispers. | **Savitsky:** `> An hour of battery. Less, if we run.` |

**Decision 1 — What now?**

| | On the button | Then |
|---|---|---|
| A | `> Lie still` | Everything is switched off, light by light, until one lamp is left. `hid=still` · Air −8 · Captain +5 |
| B | `> Run for it` | The hull groans and the pings slide behind. For a minute it works. They come back. `hid=run` · Air −12 · Captain +0 · Crew −5 |
| C | `> Go up now` | Savitsky looks at you as if you had said something in another language. **Savitsky:** `> Into that?` The boat stays down. `hid=rise` · Captain −10 |

---

### Scene II — Five

**17:29** · the same room, darker

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | Silence. A tin mug on the chart table. The tea in it is perfectly flat. | — |
| 2 | A ring appears on the tea. | — |
| 3 | **Blast.** The picture jumps. Paint falls like snow. | — |
| 4 | Four more, evenly spaced. Someone is praying under his breath. | — |
| 5 | Quiet. The mug is on the floor. | **A sailor, off:** `> They're killing us.` |

**Is it war?** *(first time)* → `war1`

**Decision 2 — What do you say to the room?**

| | On the button | Then |
|---|---|---|
| A | `> "How many was that?"` | Orlov frowns. **Orlov:** `> Five. The last lot was five.` He writes it down. Nobody knows what to do with it. `heard=counted` · Captain +10 |
| B | `> "Find me Moscow"` | The radio operator turns the dial through hiss, a dance band, hiss. **Radio operator:** `> Nothing since yesterday.` Air −4 · Captain −5 |
| C | `> "Load the tubes"` | Men run, and running costs air. Two of them don't get up again. Captain −5 · Crew −15 · Air −6 |

*Design note: option A is the only clue in the episode, and it is a small one. The Americans had told Moscow that four or five harmless blasts meant "come up and identify yourself". The submarine commanders later said nobody passed it on.*

---

### Scene III — The Order

**About 19:30** · the red bulb is failing · men lying in the passage

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | We walk forward, stepping over sleeping men. One of them isn't asleep. A hand taps his cheek until his eyes open. | — |
| 2 | **A different blast,** far bigger. The light goes out. Dark for a full three seconds. | — |
| 3 | A torch comes on under Savitsky's face. | **Savitsky:** `> Get me the torpedo officer.` |
| 4 | Nobody moves. We follow his eyes to the bow. Behind a guarded hatch, one torpedo has a purple nose. | — |
| 5 | He turns the torch on us. | **Savitsky:** `> Perhaps there is no Moscow. Perhaps we are what's left.` |
| 6 | Maslennikov, the political officer, says nothing. He is looking at you. | — |

*Orlov remembered a furious speech here. We don't imitate it: this line is ours. His version is described, and credited to him, on the last screen.*

**Is it war?** *(second time)* → `war2`

**Decision 3 — He is waiting for you.**

| | On the button | Then |
|---|---|---|
| A | `> Take him aside` | Two men in a space made for one. You put a hand on his arm. **You:** `> If you're right, an hour won't matter. If you're wrong, it's all that matters.` He breathes. The torch goes down. `weapon=stowed` · Captain +15 |
| B | `> Overrule him, here` | **You:** `> No.` The whole room hears it. **Savitsky:** `> This is my boat.` The officer has gone to the bow, and nobody has called him back. `weapon=ready` · Captain −20 |
| C | `> Say nothing` | A spanner turns on steel, forward. It is a very small sound. `weapon=ready` · Captain +0 |

---

### Scene IV — Air

**About 20:30** · the picture has narrowed to a tunnel · every sound comes from under water

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | A match is struck. It won't burn. | — |
| 2 | The duty officer slides down the wall. Then the man beside him. | — |
| 3 | Three faces in torchlight: Savitsky, Maslennikov, and the edge of us in a steel mirror. It is the only time we see ourselves. | **Maslennikov:** `> Valentin. They can't stand up.` |

**Decision 4 — You are asked for your opinion.**

| | On the button | Then |
|---|---|---|
| A | `> "Take her up"` | Savitsky closes his eyes, and nods. `came_up=chosen` · Captain +5 |
| B | `> "Hold on"` | A cut to black. A cut back. More men are down. The battery needle touches its pin and the depth gauge begins to climb by itself. `came_up=forced` · Air −15 · Crew −25 · Captain −15 |

*If Air reaches 0 the boat comes up by itself: treat it as B.*

---

### Scene V — The Tower

**20:50** · first the ladder, then the open sky

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | The hatch wheel turns. Water falls in. Then **air**. The tunnel opens, the colour comes back, and the sound clears. Five seconds with nothing else in them. | — |
| 2 | Up the ladder behind Savitsky. A signalman follows with his lamp. | — |
| 3 | The tower at night. There is no moon. Black sea, and all around it, lights. | `> You had forgotten there were stars.` |
| 4 | A hum. It becomes a roar. | — |
| 5 | **White.** The whole screen. No shapes at all. | — |
| 6 | Still white. Cannon fire, very loud. Under it, if you listen: **water**. The shells are hitting the sea. Caption: `[cannon fire] [splashes, to the left]` | — |
| 7 | Savitsky's voice, close. | **Savitsky:** `> Dive! Dive!` |

**Is it war?** is **not** asked here. The buttons are the question.

**Decision 5 — Five seconds. The screen is still white.**

| | On the button |
|---|---|
| A | `> "Get below!"` |
| B | `> "Look again!"` |

If the time runs out, the game takes **A**. Doing nothing means following the captain.

Sight returns slowly while the clock runs, so a player who waits can see it: a line of splashes, running neatly *alongside* the boat.

*Design note: this is the whole episode. Both shouts are what a good officer might shout. The evidence is there, in the sound, and it is easy to miss. That is the point.*

**B — "Look again!"** `tower=looked` · `war3=no`

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | Savitsky's boot is on the ladder. The signalman and his lamp are jammed in the hatch below him. He can't get down. | — |
| 2 | You catch his collar and turn him round. The splashes. The plane pulling up. A destroyer's lamp, blinking. | **You:** `> They're missing us. Valentin, they're missing us on purpose.` |
| 3 | He blinks. He sees it. His shoulders drop. | **Savitsky:** `> …They're talking.` |

**A — "Get below!"** `tower=dived` · `war3=yes`

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | The hatch slams. The light is cut off like a switch. Red again. | — |
| 2 | Falling feet, bells, water rushing into the tanks. | — |
| 3 | Everyone is looking at the captain. He is still half blind. | **Savitsky:** `> They opened fire.` |

- If `weapon=ready` **or** Captain is below 25 → **Ending: Quiet**
- Otherwise → **Ending: Luck**

---

### Scene VI — Who Are You?

**21:20** · on the tower, one hour later · *only after "Look again!"*

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | The diesels are running. Men come up four at a time and stand with their mouths open, breathing. | — |
| 2 | A destroyer draws level, close enough to see faces. Boys, the same age as yours. | — |
| 3 | Its lamp blinks. The signalman reads it out. | **Signalman:** `> They want to know who we are.` |

**Decision 6 — What do you tell them?**

| | On the button | Then |
|---|---|---|
| A | `> "Ship X"` | The signalman grins for the first time in a month. An American officer writes it down exactly. `answer=shipx` |
| B | `> Our real number` | Savitsky shakes his head and dictates something else. `answer=name` |
| C | `> Nothing at all` | The lamp asks again, and again. In the end Savitsky answers it himself. `answer=silence` |

*All three lead to the log entry: 21:20, submarine identified as KORABL X. "Korabl" is Russian for "ship".*

→ **Ending: Nobody Knew**

---

## 5. Endings

### Nobody Knew *(what happened)*

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | Dawn. The destroyers are still there. So is everything else. | `> Three days later you slip away in the dark.` |
| 2 | A grey harbour, snow. Nobody is on the quay. | `> At home, an admiral says they had not expected you back alive.` |
| 3 | Your own hands, folding a uniform. | `> You don't talk about it. For thirty-five years, almost nobody asks.` |

### Luck

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | Down in the red dark. The torpedo officer is waiting for a word. | — |
| 2 | The word doesn't come. Savitsky is looking at his own hands. | `> Nobody gives the order. Nobody will ever be sure why.` |
| 3 | The battery needle touches its pin. The boat begins to rise again. | `> You did not look. It turned out all right. It did not have to.` |

### Quiet

No explosion is ever shown or heard.

| Shot | Picture and sound | Line |
|---|---|---|
| 1 | A click. A long push of air. The boat shivers and is lighter. | — |
| 2 | Orlov, counting under his breath. He stops. He takes the headphones off and lays them down with great care. | — |
| 3 | The radio operator turns the dial. Hiss. Where the dance band was, hiss. | `> They had been trying to say hello.` |
| 4 | He keeps turning. The picture fades. The hiss does not. | — |

*Presentation: no score, no music. The share card for this ending has no jokes on it.*

---

## 6. The last screen

### What you heard, what it was

| What you heard | What it was |
|---|---|
| Five explosions against the hull | Practice charges and hand grenades. A signal: come up and say who you are |
| Moscow gone silent | By the Soviet navy's own report, American jamming. Orders were arriving hours or a day late |
| A bigger blast at dusk | Nobody is certain. By one American sailor's account, crews were making their grenades louder |
| Ships closing in from every side | Destroyers and an aircraft carrier, under orders to make you surface and identify yourself |
| A plane opening fire | Cannon fire aimed past the boat |

> Every one of them was a message. None of them was the war.

### Your answers

> **Is it war?** 17:29 — Yes · 19:30 — Yes · 20:50 — *you looked again*
>
> 71% of players said yes at 19:30. *(Real numbers only. Hidden until votes are counted.)*

### Two stories

> **The story people tell.** In 2002 Vadim Orlov, who was aboard, described Savitsky ordering the nuclear torpedo made ready while the boat was still under water. He said Savitsky calmed down after consulting Arkhipov and the political officer, and brought the boat up. It is often retold as a vote of three men. Orlov's own account does not describe a vote.
>
> **The story from the tower.** Ryurik Ketov, who commanded another boat in the brigade, said it happened on the surface: the light, the order to dive, the blocked ladder, and Arkhipov calling Savitsky back. He wasn't there either.
>
> **Arkhipov himself** spoke of it in public once, in 1997. He described the light and the shells. He said a captain might have dived without thinking, and that would have been war. He did not say what he had done. He was angry that the story had come out at all.
>
> We built the tower. We think it fits the evidence best. We could be wrong.

### The other view *(always shown)*

> It is possible to argue that the danger has been exaggerated. No order to fire is known to have reached the torpedo room, no document from 1962 that we know of mentions it, and the accounts were given decades later. Others answer that the men had every reason to keep quiet, and that the commanders' own report to Moscow left the incident out.

---

## 7. Share cards

```
REWINDO · 1962
Submarine B-59. Five seconds.

I said LOOK AGAIN.
Nobody ever knew.

What would you have shouted?
```

```
REWINDO · 1962
Submarine B-59. Five seconds.

I said GET BELOW.
They had been trying to say hello.

What would you have shouted?
```

**The 45-second version.** Scene V works on its own as a link: hatch, stars, white, two buttons. This is the version to post.

---

## 8. Shot plan and what to build

**Look:** two worlds. Below, red and wet and narrow, with the walls always in frame. Above, black and wide, then white. The colour of the whole film changes once, when the hatch opens.

| Needed | Reuse | New |
|---|---|---|
| Control room, passage, bow | Light beams, dust as vapour, soft shadows, wet-metal reflection | Pipes, gauges, bunks, hatches. Tight camera |
| The tower at night | Sea with displacement and flow map, sky | Conning tower, stars, destroyer silhouettes with lamps, plane |
| Being blinded | Bloom | A white-out that returns sight slowly |
| Bad air | — | Tunnel vision and muffled sound, tied to the Air meter |
| Blasts | Dust, camera | Shake, falling paint, the tea in the mug |
| Shells | Particle bursts | A walking line of splashes |
| Sound | Crowd and drone generators | Sonar ping with direction, hull groan, cannon, splashes, breathing, radio dial |
| People | Movable figure from the cricket episode | Savitsky, Maslennikov, Orlov, signalman, radio operator, crew |

**Cues to add:** `open`, `contact`, `lights-off`, `five`, `dial`, `big-blast`, `order`, `match`, `hatch`, `stars`, `white` (hold), `turn`, `dive`, `lamp`, `breathe`, `dawn`, `quiet`.

**Accessibility:**
- The splashes are the vital clue, so they are captioned. They also show in the picture before the clock runs out.
- The white-out rises over half a second and never flashes. With reduced motion on, it is a pale grey.
- The untimed setting applies to the tower. Blast shake follows the reduced-motion setting.
- A line before the episode says it contains confinement, fainting and the threat of nuclear war.

**Build order:** Scene V alone first. If five people argue about it, build the rest.

---

## 9. What is recorded, what is disputed, what we invented

**Recorded** means a document from 1962, or more than one person who was there. **One account** means a single witness, or someone repeating what he was told. **Invented** means we made it up.

| In the script | Standing | Source |
|---|---|---|
| Destroyers in sonar contact by about 16:39; challenged from 17:10 | Recorded | *Beale* deck log |
| Five hand grenades at 17:29 | Recorded | *Cony* deck log |
| Surfaced at 20:50 (*Beale*) or 20:52 (*Cony*) | Recorded | Both logs |
| Identified at 21:20 as KORABL X | Recorded | *Cony* deck log. The scan is hard to read: check the original |
| Moonless night | Calculated | New moon was the next day. Cloud cover not checked |
| One nuclear torpedo aboard each boat | Recorded | Northern Fleet report, December 1962 |
| 45–50 °C, up to 60 °C or more by the engines; high carbon dioxide; men fainting | Recorded | Arkhipov, Orlov, a brother officer's diary |
| Orders arriving hours or a day late because of jamming | Recorded | Northern Fleet report |
| Four or five blasts as a signal to surface; the notice not reaching the boats | Recorded | US Navy cable of 24 October; the commanders' interviews |
| "Fourteen ships" | One account | Orlov |
| The stronger blast, and Savitsky's order about the torpedo | One account | Orlov. Two other officers later confirmed the order, but none of the three was on the tower |
| Light, cannon fire past the boat, repeated low passes | One account, by a man who was there | Arkhipov, 1997. We found no US log entry for it yet |
| The order to dive, the blocked ladder, calling Savitsky back | One account, second-hand | Ketov, interviewed in 2012 |
| Slipping away three days later | Recorded, dates differ | A US Navy cable of 30 October reports contact lost. The Archive's summary says B-59 got away the next day |
| "We did not expect you back alive" | One account | Arkhipov, quoting Vice-Admiral Sizov. Paraphrased here |
| Grenades made louder | One account | John Peterson, USS *Beale*, 2002 |
| All dialogue, the tea, the match, the mirror, the pattern being noticed, the talk in the passage, the grin | Invented | — |
| The purple nose on the torpedo | To check | Widely repeated. No source read yet |
| "Second to nobody": equal rank with the captain | Recorded, check wording | Both were Captain Second Rank. Who outranked whom aboard is argued about |

### Still to do before release

1. Read Savranskaya's 2005 article, and the US Naval Institute's October 2026 article on B-59, which blocked our download and may change the picture.
2. Look for the plane's side of Scene V in US aircraft and *Randolph* reports.
3. Have a naval historian read it, ideally one who reads Russian.
4. Take care over the families. Arkhipov, Savitsky and Maslennikov had children, and Arkhipov did not want this told as a scandal. The script must never make Savitsky a madman.

## 10. Sources read for this draft

- Vasily Arkhipov, presentation in Moscow, 14 October 1997. [National Security Archive, Briefing Book 808](https://nsarchive.gwu.edu/node/4005), Document 1
- Vadim Orlov, recollections, in A. Mozgovoi, *The Cuban Samba of the Quartet of Foxtrots* (2002). [Archive translation](https://nsarchive.gwu.edu/sites/default/files/documents/rj1hmu-1h540/asw-II-16.pdf)
- Northern Fleet Headquarters, report on Operation Kama, about December 1962. Briefing Book 808, Document 2
- Deck logs of USS [*Beale*](https://nsarchive.gwu.edu/sites/default/files/documents/rj1hmu-1h540/asw-II-13.pdf) and USS [*Cony*](https://nsarchive.gwu.edu/sites/default/files/documents/rj1hmu-1h540/asw-II-14.pdf), October 1962
- Anatoly Andreyev, diary written as a letter to his wife, October 1962. [Briefing Book 399](https://nsarchive2.gwu.edu/NSAEBB/NSAEBB399/)
- Julian Borger, the *Guardian*, 27 October 2022, on the newly translated accounts and John Peterson's recollection
