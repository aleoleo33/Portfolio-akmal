import { animate, onScroll, stagger } from 'animejs';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  type AnimProps = Parameters<typeof animate>[1];
  const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

  const entrance = (els: HTMLElement[], trigger: HTMLElement, props: AnimProps) => {
    if (!els.length) return;
    animate(els, {
      ...props,
      autoplay: onScroll({ target: trigger, enter: '82% start', leave: 'start end', sync: 'play pause' }),
    });
  };

  const burst = (el: HTMLElement) => {
    const io = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      io.disconnect();
      el.classList.add('fx-burst');
      el.addEventListener('animationend', () => el.classList.remove('fx-burst'), { once: true });
    }, { threshold: 0.3 });
    io.observe(el);
  };

  const titles = all('.heading h1');
  entrance(titles, titles[0], {
    opacity: [0, 1], y: [-18, 0], scale: [1.06, 1], rotate: [-1.2, 0],
    duration: 950, ease: 'outElastic(1, .55)',
  });

  const filters = all('.filters button');
  entrance(filters, filters[0], {
    opacity: [0, 1], y: [-18, 0], scale: [.6, 1],
    delay: stagger(70), duration: 700, ease: 'outBack(1.8)',
  });

  const stage = all('.stage');
  if (stage[0]) {
    entrance(stage, stage[0], {
      opacity: [0, 1], y: [36, 0], scale: [.86, 1.05, 1], rotate: [-1.6, 0],
      duration: 1050, ease: 'outElastic(1, .55)',
    });
    burst(stage[0]);
  }

  const rows = all('.work-list li');
  entrance(rows, rows[0], {
    opacity: [0, 1], y: [18, 0], scaleY: [.4, 1], scaleX: [.92, 1], rotate: [1.2, 0],
    transformOrigin: '0 50%', delay: stagger(55), duration: 850, ease: 'outElastic(1, .45)',
  });

  const portrait = all('.portrait');
  if (portrait[0]) {
    entrance(portrait, portrait[0], {
      opacity: [0, 1], scale: [.72, 1.06, 1],
      duration: 1150, ease: 'outElastic(1, .5)',
    });
    animate(portrait, {
      y: [16, -16], ease: 'linear',
      autoplay: onScroll({ target: portrait[0], enter: 'end end', leave: 'start start', sync: true }),
    });
  }

  const statement = all('.gallery section > h2');
  entrance(statement, statement[0], {
    opacity: [0, 1], y: [24, 0], scale: [.9, 1.04, 1],
    duration: 900, ease: 'outElastic(1, .6)',
  });

  const disciplines = all('.discipline');
  entrance(disciplines, disciplines[0], {
    opacity: [0, 1], x: [-26, 0], scaleY: [.6, 1], rotate: [-1.5, 0],
    transformOrigin: '0 50%', delay: stagger(90), duration: 750, ease: 'outBack(1.7)',
  });

  const credentials = all('.credentials');
  entrance(credentials, credentials[0], {
    opacity: [0, 1], y: [24, 0], scale: [.92, 1.04, 1],
    duration: 850, ease: 'outElastic(1, .6)',
  });

  const certs = all('.cert');
  entrance(certs, certs[0], {
    opacity: [0, 1], y: [18, 0], scale: [.9, 1.05, 1], rotate: [.8, 0],
    delay: stagger(60), duration: 700, ease: 'outBack(1.8)',
  });

  const visual = all('.case-visual');
  if (visual[0]) {
    entrance(visual, visual[0], {
      opacity: [0, 1], y: [34, 0], scale: [.88, 1], rotate: [-.8, 0],
      duration: 1050, ease: 'outElastic(1, .55)',
    });
    burst(visual[0]);
  }

  const story = all('.case-overview article > *');
  entrance(story, story[0], {
    opacity: [0, 1], y: [22, 0], rotate: [-.4, 0],
    delay: stagger(80), duration: 750, ease: 'outBack(1.4)',
  });

  const meta = all('.details-strip > div');
  entrance(meta, meta[0], {
    opacity: [0, 1], y: [14, 0], scale: [.86, 1.04, 1],
    delay: stagger(80), duration: 700, ease: 'outBack(1.6)',
  });

  all('#data-dashboard, .case-demo, .project-photo, .next').forEach(el => {
    entrance([el], el, {
      opacity: [0, 1], y: [44, 0], scale: [.94, 1],
      duration: 900, ease: 'outBack(1.3)',
    });
  });
}
