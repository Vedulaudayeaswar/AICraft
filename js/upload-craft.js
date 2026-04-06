// Global Variables
let scene, camera, renderer, bot, clock, mixer;
let mouseX = 0,
  mouseY = 0;
let currentCraft = null;
let chatbotStep = 0;
let db;
let currentUser = null;
let selectedUploadFile = null;
let agentStepTimer = null;

const AGENT_STEPS = [
  "Classifying...",
  "Pricing...",
  "Checking market...",
  "Negotiating...",
  "Final decision...",
];

// Flask API Base URL
const API_BASE_URL = window.location.origin;

// Initialize Database
initSqlJs({
  locateFile: (filename) =>
    `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${filename}`,
}).then(function (SQL) {
  const savedDb = localStorage.getItem("authDatabase");
  if (savedDb) {
    const arr = JSON.parse(savedDb);
    db = new SQL.Database(new Uint8Array(arr));
    loadUserProfile();
  }
});

function loadUserProfile() {
  const userStr = localStorage.getItem("currentUser");
  if (userStr) {
    currentUser = JSON.parse(userStr);
    document.getElementById("user-name").textContent =
      `${currentUser.firstname} ${currentUser.lastname}`;
    document.getElementById("user-type").textContent = currentUser.usertype;
    document.getElementById("profile-avatar").textContent =
      currentUser.firstname.charAt(0).toUpperCase();

    // Load earnings and stats
    loadUserStats();
  } else {
    window.location.href = "login.html";
  }
}

function loadUserStats() {
  // Retrieve from localStorage or database
  const stats = JSON.parse(
    localStorage.getItem("userStats_" + currentUser.email),
  ) || {
    totalEarnings: 0,
    craftsSold: 0,
    activeListings: 0,
  };

  document.getElementById("earnings-display").textContent =
    `₹${stats.totalEarnings}`;
  document.getElementById("total-earnings").textContent = stats.totalEarnings;
  document.getElementById("crafts-sold").textContent = stats.craftsSold;
  document.getElementById("active-listings").textContent = stats.activeListings;
}

function toggleDropdown() {
  document.getElementById("dropdown").classList.toggle("show");
}

// Close dropdown when clicking outside
window.onclick = function (event) {
  if (!event.target.matches(".profile-avatar")) {
    const dropdown = document.getElementById("dropdown");
    if (dropdown.classList.contains("show")) {
      dropdown.classList.remove("show");
    }
  }
};

// Three.js Bot Setup with Mouse Tracking
function initThreeJS() {
  const canvas = document.getElementById("bot-canvas");
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(
    75,
    canvas.clientWidth / canvas.clientHeight,
    0.1,
    1000,
  );
  camera.position.z = 5;

  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setClearColor(0x000000, 0);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(10, 10, 5);
  scene.add(directionalLight);

  clock = new THREE.Clock();

  // Create Chibi-style Bot
  createChibiBot();

  // Mouse tracking for bot
  canvas.addEventListener("mousemove", onMouseMove);

  animate();
}

