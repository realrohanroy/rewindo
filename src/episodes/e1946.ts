// Episode 04 — The Chair Nobody Took.
// Content source: episodes/1946-the-chair-nobody-took.md. All dialogue is dramatised and written for this game.
// Newspaper cuttings are reconstructed in period style for the game; they are not facsimiles of real pages.

import type { Advisor, Episode, Flags, Meters, Option, Scene } from './types';

const patel = (text: string): Advisor => ({ id: 'patel', name: 'Vallabhbhai Patel', role: 'Congress leader', text });
const nehru = (text: string, role = 'Congress leader'): Advisor => ({ id: 'nehru', name: 'Jawaharlal Nehru', role, text });
const azad = (text: string, role = 'Congress President'): Advisor => ({ id: 'azad', name: 'Maulana Azad', role, text });
const kripalani = (text: string): Advisor => ({ id: 'kripalani', name: 'J.B. Kripalani', role: 'Congress General Secretary', text });
const ghaffar = (text: string): Advisor => ({ id: 'ghaffar', name: 'Khan Abdul Ghaffar Khan', role: 'Khudai Khidmatgar', text });
const manu = (text: string): Advisor => ({ id: 'manu', name: 'Manu Gandhi', role: 'Your grandniece', text });
const mountbatten = (text: string): Advisor => ({ id: 'mountbatten', name: 'Lord Mountbatten', role: 'Viceroy', text });
const suhrawardy = (text: string): Advisor => ({ id: 'suhrawardy', name: 'H.S. Suhrawardy', role: 'Chief Minister of Bengal', text });
const lohia = (text: string): Advisor => ({ id: 'lohia', name: 'Ram Manohar Lohia', role: 'Socialist', text });

/** The man who will speak for the Congress in July, depending on Scene 1. */
const president = (f: Flags) => (f.president === 'patel' ? 'patel' : f.president === 'azad' ? 'azad' : 'nehru');
const presidentName = (f: Flags) =>
  f.president === 'patel' ? 'Vallabhbhai' : f.president === 'azad' ? 'the Maulana' : 'Jawaharlal';

