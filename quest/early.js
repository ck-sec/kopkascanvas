/* Somebody may be faster than the game. This small file remembers what they pressed, and page.js does it as soon as everything has loaded. */
{
  const early = window.early = { go: '', on: true };
  const wait = go => { early.go = go; for (const b of document.querySelectorAll('#title [data-go]')) b.classList.toggle('wait', b.dataset.go === go); };
  addEventListener('click', e => { if (!early.on) return; const b = e.target.closest('#title [data-go]'); if (b || e.target.closest('#ka')) wait(b ? b.dataset.go : 'start'); });
  addEventListener('keydown', e => { if (early.on && ['Space', 'Enter', 'NumpadEnter'].includes(e.code)) wait('start'); });
  /* the browser reads the styles now, so it knows about the fade from the website before it shows the first picture */
  early.h = document.body.offsetHeight;
}
