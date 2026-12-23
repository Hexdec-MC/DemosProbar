(() => {
  // ---------- 1. ANIMACIONES DE APARICIÓN (ESTILO VÉRTICE) ----------
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px' }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  // ---------- 2. MENÚ MÓVIL ----------
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = !drawer.hidden;
      drawer.hidden = isOpen;
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
      menuBtn.textContent = isOpen ? 'Menú' : 'Cerrar';
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = 'Menú';
      });
    });
  }

  // ---------- 3. EFECTO TYPING EN HERO ----------
  const typingEl = document.querySelector('[data-typing]');
  if (typingEl) {
    const frases = [
      'Sistemas SaaS & Apps PWA',
      'Software con Inteligencia Artificial',
      'Soluciones Web Full-Stack',
      'Experiencias Digitales Rápidas'
    ];
    let fraseIdx = 0;
    let charIdx = frases[0].length;
    let borrando = true;

    function tickTyping() {
      const actual = frases[fraseIdx];
      if (borrando) {
        charIdx--;
        typingEl.textContent = actual.substring(0, charIdx);
        if (charIdx === 0) {
          borrando = false;
          fraseIdx = (fraseIdx + 1) % frases.length;
          setTimeout(tickTyping, 400);
          return;
        }
        setTimeout(tickTyping, 35);
      } else {
        charIdx++;
        typingEl.textContent = actual.substring(0, charIdx);
        if (charIdx === actual.length) {
          borrando = true;
          setTimeout(tickTyping, 2200);
          return;
        }
        setTimeout(tickTyping, 65);
      }
    }
    setTimeout(tickTyping, 2000);
  }

  // ---------- 4. RENDERIZADO DE DEMOS Y FILTROS ----------
  const grid = document.querySelector('[data-demos-grid]');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectSelect = document.querySelector('#contact-project-select');

  function renderDemos(filtro = 'all') {
    if (!grid || typeof PROYECTOS_HEXDEC === 'undefined') return;

    const filtrados = filtro === 'all'
      ? PROYECTOS_HEXDEC
      : PROYECTOS_HEXDEC.filter((p) => p.categorias.includes(filtro));

    grid.innerHTML = filtrados.map((p) => `
      <article class="demo-card">
        <div class="demo-card__media">
          <img src="${p.imagen}" alt="Vista previa de ${p.titulo}" loading="lazy" />
          <div class="demo-badges">
            ${p.esPWA ? '<span class="badge-pill badge-pill--pwa">PWA Instalable</span>' : ''}
            ${p.loginGoogle ? '<span class="badge-pill">Google Login</span>' : ''}
          </div>
        </div>

        <div class="demo-card__body">
          <h3>${p.titulo}</h3>
          <p class="demo-problem"><strong>Solución:</strong> ${p.problema}</p>

          <div class="demo-techs">
            ${p.tecnologias.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
          </div>

          <div class="demo-card__actions">
            <button type="button" class="btn-video" data-open-video="${p.id}">
              ▶ Ver Tutorial
            </button>
            <a href="${p.urlDemo}" target="_blank" rel="noopener" class="btn-card">
              Probar Demo ↗
            </a>
          </div>
        </div>
      </article>
    `).join('');
  }

  // Llenar opciones del select de contacto automáticamente
  if (projectSelect && typeof PROYECTOS_HEXDEC !== 'undefined') {
    PROYECTOS_HEXDEC.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.titulo;
      opt.textContent = `Sistema similar a: ${p.titulo}`;
      projectSelect.appendChild(opt);
    });
  }

  // Eventos de filtros
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderDemos(btn.dataset.filter);
    });
  });

  renderDemos();

  // ---------- 5. MODAL DE VIDEO YOUTUBE (LAZY LOAD) ----------
  const modal = document.querySelector('[data-video-modal]');
  const modalTitle = document.querySelector('[data-modal-title]');
  const videoContainer = document.querySelector('[data-video-container]');
  const modalDemoLink = document.querySelector('[data-modal-demo-link]');
  const closeModalBtn = document.querySelector('[data-close-modal]');

  function cerrarModalVideo() {
    if (!modal) return;
    modal.close();
    if (videoContainer) videoContainer.innerHTML = ''; // Detiene el video y libera memoria
  }

  if (grid && modal) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-video]');
      if (!btn) return;

      const proyecto = PROYECTOS_HEXDEC.find((p) => p.id === btn.dataset.openVideo);
      if (!proyecto) return;

      if (modalTitle) modalTitle.textContent = proyecto.titulo;
      if (modalDemoLink) modalDemoLink.href = proyecto.urlDemo;

      if (videoContainer) {
        videoContainer.innerHTML = `
          <iframe
            src="https://youtube-nocookie.com{proyecto.youtubeId}?autoplay=1&rel=0"
            title="Tutorial de ${proyecto.titulo}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
          </iframe>
        `;
      }
      modal.showModal();
    });

    closeModalBtn?.addEventListener('click', cerrarModalVideo);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) cerrarModalVideo(); // Cierra al tocar fuera del cuadro
    });
    modal.addEventListener('close', () => {
      if (videoContainer) videoContainer.innerHTML = '';
    });
  }

  // ---------- 6. PESTAÑAS GUÍA DE INSTALACIÓN PWA ----------
  const pwaTabs = document.querySelectorAll('[data-os]');
  const pwaLists = document.querySelectorAll('[data-pwa-steps]');

  pwaTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const os = tab.dataset.os;
      pwaTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');

      pwaLists.forEach((list) => {
        list.hidden = list.dataset.pwaSteps !== os;
      });
    });
  });

  // ---------- 7. FORMULARIO DE CONTACTO DIRECTO A WHATSAPP ----------
  const contactForm = document.querySelector('[data-contact-form]');
  const formStatus = document.querySelector('[data-form-status]');
  const TU_NUMERO_WHATSAPP = '51999999999'; // <-- Reemplaza con tu número (código país + número, sin +)

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const nombre = data.get('nombre');
      const proyecto = data.get('proyecto');
      const mensaje = data.get('mensaje');

      const texto = `Hola Hex, soy *${nombre}*. Me interesa: *${proyecto}*. %0A%0AConsulta: ${mensaje}`;
      const urlWa = `https://wa.me{TU_NUMERO_WHATSAPP}?text=${encodeURIComponent(texto).replace(/%250A/g, '%0A')}`;

      if (formStatus) formStatus.textContent = 'Redirigiendo a WhatsApp...';
      window.open(urlWa, '_blank', 'noopener');
      contactForm.reset();
    });
  }
})();