function createChibiBot() {
  const botGroup = new THREE.Group();

  // Chubby Body (big and round)
  const bodyGeometry = new THREE.SphereGeometry(1.2, 32, 32);
  bodyGeometry.scale(1, 0.9, 1); // Slightly squashed for chubby look
  const bodyMaterial = new THREE.MeshPhongMaterial({
    color: 0x4dd0e1,
    shininess: 120,
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 0;
  botGroup.add(body);

  // Big Round Head (oversized for chibi style)
  const headGeometry = new THREE.SphereGeometry(1.4, 32, 32);
  const headMaterial = new THREE.MeshPhongMaterial({
    color: 0x4dd0e1,
    shininess: 120,
  });
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.y = 1.8;
  botGroup.add(head);

  // Big Eyes with GREEN shining glow
  const eyeGeometry = new THREE.SphereGeometry(0.28, 20, 20);
  const eyeMaterial = new THREE.MeshPhongMaterial({
    color: 0x000000,
    emissive: 0x000000,
  });

  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.4, 2, 1.1);
  botGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.4, 2, 1.1);
  botGroup.add(rightEye);

  // GREEN Shining highlights (bright green glow)
  const shineGeometry = new THREE.SphereGeometry(0.12, 12, 12);
  const greenShineMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    emissive: 0x00ff00,
    emissiveIntensity: 1.5,
  });

  const leftShine = new THREE.Mesh(shineGeometry, greenShineMaterial);
  leftShine.position.set(-0.32, 2.15, 1.25);
  botGroup.add(leftShine);

  const rightShine = new THREE.Mesh(shineGeometry, greenShineMaterial);
  rightShine.position.set(0.48, 2.15, 1.25);
  botGroup.add(rightShine);

  // Additional green glow effect (larger, more transparent)
  const glowGeometry = new THREE.SphereGeometry(0.35, 16, 16);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    transparent: true,
    opacity: 0.3,
  });

  const leftGlow = new THREE.Mesh(glowGeometry, glowMaterial);
  leftGlow.position.set(-0.4, 2, 1.15);
  botGroup.add(leftGlow);

  const rightGlow = new THREE.Mesh(glowGeometry, glowMaterial);
  rightGlow.position.set(0.4, 2, 1.15);
  botGroup.add(rightGlow);

  // Wide Cute Smile
  const smileCurve = new THREE.EllipseCurve(
    0,
    1.5,
    0.6,
    0.3,
    Math.PI,
    Math.PI * 2,
    false,
    0,
  );
  const smilePoints = smileCurve.getPoints(50);
  const smileGeometry = new THREE.BufferGeometry().setFromPoints(smilePoints);
  const smileMaterial = new THREE.LineBasicMaterial({
    color: 0x000000,
    linewidth: 3,
  });
  const smile = new THREE.Line(smileGeometry, smileMaterial);
  smile.position.z = 1.3;
  botGroup.add(smile);

  // Stubby Arms (short and chubby)
  const armGeometry = new THREE.CylinderGeometry(0.18, 0.22, 0.8, 16);
  const armMaterial = new THREE.MeshPhongMaterial({
    color: 0x4dd0e1,
    shininess: 120,
  });

  const leftArm = new THREE.Mesh(armGeometry, armMaterial);
  leftArm.position.set(-1.3, 0.3, 0);
  leftArm.rotation.z = Math.PI / 5;
  botGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeometry, armMaterial);
  rightArm.position.set(1.3, 0.3, 0);
  rightArm.rotation.z = -Math.PI / 5;
  botGroup.add(rightArm);

  // Round Hands
  const handGeometry = new THREE.SphereGeometry(0.25, 16, 16);
  const handMaterial = new THREE.MeshPhongMaterial({
    color: 0x3ab8c9,
    shininess: 120,
  });

  const leftHand = new THREE.Mesh(handGeometry, handMaterial);
  leftHand.position.set(-1.55, -0.2, 0);
  botGroup.add(leftHand);

  const rightHand = new THREE.Mesh(handGeometry, handMaterial);
  rightHand.position.set(1.55, -0.2, 0);
  botGroup.add(rightHand);

  // Stubby Legs (short and rounded)
  const legGeometry = new THREE.CylinderGeometry(0.22, 0.25, 0.7, 16);
  const legMaterial = new THREE.MeshPhongMaterial({
    color: 0x4dd0e1,
    shininess: 120,
  });

  const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
  leftLeg.position.set(-0.5, -1.4, 0);
  botGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
  rightLeg.position.set(0.5, -1.4, 0);
  botGroup.add(rightLeg);

  // Round Feet
  const footGeometry = new THREE.SphereGeometry(0.3, 16, 16);
  footGeometry.scale(1, 0.6, 1.3);
  const footMaterial = new THREE.MeshPhongMaterial({
    color: 0x3ab8c9,
    shininess: 120,
  });

  const leftFoot = new THREE.Mesh(footGeometry, footMaterial);
  leftFoot.position.set(-0.5, -1.85, 0.15);
  botGroup.add(leftFoot);

  const rightFoot = new THREE.Mesh(footGeometry, footMaterial);
  rightFoot.position.set(0.5, -1.85, 0.15);
  botGroup.add(rightFoot);

  // Store references for animation
  botGroup.userData = {
    head: head,
    leftEye: leftEye,
    rightEye: rightEye,
    leftGlow: leftGlow,
    rightGlow: rightGlow,
    leftArm: leftArm,
    rightArm: rightArm,
    initialHeadY: 1.8,
  };

  bot = botGroup;
  scene.add(bot);
}

function onMouseMove(event) {
  const canvas = document.getElementById("bot-canvas");
  const rect = canvas.getBoundingClientRect();

  // Normalize mouse position (-1 to 1)
  mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function animate() {
  requestAnimationFrame(animate);

  if (bot) {
    const time = Date.now() * 0.001;

    // Head follows mouse with smooth interpolation
    const targetRotationY = mouseX * 0.5;
    const targetRotationX = mouseY * 0.3;

    bot.userData.head.rotation.y +=
      (targetRotationY - bot.userData.head.rotation.y) * 0.1;
    bot.userData.head.rotation.x +=
      (targetRotationX - bot.userData.head.rotation.x) * 0.1;

    // Idle dance animation (gentle bobbing)
    bot.position.y = Math.sin(time * 2) * 0.1;
    bot.rotation.z = Math.sin(time * 1.5) * 0.04;

    // Arm waving
    bot.userData.leftArm.rotation.z = Math.PI / 5 + Math.sin(time * 2) * 0.25;
    bot.userData.rightArm.rotation.z =
      -Math.PI / 5 - Math.sin(time * 2 + Math.PI) * 0.25;

    // Eyes blink occasionally
    if (Math.random() > 0.99) {
      bot.userData.leftEye.scale.y = 0.1;
      bot.userData.rightEye.scale.y = 0.1;
      setTimeout(() => {
        bot.userData.leftEye.scale.y = 1;
        bot.userData.rightEye.scale.y = 1;
      }, 100);
    }
  }

  renderer.render(scene, camera);
}

// File Upload Handling
const uploadArea = document.getElementById("upload-area");

uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadArea.classList.remove("dragover");
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleFile(files[0]);
  }
});

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (file) {
    handleFile(file);
  }
}

