// Everything in this file is invented for the showcase.
// Dates are relative to today, so the calendar never looks out of date.
const SampleData = (() => {
  const day = offset => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };

  // Words between *asterisks* are set in italics, the brand's way of stressing one word.
  const slide = (color, headline, copy, pix) => ({ color, headline, copy, pix });
  const post = (id, offset, time, channel, format, status, title, caption, slides) =>
    ({ id, date: day(offset), time, channel, format, status, title, caption, slides });

  const posts = [
    post('talk', -11, '18:00', 'Instagram', 'Carousel', 'posted', 'Write the way you talk',
      'Read your last post out loud. Does it sound like you? 🎙️\n\nIf not, cut every word you would never say to a customer.',
      [slide('ice', 'Write the way you *talk*', '', 'speaking'), slide('white', 'Read it *out loud*', 'If you stumble over a sentence, so will your reader.')]),
    post('three-seconds', -9, '18:00', 'Instagram', 'Single image', 'posted', 'The three-second test',
      'Show your page to someone for three seconds. ⏱️\n\nWhat do they remember? That is your message.',
      [slide('pink', 'The *three-second* test')]),
    post('less', -7, '18:00', 'Instagram', 'Reel', 'posted', 'Say less, mean more',
      'One post, one thought. 🤍\n\nEverything else is a second post.',
      [slide('black', 'Say less, mean *more*')]),
    post('desk', -5, '18:00', 'Instagram', 'Carousel', 'posted', 'A look behind the scenes',
      'What a week of content looks like before anyone sees it. 👀',
      [slide('white', 'Behind the *scenes*', '', 'curious'), slide('pink', 'Plan, draft, *review*', 'Three steps. The order never changes.')]),
    post('volume', -4, '08:30', 'LinkedIn', 'Text and image', 'posted', 'Why consistency beats volume',
      'Two good posts a week, every week, build more trust than ten posts in January and silence in February.',
      [slide('white', 'Consistency beats *volume*')]),
    post('faq', -3, '18:00', 'Instagram', 'Single image', 'posted', 'Your best ideas are in your inbox',
      'Every question a customer asks is a post waiting to be written. 📩',
      [slide('ice', 'Your best ideas are in your *inbox*')]),
    post('signature', -1, '18:00', 'Instagram', 'Reel', 'posted', 'One colour people remember',
      'Which brand do you see when you think of one colour? 🎨\n\nThat is the goal.',
      [slide('pink', 'One colour people *remember*')]),

    post('one-sentence', 1, '18:00', 'Instagram', 'Carousel', 'review', 'Your brand in one sentence',
      'Can everyone on your team explain your brand in one sentence? ✨\n\nTry it in your next meeting. Everyone writes one down, then you compare.\n\nSave this for later. 💾',
      [slide('black', 'Your brand in *one* sentence', '', 'excited'),
        slide('pink', 'Everyone writes *one* down', 'No discussion yet. Two minutes, one sentence per person.'),
        slide('black', 'Now *compare*', 'Where do the sentences match? That is your core.'),
        slide('pink', 'Keep it *visible*', 'Put the final sentence where your team sees it every day.')]),
    post('approval', 2, '08:30', 'LinkedIn', 'Text and image', 'review', 'A simple approval routine',
      'Most content does not get stuck in writing. It gets stuck in approval.\n\nWhat helps: one person decides, one fixed time per week, one place where every draft lives.',
      [slide('white', 'One person, one time, one *place*')]),
    post('five-minutes', 3, '18:00', 'Instagram', 'Single image', 'review', 'The five-minute brand check',
      'Five minutes, five questions, one honest look at your brand. ☕️',
      [slide('white', 'The *five-minute* brand check', '', 'thinking')]),
    post('before-after', 5, '18:00', 'Instagram', 'Carousel', 'approved', 'Before and after: one caption',
      'Same message, half the words. ✂️\n\nWhich version would you keep reading?',
      [slide('ice', 'One caption, *before* and after'),
        slide('white', '*Before*', '“We are delighted to announce that our new collection is now available.”'),
        slide('ice', '*After*', '“It is here. And yes, there is a blue one.”')]),
    post('tone', 7, '18:00', 'Instagram', 'Reel', 'review', 'Which tone fits you?',
      'Warm, bold or calm? 🎧\n\nPick one, then stay with it.',
      [slide('pink', 'Which *tone* fits you?')]),
    post('briefing', 8, '08:30', 'LinkedIn', 'Text and image', 'planned', 'The briefing that fits on one page',
      'Goal, audience, message, deadline. If a briefing needs more than one page, the decision is usually still missing.',
      [slide('white', 'The *one-page* briefing')]),
    post('calendar', 9, '18:00', 'Instagram', 'Carousel', 'planned', 'A content calendar you will keep',
      '', [slide('black', 'A calendar you will *keep*')]),
    post('photos', 11, '18:00', 'Instagram', 'Single image', 'planned', 'Three photos every brand needs',
      '', [slide('white', '*Three* photos every brand needs')]),
    post('review', 15, '08:30', 'LinkedIn', 'Text and image', 'planned', 'What we learned from ten reviews',
      '', [slide('white', 'What *ten* reviews taught us')]),
    post('questions', 13, '18:00', 'Instagram', 'Carousel', 'planned', 'Ask better questions',
      '', [slide('ice', 'Ask *better* questions')]),
  ];

  const result = (id, format, views, reach, likes, comments, saves, shares) => {
    const p = posts.find(x => x.id === id);
    return { title: p.title, date: p.date, format, views, reach, actions: likes + comments + saves + shares };
  };
  const daily = values => values.map((views, i) => ({ date: day(i - values.length + 1), views }));

  const stats = {
    Instagram: {
      followers: 1240,
      posts: [
        result('talk', 'Carousel', 1480, 1130, 74, 12, 41, 18),
        result('three-seconds', 'Single image', 720, 590, 38, 5, 9, 4),
        result('less', 'Reel', 2650, 2210, 121, 16, 33, 47),
        result('desk', 'Carousel', 1190, 940, 66, 14, 22, 9),
        result('faq', 'Single image', 810, 640, 45, 11, 17, 6),
        result('signature', 'Reel', 1950, 1620, 98, 13, 20, 29),
      ],
      daily: daily([90, 110, 80, 120, 140, 130, 100, 150, 170, 160, 140, 180, 150, 170, 190, 160, 180, 200, 420, 510, 380, 460, 990, 870, 640, 720, 610, 580, 690, 760]),
    },
    Facebook: {
      followers: 310,
      posts: [
        result('talk', 'Carousel', 210, 180, 9, 1, 0, 2),
        result('less', 'Reel', 340, 290, 14, 2, 0, 5),
        result('desk', 'Carousel', 160, 130, 11, 3, 0, 1),
      ],
      daily: daily([10, 14, 8, 12, 20, 16, 9, 11, 18, 22, 15, 12, 19, 24, 17, 13, 21, 26, 48, 60, 52, 39, 88, 95, 71, 64, 58, 42, 37, 33]),
    },
  };

  const muse = {
    date: day(-2),
    goal: 'Enquiries first, reach second.',
    figures: [['1,240', 'Followers'], ['8,800', 'Views'], ['6', 'Posts'], ['4', 'Enquiries']],
    advice: [
      'Reels bring the most views. Plan one per week.',
      'Carousels are saved most often. Use them for checklists.',
      'End every post with one clear question.',
    ],
  };

  const brand = {
    summary: 'Soft, clear and personal: plenty of white, pink, black type and an elegant serif.',
    colors: [
      ['Pink', '#F4B7D2'], ['Ice blue', '#DAEDF1'], ['Black', '#171717'], ['White', '#FFFFFF'],
      ['Deep pink', '#C4638F'], ['Light pink', '#FBDAE7'], ['Soft pink', '#FDE7F0'], ['Grey', '#525252'],
    ],
    rules: [
      ['Language', ['Start with the customer’s problem, then show the solution.', 'Explain every technical term or leave it out.', 'End with exactly one call to action.']],
      ['Colour', ['White is the base, black carries the text, pink is what people recognise.', 'Each carousel uses two or three background colours.', 'No gradients in type.']],
      ['Readable posts', ['Keep 88px clear on every side of a 1080 × 1350 post.', 'No text smaller than 32px.', 'Check every post at 300px width before it goes out.']],
      ['Feed', ['A new post never has the same background as the last one.', 'Look at the whole profile grid before approving.']],
    ],
  };

  const ideas = [
    { id: 'idea-1', text: 'Reel: the three questions we ask before every campaign', reply: 'Fits well after the tone reel. Suggested for the week after next.' },
    { id: 'idea-2', text: 'Carousel about the most common briefing mistakes' },
  ];
  const events = [
    { id: 'event-1', date: day(4), time: '10:00', title: 'Photo shoot' },
    { id: 'event-2', date: day(10), time: '', title: 'Trade fair' },
  ];
  const updated = new Date().toISOString();

  return { posts, stats, muse, brand, ideas, events, updated };
})();
