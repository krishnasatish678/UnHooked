class PauseLog {
  constructor(storage = localStorage) { this.storage = storage; this.key = 'unhooked-pause-log'; }
  all() { try { return JSON.parse(this.storage.getItem(this.key) || '[]'); } catch { return []; } }
  add(entry) { const items = [entry, ...this.all()].slice(0, 5); this.storage.setItem(this.key, JSON.stringify(items)); return items; }
}
class CoachApi {
  async generate(checkIn) { const response = await fetch('/api/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(checkIn) }); const body = await response.json(); if (!response.ok) throw new Error(body.error || 'Could not reach your coach.'); return body.coaching; }
}
class CoachView {
  constructor() { this.card = document.querySelector('#coach-card'); this.empty = document.querySelector('#empty-state'); this.error = document.querySelector('#error'); this.history = document.querySelector('#history'); this.historyList = document.querySelector('#history-list'); }
  showCoach(coach) { this.empty.hidden = true; this.error.hidden = true; this.card.hidden = false; this.card.innerHTML = `<p class="eyebrow">YOUR ADAPTIVE NUDGE</p><h2>${this.escape(coach.opening)}</h2><p class="insight">${this.escape(coach.insight)}</p><div class="intervention"><div><span>${coach.intervention.minutes} MIN</span><h3>${this.escape(coach.intervention.title)}</h3></div><ol>${coach.intervention.steps.map(step => `<li>${this.escape(step)}</li>`).join('')}</ol></div><p class="fallback"><b>If that feels too hard:</b> ${this.escape(coach.fallback)}</p><div class="question">${this.escape(coach.checkInQuestion)}</div>`; }
  showError(message) { this.error.textContent = message; this.error.hidden = false; }
  renderHistory(items) { this.history.hidden = !items.length; this.historyList.innerHTML = items.map(item => `<article><b>${this.escape(item.habit)}</b><span>${this.escape(item.title)}</span><small>${new Date(item.at).toLocaleDateString()}</small></article>`).join(''); }
  escape(value) { const node = document.createElement('span'); node.textContent = value; return node.innerHTML; }
}
const form = document.querySelector('#check-in'); const button = form.querySelector('button'); const log = new PauseLog(); const view = new CoachView(); const api = new CoachApi(); view.renderHistory(log.all());
form.addEventListener('submit', async event => { event.preventDefault(); if (!form.reportValidity()) return; const data = Object.fromEntries(new FormData(form)); data.recentWins = log.all().map(item => `${item.habit}: ${item.title}`); button.disabled = true; button.querySelector('span').textContent = 'Your coach is thinking'; try { const coach = await api.generate(data); view.showCoach(coach); view.renderHistory(log.add({ habit: data.habit, title: coach.intervention.title, at: Date.now() })); } catch (error) { view.showError(error.message); } finally { button.disabled = false; button.querySelector('span').textContent = 'Generate my next step'; } });
