(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const header = $('#header');
  const track = $('#hero-track');
  const hero = $('.hero');
  const [, front, turn] = $$('.frames img');

  /* ---------- Баннер: кадры, шапка ---------- */
  let pending = false;

  function easeBetween(value, start, end) {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }

  function setFrame(img, p) {
    img.style.setProperty('--p', p.toFixed(3));
    img.style.opacity = p > 0 ? 1 : 0;
  }

  function updateFrames() {
    pending = false;
    // отрицательный отступ «Обо мне» — участок, где шторка накрывает баннер; кадры заканчиваются до него
    const total = track.offsetHeight - hero.offsetHeight + (parseFloat(getComputedStyle($('#about')).marginTop) || 0);
    const box = track.getBoundingClientRect();
    // без закрепления (reduced motion) шапка светлеет, когда баннер ушёл наполовину
    const raw = total > 0 ? -box.top / total : -box.top / (box.height / 2);
    const progress = Math.max(0, Math.min(1, raw));
    setFrame(front, front.naturalWidth && !motion.matches ? easeBetween(progress, 0.06, 0.42) : 0);
    setFrame(turn, turn.naturalWidth && !motion.matches ? easeBetween(progress, 0.52, 0.9) : 0);
    hero.style.setProperty('--tilt', motion.matches ? 0 : progress.toFixed(3));
  }

  function scheduleUpdate() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateFrames);
    }
  }

  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate);
  motion.addEventListener('change', scheduleUpdate);
  front.addEventListener('load', scheduleUpdate);
  turn.addEventListener('load', scheduleUpdate);

  /* ---------- Имя на всю ширину: целый размер шрифта, края по тексту ---------- */
  const NAME = 'ПОЛИНА ГАВРИЛОВА';
  const ctx = document.createElement('canvas').getContext('2d');
  const nameSpan = $('.hero h1 span');

  // боковые поля первой и последней букв при размере 100px
  function bearings(first, last) {
    ctx.font = '700 100px Inter';
    ctx.letterSpacing = '0px';
    const a = ctx.measureText(first);
    const z = ctx.measureText(last);
    return { lb: -a.actualBoundingBoxLeft, rb: z.width - z.actualBoundingBoxRight };
  }

  function fitName() {
    const gutter = parseInt(getComputedStyle(root).getPropertyValue('--gutter'), 10);
    const width = hero.clientWidth - gutter * 2;
    const { lb, rb } = bearings(NAME[0], NAME[NAME.length - 1]);
    let size = 96;
    for (let i = 0; i < 3; i++) {
      hero.style.setProperty('--name-fs', size + 'px');
      hero.style.setProperty('--name-shift', '0px');
      const box = nameSpan.getBoundingClientRect().width;
      // видимая ширина = ширина блока − поля букв + хвост отрицательного трекинга (.04em)
      const ink = box - ((lb + rb) * size) / 100 + 0.04 * size;
      size = Math.floor((size * width) / ink);
    }
    hero.style.setProperty('--name-fs', size + 'px');
    hero.style.setProperty('--name-shift', -Math.round((lb * size) / 100) + 'px');
  }
  addEventListener('resize', fitName);
  fitName();
  document.fonts.load('700 100px Inter', NAME).then(() => { fitName(); scheduleUpdate(); });

  /* ---------- Контакты: ник на всю ширину, блик линз, выезд снизу ---------- */
  const contacts = $('#contacts-block');
  const curtain = $('#curtain');
  const tgBig = $('#tg-big');
  const tgWord = $('.wi', tgBig);
  const HANDLE = tgWord.textContent.trim().toUpperCase();
  let pointer = 0;
  // контакты лежат под шторкой: появление текста запускаем по подъёму шторки, а не по видимости
  const contactReveal = [tgBig, ...$$('[data-rise]', contacts)];

  function fitHandle() {
    const gutter = parseInt(getComputedStyle(root).getPropertyValue('--gutter'), 10);
    const width = contacts.clientWidth - gutter * 2;
    const { lb, rb } = bearings(HANDLE[0], HANDLE[HANDLE.length - 1]);
    let size = 96;
    for (let i = 0; i < 3; i++) {
      tgBig.style.setProperty('--tg-fs', size + 'px');
      tgBig.style.setProperty('--tg-shift', '0px');
      const box = tgWord.getBoundingClientRect().width;
      const ink = box - ((lb + rb) * size) / 100 + 0.04 * size;
      size = Math.floor((size * width) / ink);
    }
    tgBig.style.setProperty('--tg-fs', size + 'px');
    tgBig.style.setProperty('--tg-shift', -Math.round((lb * size) / 100) + 'px');
  }

  function updateContactsTilt() {
    // t: 0 — шторка у низа экрана, 1 — конец страницы. Первая треть — подъём шторки, ещё две — «стоим» на контактах
    const cb = curtain.getBoundingClientRect().bottom;
    const gap = curtain.nextElementSibling.offsetHeight;
    const t = gap > 0 ? Math.max(0, Math.min(1, (innerHeight - cb) / gap)) : 1;
    const seen = Math.max(0, Math.min(1, 1 - cb / innerHeight));
    contacts.style.setProperty('--c-tilt', (t * 3 + pointer).toFixed(3));
    contacts.dataset.step = t < 0.34 ? 0 : t < 0.67 ? 1 : 2;    if (seen > 0.45) contactReveal.forEach(el => el.classList.add('in'));
  }
  addEventListener('scroll', updateContactsTilt, { passive: true });
  addEventListener('resize', () => { fitHandle(); updateContactsTilt(); });
  contacts.addEventListener('pointermove', e => {
    const r = contacts.getBoundingClientRect();
    pointer = (e.clientY - r.top) / r.height;
    updateContactsTilt();
  });
  fitHandle();
  updateContactsTilt();
  document.fonts.load('700 100px Inter', HANDLE).then(() => { fitHandle(); updateContactsTilt(); });

  if (motion.matches) contactReveal.forEach(el => el.classList.add('in'));

  /* ---------- Цветные следы в контактах ---------- */
  // три набора пучков тонких нитей; цвета только из палитры сайта
  // тонкие цветные линии: в подвале, в наградах и на карточках проектов
  function drawTrails(el) {
    const O = 'var(--orange)', P = 'var(--pink)', C = 'var(--crimson)';
    // [сторона, y%, высота px, ширина %, цвета, смещение при скролле]
    const SETS = [
      [['l', 34, 120, 62, O, P, 120], ['r', 52, 150, 64, O, O, -140], ['l', 70, 70, 56, P, O, 90], ['r', 22, 60, 50, O, P, -80]],
      [['r', 28, 110, 64, P, O, -130], ['l', 46, 150, 66, O, P, 140], ['r', 66, 80, 48, P, C, -90], ['l', 18, 60, 40, O, O, 100]],
      [['l', 24, 90, 62, O, P, 110], ['r', 42, 130, 64, P, O, -120], ['l', 60, 150, 68, O, O, 130], ['r', 78, 70, 44, P, P, -100]]
    ];
      // в наградах и контактах наборы постоянные, на обложках проектов — случайные
      const random = el.dataset.s === 'random';
      const s = random ? Math.floor(Math.random() * 1000) : Number(el.dataset.s);
      const between = (from, to) => Math.round(from + Math.random() * (to - from));
      const pick = () => [O, P, C][between(0, 2)];
      const set = random
        ? Array.from({ length: Number(el.dataset.n) }, (_, n) => [Math.random() < .5 ? 'l' : 'r', Math.round(8 + (n + Math.random() * .6) * 76 / Number(el.dataset.n)), between(40, 150), between(55, 100), pick(), pick(), 0])
        : SETS[s];
      let seed = 11 + s * 29;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      set.forEach(([side, y, h, w, c1, c2, k], bi) => {
        const b = document.createElement('div');
        b.className = 'bundle';
        b.style.cssText = `--y:${y}%;--h:${h}px;--w:${w}%;--x:${side === 'l' ? 0 : 100 - w}%;--k:${k};--dl:-${bi * 3}s;--c1:${c1};--c2:${c2};--flip:${side === 'l' ? 1 : -1}`;
        const inner = document.createElement('div');
        inner.className = 'bundle-in';
        for (let n = 0; n < 11; n++) {
          const i = document.createElement('i');
          const len = 60 + Math.round(rnd() * 40);
          i.style.cssText = `--t:${Math.round(rnd() * 96)}%;--l:${Math.round(rnd() * (100 - len) * 0.3)}%;--len:${len}%;--th:${rnd() < .25 ? 3 : rnd() < .6 ? 2 : 1}px;--o:${(0.45 + rnd() * 0.5).toFixed(2)}`;
          inner.appendChild(i);
        }
        b.appendChild(inner);
        el.appendChild(b);
      });
  }
  $$('.trails').forEach(drawTrails);

  // в подвале ниточки не заходят на крупную надпись
  (function keepWordsClean() {
    const section = $('#contacts-block'), words = $('#tg-big');
    function measure() {
      section.style.setProperty('--cut-a', words.offsetTop + 'px');
      section.style.setProperty('--cut-b', words.offsetTop + words.offsetHeight + 'px');
      section.style.setProperty('--cut-c', $('.contacts-bottom', section).offsetTop + 'px');
    }
    addEventListener('resize', measure);
    document.fonts.ready.then(measure);
    measure();
  })();

  /* ---------- Прокрашивание текста «Обо мне» ---------- */
  (function paintLead() {
    const lead = $('#lead-paint');
    if (!lead) return;
    const words = lead.textContent.trim().split(/\s+/);
    lead.setAttribute('aria-label', words.join(' '));
    lead.innerHTML = words.map(w => `<span class="pw" aria-hidden="true">${w}</span>`).join(' ');
    const spans = $$('.pw', lead);
    const track = $('#about');
    function paint() {
      // пока раздел «стоит» (лишняя высота обёртки), слова загораются по очереди
      const box = track.getBoundingClientRect();
      const hold = track.offsetHeight - innerHeight;
      // без закрепления (низкое окно) красим по положению абзаца на экране
      const t = hold > 40 ? -box.top / (hold * 0.7) : (innerHeight * 0.9 - lead.getBoundingClientRect().top) / (innerHeight * 0.4);
      const p = motion.matches ? 1 : Math.max(0, Math.min(1, t));
      const lit = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < lit));
    }
    addEventListener('scroll', paint, { passive: true });
    addEventListener('resize', paint);
    paint();
  })();

  /* ---------- «Свет включается» перед проектами ---------- */
  (function lightUp() {
    const stage = $('#curtain');
    // с какого раздела свет включается (1) и выключается (0); до первого перехода светло («Обо мне»)
    const steps = [['#about', 0], ['#tools', 1]].map(([sel, to]) => [$(sel), to]);
    function update() {
      let lit = 1;
      steps.forEach(([el, to]) => {
        // переход начинается, когда раздел показался снизу, и заканчивается, когда он почти наверху
        let t = Math.max(0, Math.min(1, (innerHeight * 0.85 - el.getBoundingClientRect().top) / (innerHeight * 0.65)));
        // «Обо мне» темнеет вместе с прокруткой, как только текст дочитан, и к приходу проектов уже синее
        if (el.id === 'about') {
          const hold = el.offsetHeight - innerHeight;
          const k = hold > 40
            ? (-el.getBoundingClientRect().top - hold * 0.7) / (hold * 0.29)
            : (innerHeight * 0.55 - $('#lead-paint').getBoundingClientRect().bottom) / (innerHeight * 0.4);
          t = Math.max(0, Math.min(1, k));
        }
        lit += (to - lit) * t * t * (3 - 2 * t);
      });
      stage.style.setProperty('--lit', lit.toFixed(3));
    }
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  })();

  /* ---------- Лоадер: настоящий прогресс по картинкам и шрифтам ---------- */
  (function loader() {
    const root = document.documentElement, box = $('#loader');
    if (root.classList.contains('seen')) { box.remove(); return; } // второй раз за визит не показываем
    const num = $('.loader-num', box);
    const type = $('.loader-type', box);
    const tasks = [...document.images]
      .filter(img => img.loading !== 'lazy')
      .map(img => img.complete ? Promise.resolve() : new Promise(done => { img.onload = img.onerror = done; }));
    tasks.push(document.fonts.ready);
    let ready = 0;
    tasks.forEach(task => task.then(() => ready++));
    const start = performance.now();
    let lastChange = 0;
    function tick() {
      const passed = performance.now() - start;
      // При ограничении движения не задерживаем показ готового сайта.
      const loaded = passed > 6000 ? 1 : ready / tasks.length;
      const p = Math.round(Math.min(loaded, motion.matches ? 1 : passed / 1200) * 100);
      if (num.textContent !== p + '%') {
        num.textContent = p + '%';
        type.dataset.trail = num.textContent;
        lastChange = passed;
        type.style.setProperty('--p', p / 100);
        box.setAttribute('aria-valuenow', p);
      }
      type.classList.toggle('paused', passed - lastChange > 100);
      if (p < 100) { setTimeout(tick, 30); return; }
      try { sessionStorage.setItem('loaded', '1'); } catch (e) {}
      box.classList.add('done'); // плавно растворяется
      setTimeout(() => box.remove(), 900);
    }
    tick();
  })();

  /* ---------- Курсор: точка и обложка проекта ---------- */
  (function cursor() {
    const dot = $('#cursor');
    const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine) and (forced-colors: none)');
    if (!CSS.supports('selector(body:has(.panel:hover))')) return;
    const hide = () => root.classList.remove('has-cursor');
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !mouse.matches) return hide();
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      root.classList.add('has-cursor');
    }, { passive: true });
    addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') hide();
    }, { passive: true });
    root.addEventListener('pointerleave', hide);
    addEventListener('blur', hide);
    mouse.addEventListener('change', hide);
  })();

  /* ---------- Плашка премии: на телефоне только на первом экране ---------- */
  (function awardTab() {
    const tab = $('.award-tab');
    const update = () => tab.classList.toggle('away', scrollY > innerHeight * .3);
    addEventListener('scroll', update, { passive: true });
    update();
  })();

  /* ---------- Кнопка «Наверх» ---------- */
  const toTop = $('#to-top');
  const mobileBanner = matchMedia('(max-width: 760px), (max-width: 1023px) and (orientation: portrait)');
  function updateToTop() {
    const show = scrollY > innerHeight * 0.5 &&
      (!mobileBanner.matches || $('#about').getBoundingClientRect().top < innerHeight * 0.5);
    toTop.classList.toggle('show', show);
    toTop.tabIndex = show ? 0 : -1;
  }
  addEventListener('scroll', updateToTop, { passive: true });
  addEventListener('resize', updateToTop);
  updateToTop();

  /* ---------- Плашка cookie ---------- */
  const cookie = $('#cookie');
  const CONSENT_KEY = 'portfolio-consent-v1';
  let consent = null;
  try { consent = localStorage.getItem(CONSENT_KEY); } catch (e) { /* хранилище недоступно */ }

  function setCookieHeight(px) { root.style.setProperty('--cookie-h', px + 'px'); }

  let hideTimer;
  function choose(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) { /* без сохранения */ }
    cookie.classList.remove('show');
    setCookieHeight(0);
    hideTimer = setTimeout(() => { cookie.hidden = true; }, 450);
    document.dispatchEvent(new CustomEvent('cookie-consent', { detail: value }));
    if (consent === 'all' && value !== 'all') location.reload();
    consent = value;
  }

  function showConsent() {
    clearTimeout(hideTimer);
    cookie.hidden = false;
    cookie.classList.add('show');
    setCookieHeight(cookie.offsetHeight + 12);
  }
  addEventListener('resize', () => {
    if (cookie.classList.contains('show')) setCookieHeight(cookie.offsetHeight + 12);
  });
  $('#cookie-settings').addEventListener('click', () => {
    showConsent();
    $('#cookie-necessary').focus({preventScroll:true});
  });
  $('#cookie-all').addEventListener('click', () => choose('all'));
  $('#cookie-necessary').addEventListener('click', () => choose('necessary'));
  if (consent) document.dispatchEvent(new CustomEvent('cookie-consent', {detail: consent}));
  else hideTimer = setTimeout(showConsent, 900);

  /* ---------- Меню-«таблетка» ---------- */
  const brand = $('.brand');
  const about = $('#about');
  function updateTop() {
    // меню развёрнуто, пока идёт баннер; сворачивается, когда экран «Обо мне» заходит наполовину
    const top = about.getBoundingClientRect().top > innerHeight / 2;
    header.classList.toggle('at-top', top);
    brand.classList.toggle('gone', !top);
    const expanded = top && innerWidth >= 1200;
    $('#nav').inert = !(expanded || header.classList.contains('open'));
    $('#menu-btn').inert = expanded;
  }
  addEventListener('scroll', updateTop, { passive: true });
  addEventListener('resize', updateTop);
  updateTop();
  const menuBtn = $('#menu-btn');
  const menuLabel = $('#menu-label');
  function setMenu(open) {
    header.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Закрыть' : 'Меню';
    updateTop();
    if (open) requestAnimationFrame(() => {
      if (header.classList.contains('open')) $('#nav a').focus({preventScroll:true});
    });
  }
  menuBtn.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  $$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus({preventScroll:true});
    }
  });
  document.addEventListener('click', e => {
    if (header.classList.contains('open') && !header.contains(e.target)) setMenu(false);
  });
  /* ---------- Появление текста снизу ---------- */
  const reveals = $$('.title, [data-rise]').filter(el => !contacts.contains(el));
  $$('.title').forEach(t => $$('.li', t).forEach((li, i) => li.style.setProperty('--d', i)));
  if (motion.matches || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    reveals.forEach(el => io.observe(el));
  }
  /* ---------- Проекты ---------- */
  // Верхняя граница первого ряда зависит от высоты текста «Обо мне».
  const aboutContent = about.querySelector('.about');
  const tools = $('#tools');
  function alignToolsTag() {
    const inset = aboutContent.querySelector('.row').getBoundingClientRect().top
      - aboutContent.getBoundingClientRect().top;
    tools.style.setProperty('--tools-inset', inset + 'px');
  }
  alignToolsTag();
  if ('ResizeObserver' in window) {
    const measureAbout = new ResizeObserver(alignToolsTag);
    [aboutContent, ...aboutContent.children].forEach(el => measureAbout.observe(el));
  }
  addEventListener('resize', alignToolsTag);
  document.fonts.ready.then(alignToolsTag);

  const PROJECTS = [
    {
      slug: 'kandinsky-lab', year: 2026, links: [['Кейс на Dprofile', 'https://dprofile.ru/case/193755/kandinsky-lab-website'], ['Сайт проекта', 'https://kandinskylab.ai/']],
      name: 'Kandinsky Lab', award: '2 место · Foresight Award 2026', role: 'Дизайнер и разработчик',
      desc: 'Сайт лаборатории генеративного ИИ для разработчиков. Открытые модели Kandinsky, примеры их работы и научные статьи.',
      cap: 'Веб-дизайн / разработка',
      task: 'Повысить видимость Kandinsky Lab в поиске и укрепить доверие к лаборатории среди разработчиков (B2D). С первого экрана должно быть понятно, что это официальный сайт лаборатории и какие модели она создаёт.',
      solution: 'Я превратила лендинг в многостраничный сайт. На главной представила лабораторию, её модели и исследования. Для новых и предыдущих моделей создала отдельные страницы. На каждой разработчик может оценить возможности модели по изображениям и видео, скачать её и перейти к исходному коду.',
      contribution: 'Я самостоятельно разработала и запустила сайт. Проанализировала сайты конкурентов, спроектировала структуру и пользовательские сценарии. Создала дизайн и подготовила адаптивные макеты для разных экранов. Перевела тексты, собрала русскую и английскую версии сайта, настроила SEO и веб-аналитику.',
      result: 'За первый месяц сайт набрал 83,4 тыс. просмотров. Переходы из поиска выросли в 10 раз, кликабельность главной кнопки составила 66%, доля отказов — 20%. Проект занял второе место в номинации «Микрокоманды» премии Dprofile Foresight.'
    },
    {
      slug: 'tophart-export', year: 2025, links: [['Кейс на Behance', 'https://www.behance.net/gallery/230633303/eksport-i-import-metalla-Tophart-Export']],
      name: 'Tophart Export', role: 'Арт-директор',
      desc: 'Фирменный стиль для компании, которая занимается экспортом и импортом металлов.',
      cap: 'Айдентика / брендбук',
      task: 'Обновить фирменный стиль Tophart Export, чтобы представить компанию партнёрам на Ближнем Востоке и в Азии как надёжного поставщика металлов.',
      solution: 'Мы обновили логотип и разработали единый стиль для деловых и рекламных материалов Tophart. В брендбуке показали, как сотрудникам и подрядчикам оформлять новые материалы для зарубежных партнёров.',
      contribution: 'Я руководила разработкой айдентики. Поставила задачу команде из пяти графических дизайнеров, разбирала эскизы и направляла работу над тремя концепциями. Вместе с заказчиком выбрала одну из них и определила, что доработать в знаке и фирменной графике.',
      result: 'Заказчик утвердил новую айдентику и получил брендбук с готовыми макетами печатных и цифровых материалов, а также мерча.'
    },
    {
      slug: 'cesca', year: 2024, links: [['Сайт CESCA', 'https://cesca.ru/']],
      name: 'CESCA', role: 'Графический дизайнер',
      desc: 'Визуальные коммуникации ИТ‑интегратора CESCA. Сайт, выставочные стенды и презентации для клиентов и партнёров.',
      cap: 'Коммуникационный дизайн',
      task: 'Сделать CESCA заметнее на фоне крупных ИТ‑интеграторов, привлечь новых заказчиков и укрепить отношения с партнёрами, в том числе с поставщиками оборудования.',
      solution: 'У CESCA уже был брендбук, но команды использовали его по‑разному. Я поддерживала единый фирменный стиль во всех материалах — от презентаций до выставочных стендов. Так клиентам и партнёрам было проще узнавать компанию.',
      contribution: 'Я разработала шаблоны презентаций, которые ускорили подготовку материалов для встреч с клиентами и партнёрами. Вместе с подрядчиком обновляла сайт. Для конкурсной заявки подготовила визуальные материалы о возможностях платформы ALIOT.',
      result: 'В 2024 году платформа ALIOT компании CESCA победила в двух номинациях конкурса «Импортонезависимость в телекоммуникациях» — «Лучший проект в сфере государственного сектора» и «Лучший проект в сфере ТЭК».'
    },
    {
      slug: 'presentologi', year: 2024, links: [['Кейс на Behance', 'https://www.behance.net/gallery/211863807/studija-razrabotki-prezentacij-Presentologi'], ['Сайт студии', 'https://presentologi.ru/']],
      name: 'Presentologi', role: 'Графический дизайнер',
      desc: 'Фирменный стиль и сайт студии, которая создаёт презентации для продаж, выступлений и привлечения инвестиций.',
      cap: 'Айдентика / веб-дизайн',
      task: 'Обновить фирменный стиль студии бизнес-презентаций Presentologi и создать сайт, на котором потенциальные клиенты смогут познакомиться с услугами студии и оценить её работы.',
      solution: 'Мы обновили логотип и разработали правила оформления собственных презентаций и других материалов студии. В том же стиле создали сайт, где студия может показывать свои проекты и рассказывать об услугах.',
      contribution: 'Предложила концепцию, которую выбрала основательница студии. Вместе с командой развила её в логотип, систему графики и дизайн сайта.',
      result: 'Студия утвердила новую айдентику и получила сайт и брендбук. В него вошли макеты презентаций, печатных и цифровых материалов, а также мерча.'
    }
  ];

  function node(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }

  /* ---------- Кейс в диалоге ---------- */
  const dlg = $('#case');
  function openCase(i, fromHash = false) {
    const p = PROJECTS[i];
    $('#case-role').textContent = p.role + ' · ' + p.year;
    $('#case-title').textContent = p.name;
    $('#case-award').hidden = !p.award; // таблетка только у проекта с наградой
    $('#case-award').textContent = p.award || '';
    const rows = [['Задача', p.task], ['Решение', p.solution], ['Вклад', p.contribution], ['Результат', p.result]];
    $('#case-body').replaceChildren(...rows.flatMap(([k, v]) => [node('dt', k), node('dd', v)]));
    $('#case-links').replaceChildren(...p.links.map(([label, url]) => {
      const link = node('a', label, 'btn-outline');
      const arrow = node('i', null, 'ar');
      arrow.setAttribute('aria-hidden', 'true');
      link.append(arrow);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      return link;
    }));
    if (!dlg.open) dlg.showModal();
    if (!fromHash) history.pushState({caseDialog:true}, '', '#case-' + p.slug);
    document.dispatchEvent(new CustomEvent('case-open', {detail: p.name}));
    dlg.scrollTop = 0;
  }

  // четыре панели на весь экран: наведённая раскрывается, остальные сужаются
  const grid = $('#proj-grid');
  // на каждой обложке своё число пучков, от 2 до 4, у соседних разное
  const BUNDLES = [2, 3, 4].sort(() => Math.random() - .5);
  BUNDLES.push(BUNDLES[Math.round(Math.random())]);
  const panels = PROJECTS.map((p, i) => {
    const art = node('article', null, 'panel');

    // При раскрытии сквозь линзы проявляется обложка проекта.
    const art1 = node('div', null, 'shot shot-a');
    art1.setAttribute('aria-hidden', 'true');
    const trails = node('div', null, 'trails');
    trails.dataset.s = 'random';
    trails.dataset.n = BUNDLES[i];
    drawTrails(trails);
    art1.append(trails);

    const art2 = node('img', null, 'shot shot-b');
    art2.alt = '';
    art2.decoding = 'async';
    art2.fetchPriority = 'low';
    art2.width = 1200;
    art2.height = 1500;
    art2.addEventListener('error', () => art2.remove(), {once: true});
    art2.src = 'assets/projects/' + p.slug + '.webp';

    const more = node('button', 'Подробнее ', 'panel-more');
    more.type = 'button';
    more.setAttribute('aria-label', 'Подробнее о проекте ' + p.name);
    more.append(node('i', null, 'ar'));
    more.addEventListener('focus', () => { if (more.matches(':focus-visible')) openPanel(i); });
    more.addEventListener('click', (event) => {
      // на тач-экране первое касание раскрывает, второе открывает кейс
      if (art.classList.contains('on') || event.detail === 0) openCase(i);
      else openPanel(i);
    });

    const extra = node('div', null, 'panel-extra');
    extra.append(node('p', p.desc, 'panel-desc'), node('p', p.year + ' · ' + p.cap, 'panel-cap'));
    const info = node('div', null, 'panel-info');
    if (p.award) info.append(node('span', p.award, 'panel-award'));
    info.append(node('h3', p.name, 'panel-name'), extra, more);

    art.append(art1, art2, info);
    art.addEventListener('click', e => {
      if (more.contains(e.target)) return;
      if (art.classList.contains('on')) openCase(i);
      else openPanel(i);
    });
    art.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') openPanel(i); });
    grid.append(art);
    return art;
  });
  function openPanel(i) {
    panels.forEach((el, k) => el.classList.toggle('on', k === i));
  }
  grid.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') openPanel(-1); });
  // раздел проявляется один раз, когда показался на треть экрана
  const section = $('#projects');
  if (!motion.matches && 'IntersectionObserver' in window) {
    panels.forEach((el, i) => el.style.setProperty('--n', i));
    section.classList.add('wait');
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.classList.add('in');
      seen.disconnect();
      setTimeout(() => section.classList.remove('wait', 'in'), 2400); // дальше раздел обычный
    }, { rootMargin: '0px 0px -35% 0px' });
    seen.observe(section);
  }
  $('#case-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => {
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });
  function syncCase() {
    const i = PROJECTS.findIndex(p => location.hash === '#case-' + p.slug);
    if (i < 0) {
      if (dlg.open) dlg.close();
      return;
    }
    openPanel(i);
    section.scrollIntoView({behavior:'instant'});
    openCase(i, true);
  }
  dlg.addEventListener('close', () => {
    if (dlg.open || !location.hash.startsWith('#case-')) return;
    if (history.state?.caseDialog) history.back();
    else history.replaceState(null, '', '#projects');
  });
  addEventListener('hashchange', syncCase);
  syncCase();

  updateFrames();
})();