function handleFile(file) {
  if (!file.type.startsWith("image/")) {
    alert("Please upload an image file");
    return;
  }

  selectedUploadFile = file;

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = document.getElementById("preview-image");
    img.src = e.target.result;
    document.getElementById("preview-container").style.display = "block";

    document.getElementById("spinner").style.display = "block";

    addBotMessage("🔍 Analyzing your craft image using AI...");

    // Send to Flask backend for classification
    classifyImageWithFlask(file);
  };
  reader.readAsDataURL(file);
}

// ══════════════════════════════════════════════════════════════════════════════
// FLASK API INTEGRATION
// ══════════════════════════════════════════════════════════════════════════════

async function classifyImageWithFlask(file) {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${API_BASE_URL}/api/classify`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Classification failed: ${response.statusText}`);
    }

    let data = await response.json();
    console.log("🎨 Classification result:", data);

    // Domain switching is handled in backend /api/classify to avoid split logic.

    const craftType = data.craft_type || "Handicraft";
    const confidence = ((data.confidence || 0) * 100).toFixed(1);
    const isProduce = data.domain === "produce";
    const subtype = data.subtype || data.saree_subtype || null;
    const subtypeConfidence =
      (data.subtype_confidence != null
        ? data.subtype_confidence
        : data.saree_subtype_confidence) != null
        ? (
            (data.subtype_confidence != null
              ? data.subtype_confidence
              : data.saree_subtype_confidence) * 100
          ).toFixed(1)
        : null;

    const prettySubtype = subtype
      ? subtype.charAt(0).toUpperCase() + subtype.slice(1)
      : null;

    const craftNounMap = {
      painting: "Painting",
      handicraft: "Handicraft",
      sculpture: "Sculpture",
      sarees: "Saree",
    };
    const craftNoun = craftNounMap[craftType] || "Craft";
    const detailedCraftName = prettySubtype
      ? `${prettySubtype} ${craftNoun}`
      : `Beautiful ${craftType} Craft`;

    // Mock predictions with API data
    const itemTitle = craftType
      .toString()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (m) => m.toUpperCase());

    const predictions = {
      itemType: itemTitle,
      craftType: isProduce
        ? `${itemTitle} (${(data.category || "produce").toLowerCase()})`
        : detailedCraftName,
      placeOrigin: data.region || "India",
      complexity: isProduce ? 5 : Math.floor(Math.random() * 3) + 7,
      confidence: confidence,
      subtype: prettySubtype,
      subtypeConfidence: subtypeConfidence,
      domain: isProduce ? "produce" : "craft",
      category: data.category || null,
    };

    currentCraft = predictions;

    document.getElementById("spinner").style.display = "none";
    displayPredictions(predictions);
    document.getElementById("chat-section").classList.add("active");

    const generatedDesc = isProduce
      ? `${predictions.itemType} identified with ${confidence}% confidence. Enter crop duration (days) and season to get ton-based market pricing.`
      : await generateDescriptionWithFlask({
          craftType: predictions.itemType,
          subtype: predictions.subtype,
          complexity: predictions.complexity,
          days: 7,
          region: predictions.placeOrigin,
        });
    currentCraft.description = generatedDesc;
    updateXaiDescription(generatedDesc);

    addBotMessage(
      `✨ I can see this is a ${predictions.itemType} (${confidence}% confidence)!`,
    );
    if (predictions.subtype) {
      addBotMessage(
        `🧠 Detailed type: ${predictions.subtype} (${predictions.subtypeConfidence}% subtype confidence).`,
      );
    }
    if (isProduce) {
      addBotMessage(`Now tell me: how many days for this crop cycle?`);
    } else {
      addBotMessage(
        `The complexity level appears to be ${predictions.complexity}/10. Now, tell me: How many days did it take you to make this craft?`,
      );
    }

    document.getElementById("chat-input").disabled = false;
    document.getElementById("send-btn").disabled = false;
    document.getElementById("chat-input").focus();

    chatbotStep = 1;
  } catch (error) {
    console.error("❌ Classification error:", error);
    addBotMessage(
      "I couldn't connect to the analysis service. Using default values...",
    );

    // Fallback to local prediction
    const predictions = {
      itemType: "Handicraft",
      craftType: "Hand-crafted Item",
      placeOrigin: "India",
      complexity: 7,
    };

    currentCraft = predictions;
    document.getElementById("spinner").style.display = "none";
    displayPredictions(predictions);
    const fallbackDescription =
      "This craft appears handmade with traditional regional techniques. Upload quality is good, but detailed model explanation is currently unavailable.";
    currentCraft.description = fallbackDescription;
    updateXaiDescription(fallbackDescription);

    chatbotStep = 1;
  }
}

