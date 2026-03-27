// Profile Management System
// Handles user profile, avatar selection, and session management

// Check if user is logged in and update header
function updateHeaderProfile() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const userProfile = JSON.parse(localStorage.getItem("userProfile"));

  const loginLink = document.querySelector('nav a[href="login.html"]');
  if (!loginLink) return;

  if (currentUser) {
    // User is logged in - show profile
    const fullName = `${currentUser.firstname} ${currentUser.lastname}`;
    const avatar = userProfile?.avatar || "../images/avatars/avatar1.svg";
    const isCustom = userProfile?.isCustomAvatar || false;

    // Replace login link with profile dropdown
    const profileHTML = `
      <div class="profile-dropdown" id="profileDropdown">
        <div class="profile-trigger">
          <img src="${avatar}" alt="${fullName}" class="profile-avatar" id="profileAvatar">
          <span class="profile-name">${currentUser.firstname}</span>
          <span class="profile-arrow">▼</span>
        </div>
        <div class="profile-menu" id="profileMenu">
          <div class="profile-menu-header">
            <img src="${avatar}" alt="${fullName}" class="profile-menu-avatar">
            <div class="profile-menu-info">
              <div class="profile-menu-name">${fullName}</div>
              <div class="profile-menu-email">${currentUser.email}</div>
              <div class="profile-menu-type">${currentUser.usertype}</div>
            </div>
          </div>
          <div class="profile-menu-divider"></div>
          <a href="#" class="profile-menu-item" onclick="openAvatarSelector(event)">
            <i class="fas fa-user-circle"></i> Change Avatar
          </a>
          <a href="#" class="profile-menu-item" onclick="openSettings(event)">
            <i class="fas fa-cog"></i> Settings
          </a>
          <div class="profile-menu-divider"></div>
          <a href="#" class="profile-menu-item logout" onclick="handleLogout(event)">
            <i class="fas fa-sign-out-alt"></i> Logout
          </a>
        </div>
      </div>
    `;

    loginLink.outerHTML = profileHTML;

    // Add event listeners
    setTimeout(() => {
      const profileDropdown = document.getElementById("profileDropdown");
      const profileMenu = document.getElementById("profileMenu");

      if (profileDropdown && profileMenu) {
        profileDropdown.addEventListener("click", (e) => {
          e.stopPropagation();
          profileDropdown.classList.toggle("active");
          profileMenu.classList.toggle("show");
        });

        document.addEventListener("click", () => {
          profileDropdown.classList.remove("active");
          profileMenu.classList.remove("show");
        });

        profileMenu.addEventListener("click", (e) => {
          e.stopPropagation();
        });
      }
    }, 100);
  }
}

