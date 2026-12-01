// Promethia Play content. All text is original. No real people, schools or stats.
export const ZONES = [
  { id: 'story', name: 'Story Stage', emoji: '📖', color: '#f26b21', skill: 'Storytelling',
    teaches: 'Beginning, middle and end. Hooks. Building a story from a spark.',
    lesson: [
      { e: '⛰️', t: 'Every story is a mountain', l: 'Start at the bottom, climb to the big problem, then slide down to the ending.', k: 'story_l1' },
      { e: '🪝', t: 'Hook them fast', l: 'Open with a question, a sound, or a surprise. Make people lean in!', k: 'story_l2' },
      { e: '🔁', t: 'Try, fail, try again', l: 'Heroes don\'t win the first time. The trying is the fun part.', k: 'story_l3' } ],
    missions: [ 'Tell a grown-up a 3-part story about your day: start, problem, ending.',
      'At dinner, start a story with a sound. "BOOM! ..." and see who leans in.',
      'Ask a family member for a story from when they were 10. What was the problem?' ] },
  { id: 'voice', name: 'Voice Tower', emoji: '🎤', color: '#8a5cf6', skill: 'Public speaking',
    teaches: 'Loud and clear voice, steady pace, the power of a pause.',
    lesson: [
      { e: '🦁', t: 'Big voice, from the belly', l: 'Breathe in deep. Let your voice come from your tummy, not your throat.', k: 'voice_l1' },
      { e: '🐢', t: 'Not a race', l: 'Slow down a little. Clear words beat fast words.', k: 'voice_l2' },
      { e: '⏸️', t: 'Pause = power', l: 'A short pause makes people listen harder. It\'s a speaker\'s secret.', k: 'voice_l3' } ],
    missions: [ 'Stand up tall and introduce yourself to a family member like you\'re on stage.',
      'Read one paragraph of any book aloud. Add one 2-second pause.',
      'Say "Good morning!" to someone in your loudest friendly voice.' ] },
  { id: 'words', name: 'Word Woods', emoji: '💎', color: '#14b8a6', skill: 'Vocabulary',
    teaches: 'Picking strong words, word parts, guessing meaning from clues.',
    lesson: [
      { e: '💪', t: 'Swap weak for strong', l: '"Very big" is okay. "Enormous" paints a picture!', k: 'words_l1' },
      { e: '🧩', t: 'Words have parts', l: '"Un" means not. "Re" means again. Spot the parts, crack the word.', k: 'words_l2' },
      { e: '🔍', t: 'Be a clue hunter', l: 'Don\'t know a word? Look at the words around it for clues.', k: 'words_l3' } ],
    missions: [ 'Find one new word today in a book, sign or show. Use it in a sentence at home.',
      'Describe your lunch using 3 strong words instead of "nice".',
      'Play "word swap" with a grown-up: they say a weak word, you find a stronger one.' ] },
  { id: 'feelings', name: 'Feelings Garden', emoji: '💛', color: '#ec4899', skill: 'Emotions & safety',
    teaches: 'Naming feelings, kind responses, staying safe online and offline.',
    lesson: [
      { e: '🕵️', t: 'Be a feelings detective', l: 'Faces, voices and actions are clues to how someone feels.', k: 'feel_l1' },
      { e: '🤝', t: 'Kind words help', l: 'When someone feels low, ask, listen, and help. Small kindness is big.', k: 'feel_l2' },
      { e: '🛡️', t: 'Uh-oh feeling? Tell!', l: 'If something online or offline feels wrong, stop and tell a grown-up you trust.', k: 'feel_l3' } ],
    missions: [ 'Ask someone at home: "What was the best part of your day?" and really listen.',
      'Name your own feeling 3 times today: "I feel ___ because ___."',
      'With a grown-up, list 3 trusted adults you can talk to if something feels wrong.' ] },
  { id: 'market', name: 'Market Street', emoji: '🪙', color: '#18a34a', skill: 'Money & business',
    teaches: 'Needs vs wants, sticking to a budget, price and profit.',
    lesson: [
      { e: '🍞', t: 'Needs before wants', l: 'Needs keep you going. Wants are nice extras. Needs come first!', k: 'money_l1' },
      { e: '👛', t: 'A budget is a plan', l: 'Decide how much you\'ll spend before you shop. Then stick to it.', k: 'money_l2' },
      { e: '🍋', t: 'Profit = sell - cost', l: 'If a cup costs ₹5 to make and sells for ₹10, you keep ₹5.', k: 'money_l3' } ],
    missions: [ 'Look at a shop bill with a grown-up. Find one need and one want.',
      'Plan a pretend ₹200 snack party on paper. Did you stay inside the budget?',
      'Think of one thing you could make and sell. What would it cost to make?' ] },
  { id: 'focus', name: 'Focus Lake', emoji: '🏮', color: '#0ea5e9', skill: 'Focus & calm',
    teaches: 'Paying attention, stopping before reacting, calming breaths before a speech.',
    lesson: [
      { e: '🎯', t: 'One thing at a time', l: 'Your brain is strongest when it does one thing at a time.', k: 'focus_l1' },
      { e: '✋', t: 'Stop, then go', l: 'Good thinkers pause for a second before they react.', k: 'focus_l2' },
      { e: '🌬️', t: 'Breathe like a balloon', l: 'Nervous before a talk? Breathe in for 4, out for 4. Calm wins.', k: 'focus_l3' } ],
    missions: [ 'Do homework for 10 minutes with the phone in another room. How did it feel?',
      'Before a hard task, take 3 balloon breaths.',
      'Play "Simon says" with your family. Who can stop in time?' ] },
];

