// Settings Management System
// Handles earnings display, theme switching, and contrast adjustments

// Load and display earnings
function loadEarnings() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  const stats = JSON.parse(
    localStorage.getItem("userStats_" + currentUser.email),
  ) || {
    totalEarnings: 0,
    craftsSold: 0,
    activeListings: 0,
  };

  const earningsAmount = document.getElementById("totalEarnings");
  const craftsSoldAmount = document.getElementById("craftsSold");
  const activeListingsAmount = document.getElementById("activeListings");

  if (earningsAmount) {
    earningsAmount.textContent = `₹${stats.totalEarnings.toLocaleString()}`;
  }
  if (craftsSoldAmount) {
    craftsSoldAmount.textContent = stats.craftsSold;
  }
  if (activeListingsAmount) {
    activeListingsAmount.textContent = stats.activeListings;
  }
}

// Load saved preferences
function loadPreferences() {
  const theme = localStorage.getItem("userTheme") || "dark";
  const contrast = localStorage.getItem("userContrast") || "normal";

  // Set theme radio button
  const themeRadio = document.querySelector(
    `input[name="theme"][value="${theme}"]`,
  );
  if (themeRadio) {
    themeRadio.checked = true;
    applyTheme(theme);
  }

  // Set contrast radio button
  const contrastRadio = document.querySelector(
    `input[name="contrast"][value="${contrast}"]`,
  );
  if (contrastRadio) {
    contrastRadio.checked = true;
    applyContrast(contrast);
  }

  // Add event listeners
  document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      applyTheme(e.target.value);
    });
  });

  document.querySelectorAll('input[name="contrast"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      applyContrast(e.target.value);
    });
  });
}

// Apply theme to entire page
function applyTheme(theme) {
  const html = document.documentElement;
  const body = document.body;

  if (theme === "light") {
    body.classList.add("light-mode");
  } else {
    body.classList.remove("light-mode");
  }

  // Update all pages in the application
  localStorage.setItem("userTheme", theme);
}

// Apply contrast to entire page
function applyContrast(contrast) {
  const body = document.body;

  if (contrast === "high") {
    body.classList.add("high-contrast");
  } else {
    body.classList.remove("high-contrast");
  }

  // Update all pages in the application
  localStorage.setItem("userContrast", contrast);
}

// Save settings
function saveSettings() {
  const selectedTheme = document.querySelector(
    'input[name="theme"]:checked',
  )?.value;
  const selectedContrast = document.querySelector(
    'input[name="contrast"]:checked',
  )?.value;

  if (selectedTheme) {
    localStorage.setItem("userTheme", selectedTheme);
    applyTheme(selectedTheme);
  }

  if (selectedContrast) {
    localStorage.setItem("userContrast", selectedContrast);
    applyContrast(selectedContrast);
  }

  // Show success message
  showToast("Settings saved successfully!");
  closeSettings();
}

// Close settings modal
function closeSettings() {
  const modal = document.getElementById("settingsModal");
  if (modal) {
    modal.classList.remove("show");
    setTimeout(() => {
      modal.remove();
    }, 300);
  }
}

// Show toast message (utility)
function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// Initialize settings on page load
document.addEventListener("DOMContentLoaded", function () {
  loadEarnings();
  loadPreferences();

  // Close modal when clicking outside
  const modal = document.getElementById("settingsModal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeSettings();
      }
    });

    // Close on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("show")) {
        closeSettings();
      }
    });
  }
});
