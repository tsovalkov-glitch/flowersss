document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
     ========================================================= */
  let activeCategory = 'all';
  let maxPrice = 25000;
  let cart = JSON.parse(localStorage.getItem('atelier_flore_cart')) || [];

  /* =========================================================
     2. УМНЫЙ ЗАГРУЗЧИК ВСЕХ ПОПУЛЯРНЫХ ФОРМАТОВ ФОТО
     ========================================================= */
  const SUPPORTED_EXTENSIONS = [
    '.jpeg', '.jpg', '.png', '.webp', '.avif', '.jfif', '.gif', '.bmp',
    '.JPEG', '.JPG', '.PNG', '.WEBP'
  ];

  function getBasePath(filePath) {
    return filePath.replace(/\.[^/.]+$/, '');
  }

  function createFallbackNode(title, basePath) {
    const box = document.createElement('div');
    box.className = 'smart-fallback';
    box.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke-width="1.3">
        <path d="M12 22c4-4 7-7.5 7-12a7 7 0 1 0-14 0c0 4.5 3 8 7 12z"/>
        <circle cx="12" cy="10" r="2.5"/>
      </svg>
      <div class="smart-fallback__title">${title}</div>
      <div class="smart-fallback__hint">${basePath}.*</div>
    `;
    return box;
  }

  function handleSmartImage(imgElement, title, filePath, isThumbnail = false) {
    const basePath = getBasePath(filePath);
    const currentExtMatch = filePath.match(/\.[^/.]+$/);
    const initialExt = currentExtMatch ? currentExtMatch[0] : '';
    const candidates = SUPPORTED_EXTENSIONS.filter(ext => ext !== initialExt);
    let attempt = 0;

    imgElement.addEventListener('error', function onError() {
      if (attempt < candidates.length) {
        const nextExt = candidates[attempt++];
        this.src = `${basePath}${nextExt}`;
        return;
      }

      if (isThumbnail) {
        this.style.background = 'var(--bg-blush)';
        this.removeAttribute('src');
        return;
      }

      const parent = this.parentElement;
      if (parent) {
        const fallback = createFallbackNode(title, basePath);
        this.replaceWith(fallback);
      }
    });
  }

  // Применяем к статичным фото (Hero, About)
  document.querySelectorAll('.js-smart-img').forEach(img => {
    handleSmartImage(
      img,
      img.dataset.fallbackTitle || 'Фото бутика',
      img.dataset.fallbackFile || img.getAttribute('src')
    );
  });

  /* =========================================================
     3. КАСТОМНЫЙ КУРСОР И АНИМАЦИИ ПРИ СКРОЛЛЕ
     ========================================================= */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');

  if (cursorDot && cursorRing && window.matchMedia('(hover: hover)').matches) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.addEventListener('mouseover', e => {
      if (e.target.closest('a, button, input, .product-card__media, .gallery-item')) {
        document.body.classList.add('cursor-hover');
      } else {
        document.body.classList.remove('cursor-hover');
      }
    });
  }

  // Изменение шапки при прокрутке
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Плавное появление элементов при скролле
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));

  /* =========================================================
     4. МОБИЛЬНОЕ МЕНЮ
     ========================================================= */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  burgerBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-nav__link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* =========================================================
     5. КАТАЛОГ И ФИЛЬТРАЦИЯ
     ========================================================= */
  const categoryContainer = document.getElementById('categoryFilters');
  const productsGrid = document.getElementById('productsGrid');
  const priceRange = document.getElementById('priceRange');
  const priceValue = document.getElementById('priceValue');

  function formatPrice(num) {
    return num.toLocaleString('ru-RU') + ' ₽';
  }

  // Рендер кнопок категорий
  function renderCategories() {
    categoryContainer.innerHTML = CATEGORIES.map(cat => `
      <button 
        class="cat-btn ${cat.id === activeCategory ? 'active' : ''}" 
        data-category="${cat.id}"
      >
        ${cat.label}
      </button>
    `).join('');

    categoryContainer.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.category;
        renderCategories();
        renderProducts();
      });
    });
  }

  // Рендер карточек букетов
  function renderProducts() {
    const filtered = BOUQUETS.filter(item => {
      const matchCat = activeCategory === 'all' || item.category === activeCategory;
      const matchPrice = item.price <= maxPrice;
      return matchCat && matchPrice;
    });

    if (filtered.length === 0) {
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px 20px; color: var(--text-muted);">
          <p style="font-family: var(--font-serif); font-size: 1.6rem; margin-bottom: 8px;">По выбранным параметрам букетов не найдено</p>
          <p>Попробуйте увеличить бюджет или выбрать другую категорию.</p>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = '';

    filtered.forEach(item => {
      const card = document.createElement('article');
      card.className = 'product-card';

      card.innerHTML = `
        <div class="product-card__media">
          <img src="${item.image}" alt="${item.title}" class="product-card__img" loading="lazy" />
          ${item.badge ? `<span class="product-card__badge">${item.badge}</span>` : ''}
        </div>
        <div class="product-card__body">
          <div class="product-card__top">
            <h3 class="product-card__title">${item.title}</h3>
            <span class="product-card__price">${formatPrice(item.price)}</span>
          </div>
          <p class="product-card__desc">${item.description}</p>
          <button class="add-to-cart-btn" data-id="${item.id}">Добавить в корзину</button>
        </div>
      `;

      const img = card.querySelector('.product-card__img');
      handleSmartImage(img, item.title, item.image);

      // Клик по картинке открывает просмотр
      card.querySelector('.product-card__media').addEventListener('click', () => {
        const currentImg = card.querySelector('img');
        if (currentImg && currentImg.src) {
          openLightbox(currentImg.src, `${item.title} — ${formatPrice(item.price)}`);
        }
      });

      // Клик «Добавить в корзину»
      const addBtn = card.querySelector('.add-to-cart-btn');
      addBtn.addEventListener('click', () => {
        addToCart(item.id);
        addBtn.textContent = 'В корзине ✓';
        addBtn.classList.add('added');
        setTimeout(() => {
          addBtn.textContent = 'Добавить в корзину';
          addBtn.classList.remove('added');
        }, 1200);
      });

      productsGrid.appendChild(card);
    });
  }

  priceRange.addEventListener('input', e => {
    maxPrice = Number(e.target.value);
    priceValue.textContent = formatPrice(maxPrice);
    renderProducts();
  });

  /* =========================================================
     6. ГАЛЕРЕЯ И ЛАЙТБОКС
     ========================================================= */
  const galleryGrid = document.getElementById('galleryGrid');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');

  function renderGallery() {
    galleryGrid.innerHTML = '';
    GALLERY_PHOTOS.forEach(photo => {
      const item = document.createElement('div');
      item.className = 'gallery-item';
      item.innerHTML = `
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy" />
        <div class="gallery-item__caption">${photo.caption}</div>
      `;
      const img = item.querySelector('img');
      handleSmartImage(img, photo.caption, photo.src);

      item.addEventListener('click', () => {
        const currentImg = item.querySelector('img');
        if (currentImg && currentImg.src) {
          openLightbox(currentImg.src, photo.caption);
        }
      });

      galleryGrid.appendChild(item);
    });
  }

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxCaption.textContent = caption;
    lightbox.classList.add('open');
  }

  document.getElementById('lightboxClose').addEventListener('click', () => {
    lightbox.classList.remove('open');
  });

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) lightbox.classList.remove('open');
  });

  /* =========================================================
     7. ИНТЕРАКТИВНАЯ КОРЗИНА И ОФОРМЛЕНИЕ ЗАКАЗА
     ========================================================= */
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartBody = document.getElementById('cartBody');
  const cartFooter = document.getElementById('cartFooter');
  const cartTotalPrice = document.getElementById('cartTotalPrice');
  const headerCartCount = document.getElementById('headerCartCount');
  const floatingCartCount = document.getElementById('floatingCartCount');
  const floatingCartBtn = document.getElementById('floatingCartBtn');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');

  let toastTimer;
  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  function openCart() {
    cartDrawer.classList.add('open');
    cartBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.getElementById('headerCartBtn').addEventListener('click', openCart);
  floatingCartBtn.addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', closeCart);
  cartBackdrop.addEventListener('click', closeCart);

  function saveCart() {
    localStorage.setItem('atelier_flore_cart', JSON.stringify(cart));
  }

  function addToCart(productId) {
    const product = BOUQUETS.find(b => b.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, qty: 1 });
    }

    saveCart();
    updateCartUI();

    floatingCartBtn.classList.remove('bump');
    void floatingCartBtn.offsetWidth;
    floatingCartBtn.classList.add('bump');
    showToast(`«${product.title}» добавлен в корзину`);
  }

  function changeQty(productId, delta) {
    const index = cart.findIndex(item => item.id === productId);
    if (index === -1) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }

    saveCart();
    updateCartUI();
  }

  function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
  }

  function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    headerCartCount.textContent = totalCount;
    floatingCartCount.textContent = totalCount;

    if (cart.length === 0) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          <p style="font-family: var(--font-serif); font-size: 1.6rem; color: var(--text-dark); margin-bottom: 8px;">Ваша корзина пока пуста</p>
          <p>Выберите букет из нашей сезонной коллекции, и мы соберём его специально для вас.</p>
        </div>
      `;
      cartFooter.style.display = 'none';
      return;
    }

    cartFooter.style.display = 'block';
    let totalAmount = 0;
    cartBody.innerHTML = '';

    cart.forEach(cartItem => {
      const product = BOUQUETS.find(b => b.id === cartItem.id);
      if (!product) return;

      const subtotal = product.price * cartItem.qty;
      totalAmount += subtotal;

      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${product.image}" alt="${product.title}" class="cart-item__img" />
        <div>
          <h4 class="cart-item__title">${product.title}</h4>
          <div class="cart-item__price">${formatPrice(product.price)} × ${cartItem.qty} = <strong>${formatPrice(subtotal)}</strong></div>
          <div class="qty-control">
            <button class="qty-btn" data-action="dec" aria-label="Уменьшить">−</button>
            <span>${cartItem.qty}</span>
            <button class="qty-btn" data-action="inc" aria-label="Увеличить">+</button>
          </div>
        </div>
        <button class="remove-item-btn" aria-label="Удалить">Удалить</button>
      `;

      const thumb = row.querySelector('.cart-item__img');
      handleSmartImage(thumb, product.title, product.image, true);

      row.querySelector('[data-action="dec"]').addEventListener('click', () => changeQty(product.id, -1));
      row.querySelector('[data-action="inc"]').addEventListener('click', () => changeQty(product.id, 1));
      row.querySelector('.remove-item-btn').addEventListener('click', () => removeFromCart(product.id));

      cartBody.appendChild(row);
    });

    cartTotalPrice.textContent = formatPrice(totalAmount);
  }

  // Обработка отправки заказа
  const checkoutForm = document.getElementById('checkoutForm');
  checkoutForm.addEventListener('submit', e => {
    e.preventDefault();

    const name = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const address = document.getElementById('customerAddress').value.trim();
    const orderNumber = Math.floor(1000 + Math.random() * 9000);

    cart = [];
    saveCart();
    updateCartUI();
    checkoutForm.reset();

    cartBody.innerHTML = `
      <div class="order-success">
        <p class="section-tag">ЗАКАЗ №${orderNumber} ПРИНЯТ</p>
        <h4>Спасибо, ${name}!</h4>
        <p style="color: var(--text-muted); margin-bottom: 20px;">
          Флорист уже получил вашу заявку. Мы свяжемся с вами по номеру <strong>${phone}</strong> в течение 5 минут для подтверждения доставки по адресу: <em>${address}</em>.
        </p>
        <button class="btn btn--primary" id="continueShoppingBtn">Вернуться в бутик</button>
      </div>
    `;

    document.getElementById('continueShoppingBtn').addEventListener('click', () => {
      closeCart();
      updateCartUI();
    });
  });

  // Инициализация
  renderCategories();
  renderProducts();
  renderGallery();
  updateCartUI();
});