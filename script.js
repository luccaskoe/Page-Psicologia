/* ===================================================================
   GIOVANNA VENACIO PSICOLOGIA — SCRIPT
   Menu mobile · header no scroll · scroll reveal · carrossel · accordion
=================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /*  Rodapé: ano automático  */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /*  Header: efeito ao rolar  */
  const header = document.getElementById("header");
  const toggleHeaderState = () => {
    header.classList.toggle("header--scrolled", window.scrollY > 24);
  };
  toggleHeaderState();
  window.addEventListener("scroll", toggleHeaderState, { passive: true });

  /*  Menu mobile  */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  const closeMenu = () => {
    nav.classList.remove("is-open");
    burger.classList.remove("is-active");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menu");
  };

  /* Adiciona o X para o menu aberto */
  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");

    burger.classList.toggle("is-active", isOpen);

    burger.setAttribute("aria-expanded", String(isOpen));

    burger.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");

    /* Fecha menu ao apertar fora */
    document.addEventListener("click", (event) => {
      const clickedInsideMenu = nav.contains(event.target);

      const clickedBurger = burger.contains(event.target);

      if (
        nav.classList.contains("is-open") &&
        !clickedInsideMenu &&
        !clickedBurger
      ) {
        closeMenu();
      }
    });
  });

  nav
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", closeMenu));

  /*  Scroll reveal (IntersectionObserver) */
  const revealEls = document.querySelectorAll(".reveal");

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /*  Accordion (FAQ)  */
  const accordionItems = document.querySelectorAll(".accordion__item");

  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion__trigger");
    const panel = item.querySelector(".accordion__panel");

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      // Fecha os outros itens abertos (comportamento de accordion único)
      accordionItems.forEach((other) => {
        if (other !== item) {
          other
            .querySelector(".accordion__trigger")
            .setAttribute("aria-expanded", "false");
          other.querySelector(".accordion__panel").style.maxHeight = null;
        }
      });

      trigger.setAttribute("aria-expanded", String(!isOpen));
      panel.style.maxHeight = isOpen ? null : `${panel.scrollHeight}px`;
    });
  });

  /*  Carrossel de depoimentos  */

  const carousel = document.getElementById("carousel");
  const track = document.getElementById("carouselTrack");
  const dotsWrap = document.getElementById("carouselDots");

  if (carousel && track && dotsWrap) {
    const slides = Array.from(track.children);

    let current = 0;
    let autoplayTimer = null;

    /* Criar indicadores  */

    slides.forEach((_, index) => {
      const dot = document.createElement("button");

      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Ver depoimento ${index + 1}`);

      dot.setAttribute("aria-selected", index === 0 ? "true" : "false");

      dot.addEventListener("click", () => {
        goTo(index);
        restartAutoplay();
      });

      dotsWrap.appendChild(dot);
    });

    const dots = Array.from(dotsWrap.children);

    /* Trocar depoimento  */

    function goTo(index) {
      current = (index + slides.length) % slides.length;

      track.style.transform = `translateX(-${current * 100}%)`;

      dots.forEach((dot, index) => {
        dot.setAttribute("aria-selected", String(index === current));
      });
    }

    /*  Iniciar autoplay  */

    function startAutoplay() {
      if (prefersReducedMotion) return;

      if (autoplayTimer) return;

      autoplayTimer = setInterval(() => {
        goTo(current + 1);
      }, 6000);
    }

    /*  Parar autoplay  */

    function stopAutoplay() {
      clearInterval(autoplayTimer);

      autoplayTimer = null;
    }

    /*  Reiniciar autoplay  */

    function restartAutoplay() {
      stopAutoplay();

      startAutoplay();
    }

    /*  Inicia automaticamente  */

    startAutoplay();

    /*  Pausa quando a aba não está ativa  */

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });
  }

  /*  Smooth scroll com offset do header fixo  */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const headerOffset = 84;
      const top =
        target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });
});