// ---------- Story Spark ----------
export const STORY = {
  hero: [ ['🦊','a curious fox'], ['🤖','a tiny robot'], ['👧','a girl who loves maps'], ['🐘','a shy baby elephant'],
          ['🧑‍🚀','a young astronaut'], ['🐢','a speedy turtle'], ['🦜','a parrot who can\'t stop talking'], ['👦','a boy with a broken kite'] ],
  place: [ ['🏝️','on a floating island'], ['🚂','on a night train'], ['🌧️','in a city during the monsoon'], ['🏔️','on a snowy mountain'],
           ['🏫','in a classroom at midnight'], ['🌌','on the Moon'], ['🌳','in a whispering forest'], ['🛺','inside a magic auto-rickshaw'] ],
  problem: [ ['🔑','lost a golden key'], ['🌋','hears the volcano rumbling'], ['🎤','has to speak in front of everyone'], ['🗺️','finds a map with a missing piece'],
             ['🥚','finds an egg that is glowing'], ['⏰','has only 10 minutes to save the festival'], ['🌉','sees the bridge is broken'], ['👻','hears a strange tapping noise'] ],
  // beats use {h} hero, {p} place, {x} problem
  beats: [
    { tag: 'Beginning', c: '#18a34a', t: 'Once upon a time, {h} lived {p}.' },
    { tag: 'Problem',   c: '#f26b21', t: 'One day, {h} {x}!' },
    { tag: 'Try',       c: '#8a5cf6', t: 'The first plan failed, so they tried something new and asked a friend for help.' },
    { tag: 'Ending',    c: '#0ea5e9', t: 'In the end, they fixed it and learned something about being brave.' } ],
  hooks: [
    { e: '❓', type: 'Question hook', t: 'Have you ever heard a noise you couldn\'t explain?' },
    { e: '💥', type: 'Sound hook', t: 'CRASH! Everything went dark.' },
    { e: '😲', type: 'Surprise hook', t: 'Nobody believed it, but it was true.' } ],
  hints: [ 'What has to happen first, before anything can go wrong?', 'Can a hero fix a problem before the problem shows up?', 'Which part sounds like the last page of a book?' ],
};

// ---------- Voice Gym ----------
export const VOICE = [
  { id: 'lion', e: '🦁', name: 'Lion Voice', goal: 'Say it loud and proud!', line: '"I am ready, and I am here!"', tip: 'Big breath in first. Where does a lion\'s roar come from?' },
  { id: 'steady', e: '🎈', name: 'Steady Balloon', goal: 'Keep your voice in the green zone.', line: '"Red lorry, yellow lorry, red lorry, yellow lorry."', tip: 'Too soft and the balloon sinks. Too loud and it pops. What\'s in between?' },
  { id: 'pause', e: '⏸️', name: 'Pause Power', goal: 'Say part 1, pause for 2 seconds, then part 2.', line: '"Today I learned something... (pause) ...and it changed everything."', tip: 'Count "one mango, two mango" in your head during the pause.' },
  { id: 'pace', e: '🐢', name: 'Just-Right Pace', goal: 'Read it not too fast, not too slow.', line: '"My favourite place is the beach, because the waves sound like music and the sand feels warm under my feet."', tip: 'Imagine your listener is writing it down. Can they keep up?' },
];

