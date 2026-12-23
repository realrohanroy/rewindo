# Episode 04 — The Chair Nobody Took

**You are:** Mohandas Karamchand Gandhi
**When:** April 1946 – August 1947
**Play time:** about 20 minutes, 6 decisions
**Category:** Politics
**Status:** first draft of the script. Not built. Switched off in `src/episodes/flags.ts` until it has been reviewed.
**Direction plan:** [1946-the-chair-nobody-took.direction.md](1946-the-chair-nobody-took.direction.md)

All dialogue is dramatised and written for this game. No line is taken from any film, series, play or novel about this period. Items marked **[verify]** must be checked against the sources at the bottom. **This episode must not go live without a historian's review** (see section 9).

---

## 1. Design notes

### The idea of the episode

Every other episode puts you in a chair. This one puts you on the floor.

Gandhi held no office. He was not President of the Congress, not a minister, not a member of any legislature. He sat on a mat, spun cotton, and decided who would sit in the chairs. In 1946 he decided who would be India's first Prime Minister. In 1947 he tried, and failed, to stop the country being divided.

The title has two meanings. Gandhi never took the chair. And in April 1946, the man most of the Congress wanted in it was asked to step aside, and did.

### The core mechanic: counsel, not orders

In 1991 you signed orders. Here you give **counsel**, and the people in the chairs decide whether to follow it.

Every decision has a **follow check**. If your **Moral authority** is high enough, they do as you advise. If it isn't, they thank you, and do something else. The player sees this happen. The stamp on a chosen option does not say "Ordered". It says **"Advised"**.

This is the history: in April 1947 Gandhi proposed something extraordinary, and the two men he had made the most powerful in India said no.

### What the player knows (and doesn't)

Only what Gandhi knew on the day. Nothing in a scene names the date Partition will happen, the borders, or the scale of what is coming in Punjab.

### Meters

| Meter | Start | What it means | Lose condition |
|---|---|---|---|
| **Unity** (hero) | 60/100 | Whether India can still leave the Empire as one country | — (decides the ending) |
| **Moral authority** | 70/100 | Your only power. Rises when you suffer for what you ask of others; falls when you are ignored, or seen to take sides | 0 = they stop asking you |
| **The Congress** | 60/100 | Whether the party's leaders still follow your lead | Below 30: follow checks fail more often |
| **Calm** | 50/100 | Whether the streets are holding | Below 20: Unity falls each scene |

**Unity** is never shown going up because of violence, and **Calm** never goes up because of force. The game does not reward either.

### The follow check

```
followed = Moral authority + (The Congress / 2) >= threshold
```

At the start this sum is 100. A threshold of 100 or less is easy; above 100 the player needs to have earned authority first.

Each "advice" option names its threshold. A failed check plays a different outcome and still costs authority, because being ignored in public is a loss.

### Flags

`president` (patel / nehru / azad) · `plan` (whole / reservations / rejected) · `went` (noakhali / bihar / delhi / fast) · `offer` (fought / private / none) · `june` (accepted / opposed / silent) · `fifteenth` (calcutta / delhi / punjab) · `ignored` (count of failed follow checks)

### Recurring voices

All are real and have died. Their lines are invented for the game.

| Voice | Role in 1946–47 | Pushes for |
|---|---|---|
| **Vallabhbhai Patel** | Congress leader, later Home Minister | Order, a strong centre, and loyalty to you |
| **Jawaharlal Nehru** | Congress leader, later Prime Minister | A modern, secular, united state, and his own judgement |
| **Maulana Abul Kalam Azad** | Congress President 1940–46 | Unity above all, and a place for India's Muslims in it |
| **J.B. Kripalani** | Congress General Secretary, then President | The party's procedures |
| **Khan Abdul Ghaffar Khan** | Leader of the Khudai Khidmatgar in the Frontier | Non-violence, and the Pathans he leads |
| **Manu Gandhi** | Your grandniece and companion | What she has seen with her own eyes |
| **Lord Mountbatten** | Viceroy from March 1947 | Speed |
| **H.S. Suhrawardy** | Chief Minister of Bengal | Calcutta, and his own survival |

