// Enhance the readable paper edition in place. No answer or identity leaves the page.
const articles = [...document.querySelectorAll('article')];
const links = [...document.querySelectorAll('nav a')];
const tools = document.querySelector('.tools');
const notice = tools.querySelector('[role=status]');
const keyPage = document.createElement('section');
keyPage.innerHTML = '<h2>Answer key</h2><p>Try reading each story aloud again without the sentence below its answer. What changes?</p>';
const active = () => articles.find(a => location.hash === '#' + a.id) || articles[0];

function button(label, style, action) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = style;
  b.textContent = label;
  b.addEventListener('click', action);
  return b;
}

function show(focus) {
  const a = active();
  const i = articles.indexOf(a);
  for (const [n, article] of articles.entries()) {
    article.hidden = n !== i;
    links[n].removeAttribute('aria-current');
  }
  links[i].setAttribute('aria-current', 'page');
  notice.textContent = '';
  const story = a.querySelector('.story');
  const quiz = a.querySelector('.question');
  const options = quiz.querySelector('ol');
  const key = a.querySelector('.key');
  const actions = a.querySelector('.actions');
  const labels = Array.from(options.children, li => li.dataset.text);
  const correct = Number(key.dataset.answer);

  function read() {
    story.hidden = false;
    a.classList.add('covered');
    quiz.hidden = key.hidden = true;
    const note = document.createElement('span');
    note.textContent = 'One question follows.';
    actions.replaceChildren(button('Hide story & try the question →', 'primary', ask), note);
  }

  function ask() {
    story.hidden = true;
    quiz.hidden = false;
    options.replaceChildren(...labels.map((label, n) => {
      const li = document.createElement('li');
      li.dataset.text = label;
      li.append(button(label, '', () => reveal(n)));
      return li;
    }));
    actions.replaceChildren(button('Read again', 'quiet', () => {
      read();
      a.querySelector('h2').focus();
    }));
    quiz.querySelector('h3').focus();
  }

  function reveal(choice) {
    a.classList.remove('covered');
    for (const [n, li] of [...options.children].entries()) {
      li.textContent = labels[n];
      if (n === choice) li.className = 'chosen';
    }
    key.hidden = story.hidden = false;
    const heading = key.querySelector('h3');
    heading.textContent = (choice === correct ? 'Yes. ' : 'Look again. ') + heading.dataset.explanation;
    const next = articles[(i + 1) % articles.length];
    actions.replaceChildren(
      button('Find the line ↑', 'quiet', () => story.querySelector('mark').focus()),
      button(i === articles.length - 1 ? 'Return to the first story' : 'Next story →', 'primary',
        () => { location.hash = next.id; })
    );
    heading.focus();
  }
  read();
  if (focus) a.querySelector('h2').focus();
}

for (const a of articles) {
  for (const li of a.querySelectorAll('li')) li.dataset.text = li.textContent;
  const heading = a.querySelector('.key h3');
  heading.dataset.explanation = heading.textContent.split(' ').pop().trim();
  const hardCopy = a.querySelector('.question').cloneNode(true);
  hardCopy.classList.add('paper-question');
  a.append(hardCopy);
  const actions = document.createElement('div');
  actions.className = 'actions';
  a.append(actions);
  const line = a.querySelector('mark');
  line.tabIndex = -1;
  const copy = a.querySelector('.key').cloneNode(true);
  const quote = document.createElement('p');
  quote.textContent = 'Line to omit — “' + line.textContent + '”';
  copy.append(quote);
  keyPage.append(copy);
}
keyPage.className = 'paper-key';
document.querySelector('main').append(keyPage);
document.querySelector('.intro').hidden = true;
tools.hidden = false;
document.querySelector('#copy').onclick = async () => {
  const url = new URL('#' + active().id, location.href).href;
  try {
    await navigator.clipboard.writeText(url);
    notice.textContent = 'Link copied. The answer stays hidden.';
  } catch {
    notice.textContent = url;
  }
};
document.querySelector('#print').onclick = () => window.print();
window.addEventListener('hashchange', () => show(true));
show(false);
