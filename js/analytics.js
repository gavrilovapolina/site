(() => {
  if (!['polinagavrilova.ru', 'www.polinagavrilova.ru'].includes(location.hostname)) return;
  let active = false;
  document.addEventListener('cookie-consent', ({detail}) => {
    if (active || detail !== 'all') return;
    active = true;
    window.ym = function () { (ym.a = ym.a || []).push(arguments); };
    ym.l = Date.now();
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.append(tag);
    ym(99037775, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
    document.addEventListener('case-open', e => ym(99037775, 'reachGoal', 'case_open', {project: e.detail}));
    document.addEventListener('click', e => {
      const link = e.target.closest('a');
      if (!link) return;
      let goal;
      if (link.closest('#case-links')) goal = 'project_link';
      else if (link.closest('#tools')) goal = 'skill_click';
      else if (link.protocol === 'mailto:') goal = 'email_click';
      else if (link.hostname === 't.me') goal = link.pathname === '/gavrilova_pd' ? 'telegram_click' : 'blog_click';
      if (goal) ym(99037775, 'reachGoal', goal);
    });
  });
})();
