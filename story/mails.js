/* The mail. Half of it is real, half of it is his. h = what the letter wears, c = its colour, why = how you could have known, lv = how hard it is, k = what it plays with. */
const BLUE = '#dfe9fb', CREAM = '#fbf1d8', PINK = '#ffe0ea', CRAFT = '#e2c193', LILAC = '#eadffb', GREY = '#dfe5ec', OLD = '#d9c08c', MINT = '#d9f3e6', WHITE = '#fffaf0';

/* from the king */
export const FAKE = [
  { w: 'Grand Lottery', t: 'You’ve won 1,000,000! Just pay 2 for the postage.', h: 'party', c: PINK, k: 'money', lv: 1, why: 'You can’t win if you’ve never played.' },
  { w: 'Your bank', t: 'Your account closes in 2 minutes. Click now!', h: 'bank', c: BLUE, air: 1, k: 'hurry', lv: 1, why: 'Banks don’t count down. Fishermen do.' },
  { w: 'Security team', t: 'Send us your password, so we can protect it.', h: 'guard', c: BLUE, k: 'fear', lv: 1, why: 'Whoever protects you doesn’t need your password.' },
  { w: 'A prince', t: 'I’m a prince. I only need your account for one day.', h: 'prince', c: LILAC, air: 1, k: 'money', lv: 1, why: 'Princes have accounts of their own.' },
  { w: 'Parcel service', t: 'Pay 1 more and your parcel comes today!', h: 'post', c: CRAFT, k: 'gift', lv: 1, why: 'Nobody here has ordered anything.' },
  { w: 'Clock service', t: 'LAST CHANCE! LAST CHANCE! This is the third one!', h: 'late', c: LILAC, k: 'hurry', lv: 1, why: 'A last chance only comes once.' },
  { w: 'A new friend', t: 'I love you. Could you pay for my ferry ticket?', h: 'love', c: PINK, k: 'love', lv: 1, why: 'Love doesn’t need a ferry ticket on day one.' },
  { w: 'Not the king', t: 'This isn’t from the king. Please open it.', h: '', c: CREAM, k: 'gift', lv: 1, why: 'Nobody had asked.' },
  { w: 'Your boss', t: 'I’m in a meeting. Buy ten gift cards. Don’t tell anybody.', h: 'boss', c: WHITE, k: 'hurry', lv: 2, why: '“Don’t tell anybody” is a very good reason to tell somebody.' },
  { w: 'The archive', t: 'Your drawers are full. Log in to keep them.', h: 'dust', c: OLD, k: 'fear', lv: 2, why: 'Drawers don’t write mails.' },
  { w: 'Teammate', t: 'The new racket’s here! Just open racket.exe.', h: 'team', c: WHITE, k: 'gift', lv: 2, why: 'Real rackets don’t end in .exe.' },
  { w: 'Office of Stamps', t: 'Your stamp was wrong. Sign in or we’ll take it back.', h: 'stamp', c: CREAM, air: 1, k: 'fear', lv: 2, why: 'First it scares you, then it wants something.' },
  { w: 'An old friend', t: 'Is this you in this video??', h: 'love', c: CREAM, k: 'gift', lv: 2, why: 'It’s never you in that video.' },
  { w: 'Coffee machine', t: 'Your coffee’s been blocked. Enter your card to free it.', h: 'robot', c: GREY, k: 'fear', lv: 2, why: 'It makes coffee and noise. It doesn’t take cards.' },
  { w: 'Chicken', t: 'Dear valued customer. Please confirm your eggs.', h: 'hen', c: WHITE, k: 'love', lv: 2, why: 'The chicken has never said more than “Bok”.' },
  { w: 'Host no. 1', t: 'I’m stuck at the airport. Send money for soup!', h: 'straw', c: CREAM, k: 'love', lv: 2, why: 'Too much hurry, too little chicken.' },
  { w: 'Support', t: 'We’ve found a virus on your snail.', h: 'guard', c: GREY, k: 'fear', lv: 1, why: 'Snails are slow without one, too.' },
  { w: 'Your boss', t: 'New account number for all bills, from today on.', h: 'boss', c: WHITE, k: 'money', lv: 3, why: 'New number? Call and ask. Every time.' },
  { w: 'Your bank', t: 'Somebody logged in from the moon. Wasn’t you? Click here.', h: 'bank', c: BLUE, air: 1, k: 'fear', lv: 3, why: 'Open the app yourself. Never through the letter.' },
  { w: 'Harbour office', t: 'Everybody else has signed already. Only you are missing.', h: 'stamp', c: MINT, k: 'hurry', lv: 3, why: '“Everybody else” is a hook, too.' }
];
/* the last one in the story: it has his glasses and his moustache */
export const LAST = { w: 'Christoph', t: 'It’s me. New number. I need money, today!', h: 'me', c: CREAM, k: 'love', lv: 1, why: 'I’m standing right here.' };

