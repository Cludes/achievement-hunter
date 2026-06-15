'use strict';

// Currently-obtainable GitHub profile achievements + how to earn each (the hard-won playbook).
const ACHIEVEMENTS = [
  { name: 'Pull Shark', icon: '🦈', tiers: '2 / 16 / 128 / 1024 merged PRs',
    how: 'Get pull requests <b>merged into a repo\'s default branch</b>. Just 2 merges earns the first tier.' },
  { name: 'Quickdraw', icon: '⚡', tiers: 'one-off',
    how: 'Open an issue or pull request and <b>close it within 5 minutes</b>.' },
  { name: 'YOLO', icon: '🎲', tiers: 'one-off',
    how: 'Merge a pull request <b>without any review</b> (merge your own PR).' },
  { name: 'Pair Extraordinaire', icon: '👯', tiers: '1 / 10 / 24 / 48 co-authored merges',
    how: 'Merge a PR whose commit has a <b>Co-authored-by:</b> trailer for a <b>different</b> GitHub user. Both people earn it.' },
  { name: 'Galaxy Brain', icon: '🧠', tiers: '2 / 8 / 16 / 32 accepted answers',
    how: 'Get your answer <b>accepted</b> in a repo Discussion (an answerable category). Big gotcha: <b>self-answered discussions don\'t count and can block it</b> - have a different account ask the question and accept your answer.' },
  { name: 'Starstruck', icon: '⭐', tiers: '16 / 128 / 512 stars',
    how: 'Get <b>16 stars</b> on one of your repositories. Needs real interest - not easily farmed.' },
  { name: 'Public Sponsor', icon: '💖', tiers: 'one-off',
    how: 'Sponsor any maintainer via <b>GitHub Sponsors</b> with your sponsorship set to public.' },
];
const RETIRED = ['Heart On Your Sleeve', 'Open Sourcerer']; // no longer awarded

const $ = id => document.getElementById(id);

async function check(user) {
  const btn = $('form').querySelector('button');
  btn.disabled = true; $('msg').className = 'msg'; $('msg').textContent = 'Checking…';
  try {
    const r = await fetch(`/api/achievements?user=${encodeURIComponent(user)}`);
    const data = await r.json();
    if (data.error) throw new Error(data.error);
    if (!data.found) { $('msg').className = 'msg err'; $('msg').textContent = `No public profile found for @${user}`; $('who').classList.add('hidden'); $('list').innerHTML = ''; return; }
    render(user, data.earned || []);
    $('msg').textContent = '';
  } catch (e) {
    $('msg').className = 'msg err'; $('msg').textContent = 'Could not check that user (' + e.message + ')';
  } finally {
    btn.disabled = false;
  }
}

function isEarned(name, earnedRaw) {
  const n = name.toLowerCase();
  return earnedRaw.some(e => e.toLowerCase().startsWith(n));
}

function render(user, earnedRaw) {
  $('avatar').src = `https://github.com/${user}.png?size=104`;
  $('wholink').textContent = '@' + user;
  $('wholink').href = `https://github.com/${user}?tab=achievements`;
  const got = ACHIEVEMENTS.filter(a => isEarned(a.name, earnedRaw)).length;
  $('score').textContent = `${got} of ${ACHIEVEMENTS.length} obtainable achievements earned`;
  $('who').classList.remove('hidden');

  // earned first, then to-do
  const ordered = [...ACHIEVEMENTS].sort((a, b) => isEarned(b.name, earnedRaw) - isEarned(a.name, earnedRaw));
  let html = ordered.map(a => {
    const earned = isEarned(a.name, earnedRaw);
    return `<div class="ach ${earned ? 'earned' : ''}">
      <div class="badge">${a.icon}</div>
      <div class="body">
        <div class="name">${a.name} <span class="tag ${earned ? 'got' : 'todo'}">${earned ? 'Earned' : 'Not yet'}</span></div>
        ${earned ? '' : `<div class="how">${a.how}</div>`}
        <div class="tiers">Tiers: ${a.tiers}</div>
      </div>
    </div>`;
  }).join('');

  // note any retired achievements the user happens to still display
  const retiredHeld = RETIRED.filter(n => isEarned(n, earnedRaw));
  for (const n of retiredHeld) {
    html += `<div class="ach earned"><div class="badge">🏅</div><div class="body">
      <div class="name">${n} <span class="tag retired">Retired</span></div>
      <div class="how">No longer awarded by GitHub - you earned it while it existed.</div></div></div>`;
  }
  $('list').innerHTML = html;
}

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const u = $('user').value.trim().replace(/^@/, '');
  if (u) { history.replaceState(null, '', '?user=' + encodeURIComponent(u)); check(u); }
});

// deep-link / default
const initial = new URLSearchParams(location.search).get('user');
if (initial) { $('user').value = initial; check(initial); }
