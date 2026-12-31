// The install builder is on the development page only.
const form = document.getElementById('builder');
if (form) {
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
}

// Every copy button names the element it copies and has a status next to it.
for (const button of document.querySelectorAll('[data-copy]')) {
  const source = document.getElementById(button.dataset.copy);
  const status = button.nextElementSibling;
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    status.textContent = '';
    let message = 'Copied';
    try {
      await navigator.clipboard.writeText(source.textContent);
    } catch {
      getSelection().selectAllChildren(source);
      message = 'Could not copy. The text is selected, so press Ctrl+C or ⌘C.';
    }
    requestAnimationFrame(() => { status.textContent = message; });
    timer = setTimeout(() => { status.textContent = ''; }, 5000);
  });
}