async function classifyProduceWithFlask(file) {
  try {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("region", "Maharashtra");

    const response = await fetch(
      `${API_BASE_URL}/api/farmer/classify-produce`,
      {
        method: "POST",
        body: formData,
      },
    );

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.warn("⚠️ Produce second-opinion failed:", error);
    return null;
  }
}

async function generateDescriptionWithFlask({
  craftType,
  subtype,
  complexity,
  days,
  region,
}) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-description`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        craft_type: (craftType || "handicraft").toLowerCase(),
        subtype: subtype || null,
        complexity: complexity || 5,
        days: days || 7,
        region: region || "India",
      }),
    });

    if (!response.ok) {
      throw new Error(`Description generation failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.description || "No description generated.";
  } catch (error) {
    console.error("❌ Description generation error:", error);
    return "AI description service is currently unavailable. Please continue with pricing and negotiation.";
  }
}

function updateXaiDescription(text) {
  const descriptionBox = document.getElementById("xai-description");
  if (!descriptionBox) {
    return;
  }
  descriptionBox.textContent = text;
}

function displayPredictions(pred) {
  document.getElementById("item-type").textContent = pred.itemType;
  document.getElementById("craft-type").textContent = pred.craftType;
  document.getElementById("place-origin").textContent = pred.placeOrigin;
  document.getElementById("complexity-score").textContent = pred.complexity;
  document.getElementById("complexity-fill").style.width =
    pred.complexity * 10 + "%";

  document.getElementById("prediction-results").style.display = "block";
}

