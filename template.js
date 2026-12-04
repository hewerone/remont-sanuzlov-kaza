(() => {
  const config = window.SITE_CONFIG;
  if (!config) throw new Error('Не загружен config.js');

  const text = (selector, value, root = document) => {
    const node = root.querySelector(selector);
    if (node && value !== undefined) node.textContent = value;
    return node;
  };
  const make = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const setHeading = (node, lines, emphasisIndex) => {
    if (!node || !Array.isArray(lines)) return;
    node.replaceChildren();
    lines.forEach((line, index) => {
      if (index) node.append(document.createElement('br'));
      if (index === emphasisIndex) {
        const emphasis = document.createElement('em');
        emphasis.textContent = line;
        node.append(emphasis);
      } else {
        node.append(document.createTextNode(line));
      }
    });
  };
  const formatUrl = value => {
    if (typeof value !== 'string' || !/^(https:\/\/|\.\.?\/)?[a-z\d][a-z\d./?&=_%-]*$/i.test(value)) {
      throw new Error(`Недопустимый URL изображения или ссылки: ${value}`);
    }
    return value;
  };

  const root = document.documentElement;
  const themeVars = {
    ink: '--ink', inkSecondary: '--ink-2', inkDeep: '--ink-deep',
    inkRaised: '--ink-raised', paper: '--paper', white: '--white',
    bronze: '--bronze', bronzeLight: '--bronze-light',
    bronzeHover: '--bronze-hover', bronzeMuted: '--bronze-muted',
    bronzeContrast: '--bronze-contrast', muted: '--muted'
  };
  Object.entries(themeVars).forEach(([key, cssVar]) => {
    if (config.theme?.[key]) root.style.setProperty(cssVar, config.theme[key]);
  });

  document.title = `${config.company.fullName} — ${config.company.description}`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', config.company.metaDescription);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', config.theme.ink);

  document.querySelectorAll('.brand').forEach(brand => {
    brand.setAttribute('aria-label', `${config.company.fullName} — на главную`);
    const mark = brand.querySelector('.brand-mark');
    if (mark && config.logo.image) {
      const logoImage = document.createElement('img');
      logoImage.className = 'brand-image';
      logoImage.src = formatUrl(config.logo.image);
      logoImage.alt = '';
      mark.replaceWith(logoImage);
    } else if (mark) {
      mark.replaceChildren(document.createTextNode(config.logo.symbol), Object.assign(document.createElement('span'), { textContent: '·' }));
    }
    const copy = brand.querySelector('.brand-copy');
    if (copy) {
      copy.replaceChildren(document.createTextNode(config.logo.wordmark));
      const submark = make('small', '', config.logo.submark);
      copy.append(submark);
    }
  });
  document.querySelector('link[rel="icon"]')?.setAttribute('href', formatUrl(config.logo.favicon));

  const heroEyebrow = document.querySelector('.hero-content .eyebrow');
  if (heroEyebrow) {
    const decorativeLine = heroEyebrow.querySelector('span');
    heroEyebrow.replaceChildren(...(decorativeLine ? [decorativeLine] : []), document.createTextNode(` ${config.hero.eyebrow}`));
  }
  setHeading(document.querySelector('#hero-title'), config.hero.heading, config.hero.emphasisIndex);
  text('.hero-subtitle', config.hero.description);
  text('.hero-bottom span:first-child', config.hero.location);
  document.querySelector('.hero-image')?.setAttribute('aria-label', config.hero.imageAlt);
  document.querySelector('.hero-image')?.style.setProperty('--hero-image', `url("${formatUrl(config.hero.image)}")`);

  setHeading(document.querySelector('.intro h2'), config.about.heading, config.about.heading.length - 1);
  text('.intro-copy .lead', config.about.description);
  text('.intro-copy > p:not(.lead)', config.about.details);
  const introImage = document.querySelector('.intro-image img');
  if (introImage) {
    introImage.src = formatUrl(config.about.image);
    introImage.alt = config.about.imageAlt;
  }
  text('.image-caption', config.about.imageCaption);
  text('.footer-top > p', config.company.description);
  text('.footer-bottom > span', config.company.copyright);

  const serviceList = document.querySelector('.service-list');
  document.querySelector('#services').hidden = config.services.length === 0;
  document.querySelectorAll('a[href="#services"]').forEach(link => { link.hidden = config.services.length === 0; });
  serviceList.replaceChildren(...config.services.map((service, index) => {
    const article = make('article', 'service-row');
    article.append(make('span', 'service-num', String(index + 1).padStart(2, '0')));
    const copy = document.createElement('div');
    copy.append(make('h3', '', service.title), make('p', '', service.description));
    const link = make('a', '', '↗');
    link.href = '#request';
    link.setAttribute('aria-label', `Обсудить услугу: ${service.title}`);
    article.append(copy, link);
    return article;
  }));

  const benefitCards = document.querySelector('.benefit-cards');
  document.querySelector('.benefits').hidden = config.benefits.length === 0;
  benefitCards.replaceChildren(...config.benefits.map((benefit, index) => {
    const article = document.createElement('article');
    article.append(make('span', '', String(index + 1).padStart(2, '0')),
      make('h3', '', benefit.title), make('p', '', benefit.description));
    return article;
  }));

  const projectGrid = document.querySelector('.project-grid');
  document.querySelector('#projects').hidden = config.projects.length === 0;
  document.querySelectorAll('a[href="#projects"]').forEach(link => { link.hidden = config.projects.length === 0; });
  projectGrid.classList.toggle('project-grid--single', config.projects.length === 1);
  projectGrid.replaceChildren(...config.projects.map((project, index) => {
    const card = make('button', `project-card${index === 0 ? ' project-large' : ''}`);
    card.type = 'button';
    card.dataset.lightbox = String(index);
    card.setAttribute('aria-label', `Увеличить изображение проекта ${project.title}`);
    const img = document.createElement('img');
    img.src = formatUrl(project.image);
    img.alt = project.alt;
    img.loading = 'lazy';
    const info = make('span', 'project-info');
    const copy = document.createElement('span');
    copy.append(make('b', '', project.title), make('small', '', project.type));
    info.append(copy, make('i', '', '↗'));
    card.append(img, info);
    return card;
  }));
  text('.disclaimer', config.projectDisclaimer);
  window.PROJECT_IMAGES = config.projects.map(project => ({
    src: formatUrl(project.image), alt: project.alt, title: `${project.title} · ${project.type}`
  }));

  const priceList = document.querySelector('.price-list');
  document.querySelector('.pricing').hidden = config.prices.length === 0;
  const priceDisclaimer = make('small', '', config.priceDisclaimer);
  priceList.replaceChildren(...config.prices.map(price => {
    const row = document.createElement('div');
    row.append(make('span', '', price.title), make('b', '', price.value));
    return row;
  }), priceDisclaimer);

  const footerGroups = document.querySelectorAll('.footer-top > div');
  const contactGroup = footerGroups[0];
  if (contactGroup) {
    const phone = contactGroup.querySelector('a[href^="tel:"]');
    const email = contactGroup.querySelector('.contact-email, a[href^="mailto:"]');
    if (phone) {
      phone.textContent = config.contact.phoneLabel;
      phone.href = config.contact.phoneHref;
    }
    if (email) {
      if (!config.contact.email || /заменить/i.test(config.contact.email)) {
        email.replaceWith(make('span', 'contact-email', `Email — ${config.contact.email || 'заменить перед запуском'}`));
      } else {
        const emailLink = make('a', 'contact-email', config.contact.email);
        emailLink.href = `mailto:${config.contact.email}`;
        email.replaceWith(emailLink);
      }
    }
    contactGroup.append(make('small', '', 'АДРЕС'), make('span', 'contact-address', config.contact.address));
  }
  const socialGroup = footerGroups[1];
  if (socialGroup) {
    socialGroup.replaceChildren(make('small', '', 'МЫ В СЕТИ'));
    config.social.forEach(item => {
      if (item.available === false) {
        const placeholder = make('button', 'social-placeholder', item.title);
        placeholder.type = 'button';
        placeholder.disabled = true;
        placeholder.setAttribute('aria-label', `${item.title}; ссылка не добавлена`);
        socialGroup.append(placeholder);
        return;
      }
      const link = make('a', '', `${item.title} ↗`);
      link.href = formatUrl(item.href);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      socialGroup.append(link);
    });
  }

  text('.contact-note', config.form.note);
  const submit = document.querySelector('.form-submit');
  if (submit) submit.firstChild.textContent = `${config.form.submitLabel} `;
  window.FORM_SUCCESS_MESSAGE = config.form.successMessage;
  window.FORM_DEMO_MODE = config.form.demoMode !== false;

  const serviceSelect = document.querySelector('[name="service"]');
  if (serviceSelect) {
    const placeholder = serviceSelect.options[0];
    serviceSelect.replaceChildren(placeholder);
    config.services.forEach(service => {
      const option = document.createElement('option');
      option.value = service.title;
      option.textContent = service.title;
      serviceSelect.append(option);
    });
    const otherOption = document.createElement('option');
    otherOption.value = 'Другое';
    otherOption.textContent = 'Пока хочу обсудить';
    serviceSelect.append(otherOption);
  }

  document.querySelectorAll('.header-phone').forEach(phone => {
    phone.textContent = config.contact.phoneLabel;
    phone.href = config.contact.phoneHref;
  });
  const heroLink = document.querySelector('.brand');
  heroLink?.setAttribute('aria-label', `${config.company.fullName} — на главную`);
})();