// ---------- Word Quest ----------
export const WORDS = [
  { type: 'swap', q: 'The dog was very happy when I came home.', weak: 'very happy', opts: ['overjoyed', 'okay', 'sleepy'], a: 0, hint: 'Which word shows the dog\'s tail going wild?' },
  { type: 'swap', q: 'The elephant was very big.', weak: 'very big', opts: ['tiny', 'enormous', 'quick'], a: 1, hint: 'Which word would make a mouse look up and up and up?' },
  { type: 'swap', q: 'I was very scared in the dark tunnel.', weak: 'very scared', opts: ['bored', 'terrified', 'proud'], a: 1, hint: 'Which word would make your knees shake?' },
  { type: 'swap', q: 'The pakora tasted very good.', weak: 'very good', opts: ['delicious', 'plain', 'cold'], a: 0, hint: 'Which word makes you want a second plate?' },
  { type: 'swap', q: 'She ran very fast to catch the bus.', weak: 'ran very fast', opts: ['strolled', 'sprinted', 'tiptoed'], a: 1, hint: 'Which word sounds like the fastest legs?' },
  { type: 'swap', q: 'The room was very quiet.', weak: 'very quiet', opts: ['silent', 'noisy', 'bright'], a: 0, hint: 'Could you hear a pin drop? Which word fits that?' },
  { type: 'part', q: 'un + happy = ?', opts: ['very happy', 'not happy', 'happy again'], a: 1, hint: 'Think of "untie" and "unlock". What does "un" do?' },
  { type: 'part', q: 're + write = ?', opts: ['write again', 'never write', 'write fast'], a: 0, hint: '"Replay" a song means play it... ?' },
  { type: 'part', q: 'fear + less = ?', opts: ['full of fear', 'without fear', 'more fear'], a: 1, hint: '"Homeless", "sugarless"... what does "less" take away?' },
  { type: 'part', q: 'pre + view = ?', opts: ['see before', 'see after', 'never see'], a: 0, hint: 'A movie "preview" comes when, before or after the movie?' },
  { type: 'clue', q: 'The puppy was so drowsy that it fell asleep in my lap. "Drowsy" means...', opts: ['sleepy', 'hungry', 'angry'], a: 0, hint: 'What happened right after? That\'s your clue.' },
  { type: 'clue', q: 'After the long race, Asha was famished and ate three plates of rice. "Famished" means...', opts: ['very tired', 'very hungry', 'very fast'], a: 1, hint: 'Three plates of rice! What does that tell you?' },
  { type: 'clue', q: 'The old bridge was fragile, so only one person could cross at a time. "Fragile" means...', opts: ['strong', 'easy to break', 'very long'], a: 1, hint: 'Why would only one person be allowed?' },
  { type: 'clue', q: 'Ravi was reluctant to jump into the cold pool, so he stood at the edge for ages. "Reluctant" means...', opts: ['excited', 'not wanting to', 'able to'], a: 1, hint: 'He stood at the edge for ages. Was he eager?' },
];