// Chat Functions
function addBotMessage(text) {
  const chatMessages = document.getElementById("chat-messages");
  const messageDiv = document.createElement("div");
  messageDiv.className = "message bot";
  messageDiv.textContent = text;
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addUserMessage(text) {
  const chatMessages = document.getElementById("chat-messages");
  const messageDiv = document.createElement("div");
  messageDiv.className = "message user";
  messageDiv.textContent = text;
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById("chat-input");
  const message = input.value.trim();

  if (message === "") return;

  addUserMessage(message);
  input.value = "";

  // Handle different steps
  if (chatbotStep === 1) {
    // Days taken
    const days = parseInt(message);
    if (isNaN(days) || days <= 0) {
      addBotMessage("Please enter a valid number of days.");
      return;
    }
    currentCraft.daysTaken = days;
    addBotMessage(`Got it! ${days} days noted.`);

    if (currentCraft.domain !== "produce") {
      generateDescriptionWithFlask({
        craftType: currentCraft.itemType,
        subtype: currentCraft.subtype,
        complexity: currentCraft.complexity,
        days,
        region: currentCraft.placeOrigin,
      }).then((desc) => {
        currentCraft.description = desc;
        updateXaiDescription(desc);
      });
    }

    if (currentCraft.domain === "produce") {
      addBotMessage(
        "Which season is this for? (e.g., summer, winter, monsoon, festival, regular)",
      );
    } else {
      addBotMessage(
        "What venue is this craft suited for? (e.g., Wedding, Festival, Home Decor, Religious Ceremony)",
      );
    }
    chatbotStep = 2;
  } else if (chatbotStep === 2) {
    if (currentCraft.domain === "produce") {
      currentCraft.season = message.toLowerCase();
      addBotMessage(
        `Great! Using season = ${currentCraft.season} and days = ${currentCraft.daysTaken} for crop pricing.`,
      );
    } else {
      // Venue
      currentCraft.venue = message;
      addBotMessage(
        `Perfect! This ${currentCraft.craftType} is ideal for ${message}.`,
      );
    }

    // Calculate price
    calculatePrice();
  }
}

function calculatePrice() {
  const label = currentCraft?.domain === "produce" ? "crop" : "craft";
  addBotMessage(`💰 Calculating your ${label}'s estimated price...`);

  setTimeout(async () => {
    const estimatedPrice = await estimatePriceWithFlask();
    currentCraft.estimatedPrice = estimatedPrice;

    document.getElementById("estimated-price").textContent = estimatedPrice;
    document.getElementById("price-display").style.display = "block";
    document.getElementById("action-buttons").style.display = "flex";

    // Store full price data for display
    currentCraft.priceData = window.lastPriceData || {
      base_ml_price: estimatedPrice,
      market_adjustment: {},
    };

    if (currentCraft?.domain === "produce") {
      const tons =
        currentCraft?.priceData?.estimated_tons ||
        currentCraft?.priceData?.produce_pricing?.estimated_tons;
      addBotMessage(
        `Based on crop days (${currentCraft.daysTaken}) and season (${currentCraft.season || "regular"}), estimated price: ₹${estimatedPrice}${tons ? ` for ~${tons} tons` : ""}.`,
      );
    } else {
      addBotMessage(
        `Based on complexity (${currentCraft.complexity}/10), ${currentCraft.daysTaken} days of work, and ${currentCraft.venue} venue, I estimate: ₹${estimatedPrice}`,
      );
    }
    addBotMessage(
      "You can accept this price and list your craft, or negotiate with buyers!",
    );

    document.getElementById("chat-input").disabled = true;
    document.getElementById("send-btn").disabled = true;

    chatbotStep = 3;
  }, 1500);
}

async function estimatePriceWithFlask() {
  try {
    const payload = {
      craft_type: currentCraft.itemType.toLowerCase(),
      complexity: currentCraft.complexity,
      days: currentCraft.daysTaken || 7,
      material_quality: 3,
      size: "medium",
      region: currentCraft.placeOrigin || "India",
      experience: 5,
      season: currentCraft.season || "regular",
      quantity_kg: currentCraft.quantityKg || 0,
    };

    const response = await fetch(`${API_BASE_URL}/api/estimate-price`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Price estimation failed: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("💰 Price estimation:", data);

    // Store full data for display
    window.lastPriceData = data;

    // Display price breakdown in UI
    displayPriceBreakdown(data);

    return data.recommended_price || calculateFallbackPrice();
  } catch (error) {
    console.error("❌ Price estimation error:", error);
    return calculateFallbackPrice();
  }
}

function calculateFallbackPrice() {
  const basePrice = currentCraft.complexity * 500;
  const timeMultiplier = Math.sqrt(currentCraft.daysTaken || 7) * 200;
  const venueBonus = currentCraft.venue?.toLowerCase().includes("wedding")
    ? 1000
    : 500;

  return Math.round(basePrice + timeMultiplier + venueBonus);
}

function resetAgentProgressUI() {
  const progressCard = document.getElementById("agent-progress-card");
  const resultsCard = document.getElementById("agent-results");
  const warningEl = document.getElementById("agent-warning");
  const progressBar = document.getElementById("agent-progress-bar");

  progressCard.style.display = "block";
  resultsCard.style.display = "none";
  warningEl.textContent = "";
  progressBar.style.width = "0%";

  AGENT_STEPS.forEach((_, idx) => {
    const stepEl = document.getElementById(`agent-step-${idx}`);
    stepEl.classList.remove("active", "done");
  });
}

function setAgentStep(stepIndex) {
  const progressBar = document.getElementById("agent-progress-bar");

  AGENT_STEPS.forEach((_, idx) => {
    const stepEl = document.getElementById(`agent-step-${idx}`);
    stepEl.classList.remove("active", "done");

    if (idx < stepIndex) {
      stepEl.classList.add("done");
    } else if (idx === stepIndex) {
      stepEl.classList.add("active");
    }
  });

  const progress = Math.min(
    100,
    Math.round((stepIndex / AGENT_STEPS.length) * 100),
  );
  progressBar.style.width = `${progress}%`;
}

function startAgentProgressAnimation() {
  let step = 0;
  setAgentStep(step);

  if (agentStepTimer) {
    clearInterval(agentStepTimer);
  }

  agentStepTimer = setInterval(() => {
    step = Math.min(step + 1, AGENT_STEPS.length - 1);
    setAgentStep(step);
  }, 1200);
}

function stopAgentProgressAnimation() {
  if (agentStepTimer) {
    clearInterval(agentStepTimer);
    agentStepTimer = null;
  }

  AGENT_STEPS.forEach((_, idx) => {
    const stepEl = document.getElementById(`agent-step-${idx}`);
    stepEl.classList.remove("active");
    stepEl.classList.add("done");
  });

  document.getElementById("agent-progress-bar").style.width = "100%";
}

function toTitleCase(value) {
  if (!value) return "-";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function renderAgentBids(bids) {
  const bidsContainer = document.getElementById("agent-bids");
  bidsContainer.innerHTML = "";

  if (!bids || bids.length === 0) {
    bidsContainer.innerHTML = `<div class="agent-log-item">No active buyer bids.</div>`;
    return;
  }

  bids.forEach((bid) => {
    const card = document.createElement("div");
    card.className = "agent-bid-card";
    card.innerHTML = `
      <div class="agent-bid-id">${bid.buyer_id || "buyer"}</div>
      <div class="agent-bid-price">INR ${bid.buyer_offer || 0}</div>
      <div class="agent-bid-status">${bid.status || "pending"}</div>
    `;
    bidsContainer.appendChild(card);
  });
}

function renderAgentLogs(logs) {
  const logsContainer = document.getElementById("agent-logs");
  logsContainer.innerHTML = "";

  if (!logs || logs.length === 0) {
    logsContainer.innerHTML = `<div class="agent-log-item">No logs captured.</div>`;
    return;
  }

  logs.forEach((entry) => {
    const item = document.createElement("div");
    item.className = "agent-log-item";
    const output =
      typeof entry.output === "string"
        ? entry.output
        : JSON.stringify(entry.output, null, 0);
    item.textContent = `${entry.agent}: ${output}`;
    logsContainer.appendChild(item);
  });
}

function renderAgentResults(data) {
  const priceRange = data.price_range || {};
  const market = data.market_demand || {};
  const finalDecision = data.final_decision || "wait";
  const finalPrice = Number(
    data.final_price ||
      priceRange.recommended_price ||
      currentCraft?.estimatedPrice ||
      0,
  );

  // Persist the AI-derived fixed price so Accept & List uses it.
  currentCraft.fixedPrice = finalPrice;
  currentCraft.estimatedPrice = finalPrice;

  const estimatedPriceEl = document.getElementById("estimated-price");
  if (estimatedPriceEl) {
    estimatedPriceEl.textContent =
      Math.round(finalPrice).toLocaleString("en-IN");
  }

  document.getElementById("agent-craft-type").textContent =
    `${toTitleCase(data.craft_type)} (${((data.confidence || 0) * 100).toFixed(1)}%)`;

  document.getElementById("agent-price-range").textContent =
    `INR ${priceRange.min_price || 0} - INR ${priceRange.max_price || 0} (Rec: INR ${priceRange.recommended_price || 0})`;

  document.getElementById("agent-market-demand").textContent =
    `${toTitleCase(market.demand_label || "medium")} (${market.demand_score || 0}/100)`;

  renderAgentBids(data.bids || []);

  const decisionEl = document.getElementById("agent-final-decision");
  decisionEl.classList.remove("accept", "reject", "wait", "reupload");
  decisionEl.classList.add(finalDecision);
  decisionEl.textContent = `Decision: ${toTitleCase(finalDecision)} | Final Price: INR ${Math.round(finalPrice)}`;

  document.getElementById("agent-explanation").textContent =
    data.explanation || "No explanation generated.";

  renderAgentLogs(data.logs || []);

  const warnings = data.warnings || [];
  const warningEl = document.getElementById("agent-warning");
  warningEl.textContent = warnings.join(" | ");

  currentCraft.aiFinalDecision = finalDecision;
  currentCraft.aiFinalPrice = Math.round(finalPrice);

  const actionWrap = document.getElementById("agent-decision-actions");
  const acceptBtn = document.getElementById("agent-accept-btn");
  const skipBtn = document.getElementById("agent-skip-btn");
  if (actionWrap && acceptBtn && skipBtn) {
    if (finalDecision === "accept" && !currentCraft?.aiDecisionApplied) {
      actionWrap.style.display = "flex";
      acceptBtn.disabled = false;
      acceptBtn.textContent = `Accept AI Price (INR ${Math.round(finalPrice).toLocaleString("en-IN")})`;
      skipBtn.disabled = false;
    } else {
      actionWrap.style.display = "none";
    }
  }

  if (
    warnings.includes("Low confidence, please re-upload") ||
    data.error_type === "low_confidence"
  ) {
    addBotMessage("Low confidence, please re-upload.");
  }
  if (warnings.includes("No buyers found, using recommended price")) {
    addBotMessage("No buyers found, using recommended price.");
  }

  document.getElementById("agent-results").style.display = "block";
}

function applyAIMarketplaceDecision(finalPrice) {
  if (!currentUser) {
    addBotMessage("Please login again to apply the AI marketplace result.");
    return;
  }

  if (currentCraft?.aiDecisionApplied) {
    return;
  }

  const appliedPrice = Math.round(Number(finalPrice || 0));
  saveCraft("accepted", appliedPrice);
  currentCraft.aiDecisionApplied = true;

  const actionWrap = document.getElementById("agent-decision-actions");
  if (actionWrap) {
    actionWrap.style.display = "none";
  }

  addBotMessage(
    `AI decision applied: craft listed at INR ${appliedPrice.toLocaleString("en-IN")}.`,
  );
}

function acceptAIMarketplaceDecision() {
  const finalPrice = Number(
    currentCraft?.aiFinalPrice ||
      currentCraft?.fixedPrice ||
      currentCraft?.estimatedPrice ||
      0,
  );
  applyAIMarketplaceDecision(finalPrice);
}

function skipAIMarketplaceDecision() {
  const actionWrap = document.getElementById("agent-decision-actions");
  if (actionWrap) {
    actionWrap.style.display = "none";
  }
  addBotMessage(
    "AI decision was not accepted. You can still use Accept & List or negotiate.",
  );
}

function buildAgentMetadata() {
  return {
    craft_type: currentCraft?.itemType?.toLowerCase() || "handicraft",
    subtype: currentCraft?.subtype || null,
    complexity: currentCraft?.complexity || 5,
    days: currentCraft?.daysTaken || 7,
    material_quality: 3,
    size: "medium",
    region: currentCraft?.placeOrigin || "India",
    experience: 5,
    venue: currentCraft?.venue || "General",
    voice_note: localStorage.getItem("agentVoiceNote") || "",
    language: document.documentElement.lang || "en",
  };
}

async function runAIMarketplace() {
  if (!selectedUploadFile) {
    alert("Please upload an image first.");
    return;
  }

  resetAgentProgressUI();
  startAgentProgressAnimation();

  try {
    const formData = new FormData();
    formData.append("image", selectedUploadFile);
    formData.append("metadata", JSON.stringify(buildAgentMetadata()));

    const response = await fetch(`${API_BASE_URL}/api/agent-run`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Agent run failed: ${response.statusText}`);
    }

    const data = await response.json();
    stopAgentProgressAnimation();
    renderAgentResults(data);
    addBotMessage(
      "AI Marketplace run completed. Review bids and final decision below.",
    );
  } catch (error) {
    console.error("❌ Agent workflow error:", error);
    if (agentStepTimer) {
      clearInterval(agentStepTimer);
      agentStepTimer = null;
    }
    document.getElementById("agent-warning").textContent =
      "AI marketplace run failed. Please try again.";
  }
}

function startVoiceMetadata() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Voice input is not supported in this browser. Use text instead.");
    return;
  }

  const recognition = new SpeechRecognition();
  // Set language based on page setting (Hindi or English)
  recognition.lang = document.documentElement.lang === "hi" ? "hi-IN" : "en-IN";
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = true;

  let interimTranscript = "";
  let finalTranscript = "";
  let resultIndex = 0;

  addBotMessage(
    "🎤 Listening... Tell me about your crop/craft (price concerns, urgency, storage, etc.)",
  );

  recognition.onstart = () => {
    addBotMessage("Mic is active - speak now...");
  };

  recognition.onmiddle = (event) => {
    interimTranscript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript + " ";
      } else {
        interimTranscript += transcript;
      }
    }
    if (interimTranscript) {
      addBotMessage(`📝 Interim: ${interimTranscript}...`);
    }
  };

  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript + " ";
      }
    }
  };

  recognition.onend = async () => {
    if (finalTranscript.trim()) {
      addBotMessage(`✅ Captured: "${finalTranscript.trim()}"`);

      // Save to localStorage
      localStorage.setItem("agentVoiceNote", finalTranscript.trim());

      // REAL: Send to backend for intent analysis
      try {
        const cropType = currentCraft?.itemType?.toLowerCase() || "handicraft";
        const region = currentCraft?.placeOrigin || "India";

        addBotMessage("🔄 Analyzing voice intent and market data...");

        const response = await fetch(
          `${API_BASE_URL}/api/farmer/voice-analyze`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              transcript: finalTranscript.trim(),
              crop: cropType,
              region: region,
              quantity: 10,
            }),
          },
        );

        if (!response.ok) {
          throw new Error(`Status ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        const intent = data.voice_intent || {};
        const prices = data.market_prices || {};

        addBotMessage(`🤖 Voice Analysis:`);
        addBotMessage(`  • Intent: ${intent.intent || "analyzing"}`);
        addBotMessage(`  • Concern: ${intent.concern || "general"}`);
        addBotMessage(`  • Sentiment: ${intent.sentiment || "neutral"}`);
        addBotMessage(
          `  • Action: ${intent.suggested_action || "adjust pricing based on demand"}`,
        );

        if (prices.current_price) {
          addBotMessage(
            `💰 Market: ₹${prices.current_price} (min: ₹${prices.min_price}, max: ₹${prices.max_price})`,
          );
        }

        // Store for use in final agent decision
        currentCraft.voiceIntent = intent;
        currentCraft.voiceTranscript = finalTranscript.trim();

        addBotMessage(
          "✨ Voice metadata ready! Click 'Run AI Marketplace' to proceed.",
        );
      } catch (error) {
        console.error("Voice analysis error:", error);
        addBotMessage(
          `⚠️ Backend note: Voice analysis unavailable (${error.message}). Using text context only.`,
        );
        currentCraft.voiceTranscript = finalTranscript.trim();
      }
    } else {
      addBotMessage("❌ No speech detected. Try again or continue with text.");
    }
  };

  recognition.onerror = (event) => {
    addBotMessage(
      `❌ Microphone error: ${event.error}. Please check permissions and try again.`,
    );
  };

  recognition.start();
}

// Handle Enter key in chat
document
  .getElementById("chat-input")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      sendMessage();
    }
  });