// Open avatar selector modal
function openAvatarSelector(event) {
  if (event) event.preventDefault();

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const userProfile = JSON.parse(localStorage.getItem("userProfile")) || {};

  // Create modal if it doesn't exist
  let modal = document.getElementById("avatarModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "avatarModal";
    modal.className = "avatar-modal";
    document.body.appendChild(modal);
  }

  const currentAvatar = userProfile.avatar || "../images/avatars/avatar1.svg";

  modal.innerHTML = `
    <div class="avatar-modal-content">
      <div class="avatar-modal-header">
        <h2>Choose Your Avatar</h2>
        <button class="avatar-modal-close" onclick="closeAvatarSelector()">&times;</button>
      </div>
      
      <div class="avatar-modal-body">
        <div class="avatar-preview-section">
          <div class="avatar-preview-label">Current Avatar</div>
          <img src="${currentAvatar}" alt="Current Avatar" class="avatar-preview" id="avatarPreview">
          <div class="avatar-preview-name">${currentUser.firstname} ${currentUser.lastname}</div>
        </div>
        
        <div class="avatar-selection-section">
          <h3>Select from Avatars</h3>
          <div class="avatar-grid">
            <div class="avatar-option ${currentAvatar.includes("avatar1.svg") ? "selected" : ""}" onclick="selectAvatar('../images/avatars/avatar1.svg', false)">
              <img src="../images/avatars/avatar1.svg" alt="Avatar 1">
            </div>
            <div class="avatar-option ${currentAvatar.includes("avatar2.svg") ? "selected" : ""}" onclick="selectAvatar('../images/avatars/avatar2.svg', false)">
              <img src="../images/avatars/avatar2.svg" alt="Avatar 2">
            </div>
            <div class="avatar-option ${currentAvatar.includes("avatar3.svg") ? "selected" : ""}" onclick="selectAvatar('../images/avatars/avatar3.svg', false)">
              <img src="../images/avatars/avatar3.svg" alt="Avatar 3">
            </div>
            <div class="avatar-option ${currentAvatar.includes("avatar4.svg") ? "selected" : ""}" onclick="selectAvatar('../images/avatars/avatar4.svg', false)">
              <img src="../images/avatars/avatar4.svg" alt="Avatar 4">
            </div>
            <div class="avatar-option ${currentAvatar.includes("avatar5.svg") ? "selected" : ""}" onclick="selectAvatar('../images/avatars/avatar5.svg', false)">
              <img src="../images/avatars/avatar5.svg" alt="Avatar 5">
            </div>
            <div class="avatar-option ${currentAvatar.includes("avatar6.svg") ? "selected" : ""}" onclick="selectAvatar('../images/avatars/avatar6.svg', false)">
              <img src="../images/avatars/avatar6.svg" alt="Avatar 6">
            </div>
          </div>
          
          <div class="avatar-divider">
            <span>OR</span>
          </div>
          
          <div class="avatar-upload-section">
            <h3>Upload Your Own Photo</h3>
            <input type="file" id="avatarUpload" accept="image/*" style="display: none;" onchange="handleAvatarUpload(event)">
            <button class="avatar-upload-btn" onclick="document.getElementById('avatarUpload').click()">
              <i class="fas fa-upload"></i> Upload Photo
            </button>
            <p class="avatar-upload-hint">Recommended: Square image, max 5MB</p>
          </div>
        </div>
      </div>
      
      <div class="avatar-modal-footer">
        <button class="btn-cancel" onclick="closeAvatarSelector()">Cancel</button>
        <button class="btn-save" onclick="saveAvatar()">Save Avatar</button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
}

// Close avatar selector
function closeAvatarSelector() {
  const modal = document.getElementById("avatarModal");
  if (modal) {
    modal.style.display = "none";
    document.body.style.overflow = "auto";
  }
}

// Select avatar
let selectedAvatarPath = null;
let isCustomAvatar = false;

function selectAvatar(avatarPath, custom = false) {
  selectedAvatarPath = avatarPath;
  isCustomAvatar = custom;

  // Update preview
  const preview = document.getElementById("avatarPreview");
  if (preview) {
    preview.src = avatarPath;
  }

  // Update selection state
  document.querySelectorAll(".avatar-option").forEach((option) => {
    option.classList.remove("selected");
  });

  if (!custom) {
    const selectedOption = document.querySelector(
      `.avatar-option img[src="${avatarPath}"]`,
    )?.parentElement;
    if (selectedOption) {
      selectedOption.classList.add("selected");
    }
  }
}

// Handle avatar upload
function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Check file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    alert("File size too large. Please choose an image under 5MB.");
    return;
  }

  // Check file type
  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image file.");
    return;
  }

  // Read and preview the image
  const reader = new FileReader();
  reader.onload = function (e) {
    selectAvatar(e.target.result, true);
  };
  reader.readAsDataURL(file);
}

// Save avatar selection
function saveAvatar() {
  if (!selectedAvatarPath) {
    // Use current avatar if nothing selected
    const userProfile = JSON.parse(localStorage.getItem("userProfile")) || {};
    selectedAvatarPath = userProfile.avatar || "../images/avatars/avatar1.svg";
  }

  const userProfile = {
    avatar: selectedAvatarPath,
    isCustomAvatar: isCustomAvatar,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem("userProfile", JSON.stringify(userProfile));

  // Update header avatar
  const headerAvatar = document.getElementById("profileAvatar");
  if (headerAvatar) {
    headerAvatar.src = selectedAvatarPath;
  }

  closeAvatarSelector();

  // Show success message
  showToast("Avatar updated successfully!");
}

// Show toast notification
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

// Open settings modal
function openSettings(event) {
  if (event) event.preventDefault();

  const modal = document.createElement("div");
  modal.className = "settings-modal show";
  modal.id = "settingsModal";
  modal.innerHTML = `
    <div class="settings-content">
      <div class="settings-header">
        <h2>Settings</h2>
        <button class="settings-close" onclick="closeSettings()">&times;</button>
      </div>

      <div class="settings-body">
        <!-- Earnings Section -->
        <div class="settings-section">
          <div class="section-header">
            <i class="fas fa-chart-line"></i>
            <h3>Your Earnings</h3>
          </div>
          <div class="earnings-display">
            <div class="earnings-card">
              <span class="earnings-label">Total Earned</span>
              <span class="earnings-amount" id="totalEarnings">₹0</span>
            </div>
            <div class="earnings-card">
              <span class="earnings-label">Crafts Sold</span>
              <span class="earnings-amount" id="craftsSold">0</span>
            </div>
            <div class="earnings-card">
              <span class="earnings-label">Active Listings</span>
              <span class="earnings-amount" id="activeListings">0</span>
            </div>
          </div>
        </div>

        <!-- Theme Section -->
        <div class="settings-section">
          <div class="section-header">
            <i class="fas fa-palette"></i>
            <h3>Theme</h3>
          </div>
          <div class="theme-options">
            <div class="theme-option">
              <input type="radio" id="darkMode" name="theme" value="dark" checked>
              <label for="darkMode" class="theme-label">
                <div class="theme-preview dark-preview"></div>
                <span>Dark Mode</span>
              </label>
            </div>
            <div class="theme-option">
              <input type="radio" id="lightMode" name="theme" value="light">
              <label for="lightMode" class="theme-label">
                <div class="theme-preview light-preview"></div>
                <span>Light Mode</span>
              </label>
            </div>
          </div>
        </div>

        <!-- Contrast Section -->
        <div class="settings-section">
          <div class="section-header">
            <i class="fas fa-adjust"></i>
            <h3>Contrast</h3>
          </div>
          <div class="contrast-options">
            <div class="contrast-option">
              <input type="radio" id="normalContrast" name="contrast" value="normal" checked>
              <label for="normalContrast" class="contrast-label">
                <span>Normal</span>
              </label>
            </div>
            <div class="contrast-option">
              <input type="radio" id="highContrast" name="contrast" value="high">
              <label for="highContrast" class="contrast-label">
                <span>High Contrast</span>
              </label>
            </div>
          </div>
          <p class="contrast-hint">High contrast improves visibility and readability</p>
        </div>
      </div>

      <div class="settings-footer">
        <button class="btn-save" onclick="saveSettings()">Save Settings</button>
        <button class="btn-cancel" onclick="closeSettings()">Cancel</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Load the settings.js functionality
  loadEarnings();
  loadPreferences();

  // Close modal when clicking outside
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
  }

  // Set contrast radio button
  const contrastRadio = document.querySelector(
    `input[name="contrast"][value="${contrast}"]`,
  );
  if (contrastRadio) {
    contrastRadio.checked = true;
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
  const body = document.body;

  if (theme === "light") {
    body.classList.add("light-mode");
  } else {
    body.classList.remove("light-mode");
  }

  // Update all pages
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

  // Update all pages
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

  showToast("Settings saved successfully!");
  closeSettings();
}

// Handle logout
function handleLogout(event) {
  if (event) event.preventDefault();

  if (confirm("Are you sure you want to logout?")) {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("userProfile");
    showToast("Logged out successfully!");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  }
}

// Apply saved user preferences on page load
function applyUserPreferences() {
  const theme = localStorage.getItem("userTheme") || "dark";
  const contrast = localStorage.getItem("userContrast") || "normal";

  if (theme === "light") {
    document.body.classList.add("light-mode");
  }

  if (contrast === "high") {
    document.body.classList.add("high-contrast");
  }
}

// Initialize profile on page load
document.addEventListener("DOMContentLoaded", function () {
  applyUserPreferences();
  updateHeaderProfile();
});
