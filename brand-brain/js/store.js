// Keeps what the visitor does (approvals, ideas, own events) in this browser only.
// The real app stores the same things in a private database.
const Store = (() => {
  const KEY = 'brand-brain-showcase';
  const start = () => ({ feedback: {}, ideas: SampleData.ideas, events: SampleData.events });
  let state = start();
  try {
    state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch { /* storage blocked: the showcase still works until the page is closed */ }

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* see above */ }
  };
  const newId = () => Date.now().toString(36);

  return {
    feedback: id => state.feedback[id],
    ideas: () => state.ideas,
    events: () => state.events,
    setFeedback(id, entry) {
      if (entry) state.feedback[id] = entry;
      else delete state.feedback[id];
      save();
    },
    add(list, entry) {
      state[list] = [{ id: newId(), ...entry }, ...state[list]];
      save();
    },
    remove(list, id) {
      state[list] = state[list].filter(entry => entry.id !== id);
      save();
    },
    reset() {
      state = start();
      try { localStorage.removeItem(KEY); } catch { /* see above */ }
    },
  };
})();