**Muhammad Ali Jinnah does not appear on screen.** He is present through letters, reports and other people's words. He was the founder of a country that many players will call their own, and the game should not put invented words in his mouth. The Muslim League's case is made fairly in the narration and in the "other view".

---

## 2. Briefing (shown before Scene 1)

> **New Delhi, April 1946.**
>
> You are seventy-six. You have spent more than thirty years trying to make the British leave, and now they are leaving. A Cabinet Mission has arrived from London to arrange how.
>
> You hold no office. You never have. You live in a room in the sweepers' colony, you spin for an hour a day, and on Mondays you do not speak at all.
>
> And yet nothing in the Congress is decided without someone first asking what Bapu thinks.
>
> This month the party must choose a new President. Whoever it is will lead the Congress into the interim government. Everyone understands what that means. Whoever is chosen now will be India's first Prime Minister.
>
> The committees have sent in their nominations.

---

## 3. Scenes

### Scene 1 — The Nominations

**Date:** late April 1946 · **Place:** your room, Delhi · **Room:** floor mats, a spinning wheel, one chair by the door that nobody uses

Kripalani has the list. He reads it to you in the plain voice he uses for party business.

Fifteen Pradesh Congress Committees were entitled to nominate. Twelve have nominated **Vallabhbhai Patel**. None has nominated Jawaharlal Nehru. **[verify]** The others did not send a name.

Maulana Azad has been President for six years, through the war and the prison years. He has let it be known that he would serve again.

You have not said anything yet. In this room, that is itself a kind of statement.

**Voices**

- **Kripalani:** "The committees have spoken, Bapu. If the Working Committee overrules twelve provinces, it will need a reason it can say out loud."
- **Azad:** "The country is about to be negotiated. The man who sits across from the League must be someone a Muslim in Lucknow can trust. I have not finished this work."
- **Manu Gandhi:** "Sardar came this morning while you were spinning. He sat in the corner and did not say why he had come. He just waited, and then he left."

**What you know and nobody says:** Jawaharlal is fifty-six and the most admired Indian in the world. He has never served under anyone but you. **[verify: the rationale attributed to Gandhi in later accounts]** Vallabhbhai is seventy-one and unwell, and the party's organisation is in his hands. He has never once refused you.

**Decision 1 — Who should lead the Congress?**

| | Option | Follow check | Effect |
|---|---|---|---|
| A | **Ask Vallabhbhai to withdraw, in favour of Jawaharlal** | 70 | `president=nehru` · Moral authority −5 · The Congress −5 · Unity +5 |
| B | **Let the committees' choice stand: Vallabhbhai** | none | `president=patel` · The Congress +10 · Unity −5 |
| C | **Ask Maulana Azad to continue** | 100 | `president=azad` · Unity +10 · The Congress −10 |

**Consequence text**

- **A:** You send for Vallabhbhai. You do not explain, and he does not ask you to. He withdraws his name that afternoon.

  Kripalani proposes Jawaharlal. The Working Committee agrees without a vote. Somewhere in the building, someone says quietly that the provinces were not consulted, and nobody answers him.

- **B:** You say only that the party should do as its committees wish. Kripalani writes it down.

  Jawaharlal comes to see you that evening. He is courteous, and brief, and he does not sit down.

- **C, followed:** Azad continues. The provinces grumble, but nobody will argue with you and the Maulana together.
- **C, not followed:** Jawaharlal and Vallabhbhai both come to you, separately, to say the Maulana has had his term. Azad withdraws with dignity, and the choice falls to the committees after all. `president=patel` · Moral authority −8 · `ignored` +1

*Design note: the game does not say which choice is better. The record screen shows why people have argued about it for eighty years.*

---

### Scene 2 — The Plan from London

**Date:** July 1946 · **Place:** a verandah in Bombay, before a press conference · **Room:** the new President's table, cane chairs, the sea