// ---------- Feelings Detective ----------
// face: happy | sad | angry | scared | proud | worried | surprised
export const FEELINGS = [
  { s: 'Meera practised her poem for a week. Now she\'s next on stage and her hands are shaking.', face: 'worried', opts: ['Nervous', 'Bored', 'Angry'], a: 0,
    hint: 'Shaking hands before a big moment... what feeling does that?',
    kind: ['"You practised so much. Take a deep breath, you\'ve got this!"', '"Ha, your hands are shaking."', '"I\'d be way better."'], ka: 0 },
  { s: 'Kabir\'s sandcastle got knocked down by a ball. He stares at it, eyes wet.', face: 'sad', opts: ['Proud', 'Sad', 'Excited'], a: 1,
    hint: 'Wet eyes and staring at something broken. How would you feel?',
    kind: ['"It was just sand anyway."', '"That stinks. Want to build a bigger one together?"', 'Walk away quietly.'], ka: 1 },
  { s: 'Zoya finally solved the puzzle that took her all week. She jumps up!', face: 'proud', opts: ['Proud', 'Scared', 'Lonely'], a: 0,
    hint: 'When you finish something hard, what does your chest feel like?',
    kind: ['"Cool, now help me with mine."', '"You stuck with it all week! How did you crack it?"', '"Puzzles are easy."'], ka: 1 },
  { s: 'Someone took Arjun\'s seat while he went to drink water. His fists are tight.', face: 'angry', opts: ['Calm', 'Angry', 'Sleepy'], a: 1,
    hint: 'Tight fists are a body clue. What are they telling you?',
    kind: ['"Let\'s ask them nicely, or I\'ll share my bench with you."', '"Just push them off!"', '"Not my problem."'], ka: 0 },
  { s: 'A new student sits alone at lunch, looking at everyone else\'s groups.', face: 'sad', opts: ['Lonely', 'Silly', 'Proud'], a: 0,
    hint: 'Sitting alone and watching groups... what might they wish for?',
    kind: ['Ignore them, they might want space forever.', '"Hi! Want to sit with us?"', 'Point and whisper.'], ka: 1 },
  { s: 'You open your gift and it\'s the exact book you wanted!', face: 'surprised', opts: ['Surprised', 'Angry', 'Worried'], a: 0,
    hint: 'Didn\'t expect it, and it\'s amazing! Which word fits?',
    kind: ['Say "Thank you, how did you know?!"', 'Say "Is that all?"', 'Say nothing.'], ka: 0 },
  // safety cases
  { safety: true, s: 'A game friend you\'ve never met asks for your photo and your home address.', face: 'worried', opts: ['Uneasy', 'Happy', 'Hungry'], a: 0,
    hint: 'Does that little "uh-oh" voice inside say something here?',
    kind: ['Send it, they seem nice.', 'Don\'t share. Stop chatting and tell a trusted grown-up.', 'Send just the address.'], ka: 1 },
  { safety: true, s: 'Someone online says, "Keep our chat a secret from your parents."', face: 'scared', opts: ['Excited', 'Uneasy', 'Proud'], a: 1,
    hint: 'Would a real friend ask you to hide things from your family?',
    kind: ['Keep the secret.', 'Tell a grown-up you trust right away. Safe adults don\'t ask for secrets.', 'Ask them why, then keep chatting.'], ka: 1 },
  { safety: true, s: 'A stranger near the park says your mom sent them and asks you to come along.', face: 'scared', opts: ['Uneasy', 'Silly', 'Bored'], a: 0,
    hint: 'Did your family tell you about this person? What does your gut say?',
    kind: ['Go with them.', 'Say "No!", move away to a safe adult, and call home.', 'Ask them for sweets first.'], ka: 1 },
];

// ---------- Market Day ----------
export const MARKET = {
  picnic: { title: 'Picnic Planner', budget: 100, task: 'Plan a picnic for you + 3 friends. You need a drink and food for everyone.',
    items: [ { e: '🥪', n: 'Sandwiches (4)', p: 40, need: 'food' }, { e: '🍌', n: 'Bananas (4)', p: 20, need: 'food' }, { e: '💧', n: 'Water (4)', p: 20, need: 'drink' },
             { e: '🥤', n: 'Fizzy drinks (4)', p: 40, need: 'drink' }, { e: '🎈', n: 'Balloons', p: 30 }, { e: '🍫', n: 'Chocolate bar', p: 25 },
             { e: '🧸', n: 'Toy prize', p: 50 }, { e: '🍪', n: 'Biscuits (4)', p: 15, need: 'food' } ],
    hint: 'What will keep 4 friends from getting hungry and thirsty? Start there, then see what\'s left.' },
  sort: [ ['🍚', 'Rice for dinner', 'need'], ['🎮', 'New video game', 'want'], ['🩴', 'Shoes that fit', 'need'], ['🍭', 'Candy floss', 'want'],
          ['💊', 'Medicine when sick', 'need'], ['🧢', 'A 5th cap', 'want'], ['📚', 'School notebook', 'need'], ['🎧', 'Fancy headphones', 'want'] ],
  lemonade: { cost: 5, title: 'Lemonade Stand', task: 'Each cup costs ₹5 to make. Pick a price. How many people will buy?' },
};