function acceptPrice() {
  if (currentCraft?.aiDecisionApplied) {
    alert("This craft is already listed from the AI marketplace decision.");
    window.location.href = "crafts.html";
    return;
  }

  // Save craft with final fixed price and update profile earnings.
  const acceptedPrice = Math.round(
    Number(currentCraft?.fixedPrice || currentCraft?.estimatedPrice || 0),
  );
  saveCraft("accepted", acceptedPrice);
  alert(
    `Craft listed successfully at ₹${acceptedPrice.toLocaleString("en-IN")}!`,
  );
  window.location.href = "crafts.html";
}

function goToNegotiation() {
  // Save craft data and go to negotiation page
  localStorage.setItem("pendingCraft", JSON.stringify(currentCraft));
  window.location.href = "negotiation.html";
}

function saveCraft(status, finalPrice) {
  const listingPrice = Math.round(
    Number(
      finalPrice ||
        currentCraft?.fixedPrice ||
        currentCraft?.estimatedPrice ||
        0,
    ),
  );
  const crafts = JSON.parse(localStorage.getItem("crafts")) || [];
  crafts.push({
    ...currentCraft,
    finalPrice: listingPrice,
    artisan: currentUser.email,
    status: status,
    timestamp: new Date().toISOString(),
  });
  localStorage.setItem("crafts", JSON.stringify(crafts));

  // Update user stats
  const stats = JSON.parse(
    localStorage.getItem("userStats_" + currentUser.email),
  ) || {
    totalEarnings: 0,
    craftsSold: 0,
    activeListings: 0,
  };
  stats.totalEarnings += listingPrice;
  stats.craftsSold += 1;
  stats.activeListings += 1;
  localStorage.setItem("userStats_" + currentUser.email, JSON.stringify(stats));

  updateProfileViaAPI(currentUser.email, "sold", listingPrice);
  loadUserStats();
}

