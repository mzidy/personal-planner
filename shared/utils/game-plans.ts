/**
 * The Personal Game Plan guides: posts saved from X, each turned into steps to
 * carry out in real life. The wording is ours; `source` credits the post.
 *
 * Progress is stored per step under `<plan slug>.<step key>`, so a step can be
 * reworded freely, but renaming a key orphans what was saved for it.
 */
export interface GamePlanStep {
  key: string
  title: string
  /** When to do it and how long it takes. */
  when: string
  actions: string[]
  doneWhen: string
  /** A question answered in writing on the step itself. */
  write?: string
  /** Something to put into the planner with one click. */
  add?: { kind: 'task' | 'routine'; text: string }
}

export interface GamePlan {
  slug: string
  title: string
  promise: string
  duration: string
  source: { author: string; handle: string; url: string; title: string }
  /** The post's ideas, summed up. */
  ideas: { name: string; gist: string }[]
  /** Where the post oversells, or what the evidence actually supports. */
  realityCheck: string
  steps: GamePlanStep[]
}

/** In the order suggested for working through them. */
export const GAME_PLANS: GamePlan[] = [
  {
    slug: 'delete-old-behaviour',
    title: 'Replace an old behaviour',
    promise: 'Change one automatic reaction by giving yourself small, repeated proof that you act differently now.',
    duration: '5 minutes a day, about 10 weeks',
    source: {
      author: 'charu',
      handle: '@charureadss',
      url: 'https://x.com/charureadss/status/2131328156506218994',
      title: 'How to delete an old behaviour'
    },
    ideas: [
      { name: 'The brain predicts', gist: 'It expects you to react the way you usually do, and prepares that reaction in advance.' },
      { name: 'Prediction error', gist: 'Doing something else than expected is what forces the expectation to update.' },
      { name: 'Small contradictions', gist: 'A tiny different action is easier to accept than a whole new personality.' },
      { name: 'Repeated evidence', gist: 'One exception proves nothing; many of them change how you see yourself.' }
    ],
    realityCheck:
      'Learning from prediction errors is well supported; "deleting" a behaviour is not. The old habit stays and gets outcompeted. In the best-known habit study the median was 66 days, with a range of 18 to 254, so judge this in months.',
    steps: [
      {
        key: 'pick',
        title: 'Pick one behaviour and catch its trigger',
        when: 'Today · 10 min',
        actions: [
          'Choose one behaviour only, the one that costs you most right now.',
          'Describe it as a camera would see it: "I open my phone within a minute of sitting down", not "I am lazy".',
          'Note what comes just before: the place, the time, the feeling, the person.'
        ],
        doneWhen: 'You can finish the sentence "When ___ happens, I automatically ___".',
        write: 'When ___ happens, I automatically ___.'
      },
      {
        key: 'baseline',
        title: 'Count it for three days without changing it',
        when: 'Days 1–3 · seconds each time',
        actions: [
          'Put a mark in a note every time it happens.',
          'Write the time next to the mark. Two or three clusters will show up.'
        ],
        doneWhen: 'You have a number per day to compare with later.',
        write: 'How many times a day, and when mostly?'
      },
      {
        key: 'contradiction',
        title: 'Design a two-minute contradiction',
        when: 'Day 4 · 10 min',
        actions: [
          'Choose an action that the old you would not do, small enough for your worst day.',
          'Quiet in meetings: say one sentence. Skipping training: five minutes. Reaching for the phone: one full breath, then three lines of the real task.',
          'Write it as an if-then plan tied to the trigger from step one.'
        ],
        doneWhen: 'The plan reads "When ___, I will ___", and the action takes under two minutes.',
        write: 'When ___, I will ___ instead.'
      },
      {
        key: 'environment',
        title: 'Make the old way harder',
        when: 'Day 4 · 15 min',
        actions: [
          'Add friction to the old behaviour: another room, logged out, uninstalled, not in the house.',
          'Remove friction from the new one: shoes by the door, document already open.',
          'Change at least one physical thing today, so it does not rest on willpower.'
        ],
        doneWhen: 'The old behaviour takes at least 20 seconds longer to start.',
        add: { kind: 'task', text: 'Rearrange one thing so the old habit is harder to start' }
      },
      {
        key: 'vote',
        title: 'Cast one vote a day',
        when: 'Daily from day 5 · 2 min',
        actions: [
          'Do the small action when the trigger appears.',
          'Straight after, say what it proves: "I am someone who speaks up."',
          'Missed a day? Do it the next day. One miss hardly matters; two in a row start a new pattern.'
        ],
        doneWhen: 'It is in your daily routine and ticked on 12 of the first 14 days.',
        add: { kind: 'routine', text: 'One vote for the new me: do my 2-minute contradiction' }
      },
      {
        key: 'grow',
        title: 'Raise it only when it feels boring',
        when: 'Every second Sunday · 10 min',
        actions: [
          'Count again for a day and compare with the baseline.',
          'If the small version feels automatic, increase it by about a quarter. If not, keep it or shrink it.'
        ],
        doneWhen: 'You have reviewed it three times, with numbers.',
        write: 'Baseline then, count now, and what I change next.'
      },
      {
        key: 'identity',
        title: 'Check the evidence',
        when: 'Week 10 · 15 min',
        actions: [
          'List five situations in which you acted as the new version.',
          'Ask one person who sees you often whether they noticed anything.',
          'Decide: keep it as it is, or pick the next behaviour.'
        ],
        doneWhen: 'You have five concrete examples, not a feeling.',
        write: 'Five times I acted differently:'
      }
    ]
  },
  {
    slug: 'high-performance-day',
    title: 'Run a high-performance day',
    promise: 'Arrange the day around how focus works: one hard thing, few interruptions, real breaks and visible progress.',
    duration: '2 weeks to set up, then your default day',
    source: {
      author: 'The Preserver',
      handle: '@ThePreserverofU',
      url: 'https://x.com/ThePreserverofU/status/2131439369127170500',
      title: '5 theories high performers secretly follow'
    },
    ideas: [
      { name: 'Flow', gist: 'Full absorption comes when the challenge sits just above your current skill.' },
      { name: 'Ultradian rhythms', gist: 'Focus rises and falls; work in blocks and rest between them.' },
      { name: 'Yerkes–Dodson', gist: 'Too little pressure bores you, too much overwhelms you.' },
      { name: 'Progress principle', gist: 'Moving forward on meaningful work, even slightly, is a strong motivator.' },
      { name: 'Cognitive load', gist: 'You hold only about four things in mind, and every switch costs you.' }
    ],
    realityCheck:
      'The direction is sound, the numbers less so. "500% more productive in flow" comes from executives rating themselves, not from an experiment. A fixed 90-minute cycle is a hypothesis, and Yerkes and Dodson tested mice in 1908. Use 90 minutes as a starting point and adjust it to your own log.',
    steps: [
      {
        key: 'energy',
        title: 'Find your peak hours',
        when: '5 workdays · 1 min every two hours',
        actions: [
          'Rate your focus from 1 to 5 at 8, 10, 12, 14, 16 and 18 h.',
          'Circle the two-hour window with the best average. For many people it is in the morning, but trust your log.'
        ],
        doneWhen: 'You can name your best two hours.',
        write: 'My best two hours are:'
      },
      {
        key: 'block',
        title: 'Protect one deep block',
        when: 'From next Monday · 60–90 min',
        actions: [
          'Book the peak window in your calendar as busy, five days in a row.',
          'Phone in another room, notifications off, one window open.',
          'Tell the people who usually interrupt you when you will be available again.'
        ],
        doneWhen: 'Four of five blocks happened without a message being opened.',
        add: { kind: 'routine', text: 'One deep-work block in my peak hours, phone in another room' }
      },
      {
        key: 'one-thing',
        title: 'Choose the one task the evening before',
        when: 'Every evening · 5 min',
        actions: [
          'Write one result for the block, with a verb and a finish line: "Send the draft", not "work on the draft".',
          'Write the first physical action next to it.',
          'Empty everything else out of your head into Tasks.'
        ],
        doneWhen: 'You start the block without having to decide anything.',
        add: { kind: 'routine', text: 'Evening: write tomorrow’s one result and its first action' }
      },
      {
        key: 'challenge',
        title: 'Tune the difficulty',
        when: 'Start of each block · 1 min',
        actions: [
          'Bored? Add a shorter deadline, a higher standard or a harder version.',
          'Anxious? Cut the task to a 20-minute piece, or find an example to follow first.',
          'Aim for "I can probably do this if I concentrate".'
        ],
        doneWhen: 'You have adjusted a task up once and down once.',
        write: 'What made a task too easy or too hard, and what helped?'
      },
      {
        key: 'breaks',
        title: 'Take a real break',
        when: 'After each block · 10–15 min',
        actions: [
          'Stand up, walk, drink water, look into the distance.',
          'No feeds and no inbox: that is more input, not rest.'
        ],
        doneWhen: 'You come back without the phone having been part of the break.',
        add: { kind: 'routine', text: '10-minute walk without the phone after deep work' }
      },
      {
        key: 'batch',
        title: 'Batch the small stuff',
        when: 'Twice a day · 30 min each',
        actions: [
          'Fix two times for email and messages, for example 11:30 and 16:00.',
          'When something interrupts you, write down where you stopped before you switch.',
          'Keep at most three open tasks on your list for the day.'
        ],
        doneWhen: 'One whole week with two inbox sessions a day.',
        add: { kind: 'task', text: 'Set two fixed times a day for email and messages' }
      },
      {
        key: 'wins',
        title: 'Record one win a day',
        when: 'End of the day · 2 min',
        actions: [
          'Write one thing that moved forward and one thing that blocked you.',
          'On Friday, read all five and remove the blocker that came up most.'
        ],
        doneWhen: 'Ten entries and one removed blocker.',
        write: 'The blocker that keeps coming back:',
        add: { kind: 'routine', text: 'Write down one small win and one blocker' }
      }
    ]
  },
  {
    slug: 'dont-lose-everything',
    title: 'Stay in the game',
    promise: 'Find the few things that could wipe you out, and make sure no single one of them can.',
    duration: 'One weekend, then 30 minutes every quarter',
    source: {
      author: 'Vineer',
      handle: '@vineerpasam',
      url: 'https://x.com/vineerpasam/status/2131384624354091081',
      title: 'The ideas that stop you from losing everything'
    },
    ideas: [
      { name: 'Turkey problem', gist: 'A long calm streak is not proof of safety.' },
      { name: 'Volatility drag', gist: 'A 50% loss needs a 100% gain to get back to even.' },
      { name: 'Fat tails', gist: 'In money and reach, one event can outweigh all the others.' },
      { name: 'Kelly rule', gist: 'Even with the odds on your side, betting too much ruins you.' },
      { name: 'Ergodicity', gist: 'The average over everyone is not what happens to one person over time.' },
      { name: 'Lindy effect', gist: 'Ideas that have lasted long are likely to last longer.' }
    ],
    realityCheck:
      'The maths here holds up: a coin flip of +50% or −40% really does shrink most players’ money over time. Kelly, however, needs odds you rarely know in real life, so treat it as "bet smaller than feels right", not as a formula. Lindy is a rule of thumb. This is general education, not advice on your investments.',
    steps: [
      {
        key: 'single-points',
        title: 'List your single points of failure',
        when: 'Saturday · 30 min',
        actions: [
          'Go through income, savings, health, home, data and key people.',
          'For each, ask: "What do I rely on that could stop tomorrow?" One employer, one client, one account, one laptop, one password.',
          'Mark what has been calm for so long that you stopped looking at it.'
        ],
        doneWhen: 'At least five items, each with how bad it would be from 1 to 5.',
        write: 'If this stopped tomorrow, I would be in trouble:'
      },
      {
        key: 'height-or-money',
        title: 'Sort them: height or money?',
        when: 'Saturday · 15 min',
        actions: [
          'Height: the worst case is a bit worse than usual. A normal buffer is enough.',
          'Money: one event can be ten times worse than anything so far. Uninsured liability, debt, a lawsuit, serious illness.',
          'Put the second group first, however unlikely it feels.'
        ],
        doneWhen: 'Your two or three "money-like" risks are at the top.',
        write: 'My two or three risks with no natural limit:'
      },
      {
        key: 'runway',
        title: 'Work out your runway',
        when: 'Saturday · 30 min',
        actions: [
          'Add up one month of costs you cannot avoid. The Finance section has your expenses.',
          'Divide the money you could reach within a week by that sum: the result is months of runway.',
          'Pick the number of months that would let you sleep, and an automatic monthly transfer towards it.'
        ],
        doneWhen: 'You know both numbers: what you have and what you want.',
        write: 'Runway now, target, and monthly transfer:',
        add: { kind: 'task', text: 'Set up an automatic monthly transfer to my safety buffer' }
      },
      {
        key: 'cap',
        title: 'Set a ceiling for any one bet',
        when: 'Sunday · 20 min',
        actions: [
          'A bet is anything that can fail: a project, a client, a purchase, a position.',
          'Before entering, write: "If this goes to zero, I lose ___, and recovering takes ___."',
          'Decide your own ceiling in advance, while you are calm, and write it as a rule. Portfolio management has a place for rules.'
        ],
        doneWhen: 'You have one written rule that you will follow even when you feel certain.',
        write: 'My rule: no single ___ may cost me more than ___.'
      },
      {
        key: 'close-one',
        title: 'Close the worst gap this week',
        when: 'This week · 1–2 h',
        actions: [
          'Take the top item from your list and make it survivable.',
          'Examples: check what your insurance really covers, back up photos and documents in a second place, store recovery codes, talk to a second potential client.',
          'Restore one file from the backup. An untested backup is the turkey’s kind of safety.'
        ],
        doneWhen: 'One item has moved from "ruins me" to "annoys me".',
        add: { kind: 'task', text: 'Close my biggest single point of failure' }
      },
      {
        key: 'typical',
        title: 'Ask about the typical result',
        when: 'Before every big decision · 10 min',
        actions: [
          'Whenever something "works on average", ask what happened to most people who tried it.',
          'Look for those who stopped: failed startups, closed shops, abandoned diets.',
          'Can you afford to repeat it if the first three attempts go badly? If not, make it smaller.'
        ],
        doneWhen: 'You have used the question on one real decision.',
        write: 'The decision, and what happened to most people who tried it:'
      },
      {
        key: 'quarterly',
        title: 'Run a pre-mortem every quarter',
        when: 'Once a quarter · 30 min',
        actions: [
          'Imagine it is a year from now and things went badly. Write down why.',
          'Compare with your list and update it.',
          'When two pieces of advice disagree, start with the one that has worked for longer.'
        ],
        doneWhen: 'The next review is in your calendar.',
        add: { kind: 'task', text: 'Quarterly pre-mortem: review my single points of failure' }
      }
    ]
  },
  {
    slug: 'game-theory',
    title: 'Use game theory in everyday life',
    promise: 'Before you act, see who decides what, what each side gains, and how to make cooperation the easy choice.',
    duration: '7 days, then 10 minutes per important decision',
    source: {
      author: 'mentalityof.men',
      handle: '@MentalityOfMenX',
      url: 'https://x.com/MentalityOfMenX/status/2131443679021961673',
      title: 'How to use game theory to win at life'
    },
    ideas: [
      { name: 'Map the game', gist: 'Players, actions, incentives, information, order, horizon, and the rules that limit you.' },
      { name: 'Diagnose it', gist: 'The same frustration can be a dilemma, a coordination problem, bargaining or hidden information. Each needs a different fix.' },
      { name: 'Long game', gist: 'Expecting to meet again makes reliability worth more than a quick win.' },
      { name: 'Outside options', gist: 'Your position in a negotiation depends on what you can do if there is no deal.' },
      { name: 'Four levers', gist: 'Change the payoffs, the information, the sequence or the horizon.' }
    ],
    realityCheck:
      'A careful guide that states its own limits: the numbers are invented examples and the seven-day test is an exercise, not a proven method. People are not payoff tables. Use it to understand situations and make fair agreements, never to manipulate someone close to you.',
    steps: [
      {
        key: 'map',
        title: 'Day 1: map one real situation',
        when: 'Day 1 · 15 min',
        actions: [
          'Pick one situation with another person that is stuck: pay, chores, a late client, a shared project.',
          'Write down who can change the outcome and what each of them can actually do.',
          'Add what each side wants, what each knows or hides, who moves first, and whether you will meet again.'
        ],
        doneWhen: 'The map has no insults and no guesses written as facts.',
        write: 'Players, options, what each wants, what is hidden, who moves first, will it repeat?'
      },
      {
        key: 'compare',
        title: 'Day 2: look at it from their side',
        when: 'Day 2 · 15 min',
        actions: [
          'Draw a 2×2 table: you cooperate or not, they cooperate or not. Rate each box from 1 to 5 for both.',
          'For every move of yours, ask: "What would a reasonable person do next in their place?"',
          'Circle the ratings you made up. Those are questions to ask them.'
        ],
        doneWhen: 'You can explain why their behaviour makes sense to them.',
        write: 'From their side it makes sense because:'
      },
      {
        key: 'diagnose',
        title: 'Day 3: name the type of game',
        when: 'Day 3 · 10 min',
        actions: [
          'Both would gain from cooperating, yet cheating pays: change the long-term reward.',
          'Both want the same, but nobody dares to start: make expectations visible.',
          'You are dividing something: improve your alternatives and trade across topics.',
          'One side knows more: ask for proof, not for promises.'
        ],
        doneWhen: 'You have picked one type and know what would change your mind.',
        write: 'It is mostly a ___ problem, because ___.'
      },
      {
        key: 'alternatives',
        title: 'Day 4: build a real plan B',
        when: 'Day 4 · 30 min, plus follow-up',
        actions: [
          'Write what you will really do if they say no, with its time and cost.',
          'Set your walk-away point before you talk.',
          'Improve plan B by one concrete action: one enquiry, one application, one quote. Never bluff about offers you do not have.'
        ],
        doneWhen: 'Plan B has a first action already done.',
        write: 'If there is no deal, I will ___. I walk away at ___.',
        add: { kind: 'task', text: 'Take one real step to improve my plan B' }
      },
      {
        key: 'commit',
        title: 'Day 5: replace a promise with a mechanism',
        when: 'Day 5 · 20 min',
        actions: [
          'Find an agreement that rests on "trust me".',
          'Add one thing that makes keeping it easy to see: a milestone, a deposit, a shared checklist, a date.',
          'Agree on what happens if it slips. Keep it fair, and possible to undo.'
        ],
        doneWhen: 'Both sides can check whether it was kept, without arguing.',
        write: 'The agreement, and how we will both see that it was kept:'
      },
      {
        key: 'coordinate',
        title: 'Day 6: remove one ambiguity',
        when: 'Day 6 · 10 min',
        actions: [
          'Turn one "soon" into what, who, and by when: "Final draft from me by Thursday at 16:00."',
          'Ask each person separately what they think was agreed. If the answers differ, write it down.'
        ],
        doneWhen: 'One message sent with a result, an owner and a time.',
        add: { kind: 'task', text: 'Send one message that replaces "soon" with an owner and a time' }
      },
      {
        key: 'review',
        title: 'Day 7: compare the prediction with reality',
        when: 'Day 7 · 15 min',
        actions: [
          'Before the conversation, write: "If I do ___, I expect ___ within ___ days."',
          'Afterwards, note what really happened and which assumption was wrong.',
          'Change the map, not the story.'
        ],
        doneWhen: 'One prediction has been checked.',
        write: 'I predicted ___. What happened: ___. I was wrong about ___.'
      },
      {
        key: 'audit',
        title: 'Keep the 10-minute audit',
        when: 'Before each important decision · 10 min',
        actions: [
          'Minutes 1–2: the decision and the players. 3–4: incentives and unknowns. 5–6: best responses, and the next round.',
          'Minutes 7–8: plan B and the worst realistic outcome. 9–10: one small move that brings new information.',
          'Last check: would you be comfortable if the other person knew exactly what you are doing?'
        ],
        doneWhen: 'You have used it on three decisions.',
        write: 'Three decisions I ran through it:'
      }
    ]
  },
  {
    slug: 'rewire-to-earn',
    title: 'Train the skill that earns more',
    promise: 'Use deliberate, uncomfortable practice to raise what you can earn, without falling for the millionaire promise.',
    duration: '1 hour a day, 12 weeks',
    source: {
      author: 'TheHumanCode',
      handle: '@TheHumanCode_6',
      url: 'https://x.com/TheHumanCode_6/status/2131470132576989257',
      title: 'Neuroplasticity will make you a millionaire'
    },
    ideas: [
      { name: 'Repetition', gist: 'You get better at whatever you repeat, including checking your phone.' },
      { name: 'Stretch zone', gist: 'You improve at the edge of your ability, where you still fail.' },
      { name: 'Action first', gist: 'Do what the role requires; the confidence follows.' },
      { name: 'First step', gist: '"What is the first step?" gets you further than "this is hard".' }
    ],
    realityCheck:
      'This post oversells the most. Neuroplasticity is real, but it makes you better at a skill, not rich. The $1.65-an-hour story is one man’s account, "autopilot by week 4" has no good evidence, and dismissing saving is bad advice: what you keep matters as much as what you earn. Do this plan next to "Stay in the game", not instead of it.',
    steps: [
      {
        key: 'skill',
        title: 'Choose one skill someone pays for',
        when: 'Day 1 · 45 min',
        actions: [
          'List three skills that people in your field are paid more for. Check job ads, price lists or ask someone who hires.',
          'Score each from 1 to 5 for demand, interest and how soon you could show a result.',
          'Pick one for 12 weeks and say no to the other two.'
        ],
        doneWhen: 'One skill, with three real examples of someone paying for it.',
        write: 'The skill, and three examples of who pays for it:'
      },
      {
        key: 'old-story',
        title: 'Rewrite the sentence that stops you',
        when: 'Day 1 · 10 min',
        actions: [
          'Write down the excuse you use most: "I am too introverted", "I am too late".',
          'Turn it into a question with a first step: "What is the smallest version I could do this week?"'
        ],
        doneWhen: 'The new sentence ends with something you can do today.',
        write: 'Old sentence → first step:'
      },
      {
        key: 'hour',
        title: 'Book the daily practice hour',
        when: 'Daily, 5 days a week · 60 min',
        actions: [
          'Same time, same place. Swap it for an hour you now spend on a screen.',
          'Split it: 10 min review, 40 min on the part you are worst at, 10 min notes.',
          'Watching courses does not count as practice. Producing something does.'
        ],
        doneWhen: 'Ten hours done in the first two weeks.',
        add: { kind: 'routine', text: 'Practice hour: 40 minutes on the part I am worst at' }
      },
      {
        key: 'struggle',
        title: 'Stay five minutes longer when it gets hard',
        when: 'In every session · 5 min',
        actions: [
          'When you want to quit, set a timer for five more minutes. Cravings usually rise, peak and pass.',
          'Write what failed, as data: what you tried, what happened, what you will change.',
          'If you succeed at almost everything, the task is too easy. If at almost nothing, it is too hard.'
        ],
        doneWhen: 'Five notes about a mistake and the next attempt.',
        write: 'What failed, and what I try next:'
      },
      {
        key: 'real-world',
        title: 'Show it to a real person every week',
        when: 'Weekly from week 2 · 60 min',
        actions: [
          'Send a sample, make an offer, publish a piece, ask for a critique.',
          'Collect attempts, not yeses. Aim for three a week.',
          'Ask: "What would make this worth paying for?"'
        ],
        doneWhen: 'Twelve attempts out in the world.',
        write: 'Who I showed it to, and what they said:',
        add: { kind: 'task', text: 'Show my work to three people this week and ask for feedback' }
      },
      {
        key: 'price',
        title: 'Turn it into money once',
        when: 'Weeks 6–8',
        actions: [
          'Make one small paid offer, or prepare a pay conversation with evidence of results.',
          'Use "Use game theory in everyday life" to prepare: their interests, your plan B, your walk-away point.'
        ],
        doneWhen: 'You have asked for money once, whatever the answer was.',
        add: { kind: 'task', text: 'Make one paid offer or prepare one pay conversation' }
      },
      {
        key: 'keep',
        title: 'Keep part of what you gain',
        when: 'With the first extra income · 10 min',
        actions: [
          'Decide before it arrives what share goes to your safety buffer, and automate it.',
          'Compare your hours and income with week 1. Continue, adjust, or choose another skill.'
        ],
        doneWhen: 'You made the week-12 decision with numbers.',
        write: 'Hours practised, attempts, income then and now, decision:'
      }
    ]
  },
  {
    slug: 'attention-laws',
    title: 'Master the laws of attention',
    promise: 'Notice what captures your attention, and use the same principles honestly when you want to be heard.',
    duration: '3 weeks · 10–15 minutes a day',
    source: {
      author: 'Denko',
      handle: '@denko0x',
      url: 'https://x.com/denko0x/status/2131389288654987579',
      title: '15 psychological laws that control your attention'
    },
    ideas: [
      { name: 'Open it', gist: 'Curiosity gap, Zeigarnik effect and loss aversion pull people in.' },
      { name: 'Make it stand out', gist: 'Von Restorff, anchoring and framing decide what is noticed and how it is judged.' },
      { name: 'Earn trust', gist: 'Social proof, mere exposure, reciprocity and an honest flaw (pratfall).' },
      { name: 'Make it stick', gist: 'Peak–end rule, IKEA effect and frequency illusion.' },
      { name: 'Dare to do it', gist: 'Scarcity used truthfully, and the spotlight effect: people notice you far less than you think.' }
    ],
    realityCheck:
      'These are tendencies, not laws that control people. Anchoring and mere exposure are solid; the memory part of Zeigarnik has replicated poorly, and how strong loss aversion is depends on the situation. Written for posts on X, but it works the same for emails, presentations and meetings. Invented scarcity or proof costs you the trust you are trying to build.',
    steps: [
      {
        key: 'log',
        title: 'Catch your own hooks',
        when: 'Days 1–3 · 5 min a day',
        actions: [
          'Each time you open something you did not intend to, note what pulled you: an open question, a fear of missing out, a countdown, a number, a crowd.',
          'After three days, find your two weak spots.'
        ],
        doneWhen: 'Ten notes and two named weak spots.',
        write: 'The two hooks that work on me most:'
      },
      {
        key: 'defend',
        title: 'Close the two biggest leaks',
        when: 'Day 4 · 20 min',
        actions: [
          'Turn off every notification that does not come from a person.',
          'Remove the app that shows up most in your notes from the home screen.',
          'For "only today" offers: wait 24 hours and look up the usual price first, so the first number does not become your anchor.'
        ],
        doneWhen: 'Only people can interrupt you.',
        add: { kind: 'task', text: 'Turn off all notifications that do not come from a person' }
      },
      {
        key: 'message',
        title: 'Rewrite one message you need to send',
        when: 'Day 5 · 20 min',
        actions: [
          'Open with the gap or the cost of waiting, in one true sentence.',
          'Use one exact number instead of "a lot", and say it first.',
          'Highlight one thing only. If everything stands out, nothing does.',
          'Finish with the single next step, because the ending is what people remember.'
        ],
        doneWhen: 'Sent, and shorter than the first version.',
        write: 'My opening sentence, and the one next step:'
      },
      {
        key: 'give',
        title: 'Give first, with nothing attached',
        when: 'Week 2 · 10 min a day',
        actions: [
          'Help one person a day: an answer, a contact, a template.',
          'Do not ask for anything back, and do not keep score.'
        ],
        doneWhen: 'Five people helped.',
        add: { kind: 'routine', text: 'Help one person today, with nothing attached' }
      },
      {
        key: 'involve',
        title: 'Let people build it with you',
        when: 'Week 2 · one conversation',
        actions: [
          'Instead of presenting a finished plan, offer two real options and ask which is better and why.',
          'Use what they say, and tell them you did.',
          'Mention one honest weakness of your idea next to its main strength.'
        ],
        doneWhen: 'Someone else’s suggestion is visibly part of the result.',
        write: 'What I asked, and what I changed because of it:'
      },
      {
        key: 'ship',
        title: 'Put out something imperfect',
        when: 'Week 3 · 30 min',
        actions: [
          'Share one thing before it feels ready: a post, a draft, a question in a meeting.',
          'Guess how many people will notice the flaws, then count how many did.',
          'Repeat with the same topic, look or place, so people begin to recognise you.'
        ],
        doneWhen: 'Two things shared, and a guess compared with the real number.',
        write: 'I expected ___ people to notice. In fact: ___.'
      },
      {
        key: 'honest',
        title: 'Write your honesty rule',
        when: 'End of week 3 · 5 min',
        actions: [
          'Decide what you will never do: invented deadlines, made-up numbers, fake reviews, fear without a reason.',
          'Test: would I be fine if they knew I was using this principle?'
        ],
        doneWhen: 'One sentence you could show to the people you want to convince.',
        write: 'I never ___ to get attention.'
      }
    ]
  }
]

export function gamePlanBySlug(slug: string) {
  return GAME_PLANS.find(plan => plan.slug === slug)
}

export function gamePlanStepId(plan: Pick<GamePlan, 'slug'>, step: Pick<GamePlanStep, 'key'>) {
  return `${plan.slug}.${step.key}`
}

const STEPS_BY_ID = new Map(GAME_PLANS.flatMap(plan => plan.steps.map(step => [gamePlanStepId(plan, step), { plan, step }] as const)))

export function findGamePlanStep(id: string) {
  return STEPS_BY_ID.get(id)
}

export interface GamePlanStepState {
  done: boolean
  note: string
  /** The step's task or routine item is already in the planner. */
  added: boolean
}

export type GamePlanStates = Record<string, GamePlanStepState>

/** How far along a plan is, and the first step still open. */
export function gamePlanProgress(plan: GamePlan, states: GamePlanStates) {
  const open = plan.steps.filter(step => !states[gamePlanStepId(plan, step)]?.done)
  const total = plan.steps.length
  const done = total - open.length
  return { done, total, percent: Math.round((done / total) * 100), next: open[0] ?? null }
}