// ---------- Practice quick drills (5 per zone, MCQ) ----------
export const DRILLS = {
  story: [ ['Which part comes first?', ['Ending', 'Beginning', 'Problem'], 1], ['A good hook makes people...', ['lean in', 'fall asleep', 'leave'], 0],
           ['In the middle of a story, the hero usually...', ['wins instantly', 'tries and faces a problem', 'goes home'], 1],
           ['"BOOM! The lights went out." This opens with a...', ['sound', 'list', 'goodbye'], 0], ['The ending should...', ['solve the problem', 'start a new problem only', 'repeat the beginning'], 0] ],
  voice: [ ['Your strong voice comes from your...', ['belly', 'nose', 'ears'], 0], ['Talking too fast makes people...', ['miss words', 'listen better', 'clap'], 0],
           ['A pause in a speech makes people...', ['listen harder', 'get angry', 'leave'], 0], ['Before speaking, a great trick is to...', ['take a deep breath', 'hold your breath', 'look at the floor'], 0],
           ['Standing tall makes you look...', ['confident', 'sleepy', 'small'], 0] ],
  words: [ ['A stronger word for "very tired":', ['exhausted', 'fine', 'awake'], 0], ['"Un" in "unkind" means...', ['not', 'again', 'very'], 0],
           ['"Re" in "rebuild" means...', ['again', 'not', 'before'], 0], ['A stronger word for "very small":', ['tiny', 'large', 'long'], 0], ['"Careless" means...', ['without care', 'full of care', 'more care'], 0] ],
  feelings: [ ['Someone is crying alone. A kind first step:', ['ask if they are okay', 'laugh', 'ignore'], 0], ['Tight fists can be a clue for...', ['anger', 'sleepiness', 'joy'], 0],
              ['Online stranger asks for your address. You...', ['don\'t share and tell a grown-up', 'share it', 'share half'], 0],
              ['Safe grown-ups ask kids to keep secrets from parents.', ['False', 'True', 'Sometimes'], 0], ['"I feel ___ because ___" helps you...', ['name your feelings', 'win games', 'eat faster'], 0] ],
  market: [ ['Which is a need?', ['Water', 'Toy car', 'Stickers'], 0], ['A budget is...', ['a spending plan', 'a type of bag', 'free money'], 0],
            ['Cost ₹5, sell ₹12. Profit?', ['₹7', '₹17', '₹5'], 0], ['If the price is too high, usually...', ['fewer people buy', 'everyone buys', 'nothing changes'], 0], ['Saving money means...', ['keeping some for later', 'spending it all now', 'losing it'], 0] ],
  focus: [ ['Doing one thing at a time makes you...', ['faster and better', 'slower always', 'bored'], 0], ['Before reacting, good thinkers...', ['pause', 'shout', 'run'], 0],
           ['Balloon breath: in for 4, out for...', ['4', '0', '40'], 0], ['Phone in another room during homework helps you...', ['focus', 'forget', 'sleep'], 0], ['Feeling nervous before a talk is...', ['normal', 'weird', 'bad'], 0] ],
};

export const SHOP = [
  { id: 'hat_cap', slot: 'hat', e: '🧢', n: 'Cool Cap', cost: 30 }, { id: 'hat_crown', slot: 'hat', e: '👑', n: 'Crown', cost: 80 },
  { id: 'hat_wizard', slot: 'hat', e: '🧙', n: 'Story Wizard Hat', cost: 60 }, { id: 'hat_phones', slot: 'hat', e: '🎧', n: 'Headphones', cost: 50 },
  { id: 'eye_round', slot: 'eyes', e: '👓', n: 'Smart Specs', cost: 25 }, { id: 'eye_star', slot: 'eyes', e: '🤩', n: 'Star Shades', cost: 45 },
  { id: 'col_blue', slot: 'color', e: '💙', n: 'Ocean Flame', cost: 40, c: '#38bdf8' }, { id: 'col_purple', slot: 'color', e: '💜', n: 'Galaxy Flame', cost: 40, c: '#a78bfa' },
  { id: 'col_green', slot: 'color', e: '💚', n: 'Jungle Flame', cost: 40, c: '#4ade80' }, { id: 'col_pink', slot: 'color', e: '🩷', n: 'Rose Flame', cost: 40, c: '#f472b6' },
  { id: 'pet_bird', slot: 'pet', e: '🐦', n: 'Buddy Bird', cost: 70 }, { id: 'pet_star', slot: 'pet', e: '⭐', n: 'Orbit Star', cost: 90 },
];

