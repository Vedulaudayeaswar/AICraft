// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", function () {
  console.log("🎨 AICraft Middlemen Page Loaded!");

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

  // Middlemen data
  const middlemen = [
    {
      name: "Rajesh Kumar",
      experience: "8 years",
      avatar: "👨‍💼",
      rating: 4.8,
      deals: 156,
      online: true,
      specialization: "Textiles & Sarees",
    },
    {
      name: "Amit Sharma",
      experience: "5 years",
      avatar: "👨‍💼",
      rating: 4.6,
      deals: 98,
      online: true,
      specialization: "Sculptures",
    },
    {
      name: "Priya Patel",
      experience: "10 years",
      avatar: "👩‍💼",
      rating: 4.9,
      deals: 203,
      online: false,
      specialization: "Paintings & Art",
    },
    {
      name: "Sunil Mehta",
      experience: "3 years",
      avatar: "👨",
      rating: 4.5,
      deals: 67,
      online: true,
      specialization: "Pottery",
    },
    {
      name: "Kavita Singh",
      experience: "6 years",
      avatar: "👩",
      rating: 4.7,
      deals: 124,
      online: true,
      specialization: "Woodwork",
    },
    {
      name: "Arjun Reddy",
      experience: "12 years",
      avatar: "👨‍💼",
      rating: 5.0,
      deals: 312,
      online: false,
      specialization: "All Categories",
    },
    {
      name: "Meera Krishnan",
      experience: "7 years",
      avatar: "👩‍💼",
      rating: 4.8,
      deals: 178,
      online: true,
      specialization: "Handicrafts",
    },
    {
      name: "Vikram Singh",
      experience: "4 years",
      avatar: "👨",
      rating: 4.6,
      deals: 89,
      online: true,
      specialization: "Textiles",
    },
    {
      name: "Anjali Desai",
      experience: "9 years",
      avatar: "👩",
      rating: 4.9,
      deals: 245,
      online: false,
      specialization: "Traditional Art",
    },
    {
      name: "Rohit Kapoor",
      experience: "6 years",
      avatar: "👨‍💼",
      rating: 4.7,
      deals: 143,
      online: true,
      specialization: "Sculptures",
    },
    {
      name: "Sanjana Iyer",
      experience: "5 years",
      avatar: "👩‍💼",
      rating: 4.8,
      deals: 112,
      online: true,
      specialization: "Pottery & Ceramics",
    },
    {
      name: "Karan Malhotra",
      experience: "11 years",
      avatar: "👨",
      rating: 4.9,
      deals: 267,
      online: false,
      specialization: "Luxury Crafts",
    },
  ];

  const grid = document.getElementById("middlemenGrid");

  // Function to generate star rating
  function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = "";

    for (let i = 0; i < fullStars; i++) {
      stars += "⭐";
    }

    if (hasHalfStar && fullStars < 5) {
      stars += "⭐";
    }

    return stars;
  }

  // Render middlemen cards
  middlemen.forEach((person, index) => {
    const card = document.createElement("div");
    card.className = "middleman-card";

    // Add staggered animation
    card.style.opacity = "0";
    card.style.transform = "translateY(20px)";

    const stars = generateStars(person.rating);

    card.innerHTML = `
      <div class="avatar">${person.avatar}</div>
      <div class="middleman-name">${person.name}</div>
      <div class="experience">📅 ${person.experience} experience</div>
      <div class="rating">
        ${stars}
        <span class="rating-text">${person.rating}</span>
      </div>
      <div class="status-badge ${person.online ? "" : "offline"}">
        ${person.online ? "🟢 Online" : "🔴 Offline"}
      </div>
      <div style="color: #888; font-size: 13px; margin-top: 10px;">
        ${person.specialization}
      </div>
      <div class="stats">
        <div class="stat">
          <div class="stat-number-small">${person.deals}</div>
          <div class="stat-label-small">Deals</div>
        </div>
        <div class="stat">
          <div class="stat-number-small">${person.rating}</div>
          <div class="stat-label-small">Rating</div>
        </div>
      </div>
      <button class="contact-btn" onclick="alert('Contact feature coming soon for ${
        person.name
      }!')">
        📧 Contact
      </button>
    `;

    // Add click animation
    card.addEventListener("click", function (e) {
      if (!e.target.classList.contains("contact-btn")) {
        this.style.transform = "scale(0.98) translateY(-10px)";
        setTimeout(() => {
          this.style.transform = "";
        }, 200);
      }
    });

    grid.appendChild(card);

    // Staggered fade-in animation
    setTimeout(() => {
      card.style.transition = "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)";
      card.style.opacity = "1";
      card.style.transform = "translateY(0)";
    }, index * 100);
  });

  // Language selector is now handled by lang.js

  // Animate stats on page load
  const statCards = document.querySelectorAll(".stat-card");
  statCards.forEach((card, index) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(30px)";

    setTimeout(
      () => {
        card.style.transition = "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)";
        card.style.opacity = "1";
        card.style.transform = "translateY(0)";
      },
      200 + index * 100,
    );
  });

  // Add observer for scroll animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  // Observe all middleman cards
  document.querySelectorAll(".middleman-card").forEach((card) => {
    observer.observe(card);
  });
});
