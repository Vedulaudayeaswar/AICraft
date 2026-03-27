// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", function () {
  console.log("🎨 AICraft JavaScript Loaded!");

  // Audio button functionality
  const audioButton = document.getElementById("audioButton");
  const headerAudio = document.getElementById("headerAudio");

  if (audioButton && headerAudio) {
    audioButton.addEventListener("click", function () {
      if (headerAudio.paused) {
        headerAudio.play();
      } else {
        headerAudio.pause();
        headerAudio.currentTime = 0;
      }
    });
  }

  // Dropdown functionality
  const dropdown = document.getElementById("craftsDropdown");
  const dropdownMenu = document.getElementById("craftsMenu");

  if (dropdown && dropdownMenu) {
    dropdown.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdown.classList.toggle("active");
      dropdownMenu.classList.toggle("show");
    });

    document.addEventListener("click", () => {
      dropdown.classList.remove("active");
      dropdownMenu.classList.remove("show");
    });

    dropdownMenu.addEventListener("click", (e) => {
      e.stopPropagation();
    });
  }

  // Smooth Scroll for Navigation Links
  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href.startsWith("#")) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });

  // Button Click Animations
  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("click", function (e) {
      let ripple = document.createElement("span");
      ripple.classList.add("ripple");
      this.appendChild(ripple);

      let x = e.clientX - e.target.offsetLeft;
      let y = e.clientY - e.target.offsetTop;

      ripple.style.left = x + "px";
      ripple.style.top = y + "px";

      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // Get Started Button Action
  const getStartedBtn = document.querySelector(".btn-primary");
  if (getStartedBtn) {
    getStartedBtn.addEventListener("click", () => {
      window.location.href = "login.html";
    });
  }

  // Browse Crafts Button Action
  const exploreBtn = document.querySelector(".btn-secondary");
  if (exploreBtn) {
    exploreBtn.addEventListener("click", () => {
      window.location.href = "crafts.html";
    });
  }

  // Language selector is now handled by lang.js

  // Add Intersection Observer for stat items
  const statObserverOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, statObserverOptions);

  // Observe stat items
  document.querySelectorAll(".stat-item").forEach((item) => {
    item.style.opacity = "0";
    item.style.transform = "translateY(20px)";
    item.style.transition = "all 0.6s ease";
    statObserver.observe(item);
  });

  // ==================== 1. HEADER SHRINK (FIXED) ====================
  const header = document.getElementById("main-header");

  console.log("🔍 Checking header element:", header);

  if (header) {
    console.log("✅ Header found! Setting up scroll listener...");

    // Test function
    window.testHeaderShrink = function () {
      header.classList.add("scrolled");
      console.log("🧪 Test: Added 'scrolled' class to header");
      setTimeout(() => {
        header.classList.remove("scrolled");
        console.log("🧪 Test: Removed 'scrolled' class from header");
      }, 2000);
    };

    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY > 100) {
          if (!header.classList.contains("scrolled")) {
            console.log("📏 Scroll > 100px - Adding 'scrolled' class");
            header.classList.add("scrolled");
          }
        } else {
          if (header.classList.contains("scrolled")) {
            console.log("📏 Scroll < 100px - Removing 'scrolled' class");
            header.classList.remove("scrolled");
          }
        }
      },
      { passive: true },
    );

    console.log("✅ Header scroll listener attached!");
  } else {
    console.error("❌ Header element with id='main-header' not found!");
  }

  // ==================== 2. FEATURE CARDS STACKING (FIXED) ====================
  const featuresViewport = document.querySelector(".features-viewport");
  const featureCards = document.querySelectorAll(".feature-card");
  const totalFeatures = featureCards.length;

  console.log("🔍 Checking features section:");
  console.log("  - Viewport:", featuresViewport);
  console.log("  - Cards found:", featureCards.length);

  function updateFeatureCards() {
    if (!featuresViewport || featureCards.length === 0) return;

    const rect = featuresViewport.getBoundingClientRect();
    const viewportHeight = featuresViewport.offsetHeight;
    const windowHeight = window.innerHeight;

    const scrollProgress = -rect.top / (viewportHeight - windowHeight);
    const progress = Math.max(0, Math.min(1, scrollProgress));

    const activeIndex = Math.min(
      Math.floor(progress * totalFeatures),
      totalFeatures - 1,
    );

    featureCards.forEach((card, index) => {
      const diff = index - activeIndex;

      if (diff < 0) {
        card.classList.add("passed");
        card.setAttribute("data-index", "-1");
      } else {
        card.classList.remove("passed");
        card.setAttribute("data-index", diff.toString());
      }
    });
  }

  if (featuresViewport && featureCards.length > 0) {
    console.log("✅ Features section found! Setting up scroll listener...");

    let featureTimeout;
    window.addEventListener(
      "scroll",
      () => {
        if (featureTimeout) cancelAnimationFrame(featureTimeout);
        featureTimeout = requestAnimationFrame(updateFeatureCards);
      },
      { passive: true },
    );

    updateFeatureCards();
    console.log("✅ Feature cards scroll listener attached!");
  } else {
    console.warn("⚠️ Features section not found or no cards present");
  }

  // ==================== BEFORE/AFTER AICRAFT TRANSFORMATION ====================
  const transformSection = document.querySelector(".transformation-section");
  const stickyContainer = document.querySelector(".sticky-container");
  const sectionHeading = document.querySelector(".transform-heading");
  const beforeBadge = document.querySelector(".before-badge");
  const afterBadge = document.querySelector(".after-badge");
  const sadImages = document.querySelectorAll(".sad-image");
  const happyImages = document.querySelectorAll(".happy-image");
  const sadTexts = document.querySelectorAll(".sad-text");
  const happyTexts = document.querySelectorAll(".happy-text");
  const transformCards = document.querySelectorAll(".transform-card");

  if (transformSection && stickyContainer) {
    let autoTransformTriggered = false;
    let animationProgress = 0;
    let isAnimating = false;
    let isLocked = false; // Lock state after animation completes

    // Easing function for smoother transitions
    function easeInOutQuad(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    // Apply transformation effects based on progress value
    function applyTransformationEffects(easedProgress) {
      // Update background color (black #000000 to lighter #1a1a1a)
      const bgFrom = 0; // Black
      const bgTo = 26; // Dark gray #1a1a1a
      const bgColor = Math.round(bgFrom + (bgTo - bgFrom) * easedProgress);
      transformSection.style.backgroundColor = `rgb(${bgColor}, ${bgColor}, ${bgColor})`;

      // Update sticky container background
      stickyContainer.style.backgroundColor = `rgb(${bgColor}, ${bgColor}, ${bgColor})`;

      // Update text color (white stays white, but can add subtle change)
      const textColor = Math.round(255 - easedProgress * 30); // Slight darkening
      const textRGB = `rgb(${textColor}, ${textColor}, ${textColor})`;
      stickyContainer.style.color = textRGB;

      // Cross-fade images (sad to happy)
      sadImages.forEach((img) => {
        img.style.opacity = 1 - easedProgress;
      });

      happyImages.forEach((img) => {
        img.style.opacity = easedProgress;
      });

      // Cross-fade text
      sadTexts.forEach((text) => {
        text.style.opacity = 1 - easedProgress;
      });

      happyTexts.forEach((text) => {
        text.style.opacity = easedProgress;
      });

      // Update state badges
      if (easedProgress > 0.5) {
        if (beforeBadge) beforeBadge.classList.remove("active");
        if (afterBadge) afterBadge.classList.add("active");
      } else {
        if (beforeBadge) beforeBadge.classList.add("active");
        if (afterBadge) afterBadge.classList.remove("active");
      }

      // Update box shadow based on transformation
      const shadowOpacity = 0.4 - easedProgress * 0.25;
      document.querySelectorAll(".image-container").forEach((container) => {
        container.style.boxShadow = `0 8px 32px rgba(0, 0, 0, ${shadowOpacity})`;
      });

      // Update card borders and glow
      transformCards.forEach((card) => {
        if (easedProgress > 0.5) {
          card.style.borderColor = `rgba(255, 107, 53, ${easedProgress * 0.4})`;
          card.style.boxShadow = `0 15px 50px rgba(255, 107, 53, ${
            easedProgress * 0.2
          })`;
          card.style.transform = `translateY(-${easedProgress * 5}px)`;
        } else {
          card.style.borderColor = "rgba(255, 255, 255, 0.08)";
          card.style.boxShadow = "none";
          card.style.transform = "translateY(0)";
        }
      });

      // Update card titles color
      document.querySelectorAll(".card-title").forEach((title) => {
        if (easedProgress > 0.6) {
          title.style.color = `rgb(255, ${
            107 - Math.round(easedProgress * 20)
          }, 53)`;
        } else {
          title.style.color = "#ffffff";
        }
      });
    }

    // Auto-animation function
    function animateTransformation() {
      const duration = 1500; // 1.5 seconds for smooth animation
      const startTime = performance.now();

      function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const rawProgress = Math.min(elapsed / duration, 1);
        animationProgress = easeInOutQuad(rawProgress);

        applyTransformationEffects(animationProgress);

        if (rawProgress < 1) {
          requestAnimationFrame(animate);
        } else {
          isAnimating = false;
          isLocked = true; // Lock the state at happy/transformed
          console.log("✅ Transformation locked in AFTER state");
        }
      }

      isAnimating = true;
      requestAnimationFrame(animate);
    }

    // Check if section is in viewport and trigger auto-transformation
    function checkAutoTransform() {
      const rect = transformSection.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Check if section is visible (at least 30% in viewport)
      const isVisible =
        rect.top < windowHeight * 0.7 && rect.bottom > windowHeight * 0.3;

      if (isVisible && !autoTransformTriggered) {
        autoTransformTriggered = true;
        // Wait 2 seconds, then start animation
        setTimeout(() => {
          animateTransformation();
        }, 2000);
      }
    }

    function updateTransformation() {
      const rect = transformSection.getBoundingClientRect();
      const sectionTop = transformSection.offsetTop;
      const sectionHeight = transformSection.offsetHeight;
      const windowHeight = window.innerHeight;
      const scrollY = window.scrollY;

      // Only calculate when section is in viewport
      if (rect.bottom < 0 || rect.top > windowHeight) return;

      // Check for auto-transform trigger
      checkAutoTransform();

      // If locked in happy state, keep it locked
      if (isLocked) {
        applyTransformationEffects(1); // Keep at fully transformed state
        return;
      }

      // If auto-animation is running, skip scroll-based updates
      if (isAnimating) return;

      // Phase 1: First 100vh is reveal phase (normal scroll)
      // Phase 2: Remaining 200vh is transformation phase
      const revealThreshold = windowHeight;
      const scrolledIntoSection = scrollY - sectionTop;
      const transformationDistance = sectionHeight - revealThreshold;

      // Calculate transformation progress (0 = just revealed, 1 = fully transformed)
      let progress =
        (scrolledIntoSection - revealThreshold) / transformationDistance;
      progress = Math.max(0, Math.min(1, progress));

      // Apply easing for smoother feel
      const easedProgress = easeInOutQuad(progress);

      // Update background color (black #000000 to lighter #1a1a1a)
      const bgFrom = 0; // Black
      const bgTo = 26; // Dark gray #1a1a1a
      const bgColor = Math.round(bgFrom + (bgTo - bgFrom) * easedProgress);
      transformSection.style.backgroundColor = `rgb(${bgColor}, ${bgColor}, ${bgColor})`;

      // Update sticky container background
      stickyContainer.style.backgroundColor = `rgb(${bgColor}, ${bgColor}, ${bgColor})`;

      // Update text color (white stays white, but can add subtle change)
      const textColor = Math.round(255 - easedProgress * 30); // Slight darkening
      const textRGB = `rgb(${textColor}, ${textColor}, ${textColor})`;
      stickyContainer.style.color = textRGB;

      // Cross-fade images (sad to happy)
      sadImages.forEach((img) => {
        img.style.opacity = 1 - easedProgress;
      });

      happyImages.forEach((img) => {
        img.style.opacity = easedProgress;
      });

      // Cross-fade text
      sadTexts.forEach((text) => {
        text.style.opacity = 1 - easedProgress;
      });

      happyTexts.forEach((text) => {
        text.style.opacity = easedProgress;
      });

      // Update state badges
      if (easedProgress > 0.5) {
        if (beforeBadge) beforeBadge.classList.remove("active");
        if (afterBadge) afterBadge.classList.add("active");
      } else {
        if (beforeBadge) beforeBadge.classList.add("active");
        if (afterBadge) afterBadge.classList.remove("active");
      }

      // Update box shadow based on transformation
      const shadowOpacity = 0.4 - easedProgress * 0.25;
      document.querySelectorAll(".image-container").forEach((container) => {
        container.style.boxShadow = `0 8px 32px rgba(0, 0, 0, ${shadowOpacity})`;
      });

      // Update card borders and glow
      transformCards.forEach((card) => {
        if (easedProgress > 0.5) {
          card.style.borderColor = `rgba(255, 107, 53, ${easedProgress * 0.4})`;
          card.style.boxShadow = `0 15px 50px rgba(255, 107, 53, ${
            easedProgress * 0.2
          })`;
          card.style.transform = `translateY(-${easedProgress * 5}px)`;
        } else {
          card.style.borderColor = "rgba(255, 255, 255, 0.08)";
          card.style.boxShadow = "none";
          card.style.transform = "translateY(0)";
        }
      });

      // Update card titles color
      document.querySelectorAll(".card-title").forEach((title) => {
        if (easedProgress > 0.6) {
          title.style.color = `rgb(255, ${
            107 - Math.round(easedProgress * 20)
          }, 53)`;
        } else {
          title.style.color = "#ffffff";
        }
      });
    }

    // Performance-optimized scroll handler
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateTransformation();
          ticking = false;
        });
        ticking = true;
      }
    });

    // Initialize
    updateTransformation();
  }

  console.log("✅ AICraft - All scroll effects loaded successfully!");
  console.log("📊 Elements found:");
  console.log("  - Header:", header ? "✓" : "✗");
  console.log("  - Features viewport:", featuresViewport ? "✓" : "✗");
  console.log("  - Feature cards:", featureCards.length);

  // ==================== TESTIMONIALS CAROUSEL ====================
  const carouselTrack = document.querySelector(".carousel-track");

  if (carouselTrack) {
    // Adjust speed based on number of cards
    const cardCount = document.querySelectorAll(".testimonial-card").length / 2;
    const animationDuration = cardCount * 8; // 8 seconds per card
    carouselTrack.style.animationDuration = `${animationDuration}s`;

    // Add touch/drag support for mobile
    let isDown = false;
    let startX;
    let scrollLeft;

    carouselTrack.addEventListener("mousedown", (e) => {
      isDown = true;
      carouselTrack.style.cursor = "grabbing";
      startX = e.pageX - carouselTrack.offsetLeft;
      scrollLeft = carouselTrack.scrollLeft;
      carouselTrack.style.animationPlayState = "paused";
    });

    carouselTrack.addEventListener("mouseleave", () => {
      isDown = false;
      carouselTrack.style.cursor = "grab";
      carouselTrack.style.animationPlayState = "running";
    });

    carouselTrack.addEventListener("mouseup", () => {
      isDown = false;
      carouselTrack.style.cursor = "grab";
      carouselTrack.style.animationPlayState = "running";
    });

    carouselTrack.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - carouselTrack.offsetLeft;
      const walk = (x - startX) * 2;
      carouselTrack.scrollLeft = scrollLeft - walk;
    });

    console.log("✅ Testimonials carousel initialized!");
  }
});

// Add error handler
window.addEventListener("error", function (e) {
  console.error("❌ JavaScript Error:", e.message);
});