export const QUEST_POOL = [
  { id: 'play2', t: 'Play 2 games', n: 2, k: 'games' }, { id: 'xp60', t: 'Earn 60 XP', n: 60, k: 'xp' }, { id: 'learn1', t: 'Finish 1 lesson', n: 1, k: 'lessons' },
  { id: 'prac1', t: 'Do 1 practice', n: 1, k: 'practice' }, { id: 'voice1', t: 'Use your voice once', n: 1, k: 'voice' }, { id: 'perfect1', t: 'Get 3 stars in a game', n: 1, k: 'perfect' },
  { id: 'mission1', t: 'Do 1 real-life mission', n: 1, k: 'missions' }, { id: 'zones2', t: 'Visit 2 different zones', n: 2, k: 'zones' },
];

export const NICK_A = ['Brave', 'Bright', 'Curious', 'Swift', 'Kind', 'Clever', 'Sunny', 'Bold', 'Happy', 'Calm'];
export const NICK_B = ['Kite', 'Tiger', 'Comet', 'Mango', 'Rocket', 'Panda', 'Falcon', 'Lotus', 'Spark', 'Monsoon'];
export const LEVEL_NAMES = ['Spark', 'Flicker', 'Glow', 'Flame', 'Blaze', 'Torch', 'Beacon', 'Star', 'Supernova'];

// Narration lines (pre-generated mp3 in /audio, Web Speech fallback)
export const NARRATION = {
  welcome: 'Hi! I\'m Promo. Welcome to Spark Island! Tap a place to start learning.',
  windown: 'Five minutes left! Let\'s finish this game strong.',
  lock: 'Great job today! Your brain grew a little. Come back tomorrow for more!',
  great1: 'Awesome work!', great2: 'You figured it out!', great3: 'That\'s how a thinker does it!',
  tryagain: 'Hmm, not quite. Let\'s think again.',
  levelup: 'Level up! You\'re getting stronger!',
  freeze: 'You missed a day, so I kept your streak warm with a freeze!',
  quests: 'All daily quests done! You\'re a superstar. Rest is part of learning too.',
  g_story: 'Draw three magic cards, then build your story mountain!',
  g_voice: 'Your voice is your superpower. Nothing is recorded. It stays on this phone.',
  g_words: 'Collect word gems by picking the strongest words!',
  g_feelings: 'Look for clues. How does each person feel, and what would help?',
  g_market: 'You\'re the shopkeeper and the planner. Spend smart!',
  g_focus: 'Tap only the orange lanterns. Watch out, the rule may change!',
  breath: 'Breathe in... and breathe out. Nice and slow.',
};
for (const z of ZONES) for (const s of z.lesson) NARRATION[s.k] = s.t + '. ' + s.l;

// ---------- Blocky avatar options (no real photos, no names) ----------
export const KID_OPTS = {
  skin: ['#f6d2b5', '#e9b48f', '#d39a6a', '#b77a4b', '#8d5a36', '#5e3a22'],
  hairStyle: [['short', 'Short'], ['long', 'Long'], ['spiky', 'Spiky'], ['puff', 'Curly'], ['pony', 'Ponytail'], ['bun', 'Bun']],
  hairColor: ['#1b1210', '#4a2c1a', '#8a5a2b', '#d9a441', '#b5462f', '#6d4bd8'],
  shirt: ['#f26b21', '#2f80ed', '#18a34a', '#ec4899', '#8a5cf6', '#ffd23f', '#14b8a6', '#1a2a4f'],
  pants: ['#1a2a4f', '#334155', '#6b4f2a', '#0e7490', '#7c2d12', '#4b5563'],
  extra: [['none', 'None'], ['glasses', 'Specs'], ['cap', 'Cap'], ['phones', 'Headphones'], ['bow', 'Bow']],
};
export const DEFAULT_KID = { skin: '#d39a6a', hairStyle: 'short', hairColor: '#1b1210', shirt: '#f26b21', pants: '#1a2a4f', extra: 'none' };
export const ZONE_TEASE = {
  story: 'Story Stage! Want to glue 3 magic cards into a story?', voice: 'Voice Tower! How loud can your lion voice go?',
  words: 'Word Woods! Can you find the strongest word?', feelings: 'Feelings Garden! Can you read the clues on a face?',
  market: 'Market Street! Could you plan a picnic with ₹100?', focus: 'Focus Lake! Can you tap only the right lanterns?',
};