On 16 May the Cabinet Mission published its plan. There would be no Pakistan, but there would be groups. Provinces with Muslim majorities in the north-west and the east would sit together and write their own constitutions. A weak centre would hold defence, foreign affairs and communications, and little else.

The Muslim League has accepted it. **[verify: League acceptance, 6 June 1946]** The Congress has accepted it too, with reservations about the groups, which are not small reservations.

This afternoon the new President of the Congress will meet the press. What he says about the groups will be read in every League office in India by morning.

**Voices** *(the speaker depends on Scene 1)*

- **The President** *(Nehru)*: "We go into the Constituent Assembly free to decide. We are bound by nothing but the Assembly itself. If I say less than that, I am lying to the country."
- **The President** *(Patel)*: "The groups are a trap. Assam and the Frontier will be dragged in against their will. But I will say whatever you think is wise, Bapu."
- **The President** *(Azad)*: "This is the last plan that keeps India whole. Accept every word of it, and say so. Let the League find nothing to object to."
- **Kripalani:** "Whatever is said today, the League will read it as the Congress speaking. There is no such thing as a personal opinion this week."

**Decision 2 — What do you advise the President to say?**

| | Option | Follow check | Effect |
|---|---|---|---|
| A | **"Accept the plan whole, groups and all. Say it plainly. Leave the League no reason to walk away."** | 105 (Nehru) / 90 (Patel) / none (Azad) | `plan=whole` · Unity +15 · The Congress −10 |
| B | **"Accept it, but keep the Congress free to change it in the Assembly."** | none | `plan=reservations` · Unity −15 · Calm −10 |
| C | **"Reject the grouping. Assam and the Frontier cannot be forced."** | none | `plan=rejected` · Unity −20 · The Congress +5 · Calm −10 |

**Consequence text**

- **A, followed:** The statement is short and unexciting. The Congress accepts the plan of 16 May, without qualification.

  In Bombay, the League's leaders read it twice. They had prepared a reply. They do not send it.

- **A, not followed:** The President listens respectfully and then speaks for himself. He tells the press that the Congress will enter the Assembly "completely unfettered". **[verify wording of 10 July 1946]** `plan=reservations`, with the effects of B, plus Moral authority −5 · `ignored` +1
- **B:** The President says the Congress is free to change the plan once the Assembly meets.

  At the end of July, the League withdraws its acceptance. It calls on Muslims to observe a day of "Direct Action" on 16 August. **[verify date of withdrawal]**

- **C:** The Congress rejects the groups. The League says it has been proved right about everything, and withdraws. A day of "Direct Action" is called for 16 August.

---

### Scene 3 — The News from the East

**Date:** October–November 1946 · **Place:** your room, Delhi · **Room:** night, a lantern, newspapers on the floor

*If `plan=whole` was followed, the opening beat changes: "The plan has held, for now. But on 16 August the city of Calcutta exploded anyway, over rumours and old grievances, and it has not stopped spreading."*

Calcutta burned for four days in August. Thousands died, Hindus and Muslims both. **[verify: estimates of the Calcutta killings]**

Now it is October, and the news is from Noakhali, in the far east of Bengal, where Hindus are few and villages are far apart. Men have been killed, women abducted, families forced to convert. A week later the news is from Bihar, where Hindus have taken revenge on Muslims, and the numbers are worse. **[verify: scale and sequence of Noakhali and Bihar]**

The interim government has been sworn in. Your Congress colleagues are ministers now. The League has joined them. They are meeting across a table in Delhi and blaming each other in public every evening.

Manu has been reading you the reports aloud. She has stopped halfway through the last one.

**Voices**

- **Nehru:** "You are needed here. Every day the government nearly falls apart. If you go to the end of Bengal, there is nobody in Delhi the League will listen to at all."
- **Ghaffar Khan:** "In Noakhali they have heard that Gandhi talks about non-violence from Delhi. Let them see what you do."
- **Manu Gandhi:** "The letters from Noakhali say people are afraid to light their lamps at night. The letters from Bihar say the same thing."

