/* What is said in the boardroom. Everybody says one thing out loud and means another: the loud line gives it away if you listen well, the quiet one says it. */
export const LOUD = {
  price: {
    money: ['Too expensive! All of it, on one day, out of one pocket!', 'Too expensive! And we’re still paying for the last one!', 'Too expensive! There’s nothing left at the end of the year!'],
    safe: ['Too expensive! And who else gets to see the bill?', 'Too expensive! And what if somebody walks off with it?', 'Too expensive! My numbers, in somebody else’s house!'],
    rules: ['Too expensive! The auditor wants three offers in writing!', 'Too expensive! Which line of the budget is that, please?', 'Too expensive! I’m not even allowed to sign that much!'],
    nerves: ['Too expensive! And when it goes wrong, they all look at me!', 'Too expensive! My last big idea is still in the cellar!', 'Too expensive! I’ve been laughed at once already!']
  },
  safe: {
    money: ['Is it safe? Our vault alone cost a fortune!', 'Is it safe? We only just paid for the old lock!', 'Is it safe? And who pays for the guard?'],
    safe: ['Is it safe? Where does the data sleep at night?', 'Is it safe? How many people have a key?', 'Is it safe? Does it stay in this country?'],
    rules: ['Is it safe? Paragraph nine says files may not travel!', 'Is it safe? The commissioner will ask me the same!', 'Is it safe? And where does it say so?'],
    nerves: ['Is it safe? The last one who lost a file counts pencils now!', 'Is it safe? I was awake all night again!', 'Is it safe? I only get one mistake in this job!']
  },
  stamp: {
    money: ['No stamp, no deal! And a stamp isn’t free, you know!', 'No stamp, no deal! The test alone eats up my budget!', 'No stamp, no deal! Who’s going to pay the inspector?'],
    safe: ['No stamp, no deal! Anybody could walk in here!', 'No stamp, no deal! Has anybody checked the back door?', 'No stamp, no deal! Copies! Everywhere copies!'],
    rules: ['No stamp, no deal! I need form 12, form 12b and form 12!', 'No stamp, no deal! It has to be the round one!', 'No stamp, no deal! What does the law say, page by page?'],
    nerves: ['No stamp, no deal! It’s my signature on there! Mine!', 'No stamp, no deal! If I’m wrong, it hangs in the hallway!', 'No stamp, no deal! Nobody ever thanked me for a yes!']
  },
  later: {
    money: ['Maybe next year. This year the piggy bank is empty.', 'Maybe next year. We spent it all on chairs.', 'Maybe next year. When there’s something left over.'],
    safe: ['Maybe next year. Let somebody else get hacked first.', 'Maybe next year. When the thieves are tired, too.', 'Maybe next year. I heard it leaks.'],
    rules: ['Maybe next year. The committee meets in spring. Some spring.', 'Maybe next year. Nobody has told us that we may.', 'Maybe next year. First we need a rule for new rules.'],
    nerves: ['Maybe next year. My people are tired of new things.', 'Maybe next year. We’ve only just learned the last one.', 'Maybe next year. What if I don’t understand it?']
  },
  old: {
    money: ['We’ve always done it this way! And it’s all paid for!', 'We’ve always done it this way! Paper costs next to nothing!'],
    safe: ['We’ve always done it this way! Nobody ever hacked a drawer!', 'We’ve always done it this way! I have the only key!'],
    rules: ['We’ve always done it this way! It’s in the manual! I wrote the manual!', 'We’ve always done it this way! There’s a rule for that! Drawer three!'],
    nerves: ['We’ve always done it this way! I’m too old to look stupid!', 'We’ve always done it this way! Everybody here knows me!']
  }
};
export const QUIET = {
  price: { money: 'We only have a little left this year.', safe: 'If our numbers get out, that’s what really costs.', rules: 'I can’t sign it without the right paper.', nerves: 'I bought the wrong thing once.' },
  safe: { money: 'We’ve only just paid for the old one.', safe: 'Promise me it stays in the country.', rules: 'Somebody will check. Somebody always does.', nerves: 'I don’t want to be the one it happens to.' },
  stamp: { money: 'The test costs more than I have.', safe: 'Show me who has the key.', rules: 'One certificate. That’s all I need.', nerves: 'My name will be on it forever.' },
  later: { money: 'Could we start with just a little?', safe: 'I’d like to see it hold first.', rules: 'Nobody ever told me I’m allowed to.', nerves: 'I’m worried I won’t keep up.' },
  old: { money: 'I still have the receipt for me.', safe: 'I’ve guarded this for thirty years.', rules: 'I’d have to change the manual.', nerves: 'I don’t know how the new thing works.' }
};
/* what he answers, by what it is really about */
export const REPLY = {
  money: ['Then start small. You pay for what you use.', 'One office first. Then you do the sums.', 'No big bill on day one. I promise.'],
  safe: ['It stays in your country. And you have the key.', 'Here’s the list of who can open it. It’s short.', 'Two locks, and somebody watches all night.'],
  rules: ['Here’s the certificate. Page four.', 'Let’s go through it together, line by line.', 'The auditor was here before me. He likes it.'],
  nerves: ['I’ll be there on the first day. And on the second.', 'We’ll do the first one together.', 'Nobody gets left alone with this.']
};
export const YES = { price: ['Oh. That I can do.', 'Hm. That fits in my pocket.'], safe: ['Hm. That lets me sleep.', 'Oh. That’s a good lock.'], stamp: ['That’s… a very nice certificate.', 'Hm. In order.'], later: ['Well… maybe this year.', 'Oh. That sounds… doable.'], old: ['The manual… doesn’t say that.', 'Hm. In my day… hm.', 'Nobody ever told me that.'] };
export const NO = { price: ['That’s not what I said!', 'Are you even listening?'], safe: ['That’s not what I asked!', 'You’re making it worse!'], stamp: ['Wrong form!', 'That answers something else!'], later: ['You see? Next year.', 'That’s not why.'], old: ['Young man!', 'I said something else!'] };
export const BYE = { price: 'Can I pay in small coins?', safe: 'Can I keep one key? Just one?', stamp: 'I’ll stamp it. The round one!', later: 'Today? …Today is good.' };
/* what somebody who has been convinced tells the next one */
export const FRIEND = { price: 'It costs less than the coffee in here!', safe: 'I’ve slept every night since!', stamp: 'I stamped it myself. Twice. It felt wonderful!', later: 'I started last year! I think. What year is it?' };
export const DOES = { price: ['sends an invoice.', 'counts out loud.', 'wants it back in coins.'], safe: ['throws the keys at you.', 'has more questions than keys.'], stamp: ['says no. In writing.', 'stamps on everything.'], later: ['sets an alarm.', 'asks you to wait.'], old: ['opens a drawer. And another one.', 'has a form for that.', 'looks something up. Loudly.'] };
