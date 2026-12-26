(() => {
  'use strict';

  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const view = document.getElementById('view');
  const toastNode = document.getElementById('toast');
  let toastTimer;
  let currentPage = 'home';
  let previousPage = 'home';
  let selectedCategory = 'Все';

  if (tg) {
    tg.ready();
    tg.expand();
    try {
      tg.setHeaderColor('#090a0d');
      tg.setBackgroundColor('#090a0d');
      if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
    } catch (_) { /* Older Telegram clients may not support every method. */ }
  }

  const icon = (symbol) => `<span class="tile-icon" aria-hidden="true">${symbol}</span>`;
  const sectionHead = (eyebrow, title, description = '') => `
    <div class="page-heading"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</div>`;

  const pages = {
    home: () => `
      <section class="hero-panel">
        <div class="hero-content">
          <div class="eyebrow"><span class="live-dot"></span> YOUR CREATIVE SPACE</div>
          <h1>Твой стиль.<br><em>Твои стикеры.</em></h1>
          <p>Создавай яркие эмоции и собирай собственные коллекции.</p>
          <button class="primary-btn" data-nav="create">Начать создание <span>↗</span></button>
        </div>
        <div class="hero-orbit" aria-hidden="true"><div class="orbit-ring"></div><div class="orbit-core">VZ</div><b class="orbit-chip chip-one">✦</b><b class="orbit-chip chip-two">◈</b><b class="orbit-chip chip-three">⚡</b></div>
        <div class="hero-index">01 <span>/</span> 04</div>
      </section>
      <section class="quick-section">
        <div class="section-row"><div><div class="eyebrow">STUDIO MENU</div><h2>Что будем делать?</h2></div><span class="section-count">04 MODULES</span></div>
        <div class="quick-grid">
          <button class="feature-card card-red" data-nav="create">${icon('✦')}<strong>Создать стикер</strong><small>Идея → твой дизайн</small><span class="card-arrow">↗</span></button>
          <button class="feature-card" data-nav="catalog">${icon('▦')}<strong>Магазин</strong><small>Готовые коллекции</small><span class="card-arrow">↗</span></button>
          <button class="feature-card" data-nav="orders">${icon('▤')}<strong>Мои заказы</strong><small>Статус и история</small><span class="card-arrow">↗</span></button>
          <button class="feature-card" data-nav="export">${icon('⇧')}<strong>Экспорт</strong><small>Подготовка файлов</small><span class="card-arrow">↗</span></button>
        </div>
      </section>
      <section class="wide-promo">
        <div><div class="eyebrow">VIBE ZONE PREMIUM</div><h2>Больше возможностей.<br><em>Больше твоего вайба.</em></h2><p>Расширенные инструменты студии и особые коллекции.</p><button class="text-btn" data-nav="premium">Открыть PREMIUM <span>→</span></button></div>
        <div class="premium-symbol">VZ<span>+</span></div>
      </section>
      <section class="bottom-links"><button data-nav="animated">Анимированные стикеры <span>→</span></button><button data-nav="help">Помощь и поддержка <span>→</span></button></section>`,

    catalog: () => `${sectionHead('STICKER STORE', 'Магазин', 'Выбирай коллекцию для своего настроения.')}
      <div class="category-switch" role="group" aria-label="Категории магазина">
        ${['Все','GAMING','ANIME','MEMES','EMOTIONS','ANIMALS','LUXURY','EXCLUSIVE'].map(c => `<button class="chip ${selectedCategory === c ? 'selected' : ''}" data-category="${c}">${c}</button>`).join('')}
      </div>
      <button class="store-feature" data-nav="animated"><span class="store-feature-icon">▶</span><span><b>Анимированные наборы</b><small>Коллекции с движением и характером</small></span><span class="card-arrow">↗</span></button>
      <div class="notice-card"><span class="notice-icon">✦</span><div><b>Витрина подключается</b><p>Разделы магазина уже доступны. Для показа актуальных товаров, цен и кнопок покупки нужно подключить API каталога. Существующая оплата Telegram Stars не изменялась.</p></div></div>
      <div class="section-row store-lower"><div><div class="eyebrow">COLLECTIONS</div><h2>${selectedCategory === 'Все' ? 'Все коллекции' : selectedCategory}</h2></div><span class="section-count">VZ STORE</span></div>
      <div class="empty-state">${icon('▦')}<strong>Коллекции скоро появятся здесь</strong><p>Сейчас можно открыть действующий магазин через бота. Данные и покупки останутся прежними.</p></div>
      <button class="secondary-btn" data-action="open-bot-shop">Открыть магазин бота <span>↗</span></button>`,

    create: () => `${sectionHead('CREATIVE LAB', 'Создать стикер', 'Опиши идею — подготовим её к созданию.')}
      <div class="create-panel"><div class="create-panel-top"><span class="lab-badge">✦ AI LAB</span><span class="lab-status">ИНТЕРФЕЙС</span></div><label for="sticker-prompt">Что должно быть на стикере?</label><textarea id="sticker-prompt" maxlength="500" placeholder="Например: забавный кибер-кот в красных неоновых очках..."></textarea><div class="field-meta"><span>Опиши персонажа, эмоцию и стиль</span><span id="prompt-count">0 / 500</span></div><div class="field-label">СТИЛЬ</div><div class="style-options"><button class="style-option selected" data-style="3D">3D</button><button class="style-option" data-style="Аниме">Аниме</button><button class="style-option" data-style="Мульт">Мульт</button><button class="style-option" data-style="Реализм">Реализм</button></div><button class="primary-btn full" data-action="submit-create">Подготовить запрос <span>↗</span></button><p class="fine-print">Генерация пока не подключена к Mini App. Кнопка не запускает платную операцию и не списывает Stars.</p></div>
      <div class="notice-card"><span class="notice-icon">i</span><div><b>Как это будет работать</b><p>После подключения API здесь появятся отправка задания, прогресс генерации и готовые файлы.</p></div></div>`,

    animated: () => `${sectionHead('MOTION COLLECTIONS', 'Анимированные<br>стикеры', 'Живые эмоции для чатов и сообществ.')}
      <div class="motion-banner"><div class="motion-mark">▶</div><div><b>ANIMATED SERIES</b><p>Отдельная категория для движущихся наборов.</p></div></div>
      <div class="notice-card"><span class="notice-icon">✦</span><div><b>Отдельная категория магазина</b><p>Анимированные коллекции будут иметь собственные карточки, обложки, описание и настраиваемую цену. Согласованный ориентир — 70 ⭐ за набор; окончательная цена задаётся для каждого товара.</p></div></div>
      <div class="empty-state">${icon('▶')}<strong>Анимированные наборы появятся здесь</strong><p>Категория уже добавлена в навигацию. Сами товары подключим к каталогу.</p></div>`,

    purchases: () => `${sectionHead('YOUR COLLECTION', 'Мои покупки', 'Все приобретённые наборы в одном месте.')}
      <div class="empty-state">${icon('▣')}<strong>Покупки пока не загружены</strong><p>Чтобы показать реальные покупки и повторную выдачу наборов, нужно подключить безопасный API к существующей базе.</p></div>
      <button class="secondary-btn" data-nav="catalog">Перейти в магазин <span>→</span></button>`,

    orders: () => `${sectionHead('ORDER TRACKER', 'Мои заказы', 'Следи за своими запросами и заказами студии.')}
      <div class="empty-state">${icon('▤')}<strong>История заказов не подключена</strong><p>Здесь будет список заказов, даты создания и статусы выполнения. Существующая история в базе данных не затрагивается.</p></div>
      <button class="secondary-btn" data-nav="create">Создать новый запрос <span>→</span></button>`,

    export: () => `${sectionHead('FILE WORKSHOP', 'Экспорт', 'Подготовка стикеров для разных платформ.')}
      <div class="export-grid"><div class="export-card"><b>PNG</b><small>Статичные стикеры</small></div><div class="export-card"><b>WEBP</b><small>Компактный формат</small></div><div class="export-card"><b>ZIP</b><small>Пакетная выгрузка</small></div><div class="export-card"><b>TGS</b><small>Telegram-анимация</small></div></div>
      <div class="notice-card"><span class="notice-icon">⇧</span><div><b>Файлы для экспорта</b><p>Выбор готовых работ и формирование архивов подключим после интеграции с API. Пока файлы не загружаются и не отправляются.</p></div></div>`,

    premium: () => `${sectionHead('VIBE ZONE PREMIUM', 'Твой максимум.', 'Расширенный режим студии для тех, кто хочет больше.')}
      <div class="premium-card"><div class="premium-emblem">VZ<span>+</span></div><div class="eyebrow">PREMIUM ACCESS</div><h2>Создавай без границ</h2><p>Дополнительные лимиты, расширенные инструменты и эксклюзивные коллекции.</p><div class="premium-list"><span>✦ Расширенные возможности создания</span><span>✦ Особые коллекции</span><span>✦ Приоритетные инструменты</span></div><span class="coming-label">УСЛОВИЯ И ТАРИФЫ БУДУТ ДОБАВЛЕНЫ</span></div>`,

    profile: () => `${sectionHead('PERSONAL SPACE', 'Профиль', 'Твоя студия и настройки.')}
      <div class="profile-card"><div class="profile-avatar">${escapeHtml((tg && tg.initDataUnsafe && tg.initDataUnsafe.user && (tg.initDataUnsafe.user.first_name || 'VZ').slice(0,1)) || 'VZ')}</div><div><b>${escapeHtml(getUserName())}</b><small>${tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? 'Telegram-профиль' : 'Предпросмотр студии'}</small></div><span class="profile-tag">VZ MEMBER</span></div>
      <div class="settings-list"><button data-nav="purchases">Мои покупки <span>→</span></button><button data-nav="orders">Мои заказы <span>→</span></button><button data-nav="premium">PREMIUM <span>→</span></button><button data-nav="help">Помощь <span>→</span></button></div>`,

    help: () => `${sectionHead('SUPPORT CENTER', 'Помощь', 'Мы поможем разобраться со студией.')}
      <div class="help-card"><span>01</span><div><b>Как создать стикер?</b><p>Открой раздел «Создать», опиши идею и выбери стиль. Подключение генерации находится в разработке.</p></div></div>
      <div class="help-card"><span>02</span><div><b>Где мои покупки?</b><p>Раздел «Мои покупки» будет показывать оплаченные наборы после подключения API.</p></div></div>
      <div class="help-card"><span>03</span><div><b>Как работает оплата?</b><p>Покупки в действующем магазине бота оформляются через Telegram Stars. В Mini App оплата пока не запускается.</p></div></div>
      <div class="notice-card"><span class="notice-icon">◎</span><div><b>Поддержка VIBE ZONE</b><p>Если возникла проблема с уже оформленным заказом, открой чат бота и напиши в поддержку.</p><button class="text-btn" data-action="contact-bot">Открыть чат бота <span>↗</span></button></div></div>`
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function getUserName() {
    const user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
    return user ? [user.first_name, user.last_name].filter(Boolean).join(' ') : 'Гость студии';
  }
  function showToast(message) {
    toastNode.textContent = message;
    toastNode.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastNode.classList.remove('visible'), 2800);
  }
  function navigate(page, push = true) {
    if (!pages[page]) page = 'home';
    if (push && page !== currentPage) {
      previousPage = currentPage;
      history.pushState({ page }, '', `#${page}`);
    }
    currentPage = page;
    view.innerHTML = pages[page]();
    document.querySelectorAll('[data-nav]').forEach(button => {
      button.classList.toggle('active', button.dataset.nav === page || (page === 'animated' && button.dataset.nav === 'catalog'));
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (tg && tg.BackButton) {
      if (page === 'home') tg.BackButton.hide();
      else tg.BackButton.show();
    }
  }

  document.addEventListener('click', event => {
    const nav = event.target.closest('[data-nav]');
    if (nav) { event.preventDefault(); navigate(nav.dataset.nav); return; }
    const category = event.target.closest('[data-category]');
    if (category) { selectedCategory = category.dataset.category; navigate('catalog', false); return; }
    const style = event.target.closest('[data-style]');
    if (style) {
      document.querySelectorAll('[data-style]').forEach(item => item.classList.toggle('selected', item === style));
      return;
    }
    const action = event.target.closest('[data-action]');
    if (action) {
      if (action.dataset.action === 'submit-create') {
        const prompt = document.getElementById('sticker-prompt');
        if (!prompt || !prompt.value.trim()) { showToast('Сначала опиши идею стикера.'); return; }
        showToast('Интерфейс готов. Отправка в генератор появится после подключения API.');
      } else if (action.dataset.action === 'open-bot-shop') {
        showToast('Открой магазин через меню бота, чтобы увидеть актуальные товары.');
      } else if (action.dataset.action === 'contact-bot') {
        if (tg && tg.openTelegramLink) tg.openTelegramLink('https://t.me/vibezonestickersbot');
        else showToast('Открой Telegram и перейди в чат бота VIBE ZONE.');
      }
    }
  });

  document.addEventListener('input', event => {
    if (event.target.id === 'sticker-prompt') {
      const counter = document.getElementById('prompt-count');
      if (counter) counter.textContent = `${event.target.value.length} / 500`;
    }
  });
  window.addEventListener('popstate', event => navigate((event.state && event.state.page) || location.hash.slice(1) || 'home', false));
  if (tg && tg.BackButton) tg.BackButton.onClick(() => {
    if (currentPage !== 'home') { history.back(); }
  });

  const initialPage = location.hash.replace('#', '');
  navigate(pages[initialPage] ? initialPage : 'home', false);
})();