async function updateProfileViaAPI(userId, action, amount) {
  try {
    await fetch(`${API_BASE_URL}/api/profile/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        action,
        amount,
      }),
    });
  } catch (error) {
    console.error("Profile update error:", error);
  }
}

// Initialize on load
/**
 * Display price breakdown with ML base price and Ollama market adjustment
 */
function displayPriceBreakdown(priceData) {
  if (!priceData) return;

  const isProduce = priceData.domain === "produce";

  // Display base ML price
  const basePrice = document.getElementById("base-ml-price");
  if (basePrice && priceData.base_ml_price != null) {
    if (isProduce && priceData.produce_pricing?.price_per_ton) {
      basePrice.textContent = `₹${Number(priceData.produce_pricing.price_per_ton).toLocaleString("en-IN")}/ton`;
    } else {
      basePrice.textContent = `₹${priceData.base_ml_price.toLocaleString("en-IN")}`;
    }
  }

  // Display market adjustment
  if (priceData.market_adjustment) {
    const adjustment = priceData.market_adjustment;

    // Adjustment percentage
    const adjustmentPercent = document.getElementById("adjustment-percent");
    if (adjustmentPercent) {
      const adjustmentVal = adjustment.adjustment || 0;
      const sign = adjustmentVal >= 0 ? "+" : "";
      adjustmentPercent.textContent = `${sign}${adjustmentVal.toFixed(1)}%`;
      adjustmentPercent.className =
        adjustmentVal >= 0
          ? "adjustment-percent positive"
          : "adjustment-percent negative";
    }

    // Adjustment reason
    const adjustmentReason = document.getElementById("adjustment-reason");
    if (adjustmentReason) {
      const produceNote =
        isProduce && priceData.produce_pricing
          ? `Season factor ${(priceData.produce_pricing.season_factor || 1).toFixed(2)}, days factor ${(priceData.produce_pricing.days_factor || 1).toFixed(2)}`
          : null;
      adjustmentReason.textContent =
        adjustment.reason || produceNote || "No market note available";
      adjustmentReason.title = `Demand: ${adjustment.demand || "N/A"} | Trend: ${adjustment.trend || "N/A"} | Confidence: ${((adjustment.confidence || 0) * 100).toFixed(0)}%`;
    }
  }
}

window.addEventListener("load", () => {
  initThreeJS();
});

// Handle resize
window.addEventListener("resize", () => {
  const canvas = document.getElementById("bot-canvas");
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
});