/* from people who mean it. from = where the light says it comes from */
export const REAL = [
  { w: 'Host no. 1', t: 'The goose is back. Send help or soup.', h: 'straw', c: CREAM, lv: 1, from: 'the farm', why: 'That’s the goose. No doubt.' },
  { w: 'Coffee machine', t: 'The night test found a mistake. It’s me.', h: 'robot', c: GREY, lv: 1, from: 'the attic', why: 'Honest machine.' },
  { w: 'Teammate', t: 'Practice on Thursday. Upper deck. Bring a racket.', h: 'team', c: WHITE, lv: 1, from: 'the tram', why: 'It’s always been on a Thursday.' },
  { w: 'Boss from the north', t: 'The snowmobile misses the monkey.', h: 'post', c: CRAFT, lv: 1, from: 'the north', why: 'Nobody could make that up.' },
  { w: 'The Old Way', t: 'Drawer two squeaks. Could somebody bring oil?', h: 'dust', c: OLD, lv: 1, from: 'the cellar', why: 'It wants oil, not your password.' },
  { w: 'Host no. 3', t: 'Happy birthday! I’ve knitted something. It’s very big.', h: 'love', c: PINK, lv: 1, from: 'the lake', why: 'No link, no price. Just wool.' },
  { w: 'Chicken', t: 'Bok.', h: 'hen', c: WHITE, lv: 1, from: 'the chicken', why: 'That’s its handwriting.' },
  { w: 'Project lead', t: 'Good work. That’s all.', h: 'boss', c: WHITE, lv: 1, from: 'the office', why: 'Rare, but real.' },
  { w: 'Your bank', t: 'Your statement’s ready. Look in the app when you’ve got time.', h: 'bank', c: BLUE, air: 1, lv: 2, from: 'the bank', why: 'No hurry, no link. That’s how it should be.' },
  { w: 'Your boss', t: 'The meeting’s been moved to next year.', h: 'boss', c: WHITE, lv: 2, from: 'the office', why: 'Good news is allowed, too.' },
  { w: 'Office of Stamps', t: 'Form 12b is back in stock. Hurray.', h: 'stamp', c: CREAM, air: 1, lv: 2, from: 'the counter', why: 'Only one office in the world says hurray like that.' },
  { w: 'Clock service', t: 'Your clock’s ready. It’s late, but it’s ready.', h: 'late', c: LILAC, lv: 2, from: 'next door', why: 'They’re never in a hurry.' },
  { w: 'Security team', t: 'Update tonight. You don’t have to do anything.', h: 'guard', c: BLUE, lv: 2, from: 'the lighthouse', why: 'It wants nothing from you. Good sign.' },
  { w: 'Interpreter', t: '…', h: '', c: MINT, air: 1, lv: 2, from: 'Japan', why: 'They’re thinking. It’s a good sign.' },
  { w: 'Grand Lottery', t: 'You’ve won nothing. Again.', h: 'party', c: PINK, lv: 2, from: 'the lottery', why: 'That sounds honest.' },
  { w: 'Caretaker', t: 'Somebody has moved the umbrella. I’m not angry. I’m asking.', h: '', c: OLD, lv: 2, from: 'the cellar', why: 'It really has been moved.' },
  { w: 'Parcel service', t: 'Your parcel’s next door. It smells of cheese.', h: 'post', c: CRAFT, lv: 2, from: 'next door', why: 'You did order cheese.' },
  { w: 'An old friend', t: 'Dinner on Sunday? I’ll cook. Say yes when you know.', h: 'love', c: CREAM, lv: 3, from: 'around the corner', why: 'It can wait. That’s the best sign there is.' },
  { w: 'A prince', t: 'I’m a prince. Nobody ever writes back. How are you?', h: 'prince', c: LILAC, air: 1, lv: 3, from: 'a castle', why: 'He only wants to talk.' }
];
/* what a real one says when it has been thrown into the sea */
export const WET = ['It’s me again. I’m real. And now I’m wet.', 'Hello again. There’s a fish in my pocket.', 'Second try. I can’t swim, by the way.'];
/* what happens when one of his gets in */
export const OOPS = { money: 'Too Expensive has paid. In small coins.', hurry: 'Maybe Next Year has clicked. It’s never been that quick before.', fear: 'Is It Safe has sent every password it has. Just to be safe.', love: 'The founder’s in love. Again.', gift: 'No Stamp, No Deal has opened it. There was a hook in it.' };
/* what the king says while he waits */
export const DEAR = ['Dear valued customer.', 'Dear [FIRST NAME]!', 'Final reminder. The ninth.', 'You have been chosen. Again.', 'Kind regards, The King.'];