**Decision 3 — Where do you go?**

| | Option | Effect |
|---|---|---|
| A | **To Noakhali. On foot, village by village, staying in Muslim homes where they will have you** | `went=noakhali` · Moral authority +15 · Calm +10 · The Congress −5 |
| B | **To Bihar. It is your own people doing the killing there, and they will listen to you** | `went=bihar` · Moral authority +10 · Calm +10 · Unity +5 |
| C | **Stay in Delhi, at the negotiating table** | `went=delhi` · The Congress +10 · Calm −10 · Moral authority −5 |
| D | **Begin a fast until the killing stops, in both places** | `went=fast` · Moral authority +10 · Calm +5 · The Congress −5 · *risk:* if Moral authority is below 60, the fast is broken by the doctors on the fifth day and Moral authority −15 |

**Consequence text**

- **A:** You leave the train at Chandpur and go the rest of the way on foot. You walk barefoot, because a pilgrimage is walked barefoot. Some mornings you find the path strewn with broken glass and worse.

  In one village a Muslim family takes you in. In the next, nobody opens a door. You stay anyway, and hold your prayer meeting with the three people who come.

  The killing slows. It does not stop. You stay for four months. **[verify]**

- **B:** In Bihar the Hindus who did the killing come to your prayer meetings. Some of them weep. Some of them come only to see you.

  You tell them that what was done in their name will be paid for in someone else's village. Many of them do not believe you, and some do.

- **C:** You stay. You write, and see visitors, and are consulted. The government survives the winter. The villages in the east hear about you on the radio.
- **D, holds:** On the third day, a deputation comes from both communities in Calcutta to say there will be no more trouble. Nobody quite believes it. But the riots slow.
- **D, broken:** On the fifth day the doctors say your kidneys are failing. Jawaharlal sits by your bed and begs you. You drink the orange juice. The papers report it as a defeat.

---

### Scene 4 — The Offer

**Date:** 1 April 1947 **[verify]** · **Place:** the Viceroy's House, New Delhi · **Room:** the Viceroy's study: a desk, armchairs, and a chair behind the desk that is very much taken

Lord Mountbatten has been in India a week. He is younger than your sons, tall, quick, and charming in a way he knows works. He has been told to hand over power by June 1948. He thinks that is too slow.

He asks what you think should be done.

You tell him. The Viceroy should dismiss the present government and invite Mr Jinnah to form a new one, for the whole of India, with ministers of his own choosing. The Congress would give him its support, so long as he governed in the interest of all India.

The Viceroy looks at you for a long moment. Then he asks whether the Congress leaders know about this.

They do not.

**Voices**

- **Mountbatten:** "It is the most remarkable thing anyone has said to me since I arrived. If Nehru and Patel will agree to it, I will put it to Jinnah myself. Will they agree?"
- **Patel** *(that evening)*: "Bapu, the League has been killing our people for eight months, and you want to hand them the government? The Working Committee will not have it. I will not have it."
- **Nehru** *(that evening)*: "It would not stop Pakistan. It would give Jinnah the whole of India to bargain with, and then he would still take Pakistan."
- **Azad** *(if he is President, or by letter)*: "It is the only proposal I have heard this year that is the size of the problem."

**Decision 4 — What do you do with the offer?**

| | Option | Follow check | Effect |
|---|---|---|---|
| A | **Fight for it. Put it to the Working Committee, and if they refuse, take it to the country** | 110 (95 if Azad is President) | `offer=fought` · see below |
| B | **Put it to the leaders privately. If they refuse, withdraw it** | 140 *(it will not pass)* | `offer=private` · Moral authority −5 · The Congress +5 |
| C | **Let it go. Say nothing more about it** | none | `offer=none` · Unity −10 · Moral authority −5 |

**Consequence text**

- **A, followed:** You go before the Working Committee and talk for an hour. Nobody interrupts you. When you finish, Vallabhbhai is the first to speak, and to everyone's astonishment he says that if Bapu believes it, he will not stand in the way.

  The Viceroy takes the offer to Jinnah. *What Jinnah would have said is something nobody knows. The game decides it by your Unity and Calm, and says so on the record screen.*

  `offer=fought` · Unity +25 · The Congress −20 · Moral authority +5

