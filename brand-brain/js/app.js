(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const main = $('#main');
  const dialog = $('#post');

  // View state. Everything the visitor saves lives in Store.
  const ui = { tab: 'today', view: 'month', channel: 'All', feed: 'Instagram', wholePlan: false, source: 'Instagram', rank: 'views', day: '', month: '', openId: null, queue: null };

  /* ---------- Helpers ---------- */

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => inDays(0);
  const toDate = day => new Date(day + 'T00:00');
  const format = (day, options) => toDate(day).toLocaleDateString('en-GB', options);
  const longDay = day => day === today() ? 'Today' : day === inDays(1) ? 'Tomorrow' : format(day, { weekday: 'long', day: 'numeric', month: 'long' });
  const shortDay = day => format(day, { day: 'numeric', month: 'short' });
  const number = n => Number(n).toLocaleString('en-GB', { maximumFractionDigits: 1 });
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const sum = (list, key) => list.reduce((total, x) => total + x[key], 0);
  const pressed = condition => `aria-pressed="${condition}"`;

  const posts = [...SampleData.posts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const findPost = id => posts.find(p => p.id === id);
  const LABELS = { planned: 'Planned', review: 'Needs approval', approved: 'Approved', change: 'Change requested', posted: 'Posted' };
  const statusOf = post => Store.feedback(post.id)?.status || post.status;
  const isPosted = post => statusOf(post) === 'posted';
  const waiting = () => posts.filter(p => statusOf(p) === 'review' && p.date >= today() && p.date <= inDays(7));

  function toast(text) {
    const box = $('#toast');
    box.textContent = text;
    if (box.matches(':popover-open')) box.hidePopover();
    box.showPopover();
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => box.matches(':popover-open') && box.hidePopover(), 2600);
  }
  async function copy(text, message) {
    try { await navigator.clipboard.writeText(text); toast(message); } catch { toast('Copying is blocked here. Please select the text by hand.'); }
  }

  /* ---------- Building blocks ---------- */

  const mark = channel => `<i class="mark ${channel === 'LinkedIn' ? 'linkedin' : channel === 'own' ? 'own' : ''}"></i>`;
  const badge = status => `<span class="status ${status}">${LABELS[status]}</span>`;

  function slide(post, index = 0) {
    const s = post.slides[index];
    const total = post.slides.length;
    const dark = s.color === 'black';
    const last = index === total - 1;
    const position = total > 1 ? `<span class="pill">${index + 1}/${total}${index === 0 ? ' Swipe →' : last ? '' : ' →'}</span>` : '';
    return `<span class="slide ${s.color}"><span class="headline">${esc(s.headline).replace(/\*(.+?)\*/g, '<em>$1</em>')}</span>${s.copy ? `<span class="copy">${esc(s.copy)}</span>` : ''}${s.pix ? `<img class="pix" src="brand/pix-${s.pix}.svg" alt="">` : ''}<span class="sign">${index === 0 ? `<img src="brand/vz-logo-${dark ? 'weiss' : 'schwarz'}.svg" alt="">` : ''}${position}</span></span>`;
  }

  function postRow(post, withDay) {
    const status = statusOf(post);
    return `<button class="item" data-open="${post.id}"><span class="thumb">${slide(post)}</span><span><b>${esc(post.title)}</b><span class="meta">${withDay ? longDay(post.date) + ', ' : ''}${post.time} · ${mark(post.channel)} ${post.channel}</span></span>${status === 'review' ? '' : badge(status)}</button>`;
  }
  const eventRow = event => `<div class="note"><span>${mark('own')} <b>${esc(event.time || 'All day')}</b> ${esc(event.title)}</span><button data-remove="events" data-id="${esc(event.id)}">Delete</button></div>`;
  const fold = (title, content) => `<details><summary>${title}</summary><div>${content}</div></details>`;

  /* ---------- Sections ---------- */

  const sections = {
    today() {
      const open = waiting();
      const [next, ...later] = posts.filter(p => p.date >= today() && !isPosted(p));
      return `<div class="wrap narrow">
        ${open.length ? `<button class="approve" data-queue><span><b>Approve ${count(open.length, 'post')}</b>Up to ${format(open.at(-1).date, { day: 'numeric', month: 'long' })}, one after the other</span><span>→</span></button>` : ''}
        <section><h1>Up <em>next</em></h1>
          ${next ? `<div class="hero"><button class="cover" data-open="${next.id}" aria-label="Open post">${slide(next)}</button>
            <div class="stack"><p class="strong">${longDay(next.date)} at ${next.time}</p><h2>${esc(next.title)}</h2><p class="soft">${mark(next.channel)} ${next.channel}</p>
            <div class="row"><button class="btn" data-open="${next.id}">View</button><button class="btn ghost" data-status="posted" data-id="${next.id}">Mark as posted</button></div></div></div>`
          : '<p>Nothing else is planned.</p>'}
        </section>
        ${later.length ? `<section><h2>After that</h2>${later.slice(0, 3).map(p => postRow(p, true)).join('')}</section>` : ''}
      </div>`;
    },

    calendar() {
      const views = [['month', 'Month'], ['list', 'List'], ['feed', 'Feed']];
      const channels = ui.view === 'feed' ? ['Instagram', 'LinkedIn'] : ['All', 'Instagram', 'LinkedIn'];
      const active = ui.view === 'feed' ? ui.feed : ui.channel;
      const body = { month: monthView, list: listView, feed: feedView }[ui.view]();
      return `<div class="wrap"><section>
          <div class="head"><h1>Calendar</h1><div class="switch" role="group" aria-label="View">${views.map(([key, label]) => `<button data-view="${key}" ${pressed(ui.view === key)}>${label}</button>`).join('')}</div></div>
          <div class="chips" role="group" aria-label="Channel">${channels.map(c => `<button data-channel="${c}" ${pressed(active === c)}>${c === 'All' ? '' : mark(c)}${c}</button>`).join('')}</div>
        </section>${body}</div>`;
    },

    stats() {
      const sources = ['Instagram', 'Facebook', 'Muse'];
      const head = `<div class="head"><h1>Performance</h1><div class="switch" role="group" aria-label="Source">${sources.map(s => `<button data-source="${s}" ${pressed(ui.source === s)}>${s}</button>`).join('')}</div></div>`;
      return `<div class="wrap narrow">${ui.source === 'Muse' ? museView(head) : numbersView(head)}</div>`;
    },

    ideas() {
      return `<div class="wrap narrow"><section><h1>Your <em>ideas</em></h1>
        <form id="idea-form" class="stack" style="margin-top:18px"><label for="idea" class="small">What comes to mind?</label><textarea id="idea" placeholder="For example: a reel about how …"></textarea><button class="btn">Save idea</button></form>
        <div style="margin-top:20px">${Store.ideas().map(i => `<div class="note"><span>${esc(i.text)}${i.reply ? `\n<span class="soft small">${esc(i.reply)}</span>` : ''}</span><button data-remove="ideas" data-id="${esc(i.id)}">Delete</button></div>`).join('') || '<p class="soft">No ideas saved yet.</p>'}</div>
      </section></div>`;
    },

    brand() {
      const { colors, rules, summary } = SampleData.brand;
      const swatches = list => `<div class="swatches">${list.map(([name, hex]) => `<button data-hex="${hex}"><i style="background:${hex}"></i><b>${name}</b><br><span class="soft">${hex}</span></button>`).join('')}</div>`;
      const poses = ['idle', 'curious', 'excited', 'guiding', 'playful', 'speaking', 'thinking'];
      return `<div class="wrap narrow"><section><h1>Your <em>brand</em></h1><p style="margin-top:12px">${summary}</p>${swatches(colors.slice(0, 4))}
          <p class="soft small" style="margin-top:10px">Click a colour to copy its value.</p>
          <div class="logos"><div style="background:#fff"><img src="brand/vz-logo-schwarz.svg" alt="Logo in black"></div><div style="background:#f4b7d2"><img src="brand/vz-logo-schwarz.svg" alt="Logo in black on pink"></div><div style="background:#171717"><img src="brand/vz-logo-rosa.svg" alt="Logo in pink on black"></div></div></section>
        <section>${fold('More colours', swatches(colors.slice(4)))}
          ${fold('Type', '<p style="font:500 40px/1.1 var(--serif)">Cormorant <em>Garamond</em></p><p class="soft">Headlines, with the key word in italics</p><p style="font-size:28px;font-weight:600;margin-top:10px">Manrope</p><p class="soft">Everything else</p>')}
          ${fold('PIX, the mascot', `<div class="mascots">${poses.map(p => `<figure><img src="brand/pix-${p}.svg" alt="PIX ${p}">${p}</figure>`).join('')}</div>`)}
          ${rules.map(([title, list]) => fold(title, `<ul>${list.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`)).join('')}</section></div>`;
    },
  };

  /* ---------- Calendar views ---------- */

  const inChannel = post => ui.channel === 'All' || post.channel === ui.channel;
  const eventsOn = day => ui.channel === 'All' ? Store.events().filter(e => e.date === day).sort((a, b) => a.time.localeCompare(b.time)) : [];

  function monthView() {
    ui.day ||= today();
    ui.month ||= ui.day.slice(0, 7);
    const current = ui.month === today().slice(0, 7);
    const [year, month] = ui.month.split('-').map(Number);
    let days;
    if (current) {
      // The current month starts with this week and runs on for five weeks.
      const monday = toDate(today());
      monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
      days = Array.from({ length: 35 }, (_, i) => iso(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
    } else {
      const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
      const length = new Date(year, month, 0).getDate();
      days = [...Array(blanks).fill(''), ...Array.from({ length }, (_, i) => iso(new Date(year, month - 1, i + 1)))];
    }
    const cell = day => {
      const p = posts.filter(x => x.date === day && inChannel(x));
      const e = eventsOn(day);
      const label = `${format(day, { day: 'numeric', month: 'long' })}, ${count(p.length, 'post')}${e.length ? ', ' + count(e.length, 'event') : ''}`;
      return `<button class="day${day < today() ? ' past' : ''}${day === today() ? ' today' : ''}" data-day="${day}" ${pressed(day === ui.day)} aria-label="${label}"><span>${day.endsWith('-01') ? shortDay(day) : +day.slice(8)}</span><span class="marks">${p.map(x => `<span>${mark(x.channel)}<span class="label">${x.time}</span></span>`).join('')}${e.map(x => `<span>${mark('own')}<span class="label">${esc(x.title)}</span></span>`).join('')}</span></button>`;
    };
    const p = posts.filter(x => x.date === ui.day && inChannel(x));
    const e = eventsOn(ui.day);
    return `<div class="calendar"><div>
        <div class="month-head"><button data-month="-1" aria-label="Previous month">←</button><h2>${current ? 'Coming weeks' : format(ui.month + '-01', { month: 'long', year: 'numeric' })}</h2><button data-month="1" aria-label="Next month">→</button></div>
        <div class="month">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span>${d}</span>`).join('')}${days.map(d => d ? cell(d) : '<i></i>').join('')}</div></div>
      <div id="day"><section style="padding-top:26px"><h2>${longDay(ui.day)}</h2>${e.map(eventRow).join('')}${p.map(x => postRow(x)).join('')}${p.length || e.length ? '' : '<p class="soft">Nothing planned.</p>'}
        <details><summary>Add your own event</summary><form id="event-form" class="stack"><div class="event-fields"><label class="small">Time<input type="time" id="event-time"></label><label class="small">What<input id="event-title" maxlength="120" autocomplete="off" placeholder="For example: photo shoot"></label></div><button class="btn">Add</button></form></details></section></div></div>`;
  }

  function listView() {
    let last = '';
    return posts.filter(p => p.date >= today() && inChannel(p)).map(p => {
      const heading = p.date === last ? '' : `<p class="strong" style="margin-top:22px">${longDay(p.date)}</p>`;
      last = p.date;
      return heading + postRow(p);
    }).join('');
  }

  function feedView() {
    if (ui.feed === 'LinkedIn') {
      return `<div class="linkedin-feed">${posts.filter(p => p.channel === 'LinkedIn').map(p => `<button data-open="${p.id}"><span class="text"><span class="small soft">${longDay(p.date)}, ${p.time}</span><b>${esc(p.title)}</b>${p.caption ? `<p class="small">${esc(p.caption)}</p>` : '<span class="soft small">Text to follow.</span>'}</span>${slide(p)}</button>`).join('')}</div>`;
    }
    const tiles = posts.filter(p => p.channel === 'Instagram' && (isPosted(p) || p.date >= today() && (ui.wholePlan || p.date <= inDays(7)))).reverse();
    return `<p class="soft">This is how the profile will look. A date means: still planned.</p>
      <div class="feed">${tiles.map(p => `<button class="tile" data-open="${p.id}" aria-label="${esc(p.title)}">${slide(p)}${isPosted(p) ? '' : `<span class="date">${shortDay(p.date)}</span>`}</button>`).join('')}</div>
      <p style="text-align:center;padding-top:18px"><button class="btn ghost" data-whole-plan>${ui.wholePlan ? 'Only the next 7 days' : 'Show the whole plan'}</button></p>`;
  }

  /* ---------- Stats views ---------- */

  function numbersView(head) {
    const { posts: results, followers, daily } = SampleData.stats[ui.source];
    const views = sum(results, 'views');
    const actions = sum(results, 'actions');
    const peak = Math.max(...daily.map(d => d.views));
    const formats = [...new Set(results.map(r => r.format))].map(name => {
      const group = results.filter(r => r.format === name);
      return { name, posts: group.length, average: sum(group, 'views') / group.length };
    }).sort((a, b) => b.average - a.average);
    const ranks = { views: 'Views', reach: 'Reach', actions: 'Interactions' };
    const ranked = [...results].sort((a, b) => b[ui.rank] - a[ui.rank]);
    const line = r => `<div class="ranked"><span class="title"><b>${esc(r.title)}</b><b>${number(r[ui.rank])}</b></span><i style="width:${r[ui.rank] / ranked[0][ui.rank] * 100}%"></i><span class="soft small">${r.format}, ${format(r.date, { day: 'numeric', month: 'long' })}</span></div>`;
    return `<section>${head}<p class="soft">Last 30 days, invented numbers</p>
        <div class="figures"><div><b>${number(views)}</b>Views</div><div><b>${number(actions)}</b>Interactions</div><div><b>${number(actions / views * 100)}%</b>Interaction rate</div><div><b>${results.length}</b>Posts</div><div><b>${number(followers)}</b>Followers</div></div>
        <p class="soft small">The rate shows how many interactions there are per 100 views.</p></section>
      <section><h2>Views per day</h2><div class="daily" role="img" aria-label="Views per day, highest value ${number(peak)}">${daily.map(d => `<i style="height:${d.views / peak * 100}%" title="${shortDay(d.date)}: ${number(d.views)}"></i>`).join('')}</div>
        <div class="head small soft" style="margin-top:6px"><span>${shortDay(daily[0].date)}</span><span>Best day: ${number(peak)}</span><span>${shortDay(daily.at(-1).date)}</span></div></section>
      <section><h2>What works best?</h2><p class="soft small">Average views per post</p>${formats.map(f => `<div class="format"><span>${f.name}<br><span class="soft small">${count(f.posts, 'post')}</span></span><i style="width:${f.average / formats[0].average * 100}%"></i><b>${number(Math.round(f.average))}</b></div>`).join('')}</section>
      <section><h2>Strongest posts</h2><div class="chips" role="group" aria-label="Sort by">${Object.entries(ranks).map(([key, label]) => `<button data-rank="${key}" ${pressed(ui.rank === key)}>${label}</button>`).join('')}</div>
        ${ranked.slice(0, 3).map(line).join('')}${ranked.length > 3 ? fold('All posts', ranked.slice(3).map(line).join('')) : ''}
        <p style="margin-top:18px"><button class="btn ghost" data-reload>Reload</button></p></section>`;
  }

  function museView(head) {
    const { date, figures, goal, advice } = SampleData.muse;
    return `<section>${head}<p class="soft">Sample report, as Muse would file it in Google Drive on ${format(date, { day: 'numeric', month: 'long' })}</p>
        <div class="figures">${figures.map(([value, label]) => `<div><b>${value}</b>${label}</div>`).join('')}</div>
        <p style="margin-top:14px"><b>Goal:</b> ${esc(goal)}</p></section>
      <section><h2>What Muse suggests</h2><ul>${advice.map(a => `<li>${esc(a)}</li>`).join('')}</ul></section>`;
  }

  /* ---------- Post window ---------- */

  const slideIndex = strip => Math.round(strip.scrollLeft / (strip.clientWidth || 1));

  function actions(post) {
    const status = statusOf(post);
    const button = (to, label, style) => `<button class="btn ${style}" data-status="${to}" data-id="${post.id}">${label}</button>`;
    const note = Store.feedback(post.id)?.note || '';
    if (status === 'posted') return badge(status) + (post.status === 'posted' ? '' : button('', 'Not posted yet', 'ghost'));
    const approve = !post.caption ? '' : status === 'approved' ? button('review', 'Withdraw approval', 'done') : button('approved', 'Approve', '');
    return `${badge(status)}<div class="row">${approve}${button('posted', 'Mark as posted', 'ghost')}</div>
      <details${note ? ' open' : ''}><summary>Request a change</summary><form id="change-form" class="stack"><label for="change">What should be different?</label><textarea id="change">${esc(note)}</textarea><button class="btn ghost">Save request</button></form></details>`;
  }

  function showPost() {
    const post = findPost(ui.openId);
    const place = ui.queue ? ui.queue.indexOf(post.id) : -1;
    dialog.innerHTML = `<div class="dialog-head"><span class="strong small">${longDay(post.date)}, ${post.time} · ${post.channel}</span><span class="row" style="align-items:center">${place >= 0 ? `<b class="small">${place + 1} of ${ui.queue.length}</b><button data-skip>Skip</button>` : ''}<button data-close>Close</button></span></div>
      <div class="dialog-body"><div><div class="slides" tabindex="0" aria-label="Slides">${post.slides.map((_, i) => slide(post, i)).join('')}</div>
        ${post.slides.length > 1 ? `<div class="slide-nav"><button data-slide="-1" aria-label="Back">←</button><span id="position" class="small"></span><button data-slide="1" aria-label="Next">→</button></div>` : ''}</div>
      <div class="stack"><h2>${esc(post.title)}</h2>${actions(post)}${post.caption ? `<div class="row full" style="justify-content:space-between;align-items:center"><h3>Caption</h3><button class="btn" data-copy-caption>Copy</button></div><div class="caption">${esc(post.caption)}</div>` : '<p class="soft">The caption has not been written yet.</p>'}</div></div>`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const strip = $('.slides', dialog);
    const label = $('#position', dialog);
    if (label) {
      const update = () => { label.textContent = `${slideIndex(strip) + 1} of ${post.slides.length}`; };
      strip.addEventListener('scroll', update, { passive: true });
      update();
    }
  }

  function moveSlide(step) {
    const strip = $('.slides', dialog);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.scrollTo({ left: (slideIndex(strip) + step) * strip.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  }

  function nextInQueue() {
    const next = ui.queue[ui.queue.indexOf(ui.openId) + 1];
    if (next) location.hash = 'post-' + next;
    else { close(); toast('All reviewed'); }
  }
  const close = () => { location.hash = ui.tab; };

  function setStatus(id, status, note = '') {
    const post = findPost(id);
    Store.setFeedback(id, status && status !== post.status ? { status, note } : null);
    draw();
    toast({ posted: 'Marked as posted', approved: 'Approved', change: 'Request saved' }[status] || 'Undone');
    const decided = status === 'approved' || status === 'posted' || status === 'change';
    if (ui.openId === id) decided && ui.queue?.includes(id) ? nextInQueue() : showPost();
  }

  /* ---------- Drawing and navigation ---------- */

  function draw() {
    const open = [...main.querySelectorAll('details[open] > summary')].map(s => s.textContent);
    main.innerHTML = sections[ui.tab]() + `<div class="wrap ${ui.tab === 'calendar' ? '' : 'narrow'} foot soft small">Your changes stay in this browser. <button data-reset>Reset the showcase</button></div>`;
    main.querySelectorAll('summary').forEach(s => { if (open.includes(s.textContent)) s.parentNode.open = true; });
    document.querySelectorAll('nav a').forEach(a => a.hash === '#' + ui.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  }

  function route() {
    const hash = location.hash.slice(1);
    if (hash.startsWith('post-') && findPost(hash.slice(5))) {
      ui.openId = hash.slice(5);
      if (!main.childElementCount) draw();
      showPost();
      return;
    }
    ui.openId = ui.queue = null;
    if (dialog.open) dialog.close();
    const tab = Object.hasOwn(sections, hash) ? hash : 'today';
    const changed = tab !== ui.tab || !main.childElementCount;
    ui.tab = tab;
    if (changed) { draw(); scrollTo(0, 0); }
  }

  // Redraws and puts the keyboard focus back on the control that was used.
  function update(changes, focus) {
    Object.assign(ui, changes);
    draw();
    if (focus) $(focus, main)?.focus({ preventScroll: true });
  }

  const onClick = {
    open: value => { location.hash = 'post-' + value; },
    close,
    queue: () => { ui.queue = waiting().map(p => p.id); location.hash = 'post-' + ui.queue[0]; },
    skip: nextInQueue,
    status: (value, button) => setStatus(button.dataset.id, value),
    view: value => update({ view: value }, `[data-view="${value}"]`),
    channel: value => update(ui.view === 'feed' ? { feed: value } : { channel: value }, `[data-channel="${value}"]`),
    wholePlan: () => update({ wholePlan: !ui.wholePlan }, '[data-whole-plan]'),
    source: value => update({ source: value }, `[data-source="${value}"]`),
    rank: value => update({ rank: value }, `[data-rank="${value}"]`),
    day: value => {
      update({ day: value }, `[data-day="${value}"]`);
      if (innerWidth < 900) $('#day').scrollIntoView({ block: 'nearest' });
    },
    month: value => {
      const [year, month] = ui.month.split('-').map(Number);
      const target = iso(new Date(year, month - 1 + Number(value), 1)).slice(0, 7);
      update({ month: target, day: target === today().slice(0, 7) ? today() : target + '-01' }, `[data-month="${value}"]`);
    },
    slide: value => moveSlide(Number(value)),
    copyCaption: () => copy(findPost(ui.openId).caption, 'Caption copied'),
    hex: value => copy(value, value + ' copied'),
    remove: (value, button) => { Store.remove(value, button.dataset.id); draw(); toast('Deleted'); },
    reload: () => toast('The real app fetches these numbers from Metricool'),
    reset: () => { Store.reset(); draw(); toast('Showcase reset'); },
  };

  document.addEventListener('click', event => {
    if (event.target === dialog) return close();
    const button = event.target.closest('button');
    const action = button && Object.keys(onClick).find(key => key in button.dataset);
    if (action) onClick[action](button.dataset[action], button);
  });
  document.addEventListener('submit', event => {
    event.preventDefault();
    const text = id => $('#' + id).value.trim();
    if (event.target.id === 'idea-form' && text('idea')) { Store.add('ideas', { text: text('idea') }); draw(); toast('Idea saved'); }
    if (event.target.id === 'event-form' && text('event-title')) { Store.add('events', { date: ui.day, time: text('event-time'), title: text('event-title') }); draw(); toast('Event added'); }
    if (event.target.id === 'change-form' && text('change')) setStatus(ui.openId, 'change', text('change'));
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => {
    if (event.target.matches('textarea, input')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); moveSlide(event.key === 'ArrowRight' ? 1 : -1); }
  });
  addEventListener('hashchange', route);
  route();
})();