const SCENES: Scene[] = [
  {
    id: 's1',
    num: 'I',
    title: 'The Nominations',
    date: 'Late April 1946',
    place: 'Your room, Delhi',
    env: 'ashram',
    clippings: () => [
      { place: 'New Delhi', date: 'April 1946', headline: 'Congress to choose new President', deck: 'Provincial committees send in their nominations' },
      { place: 'New Delhi', date: 'April 1946', headline: 'Cabinet Mission begins talks', deck: 'British ministers meet Indian leaders on transfer of power' },
    ],
    beats: () => [
      { text: 'Kripalani has the list. He reads it in the plain voice he uses for party business.' },
      {
        text: 'Fifteen provincial committees were entitled to nominate. Twelve have nominated Vallabhbhai Patel. None has nominated Jawaharlal Nehru. The others sent no name.',
      },
      { text: 'Maulana Azad has been President for six years, through the war and the prison years. He has let it be known that he would serve again.' },
      { text: 'You have not said anything yet. In this room, that is itself a kind of statement.' },
      {
        text: 'Jawaharlal is fifty-six and the most admired Indian in the world. He has never served under anyone but you. Vallabhbhai is seventy-one and unwell, and the party’s organisation is in his hands. He has never once refused you.',
      },
    ],
    advisors: () => [
      kripalani('The committees have spoken, Bapu. If the Working Committee overrules twelve provinces, it will need a reason it can say out loud.'),
      azad(
        'The country is about to be negotiated. The man who sits across from the League must be someone a Muslim in Lucknow can trust. I have not finished this work.',
      ),
      manu('Sardar came this morning while you were spinning. He sat in the corner and did not say why he had come. He just waited, and then he left.'),
    ],
    prompt: 'Who should lead the Congress?',
    options: () => [
      {
        id: 'A',
        label: 'Ask Vallabhbhai to withdraw, in favour of Jawaharlal',
        short: 'Chose Nehru',
        fx: { authority: -5, congress: -5, unity: 5 },
        set: { president: 'nehru' },
        outcome:
          'You send for Vallabhbhai. You do not explain, and he does not ask you to. He withdraws his name that afternoon.\n\nKripalani proposes Jawaharlal. Somewhere in the building, someone says quietly that the provinces were not consulted, and nobody answers him.',
        follow: {
          needs: 70,
          who: 'patel',
          pass: 'Vallabhbhai nods.',
          fail: 'Vallabhbhai looks away.',
          failFx: { authority: -10 },
          failSet: { president: 'patel' },
          failOutcome: 'For the first time anyone can remember, Vallabhbhai does not do as you ask. The committees’ choice stands.',
        },
      },
      {
        id: 'B',
        label: 'Let the committees’ choice stand: Vallabhbhai',
        short: 'Chose Patel',
        fx: { congress: 10, unity: -5 },
        set: { president: 'patel' },
        outcome:
          'You say only that the party should do as its committees wish. Kripalani writes it down.\n\nJawaharlal comes to see you that evening. He is courteous, and brief, and he does not sit down.',
      },
      {
        id: 'C',
        label: 'Ask Maulana Azad to continue',
        short: 'Asked Azad to continue',
        fx: { unity: 10, congress: -10 },
        set: { president: 'azad' },
        outcome: 'Azad continues. The provinces grumble, but nobody will argue with you and the Maulana together.',
        follow: {
          needs: 100,
          who: 'azad',
          pass: 'The Maulana bows his head.',
          fail: 'The Maulana looks down at his hands.',
          failFx: { authority: -8 },
          failSet: { president: 'patel', ignored: true },
          failOutcome:
            'Jawaharlal and Vallabhbhai both come to you, separately, to say the Maulana has had his term. Azad withdraws with dignity, and the choice falls to the committees after all.',
        },
      },
    ],
  },
  {
    id: 's2',
    num: 'II',
    title: 'The Plan from London',
    date: 'July 1946',
    place: 'A verandah in Bombay',
    env: 'verandah',
    clippings: () => [
      { place: 'New Delhi', date: '16 May 1946', headline: 'Mission announces its plan', deck: 'A Union centre, three groups of provinces, no separate Pakistan' },
      { place: 'Bombay', date: 'June 1946', headline: 'League accepts Mission plan', deck: 'Congress accepts, with reservations on grouping' },
    ],
    beats: (f) => [
      {
        text: 'In May the Cabinet Mission published its plan. There would be no Pakistan, but there would be groups: provinces with Muslim majorities in the north-west and the east would sit together and write their own constitutions.',
      },
      { text: 'A weak centre would hold defence, foreign affairs and communications, and little else.' },
      { text: 'The Muslim League has accepted it. The Congress has accepted it too, with reservations about the groups, which are not small reservations.' },
      {
        text: `This afternoon ${presidentName(f)} meets the press as President of the Congress. Whatever is said about the groups will be read in every League office in India by morning.`,
      },
    ],
    advisors: (f) => {
      const p = president(f);
      const first =
        p === 'nehru'
          ? nehru('We go into the Constituent Assembly free to decide. We are bound by nothing but the Assembly itself. If I say less than that, I am lying to the country.', 'Congress President')
          : p === 'patel'
            ? { ...patel('The groups are a trap. Assam and the Frontier will be dragged in against their will. But I will say whatever you think is wise, Bapu.'), role: 'Congress President' }
            : azad('This is the last plan that keeps India whole. Accept every word of it, and say so. Let the League find nothing to object to.');
      return [first, kripalani('Whatever is said today, the League will read it as the Congress speaking. There is no such thing as a personal opinion this week.')];
    },
    prompt: 'What do you advise the President to say?',
    options: (f) => {
      const p = president(f);
      const whole: Option = {
        id: 'A',
        label: '“Accept the plan whole, groups and all. Say it plainly. Leave the League no reason to walk away.”',
        short: 'Advised accepting the plan whole',
        fx: { unity: 15, congress: -10 },
        set: { plan: 'whole' },
        outcome:
          'The statement is short and unexciting. The Congress accepts the plan of 16 May, without qualification.\n\nIn Bombay, the League’s leaders read it twice. They had prepared a reply. They do not send it.',
      };
      if (p !== 'azad')
        whole.follow = {
          needs: p === 'nehru' ? 105 : 90,
          who: p,
          pass: p === 'nehru' ? 'Jawaharlal nods, slowly.' : 'Vallabhbhai nods.',
          fail: p === 'nehru' ? 'Jawaharlal looks away.' : 'Vallabhbhai looks away.',
          failFx: { unity: -15, calm: -10, authority: -5 },
          failSet: { plan: 'reservations', ignored: true },
          failOutcome:
            'The President listens respectfully, and then speaks for himself. He tells the press the Congress will enter the Assembly bound by nothing.\n\nAt the end of July, the League withdraws its acceptance and calls on Muslims to observe a day of “Direct Action” on 16 August.',
        };
      return [
        whole,
        {
          id: 'B',
          label: '“Accept it, but keep the Congress free to change it in the Assembly.”',
          short: 'Advised accepting with reservations',
          fx: { unity: -15, calm: -10 },
          set: { plan: 'reservations' },
          outcome:
            'The President says the Congress is free to change the plan once the Assembly meets.\n\nAt the end of July, the League withdraws its acceptance. It calls on Muslims to observe a day of “Direct Action” on 16 August.',
        },
        {
          id: 'C',
          label: '“Reject the grouping. Assam and the Frontier cannot be forced.”',
          short: 'Advised rejecting the grouping',
          fx: { unity: -20, congress: 5, calm: -10 },
          set: { plan: 'rejected' },
          outcome:
            'The Congress rejects the groups. The League says it has been proved right about everything, and withdraws.\n\nA day of “Direct Action” is called for 16 August.',
        },
      ];
    },
  },
  {
    id: 's3',
    num: 'III',
    title: 'The News from the East',
    date: 'October–November 1946',
    place: 'Your room, Delhi · Night',
    env: 'ashramnight',
    clippings: () => [
      { place: 'Calcutta', date: 'August 1946', headline: 'Grave disturbances in Calcutta', deck: 'Army called out; curfew imposed across the city' },
      { place: 'Bengal', date: 'October 1946', headline: 'Disturbing reports from Noakhali', deck: 'Villages cut off; relief parties sent' },
      { place: 'Patna', date: 'November 1946', headline: 'Trouble spreads to Bihar' },
    ],
    beats: (f) => [
      {
        text:
          f.plan === 'whole'
            ? 'The plan has held, for now. But in August Calcutta exploded anyway, over rumours and old grievances, and it has not stopped spreading.'
            : 'Calcutta burned for four days in August. Thousands died, Hindus and Muslims both.',
      },
      {
        text: 'Now the news is from Noakhali, in the far east of Bengal, where Hindus are few and villages are far apart. Men killed. Families forced from their homes and their faith.',
      },
      { text: 'A week later the news is from Bihar, where Hindus have taken revenge on Muslims, and the reports are worse.' },
      {
        text: 'Your colleagues are ministers now, in an interim government with the League. They meet across a table in Delhi and blame each other in public every evening.',
      },
      { text: 'Manu has been reading you the reports aloud. She has stopped halfway through the last one.' },
    ],
    advisors: () => [
      nehru(
        'You are needed here. Every day the government nearly falls apart. If you go to the end of Bengal, there is nobody in Delhi the League will listen to at all.',
        'Head of the interim government',
      ),
      ghaffar('In Noakhali they have heard that Gandhi talks about non-violence from Delhi. Let them see what you do.'),
      manu('The letters from Noakhali say people are afraid to light their lamps at night. The letters from Bihar say the same thing.'),
    ],
    prompt: 'Where do you go?',
    options: (_f, m) => [
      {
        id: 'A',
        label: 'To Noakhali. On foot, village by village, staying where they will have you',
        short: 'Went to Noakhali',
        fx: { authority: 15, calm: 10, congress: -5 },
        set: { went: 'noakhali' },
        outcome:
          'You leave the train and go the rest of the way on foot. You walk barefoot, because a pilgrimage is walked barefoot.\n\nIn one village a Muslim family takes you in. In the next, nobody opens a door. You stay anyway, and hold your prayer meeting with the three people who come.\n\nThe killing slows. It does not stop. You stay for months.',
      },
      {
        id: 'B',
        label: 'To Bihar. It is your own people doing the killing there, and they will listen to you',
        short: 'Went to Bihar',
        fx: { authority: 10, calm: 5, unity: 5 },
        set: { went: 'bihar' },
        outcome:
          'In Bihar the Hindus who did the killing come to your prayer meetings. Some of them weep. Some come only to see you.\n\nYou tell them that what was done in their name will be paid for in someone else’s village. Many do not believe you. Some do.',
      },
      {
        id: 'C',
        label: 'Stay in Delhi, at the negotiating table',
        short: 'Stayed in Delhi',
        fx: { congress: 10, calm: -10, authority: -5 },
        set: { went: 'delhi' },
        outcome: 'You stay. You write, and see visitors, and are consulted. The government survives the winter.\n\nThe villages in the east hear about you on the radio.',
      },
      m.authority >= 60
        ? {
            id: 'D',
            label: 'Begin a fast until the killing stops, in both places',
            short: 'Fasted',
            fx: { authority: 10, calm: 5, congress: -5 },
            set: { went: 'fast' },
            outcome:
              'On the third day, deputations come from both communities to say there will be no more trouble.\n\nNobody quite believes it. But the riots slow.',
          }
        : {
            id: 'D',
            label: 'Begin a fast until the killing stops, in both places',
            short: 'Fasted, and broke it',
            fx: { authority: -15, calm: -5 },
            set: { went: 'fast' },
            outcome:
              'On the fifth day the doctors say your kidneys are failing. Jawaharlal sits by your bed and begs you.\n\nYou drink the orange juice. The papers report it as a defeat.',
          },
    ],
  },
  {
    id: 's4',
    num: 'IV',
    title: 'The Offer',
    date: '1 April 1947',
    place: 'The Viceroy’s House, New Delhi',
    env: 'viceroy',
    clippings: () => [
      { place: 'New Delhi', date: 'March 1947', headline: 'New Viceroy sworn in', deck: 'Lord Mountbatten to arrange transfer of power' },
      { place: 'London', date: 'February 1947', headline: 'British to quit India by June 1948', deck: 'Statement in the House of Commons' },
    ],
    beats: () => [
      {
        text: 'Lord Mountbatten has been in India a week. He is younger than your sons, tall, quick, and charming in a way he knows works. He has been told to hand over power by June 1948. He thinks that is too slow.',
      },
      { text: 'He asks what you think should be done.' },
      {
        text: 'You tell him. The Viceroy should invite Mr Jinnah to form a government for the whole of India, with ministers of his own choosing. The Congress would support him, so long as he governed in the interest of all India.',
      },
      { text: 'The Viceroy looks at you for a long moment. Then he asks whether the Congress leaders know about this.' },
      { text: 'They do not.' },
    ],
    advisors: (f) => [
      mountbatten('It is the most remarkable thing anyone has said to me since I arrived. If Nehru and Patel will agree to it, I will put it to Jinnah myself. Will they agree?'),
      { ...patel('Bapu, the League has been killing our people for eight months, and you want to hand them the government? The Working Committee will not have it. I will not have it.'), role: 'That evening' },
      f.president === 'azad'
        ? azad('It is the only proposal I have heard this year that is the size of the problem.', 'That evening')
        : nehru('It would not stop Pakistan. It would give Jinnah the whole of India to bargain with, and then he would still take Pakistan.', 'That evening'),
    ],
    prompt: 'What do you do with the offer?',
    options: (f) => [
      {
        id: 'A',
        label: 'Fight for it. Put it to the Working Committee, and if they refuse, take it to the country',
        short: 'Fought for the offer',
        fx: { unity: 25, congress: -20, authority: 5, calm: -10 },
        set: { offer: 'fought', offerHeld: true },
        outcome:
          'You go before the Working Committee and talk for an hour. Nobody interrupts you.\n\nWhen you finish, Vallabhbhai is the first to speak, and to everyone’s astonishment he says that if Bapu believes it, he will not stand in the way.\n\nBy evening there are angry crowds outside the Congress offices, and outside the League’s.\n\nThe Viceroy takes the offer to Jinnah. What Jinnah would have said, nobody knows. From here, the game decides by your Unity and Calm, and says so on the record.',
        follow: {
          // With Azad in the President's chair, one of the leaders is already arguing for it.
          needs: f.president === 'azad' ? 95 : 110,
          who: 'patel',
          pass: 'Vallabhbhai, after a long moment, nods.',
          fail: 'Vallabhbhai looks away.',
          failFx: { unity: 5, congress: -25, authority: -10 },
          failSet: { offer: 'fought', offerHeld: false, ignored: true },
          failOutcome:
            'The Working Committee hears you out, thanks you, and rejects the proposal.\n\nYou tell the press you are not leaving the Congress, but you will not hide your view either. The newspapers write about “Gandhi versus the Congress” for a week.',
        },
      },
      {
        id: 'B',
        label: 'Put it to the leaders privately. If they refuse, withdraw it',
        short: 'Withdrew the offer',
        fx: {},
        set: { offer: 'private' },
        outcome: '',
        follow: {
          needs: 999,
          who: 'patel',
          pass: '',
          fail: 'Vallabhbhai looks away.',
          failFx: { authority: -5, congress: 5 },
          failOutcome: 'Jawaharlal and Vallabhbhai say no, as you knew they would.\n\nA few days later you write to the Viceroy that you have been unable to persuade your colleagues, and withdraw.',
        },
      },
      {
        id: 'C',
        label: 'Let it go. Say nothing more about it',
        short: 'Let the offer go',
        fx: { unity: -10, authority: -5 },
        set: { offer: 'none' },
        outcome: 'You say nothing more about it. The Viceroy does not raise it again.\n\nWithin a month, his staff are drawing maps.',
      },
    ],
  },
  {
    id: 's5',
    num: 'V',
    title: 'The Third of June',
    date: 'Mid-June 1947',
    place: 'All India Congress Committee, New Delhi',
    env: 'hall',
    clippings: () => [
      { place: 'New Delhi', date: '3 June 1947', headline: 'India to be divided', deck: 'Viceroy broadcasts plan; power to pass on 15 August' },
      { place: 'New Delhi', date: '4 June 1947', headline: 'Punjab and Bengal to be partitioned' },
      { place: 'New Delhi', date: 'June 1947', headline: 'A.I.C.C. meets to consider plan' },
    ],
    beats: (f) => [
      {
        text: 'On 3 June the Viceroy announced the plan on the radio. India will be divided into two dominions. Punjab and Bengal will be divided too. Power will be handed over on 15 August, this year.',
      },
      { text: 'Vallabhbhai has accepted it, and so has Jawaharlal. Now the All India Congress Committee must vote.' },
      {
        text: f.offerHeld
          ? 'Two months ago, they followed you to the Viceroy with your offer. Many of the delegates are waiting to see whether you will ask them to follow you again.'
          : 'Some of the delegates are angry. Some are waiting for you to tell them to vote no.',
      },
    ],
    advisors: () => [
      patel('Bapu, I did not want this either. But it is one limb cut off to save the body. If we refuse, we will have no government and no army, and Punjab will burn anyway.'),
      ghaffar('You have accepted it without asking us. The Frontier never wanted Pakistan. What are we to tell our people?'),
      lohia('Say no, Bapu. Say it once, and the country will follow you, not them.'),
    ],
    prompt: 'What do you tell the delegates?',
    options: (f, m) => {
      const canHold = !!f.offerHeld && m.unity >= 70;
      return [
        {
          id: 'A',
          label: '“I do not like it. But the leaders have committed us, and to reject them now would leave the country without a government. Vote for it.”',
          short: 'Told them to accept Partition',
          fx: { congress: 10, authority: -10, unity: -30 },
          set: { june: 'accepted' },
          outcome:
            'You speak for nearly an hour. You say that you are not responsible for this decision, and that you will not oppose it.\n\nThe resolution passes. Some of the delegates do not look at you on the way out.\n\nAbdul Ghaffar Khan sits very still through all of it.',
        },
        {
          id: 'B',
          label: '“Vote against it. If it means breaking with the leaders, then I break with them.”',
          short: 'Opposed Partition',
          fx: canHold ? { unity: 10, congress: -15, calm: -10 } : { congress: -40, authority: -10, unity: -25 },
          set: { june: 'opposed', rejected: canHold },
          outcome: canHold
            ? 'They have followed you once already this year. They follow you again. The resolution is lost.\n\nThe Viceroy goes back to London without an agreement, and the date for leaving India is moved.'
            : 'The vote goes against you. The Congress splits, and a minority follows you out.\n\nThe plan goes ahead without you in the room.',
        },
        {
          id: 'C',
          label: 'Say nothing. Let them decide without you',
          short: 'Said nothing',
          fx: { authority: -15, unity: -25 },
          set: { june: 'silent' },
          outcome: 'You sit on the dais and do not speak. The delegates keep glancing at you, waiting.\n\nThe resolution passes.',
        },
      ];
    },
  },
  {
    id: 's6',
    num: 'VI',
    title: 'The Fifteenth of August',
    date: '13 August 1947',
    place: 'A house in Beliaghata, Calcutta',
    env: 'beliaghata',
    skip: (f) => f.june === 'opposed',
    clippings: () => [
      { place: 'New Delhi', date: '14 August 1947', headline: 'Two dominions born at midnight', deck: 'Constituent Assembly to meet as the hour strikes' },
      { place: 'Calcutta', date: '13 August 1947', headline: 'Gandhiji stays in Calcutta', deck: 'Will spend the day in Beliaghata with Mr Suhrawardy' },
      { place: 'Lahore', date: 'August 1947', headline: 'Boundary award awaited' },
    ],
    beats: () => [
      { text: 'India becomes free at midnight tomorrow. In Delhi there will be a ceremony, and flags, and fireworks, and they have asked you to come.' },
      { text: 'The news from Punjab is of trains arriving at stations with nobody alive on them. In Calcutta, a year after the killings, everyone is waiting to see what will happen.' },
      {
        text: 'Suhrawardy has come to see you. A year ago he was Chief Minister when this city burned, and many Hindus will never forgive him. He has found this house, in a Muslim neighbourhood, and offers to stay in it with you.',
      },
      { text: 'A telegram from Jawaharlal lies on the mat. The nation wants you in Delhi on the fifteenth. It will not feel like freedom without you.' },
    ],
    advisors: () => [
      suhrawardy('If you leave, there will be no one in this city whom both sides will hear. I know what they say about me. That is why I should be in the house with you.'),
      manu('They say Punjab is worse than anything we saw in Noakhali. They say nobody there is listening to anyone.'),
    ],
    prompt: 'Where are you on the fifteenth of August?',
    options: () => [
      {
        id: 'A',
        label: 'Here. In this half-ruined house, with Suhrawardy',
        short: 'Stayed in Calcutta',
        fx: { calm: 20, authority: 10 },
        set: { fifteenth: 'calcutta' },
        outcome:
          'You spend the day of freedom fasting and spinning. You make no speech, and send none to Delhi.\n\nIn the evening, the people of Beliaghata, Hindus and Muslims, come out into the streets together.\n\nIt does not last, quite. At the end of the month the trouble returns, and you begin a fast. Within days the leaders of every community come and lay their weapons at the foot of your bed.',
      },
      {
        id: 'B',
        label: 'Delhi. Stand with the government on the day it begins',
        short: 'Went to Delhi',
        fx: { congress: 10, calm: -10 },
        set: { fifteenth: 'delhi' },
        outcome:
          'You are in the Assembly as the clock strikes. Jawaharlal speaks beautifully, and the crowds outside are enormous and happy.\n\nIn the morning one telegram from Calcutta says the city is quiet, and another that it is not. You cannot tell which is true.',
      },
      {
        id: 'C',
        label: 'Punjab. Go where it is worst',
        short: 'Went to Punjab',
        fx: { authority: 10, calm: 5 },
        set: { fifteenth: 'punjab' },
        outcome:
          'You reach Lahore before the boundary is announced. You hold prayer meetings in a city where your name means something different on each side of the street.\n\nWhether you did any good, nobody can say. The game does not pretend to know.',
      },
    ],
  },
];