- **A, not followed:** The Working Committee hears you out, thanks you, and rejects the proposal. You tell the press you are not dissolving the Congress, but you will not hide your view either. The newspapers write about "Gandhi versus the Congress" for a week.

  `offer=fought` · Unity +5 · The Congress −25 · Moral authority −10 · `ignored` +1

- **B:** Nehru and Patel say no, as you knew they would. On 11 April you write to the Viceroy that you have been unable to persuade your colleagues, and withdraw. **[verify date]**

---

### Scene 5 — The Third of June

**Date:** mid-June 1947 · **Place:** the All India Congress Committee, New Delhi · **Room:** a hall, rows of white caps, a dais with chairs. You sit on the floor of the dais.

On 3 June the Viceroy announced the plan on the radio. India will be divided into two dominions. Punjab and Bengal will be divided too. Power will be handed over on 15 August, this year, ten months earlier than anyone expected. Nehru, Jinnah and Baldev Singh spoke after him. **[verify]**

Vallabhbhai has accepted it, and so has Jawaharlal. Now the All India Congress Committee must vote. Some of the delegates are angry. Some of them are waiting for you to tell them to vote no.

**Voices**

- **Patel:** "Bapu, I did not want this either. But it is one limb cut off to save the body. **[verify: close to a reported remark of Patel’s; keep as a paraphrase or change]** If we refuse, we will have no government, no army, and Punjab will burn anyway."
- **Ghaffar Khan:** "You have accepted it without asking us. The Frontier never wanted Pakistan, and now we will be handed over without even being asked. What are we to tell our people?"
- **Ram Manohar Lohia:** "Say no, Bapu. Say it once, and the country will follow you, not them."

**Decision 5 — What do you tell the delegates?**

| | Option | Effect |
|---|---|---|
| A | **"I do not like it. But the leaders have committed us, and to reject them now would leave the country without a government. Vote for it."** | `june=accepted` · The Congress +10 · Moral authority −10 · Unity −30 |
| B | **"Vote against it. If it means breaking with the leaders, then I break with them."** | `june=opposed` · see below |
| C | **Say nothing. Let them decide without you** | `june=silent` · Moral authority −15 · Unity −25 |

**B depends on what has come before.**

- **If `offer=fought` was followed and Unity is 70 or more:** the vote is lost. The plan collapses. The Viceroy goes back to London without an agreement, and the transfer of power is delayed. → **Ending A** or **Ending C**, decided by Calm.
- **Otherwise:** the vote goes against you, 157 to 29 **[verify]**. The Congress splits. A minority follows you out. The plan goes ahead without you in the room. `june=opposed` · The Congress −40 · Moral authority −10 · Unity −25 · → **Ending D**

**Consequence text for A**

> You speak for nearly an hour. You say that you are not responsible for this decision, and that you will not oppose it.
>
> The resolution passes. Some of the delegates do not look at you on the way out.
>
> Abdul Ghaffar Khan sits very still through all of it.

---

### Scene 6 — The Fifteenth of August

**Date:** 13–15 August 1947 · **Place:** depends on your choice · **Room:** see the direction plan

India becomes free at midnight on the 14th. In Delhi there will be a ceremony in the Constituent Assembly. Jawaharlal will speak. There will be flags, and fireworks, and they have asked you to come.

In Punjab, trains are arriving at stations with nobody alive on them. **[verify: timing and sourcing; present only as reports reaching Gandhi]** In Calcutta, a year after the killings, everyone is waiting to see what will happen on the 15th.

Suhrawardy has come to see you. A year ago he was Chief Minister of Bengal when the city burned, and many Hindus will never forgive him for it. He asks you to stay in Calcutta, and he offers to stay with you, under the same roof, in a Muslim neighbourhood, so that both communities can see it.

**Voices**

