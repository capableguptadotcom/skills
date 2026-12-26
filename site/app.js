const form = document.getElementById('builder');
const command = document.getElementById('command');
const copyButton = document.getElementById('copy');
const copied = document.getElementById('copied');
const base = command.textContent.split(' --copy')[0];
const checked = name => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);

function update() {
  const some = checked('which')[0] === 'some';
  const user = checked('scope')[0] === 'user';
  const agents = checked('agent');
  const skills = checked('skill');
  document.getElementById('choices').hidden = !some;

  const missing = !agents.length ? 'Pick at least one tool.' : some && !skills.length ? 'Pick at least one skill.' : '';
  copyButton.disabled = Boolean(missing);
  command.textContent = missing || [
    base, user && '-g', '--copy', '--agent', ...agents, some && '--skill', ...(some ? skills : []), '-y',
  ].filter(Boolean).join(' ');
  document.getElementById('where').textContent = user ? 'Run this in any folder:' : 'Run this in your project’s root folder:';
  document.getElementById('after').hidden = user;
  copied.textContent = '';
}
form.addEventListener('change', update);
update(); // the browser may restore earlier choices on reload

let timer;
copyButton.addEventListener('click', async () => {
  clearTimeout(timer);
  copied.textContent = '';
  let message = 'Copied';
  try {
    await navigator.clipboard.writeText(command.textContent);
  } catch {
    getSelection().selectAllChildren(command);
    message = 'Could not copy. The command is selected, so press Ctrl+C or ⌘C.';
  }
  requestAnimationFrame(() => { copied.textContent = message; });
  timer = setTimeout(() => { copied.textContent = ''; }, 5000);
});

document.addEventListener('click', event => {
  const button = event.target.closest('.only');
  if (!button) return;
  form.querySelector('input[name="which"][value="some"]').checked = true;
  form.querySelectorAll('input[name="skill"]').forEach(i => { i.checked = i.value === button.dataset.skill; });
  update();
  document.getElementById('install').scrollIntoView();
  copyButton.focus({ preventScroll: true });
});

// A link such as /#diagnose opens that skill.
function openFromHash() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details')) { target.open = true; target.scrollIntoView(); }
}
addEventListener('hashchange', openFromHash);
openFromHash();