const PLACE_LINE: Record<string, string> = {
  calcutta: 'You are not at the ceremony. You are in a borrowed house in Beliaghata, spinning, and outside the window people who were enemies last week are walking together in the street.',
  delhi: 'You are in the Assembly, and you are happy for Jawaharlal, and you cannot stop thinking about Punjab.',
  punjab: 'You are in Lahore, and it is no longer clear which country Lahore is in.',
};

export const E1946: Episode = {
  id: '1946',
  num: '04',
  year: '1946',
  title: 'The Chair Nobody Took',
  you: 'Gandhi',
  short: 'Gandhi',
  hook: 'You hold no office. You decide who will.',
  begin: 'Sit on the mat',
  duration: 'About 20 minutes',
  shareLine: 'I was Gandhi, and I never took the chair.',
  decideHead: 'Your counsel',
  stamp: 'Advised',
  speakers: {},

  briefing: [
    { text: 'New Delhi, April 1946.' },
    { text: 'You are seventy-six. You have spent more than thirty years trying to make the British leave, and now they are leaving.' },
    { text: 'You hold no office. You never have. You live in a small room, you spin for an hour a day, and on Mondays you do not speak at all.' },
    { text: 'And yet nothing in the Congress is decided without someone first asking what Bapu thinks.' },
    {
      text: 'This month the party must choose a new President. Whoever it is will lead the Congress into the interim government. Everyone understands what that means. Whoever is chosen now will be India’s first Prime Minister.',
    },
    { text: 'The committees have sent in their nominations.' },
  ],

  meters: [
    { key: 'unity', start: 60 },
    { key: 'authority', start: 70 },
    { key: 'congress', start: 60 },
    { key: 'calm', start: 50 },
  ],
  hero: (m) => ({ key: 'unity', label: 'Unity', value: m.unity, unit: 'of 100', danger: m.unity <= 30 }),
  gauges: (m) => [
    { key: 'authority', label: 'Moral authority', value: m.authority, low: m.authority < 30 },
    { key: 'congress', label: 'The Congress', value: m.congress, low: m.congress < 30 },
    { key: 'calm', label: 'Calm', value: m.calm, low: m.calm < 20 },
  ],
  pressure: (m) => Math.max(0, Math.min(1, 1 - m.unity / 80)),
  followScore: (m) => m.authority + m.congress / 2,

  scenes: SCENES,

  onEnter: (_scene, m0, f) => {
    let m = m0;
    const notes: string[] = [];
    if (m.calm < 20) {
      m = { ...m, unity: Math.max(0, m.unity - 5) };
      notes.push('The streets are not holding. Every week of violence makes one country harder to imagine.');
    }
    if (f.ignored) notes.push('They have said no to you once. It is easier for them the second time.');
    return { meters: m, flags: f, notes };
  },

  lost: (m) => (m.authority <= 0 ? 'outside' : undefined),
  final: (m: Meters, f: Flags) => {
    if (f.june === 'opposed') return f.rejected ? (m.calm >= 40 ? 'one' : 'delay') : 'outside';
    return 'two';
  },

  endings: {
    one: {
      title: 'One Country, Uneasy',
      env: 'ashram',
      text: () => [
        'There is no line drawn across Punjab. There is a government in Delhi in which the League’s ministers and the Congress’s sit at the same table and distrust one another every day.',
        'It is not the India anyone wanted. It is slow and quarrelsome, and nobody is sure it will survive the year.',
        'Historians who have imagined this path disagree about what came next. Some think a loose union could have held, as the Cabinet Mission hoped. Others think it would have broken apart within a year, perhaps more violently. Nobody knows, and the game will not pretend to.',
      ],
    },
    two: {
      title: 'Two Dominions',
      env: 'ashramnight',
      text: (f) => [
        'At midnight on the fourteenth of August, two countries are born.',
        PLACE_LINE[String(f.fifteenth)] ?? PLACE_LINE.delhi,
        'Somebody asks you for a message for the nation. You say you have nothing left to say.',
      ],
    },
    delay: {
      title: 'The Long Delay',
      env: 'ashramnight',
      text: () => [
        'The Viceroy has no agreement and no time. The British date for leaving comes, and goes, and is moved again. Every month without a settlement, the killing spreads further.',
        'You kept India whole on paper. You did not keep it whole anywhere else.',
        'This is a speculative ending. It is here because some historians argue that delay would have cost more lives, not fewer.',
      ],
    },
    outside: {
      title: 'Outside the Room',
      env: 'ashram',
      text: () => [
        'The leaders still come to see you. They are polite, and they ask after your health. They stopped asking for your advice some time ago.',
        'Partition goes ahead. You hear about the decisions on the radio, like everyone else.',
        'You never took the chair. Now they have stopped bringing it to you.',
      ],
    },
  },

  history: [
    {
      decision: 'The nominations',
      scenes: ['s1'],
      real: 'Asked Patel to withdraw in favour of Nehru. Patel complied. Nehru became Congress President in 1946 and head of the interim government.',
      realShort: 'Gandhi chose Nehru',
      match: (_f, p) => p.s1?.id === 'A',
    },
    {
      decision: 'The plan from London',
      scenes: ['s2'],
      real: 'Called the Cabinet Mission plan the best the British could offer. The Congress accepted it with reservations. Nehru’s remarks to the press in July were followed by the League’s withdrawal.',
      realShort: 'Gandhi’s Congress kept its reservations',
      match: (f) => f.plan === 'reservations',
    },
    {
      decision: 'The news from the east',
      scenes: ['s3'],
      real: 'Went to Noakhali in November 1946 and walked barefoot through its villages for about four months, then went to Bihar.',
      realShort: 'Gandhi went to Noakhali',
      match: (f) => f.went === 'noakhali',
    },
    {
      decision: 'The offer',
      scenes: ['s4'],
      real: 'On 1 April 1947 proposed to Mountbatten that Jinnah be invited to form a government. Nehru and Patel opposed it. He withdrew it within days.',
      realShort: 'Gandhi withdrew it',
      match: (f) => f.offer === 'private',
    },
    {
      decision: 'The third of June',
      scenes: ['s5'],
      real: 'Told the AICC he disagreed with Partition but urged it to accept the leaders’ decision. The resolution passed.',
      realShort: 'Gandhi told them to accept',
      match: (f) => f.june === 'accepted',
    },
    {
      decision: 'The fifteenth of August',
      scenes: ['s6'],
      real: 'Was in Calcutta, in Beliaghata, with Suhrawardy. He fasted and spun. Weeks later his fast ended the riots there.',
      realShort: 'Gandhi stayed in Calcutta',
      match: (f) => f.fifteenth === 'calcutta',
    },
  ],
  afterwards:
    'Partition displaced somewhere between ten and twenty million people, and estimates of the dead range from several hundred thousand to two million. Gandhi went to Delhi in September 1947 and stayed to work for peace there. On 30 January 1948 he was shot dead at a prayer meeting in Delhi.',
  otherView:
    'People still argue about every decision in this episode. Many believe Patel would have handled the League, Kashmir or China differently; others answer that Patel accepted Gandhi’s choice and worked loyally under Nehru until his death in 1950, and that Nehru’s standing abroad and commitment to a secular state mattered more. On Partition, some historians argue Jinnah used the demand for Pakistan to win a strong position inside a united India, and that the Congress’s insistence on a strong centre made division unavoidable; others argue that by 1946 nothing on offer would have changed the League’s course. Pakistani and Bangladeshi historians tell this story from a different starting point, and their accounts deserve to be read alongside Indian ones.',

  free: [
    {
      match: /prime minister|take (the )?(office|chair|post)|become (pm|president)/i,
      who: 'Manu Gandhi',
      text: 'Bapu, you have said a hundred times you will never hold office. The country would not know what to make of it.',
      fx: { authority: -5 },
    },
    {
      match: /share|joint|both (of them|nehru and jinnah)|coalition/i,
      who: 'Lord Mountbatten',
      text: 'I can put it to them. I would not bet my house on it.',
      fx: { unity: 5, congress: -5 },
    },
    {
      match: /british.*stay|stay longer|delay (the )?(transfer|independence)/i,
      who: 'Vallabhbhai Patel',
      text: 'We have spent thirty years asking them to leave.',
      fx: { congress: -15, calm: -5 },
    },
    {
      match: /meet jinnah|write to jinnah|talk to jinnah|see jinnah/i,
      who: 'Manu Gandhi',
      text: 'You write to Mr Jinnah. His reply is courteous, and it repeats his position.',
      fx: { unity: 3 },
    },
    {
      match: /ban (the )?league|arrest/i,
      who: 'Rewindo',
      text: 'That is outside what this episode will simulate. Choose from the counsel on the page.',
      fx: {},
    },
    {
      match: /non.?cooperation|movement|satyagraha|civil disobedience/i,
      who: 'Vallabhbhai Patel',
      text: 'Against whom, Bapu? The British are leaving. Lohia will march with you. Jawaharlal and I will not.',
      fx: { congress: -20, calm: -15, unity: 10 },
    },
    {
      match: /army|troops|boundary force|soldiers/i,
      who: 'Lord Mountbatten',
      text: 'There is a Boundary Force. It is not large enough, and everyone knows it.',
      fx: { calm: 3 },
    },
  ],
  fallback: { who: 'Manu Gandhi', text: 'I will write it down for you, Bapu. But they are waiting for your answer on this.' },
};