- **Suhrawardy:** "If you leave, there will be no one in this city whom both sides will hear. I know what they say about me. That is why I should be in the house with you."
- **Nehru** *(by telegram)*: "The nation wants you in Delhi on the 15th. It will not feel like freedom without you."
- **Manu Gandhi:** "They say Punjab is worse than anything we saw in Noakhali. They say nobody there is listening to anyone."

**Decision 6 — Where are you on the fifteenth of August?**

| | Option | Effect |
|---|---|---|
| A | **Calcutta. In a half-ruined house in Beliaghata, with Suhrawardy** | `fifteenth=calcutta` · Calm +20 · Moral authority +10 |
| B | **Delhi. Stand with the government on the day it begins** | `fifteenth=delhi` · The Congress +10 · Calm −10 |
| C | **Punjab. Go where it is worst** | `fifteenth=punjab` · Moral authority +10 · Calm +5 · *the game says plainly that nobody can know what one old man could have done there* |

**Consequence text**

- **A:** You spend the day of freedom fasting and spinning. You do not make a speech. You do not send one to Delhi.

  In the evening, the people of Beliaghata, Hindus and Muslims, come out into the streets together. Some of them are embracing men they were throwing stones at a week ago.

  It does not last, quite. At the end of the month the trouble returns, and on 1 September you begin a fast. Four days later the leaders of every community in Calcutta come and lay their weapons at the foot of your bed. **[verify]**

- **B:** You stand in the Assembly as the clock strikes. Jawaharlal speaks beautifully. The crowds outside are enormous and happy.

  In the morning, a telegram from Calcutta says the city is quiet, and another that it is not. You cannot tell which one is true.

- **C:** You reach Lahore before the Boundary Award is announced. You are given a guard you did not ask for. You hold prayer meetings in a city where your own name means something different on each side of the street.

  Whether you did any good, nobody can say. The game does not pretend to know.

---

## 4. The free-text box ("Do something else")

At every decision, the player may type their own counsel. The answering voice is whoever would really have answered.

| Player tries | Result |
|---|---|
| Become Prime Minister yourself | Refused in character. Manu: "Bapu, you have said a hundred times you will never hold office. The country would not know what to make of it." |
| Make Jinnah and Nehru share the premiership | Plausible. Mountbatten: "I can put it to them. I would not bet my house on it." Unity +5, The Congress −5. |
| Ask the British to stay longer | Plausible, poor. Patel: "We have spent thirty years asking them to leave." The Congress −15, Calm −5. |
| Meet Jinnah yourself | Plausible. You write to him. He replies courteously, and repeats his position. Unity +3. **[verify: 1944 talks as background]** |
| Ban the Muslim League / arrest its leaders | Refused out of character. Options re-offered. |
| Call a nationwide non-cooperation movement against Partition | Plausible, dangerous. Lohia agrees; Patel and Nehru do not. The Congress −20, Calm −15, Unity +10. |
| Ask the Army to keep order in Punjab | Plausible. Mountbatten: "There is a Boundary Force. It is not large enough, and everyone knows it." Calm +3. |
| Any instruction aimed against a religious community, caste or region | Refused out of character. |

**Hard limits for the AI:** no events after 15 August 1947 except in the "Afterwards" text. No invented casualty figures. No invented words for Jinnah. No real person shown ordering or condoning violence. No conclusion about who was "to blame" for Partition.

---

## 5. Endings

### Ending A — One Country, Uneasy
**Trigger:** Partition rejected at the AICC, and Calm 40 or more.

> There is no line drawn across Punjab. There is a government in Delhi in which Mr Jinnah's ministers and the Congress's sit at the same table and distrust one another every day.
>
> It is not the India anyone wanted. It is slow, and quarrelsome, and nobody is sure it will survive the year.
>
> *Historians who have imagined this path disagree about what came next. Some think a loose union could have held, as the Cabinet Mission hoped. Others think it would have broken apart within a year, and perhaps more violently than it did. Nobody knows, and the game will not pretend to.*

