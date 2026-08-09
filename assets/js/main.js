// B on the Rocks — shared site behavior

function applyLang(lang) {
  document.documentElement.setAttribute("lang", lang);
  document.querySelectorAll(".i18n-en").forEach(function (el) {
    el.hidden = lang === "es";
  });
  document.querySelectorAll(".i18n-es").forEach(function (el) {
    el.hidden = lang !== "es";
  });
  document.querySelectorAll("[data-en-text]").forEach(function (el) {
    var v = el.getAttribute("data-" + lang + "-text");
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-en-placeholder]").forEach(function (el) {
    var v = el.getAttribute("data-" + lang + "-placeholder");
    if (v) el.setAttribute("placeholder", v);
  });
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-set-lang") === lang);
  });
  var titleEl = document.querySelector("title");
  if (titleEl) {
    var t = titleEl.getAttribute("data-" + lang);
    if (t) document.title = t;
  }
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    var d = metaDesc.getAttribute("data-" + lang);
    if (d) metaDesc.setAttribute("content", d);
  }
  try {
    localStorage.setItem("botr-lang", lang);
  } catch (e) {}
}

document.addEventListener("DOMContentLoaded", function () {
  var savedLang = "en";
  try {
    savedLang = localStorage.getItem("botr-lang") || "en";
  } catch (e) {}
  applyLang(savedLang);
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-set-lang"));
    });
  });

  var nav = document.getElementById("site-nav");
  var toggle = document.getElementById("nav-toggle");
  var mobileMenu = document.getElementById("mobile-menu");

  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 40) {
      nav.classList.add("nav-solid");
    } else if (!nav.dataset.alwaysSolid) {
      nav.classList.remove("nav-solid");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      mobileMenu.classList.toggle("open");
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
    });
  }

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // ---------- Reserve a Table modal ----------
  var reserveModal = document.getElementById("reserve-modal");
  var reserveForm = document.getElementById("reserve-form");
  var reserveFormState = document.getElementById("reserve-form-state");
  var reserveConfirmState = document.getElementById("reserve-confirm-state");
  var reserveConfirmDetail = document.getElementById("reserve-confirm-detail");
  var dateInput = reserveForm ? reserveForm.querySelector('[name="date"]') : null;

  if (dateInput) {
    var today = new Date();
    var yyyy = today.getFullYear();
    var mm = String(today.getMonth() + 1).padStart(2, "0");
    var dd = String(today.getDate()).padStart(2, "0");
    dateInput.setAttribute("min", yyyy + "-" + mm + "-" + dd);
  }

  function openReserve() {
    if (!reserveModal) return;
    if (reserveForm) reserveForm.reset();
    if (reserveFormState) reserveFormState.classList.remove("hidden");
    if (reserveConfirmState) reserveConfirmState.classList.add("hidden");
    reserveModal.classList.remove("hidden");
    reserveModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeReserve() {
    if (!reserveModal) return;
    reserveModal.classList.add("hidden");
    reserveModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-reserve-open]").forEach(function (btn) {
    btn.addEventListener("click", openReserve);
  });
  document.querySelectorAll("[data-reserve-close]").forEach(function (el) {
    el.addEventListener("click", closeReserve);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeReserve();
  });

  if (reserveForm) {
    reserveForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = reserveForm.querySelector('[name="name"]').value.trim();
      var size = reserveForm.querySelector('[name="size"]');
      var sizeLabel = size.options[size.selectedIndex].text;
      var date = reserveForm.querySelector('[name="date"]').value;
      var time = reserveForm.querySelector('[name="time"]').value;
      var lang = document.documentElement.getAttribute("lang") || "en";

      var dateLabel = date;
      try {
        var parts = date.split("-");
        var d = new Date(parts[0], parts[1] - 1, parts[2]);
        dateLabel = d.toLocaleDateString(lang === "es" ? "es-ES" : "en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
      } catch (err) {}

      var msg =
        lang === "es"
          ? "Gracias, " + name + ". Hemos anotado tu mesa para " + sizeLabel.toLowerCase() + " el " + dateLabel + " a las " + time + ". Te confirmaremos por teléfono en breve."
          : "Thank you, " + name + ". We've noted your table for " + sizeLabel.toLowerCase() + " on " + dateLabel + " at " + time + ". We'll confirm by phone shortly.";

      if (reserveConfirmDetail) reserveConfirmDetail.textContent = msg;
      if (reserveFormState) reserveFormState.classList.add("hidden");
      if (reserveConfirmState) reserveConfirmState.classList.remove("hidden");
    });
  }

  // ---------- FAQ accordion ----------
  document.querySelectorAll(".faq-question").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      if (!item) return;
      item.classList.toggle("open");
    });
  });

  // ---------- Review testimonial slider ----------
  var reviewSlides = document.querySelectorAll(".review-slide");
  var reviewDots = document.querySelectorAll(".review-dot");
  var reviewPrev = document.getElementById("review-prev");
  var reviewNext = document.getElementById("review-next");
  if (reviewSlides.length) {
    var currentReview = 0;
    var showReview = function (index) {
      currentReview = (index + reviewSlides.length) % reviewSlides.length;
      reviewSlides.forEach(function (slide, i) {
        slide.classList.toggle("hidden", i !== currentReview);
      });
      reviewDots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === currentReview);
      });
    };
    reviewDots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        showReview(i);
      });
    });
    if (reviewPrev) reviewPrev.addEventListener("click", function () { showReview(currentReview - 1); });
    if (reviewNext) reviewNext.addEventListener("click", function () { showReview(currentReview + 1); });
    showReview(0);
  }
});