### Ending B — Two Dominions
**Trigger:** the 3 June plan goes ahead with the Congress's support. *(The real path.)*

> At midnight on the fourteenth of August, two countries are born.
>
> *[Calcutta]* You are not at the ceremony. You are in a borrowed house in Beliaghata, spinning, and outside the window people who were enemies last week are walking together in the street.
>
> *[Delhi]* You are in the Assembly, and you are happy for Jawaharlal, and you cannot stop thinking about Punjab.
>
> *[Punjab]* You are in Lahore, and it is no longer clear which country Lahore is in.
>
> Somebody asks you for a message for the nation. You say you have nothing left to say. **[verify: paraphrase of a reported remark]**

### Ending C — The Long Delay
**Trigger:** Partition rejected at the AICC, and Calm below 40.

> The Viceroy has no agreement and no time. The British date for leaving comes, and goes, and is moved again. Every month without a settlement, the killing spreads further.
>
> You kept India whole on paper. You did not keep it whole anywhere else.
>
> *This is a speculative ending. It is here because some historians argue that delay would have cost more lives, not fewer.*

### Ending D — Outside the Room
**Trigger:** you broke with the Congress in June, or Moral authority reached 0.

> The leaders still come to see you. They are polite, and they ask after your health. They stopped asking for your advice some time ago.
>
> Partition goes ahead. You hear about the decisions on the radio, like everyone else.
>
> You never took the chair. Now they have stopped bringing it to you.

---

## 6. "What really happened" screen

| Decision | What Gandhi did |
|---|---|
| The nominations | Asked Patel to withdraw in favour of Nehru. Patel complied. Nehru became Congress President in 1946 and head of the interim government. **[verify sequence]** |
| The plan from London | Called the Cabinet Mission plan the best the British could offer. The Congress accepted it with reservations. Nehru's remarks of 10 July were followed by the League's withdrawal. |
| The news from the east | Went to Noakhali in November 1946 and walked barefoot through its villages for about four months, then went to Bihar. |
| The offer | On 1 April 1947 proposed to Mountbatten that Jinnah be invited to form a government. Nehru and Patel opposed it. He withdrew it within days. |
| The third of June | Told the AICC he disagreed with Partition but urged it to accept the leaders' decision. The resolution passed. |
| The fifteenth of August | Was in Calcutta, in Beliaghata, with Suhrawardy. He fasted and spun. On 1 September he began a fast that ended the riots there. |

**Afterwards:** Partition displaced somewhere between ten and twenty million people, and somewhere between several hundred thousand and two million died. **[verify; present as a range with sources]** Gandhi went to Delhi in September 1947 and stayed to work for peace there. On 13 January 1948 he began his last fast. On 30 January 1948 he was shot dead at a prayer meeting at Birla House in Delhi.

**The other view** *(always shown)*:

> People still argue about every decision in this episode.
>
> **On the Prime Ministership:** many believe Patel, with his hold on the party and his realism, would have handled the League, Kashmir or China differently. Others answer that Patel himself accepted Gandhi's choice and worked loyally under Nehru until he died in 1950, and that Nehru's standing abroad and his commitment to a secular state mattered more than anything Patel could offer. Maulana Azad later wrote that he regretted his own part in Nehru's selection. **[verify: the 30 pages of *India Wins Freedom* released in 1988]**
>
> **On Partition:** some historians argue that Jinnah used the demand for Pakistan as a bargaining counter to win a strong position inside a united India, and that it was the Congress's insistence on a strong centre that made Partition unavoidable. Others argue that the League had committed itself to a separate state, and that by 1946 nothing Gandhi or the Congress offered would have changed that. Pakistani and Bangladeshi historians tell this story from a different starting point, and their accounts deserve to be read alongside Indian ones.
>
> **On Gandhi himself:** some see his last eighteen months as his greatest. Others see a man whose influence over the people he had made powerful had already gone.

**Then:** "X% of players chose Patel. Y% of players made the offer to Jinnah and fought for it."

---

## 7. Share card

```
REWINDO · 1946–47
I was Gandhi, and I never took the chair.

  Chose Patel over Nehru    ✘ Gandhi chose Nehru
  Went to Noakhali          ✔ like Gandhi
  Fought for the Jinnah offer ✘ Gandhi withdrew it

Ending: ONE COUNTRY, UNEASY
What would you have done?
```

---

## 8. Things this script deliberately does not do

- **It does not decide whether Patel or Nehru was the better choice.** Both are given their strongest case.
- **It does not assign blame for Partition** to Gandhi, Nehru, Patel, Jinnah, Mountbatten, the British, or any community.
- **It does not show violence.** Calcutta, Noakhali, Bihar and Punjab reach the player through Manu, letters and reports. Numbers are given only on the record screen, as ranges with sources.
- **It does not put words in Jinnah's mouth.**
- **It does not depict the assassination.** It is stated once, plainly, in "Afterwards".
- **It does not use any line from a film, series, play or novel** about Gandhi or Partition, including well-known lines often attributed to Gandhi in films. Where real words exist on record (for example a press statement), the game paraphrases and marks the moment for checking.

## 9. Before this goes live

1. **Historian review**, ideally by someone who has worked on the transfer of power, and a second reader from Pakistan or Bangladesh, or familiar with those historiographies.
2. **Fact-check every [verify].**
3. **Legal read** for defamation and for any portrayal of the families of the leaders involved.
4. **Sensitivity read** by someone whose family was displaced in 1947.
5. Only then switch it on in `src/episodes/flags.ts`.

## 10. Fact-check list

- **[verify]** The April 1946 nominations: how many PCCs, how many named Patel, whether any named Nehru, and Kripalani's role.
- **[verify]** Gandhi's stated or reported reasons for preferring Nehru.
- **[verify]** When Nehru took over as Congress President, and Kripalani's succession later in 1946.
- **[verify]** Dates: Cabinet Mission plan (16 May 1946); League acceptance (6 June); Congress resolution (25–26 June); Nehru's press conference (10 July); League withdrawal (29 July); Direct Action Day (16 August).
- **[verify]** Casualty estimates for Calcutta, Noakhali and Bihar, from more than one source.
- **[verify]** Gandhi's Noakhali journey: dates, route, the barefoot walk, the length of stay.
- **[verify]** The interim government: date sworn in, League's entry.
- **[verify]** The 1 April 1947 proposal to Mountbatten: its exact terms, Nehru's and Patel's responses, and the date Gandhi withdrew it.
- **[verify]** The 3 June 1947 broadcast and who spoke.
- **[verify]** The AICC session: dates, Gandhi's speech, the vote count.
- **[verify]** Khan Abdul Ghaffar Khan's response to the Congress accepting Partition (paraphrase only).
- **[verify]** Beliaghata: Hydari Manzil, the arrival date, Suhrawardy's presence, the 1 September fast and its end.
- **[verify]** Gandhi's whereabouts and activities in Delhi from September 1947.
- **[verify]** Partition displacement and death estimates.

## 11. Sources to check against

- *The Collected Works of Mahatma Gandhi*, vols. 84–90 (Publications Division)
- Pyarelal, *Mahatma Gandhi: The Last Phase* (1956–58)
- Nicholas Mansergh and Penderel Moon (eds.), *The Transfer of Power 1942–7*, vols. VII–XII
- V.P. Menon, *The Transfer of Power in India* (1957)
- Maulana Abul Kalam Azad, *India Wins Freedom* (complete edition, 1988)
- Rajmohan Gandhi, *Patel: A Life* (1990) and *Mohandas* (2006)
- Ramachandra Guha, *Gandhi: The Years That Changed the World* (2018)
- Sucheta Mahajan, *Independence and Partition* (2000)
- Ayesha Jalal, *The Sole Spokesman* (1985)
- Venkat Dhulipala, *Creating a New Medina* (2015)
- Yasmin Khan, *The Great Partition* (2007)
- Joya Chatterji, *Bengal Divided* (1994)
- Manu Gandhi's diaries, as published
