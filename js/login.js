// Initialize SQLite Database
let db;

initSqlJs({
  locateFile: (filename) =>
    `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${filename}`,
})
  .then(function (SQL) {
    // Load existing database from localStorage or create new
    const savedDb = localStorage.getItem("authDatabase");
    if (savedDb) {
      const arr = JSON.parse(savedDb);
      db = new SQL.Database(new Uint8Array(arr));
    } else {
      db = new SQL.Database();
      db.run(`CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                firstname TEXT NOT NULL,
                middlename TEXT,
                lastname TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                usertype TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);
      saveDatabase();
    }
    console.log("Database initialized successfully");
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
  });

function saveDatabase() {
  const data = db.export();
  const arr = Array.from(data);
  localStorage.setItem("authDatabase", JSON.stringify(arr));
}

// Google Sign-In Configuration
const DEFAULT_GOOGLE_CLIENT_ID =
  "597300882741-p0npibll9ievlnh2o8thfaflmopubbgn.apps.googleusercontent.com";
let GOOGLE_CLIENT_ID = DEFAULT_GOOGLE_CLIENT_ID;
let googleAuthConfigPromise = null;

// Initialize Google Sign-In when the page loads
window.addEventListener("load", function () {
  initializeGoogleSignIn();
});

async function loadGoogleAuthConfig() {
  if (googleAuthConfigPromise) {
    return googleAuthConfigPromise;
  }

  googleAuthConfigPromise = fetch("/api/config/google-auth")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then((config) => {
      if (config && config.client_id) {
        GOOGLE_CLIENT_ID = config.client_id;
      }
      return config;
    })
    .catch((error) => {
      console.warn("Using fallback Google client ID:", error);
      return { client_id: GOOGLE_CLIENT_ID };
    });

  return googleAuthConfigPromise;
}

async function initializeGoogleSignIn() {
  await loadGoogleAuthConfig();

  if (typeof google !== "undefined") {
    // Initialize for login button
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    // Render button in login form
    google.accounts.id.renderButton(
      document.getElementById("google-signin-button-login"),
      {
        theme: "filled_black",
        size: "large",
        width: 400,
        text: "signin_with",
      },
    );

    // Render button in register form
    google.accounts.id.renderButton(
      document.getElementById("google-signin-button-register"),
      {
        theme: "filled_black",
        size: "large",
        width: 400,
        text: "signup_with",
      },
    );
  } else {
    // Retry after a short delay if Google script hasn't loaded yet
    setTimeout(initializeGoogleSignIn, 500);
  }
}

function handleGoogleCredentialResponse(response) {
  // Decode JWT token to get user info
  const userInfo = parseJwt(response.credential);

  if (!db) {
    showMessage(
      "Database not ready. Please wait a moment and try again.",
      "error",
    );
    return;
  }

  const email = userInfo.email;
  const firstname = userInfo.given_name || "";
  const lastname = userInfo.family_name || "";
  const googleId = userInfo.sub;

  try {
    // Check if user exists
    const checkStmt = db.prepare("SELECT * FROM users WHERE email = ?");
    checkStmt.bind([email]);

    if (checkStmt.step()) {
      // User exists - log them in
      const user = checkStmt.getAsObject();
      checkStmt.free();

      // Store session
      localStorage.setItem("currentUser", JSON.stringify(user));

      // Check if user has a profile set up
      const userProfile = localStorage.getItem("userProfile");

      if (!userProfile) {
        showMessage(
          `Welcome back, ${user.firstname}! Let's set up your profile.`,
          "success",
        );
        playLockAnimation();
        setTimeout(() => {
          showFirstTimeAvatarSelector(user);
        }, 1500);
      } else {
        showMessage(`Welcome back, ${user.firstname}!`, "success");
        playLockAnimation();
        setTimeout(() => {
          window.location.href = "index.html";
        }, 1500);
      }
    } else {
      // New user - register them
      checkStmt.free();

      // For Google sign-in, we need to ask for user type
      selectUserTypeForGoogleAuth(email, firstname, lastname, googleId);
    }
  } catch (error) {
    showMessage("Authentication failed: " + error.message, "error");
  }
}

function selectUserTypeForGoogleAuth(email, firstname, lastname, googleId) {
  // Create a modal to select user type
  const modal = document.createElement("div");
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  `;

  modal.innerHTML = `
    <div style="
      background: rgba(20, 20, 20, 0.95);
      backdrop-filter: blur(20px);
      border-radius: 20px;
      padding: 40px;
      max-width: 400px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    ">
      <h2 style="color: white; margin-bottom: 20px; text-align: center;">Complete Your Registration</h2>
      <p style="color: #9ca3af; margin-bottom: 30px; text-align: center;">Please select your user type:</p>
      
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <button onclick="completeGoogleRegistration('${email}', '${firstname}', '${lastname}', '${googleId}', 'artisan')" 
          style="
            padding: 15px;
            background: rgba(255, 255, 255, 0.1);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            transition: all 0.3s;
          "
          onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'"
          onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'"
        >Artisan</button>
        
        <button onclick="completeGoogleRegistration('${email}', '${firstname}', '${lastname}', '${googleId}', 'viewer')"
          style="
            padding: 15px;
            background: rgba(255, 255, 255, 0.1);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            transition: all 0.3s;
          "
          onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'"
          onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'"
        >Viewer</button>
        
        <button onclick="completeGoogleRegistration('${email}', '${firstname}', '${lastname}', '${googleId}', 'middleman')"
          style="
            padding: 15px;
            background: rgba(255, 255, 255, 0.1);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            transition: all 0.3s;
          "
          onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'"
          onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'"
        >Middleman</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

function completeGoogleRegistration(
  email,
  firstname,
  lastname,
  googleId,
  usertype,
) {
  try {
    // Insert new user with Google ID as password (not ideal for production, but works for this demo)
    db.run(
      `INSERT INTO users (firstname, middlename, lastname, email, password, usertype) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [firstname, "", lastname, email, "GOOGLE_AUTH_" + googleId, usertype],
    );

    saveDatabase();

    // Remove modal
    const modal = document.querySelector('div[style*="position: fixed"]');
    if (modal) modal.remove();

    // Get the newly created user
    const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
    stmt.bind([email]);

    if (stmt.step()) {
      const user = stmt.getAsObject();
      stmt.free();

      // Store session
      localStorage.setItem("currentUser", JSON.stringify(user));

      // Show success and redirect to avatar selection
      showMessage(
        `Welcome to AICraft, ${firstname}! Let's set up your profile.`,
        "success",
      );
      playLockAnimation();

      setTimeout(() => {
        showFirstTimeAvatarSelector(user);
      }, 1500);
    }
  } catch (error) {
    showMessage("Registration failed: " + error.message, "error");
    const modal = document.querySelector('div[style*="position: fixed"]');
    if (modal) modal.remove();
  }
}

function parseJwt(token) {
  const base64Url = token.split(".")[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split("")
      .map(function (c) {
        return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
      })
      .join(""),
  );

  return JSON.parse(jsonPayload);
}

// Three.js Scene Setup
let scene, camera, renderer, bot, mixer, clock;
let currentAnimation = "dance";
let lockState = "open"; // 'open', 'closing', 'locked'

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

  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setClearColor(0x000000, 0);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(10, 10, 5);
  scene.add(directionalLight);

  const spotLight = new THREE.SpotLight(0x4dd0e1, 0.5);
  spotLight.position.set(-10, 10, 0);
  scene.add(spotLight);

  clock = new THREE.Clock();

  // Load bot model (uncomment and replace path when you have the GLB file)
  // const loader = new THREE.GLTFLoader();
  // loader.load('../models/bot.glb', function(gltf) {
  //     bot = gltf.scene;
  //     scene.add(bot);
  //     mixer = new THREE.AnimationMixer(bot);
  //     if (gltf.animations && gltf.animations.length > 0) {
  //         const action = mixer.clipAction(gltf.animations[0]);
  //         action.play();
  //     }
  // }, undefined, function(error) {
  //     console.error('Error loading model:', error);
  //     createPlaceholderBot();
  // });

  // Temporary placeholder - create a simple bot
  createPlaceholderBot();

  animate();
}

function createPlaceholderBot() {
  // Create a SUPER CUTE cyan officer robot like the reference!
  const botGroup = new THREE.Group();

  // Main cyan color - bright and cute!
  const cyanColor = 0x4dd0e1;
  const cyanMaterial = new THREE.MeshPhongMaterial({
    color: cyanColor,
    shininess: 120,
    specular: 0x88eeff,
  });

  // Legs - Cute rounded cyan legs
  const legGeometry = new THREE.CylinderGeometry(0.15, 0.16, 0.8, 20);

  const leftLeg = new THREE.Mesh(legGeometry, cyanMaterial);
  leftLeg.position.set(-0.22, -1.1, 0);
  botGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeometry, cyanMaterial);
  rightLeg.position.set(0.22, -1.1, 0);
  botGroup.add(rightLeg);

  // Cute rounded feet
  const footGeometry = new THREE.SphereGeometry(0.18, 20, 20);
  const footMaterial = new THREE.MeshPhongMaterial({
    color: 0x3ab8c9,
    shininess: 100,
  });

  const leftFoot = new THREE.Mesh(footGeometry, footMaterial);
  leftFoot.position.set(-0.22, -1.55, 0.05);
  leftFoot.scale.set(1, 0.6, 1.2);
  botGroup.add(leftFoot);

  const rightFoot = new THREE.Mesh(footGeometry, footMaterial);
  rightFoot.position.set(0.22, -1.55, 0.05);
  rightFoot.scale.set(1, 0.6, 1.2);
  botGroup.add(rightFoot);

  // Body - Rounded cute cyan body
  const bodyGeometry = new THREE.CylinderGeometry(0.55, 0.6, 1.0, 32);
  const body = new THREE.Mesh(bodyGeometry, cyanMaterial);
  body.position.y = -0.2;
  botGroup.add(body);

  // Badge/ID on chest
  const badgeGeometry = new THREE.BoxGeometry(0.35, 0.25, 0.08);
  const badgeMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    shininess: 100,
  });
  const chestBadge = new THREE.Mesh(badgeGeometry, badgeMaterial);
  chestBadge.position.set(0, -0.1, 0.58);
  botGroup.add(chestBadge);

  // Badge text area (darker)
  const badgeTextGeometry = new THREE.BoxGeometry(0.28, 0.18, 0.02);
  const badgeTextMaterial = new THREE.MeshPhongMaterial({
    color: 0x1e3a5f,
    shininess: 50,
  });
  const badgeText = new THREE.Mesh(badgeTextGeometry, badgeTextMaterial);
  badgeText.position.set(0, -0.1, 0.63);
  botGroup.add(badgeText);

  // Head - BIG cute cyan head
  const headGeometry = new THREE.SphereGeometry(0.55, 32, 32);
  const head = new THREE.Mesh(headGeometry, cyanMaterial);
  head.position.y = 0.75;
  head.scale.set(1.05, 1, 1.05);
  botGroup.add(head);

  // Officer Cap/Hat - Navy blue
  const capGroup = new THREE.Group();
  const capMaterial = new THREE.MeshPhongMaterial({
    color: 0x1e3a5f,
    shininess: 100,
  });

  // Cap base (flat top)
  const capTopGeometry = new THREE.CylinderGeometry(0.52, 0.52, 0.08, 32);
  const capTop = new THREE.Mesh(capTopGeometry, capMaterial);
  capTop.position.y = 1.2;
  capGroup.add(capTop);

  // Cap dome
  const capDomeGeometry = new THREE.SphereGeometry(
    0.48,
    32,
    32,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2,
  );
  const capDome = new THREE.Mesh(capDomeGeometry, capMaterial);
  capDome.position.y = 1.16;
  capGroup.add(capDome);

  // Cap visor/bill
  const visorGeometry = new THREE.CylinderGeometry(0.54, 0.58, 0.03, 32);
  const visorMaterial = new THREE.MeshPhongMaterial({
    color: 0x000000,
    shininess: 150,
  });
  const visor = new THREE.Mesh(visorGeometry, visorMaterial);
  visor.position.set(0, 1.1, 0.28);
  visor.rotation.x = Math.PI / 6;
  capGroup.add(visor);

  // Cap badge
  const capBadgeGeometry = new THREE.CircleGeometry(0.12, 20);
  const capBadgeMaterial = new THREE.MeshPhongMaterial({
    color: 0xffd700,
    shininess: 150,
  });
  const capBadge = new THREE.Mesh(capBadgeGeometry, capBadgeMaterial);
  capBadge.position.set(0, 1.12, 0.52);
  capGroup.add(capBadge);

  botGroup.add(capGroup);

  // HUGE CUTE EYES - like the reference!
  const eyeWhiteGeometry = new THREE.SphereGeometry(0.22, 28, 28);
  const eyeWhiteMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    shininess: 120,
  });

  const leftEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
  leftEyeWhite.position.set(-0.22, 0.82, 0.45);
  leftEyeWhite.scale.set(1.15, 1.35, 0.8);
  botGroup.add(leftEyeWhite);

  const rightEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
  rightEyeWhite.position.set(0.22, 0.82, 0.45);
  rightEyeWhite.scale.set(1.15, 1.35, 0.8);
  botGroup.add(rightEyeWhite);

  // Pupils - Big and glossy
  const pupilGeometry = new THREE.SphereGeometry(0.11, 24, 24);
  const pupilMaterial = new THREE.MeshPhongMaterial({
    color: 0x000000,
    shininess: 180,
  });

  const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
  leftPupil.position.set(-0.22, 0.82, 0.58);
  botGroup.add(leftPupil);

  const rightPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
  rightPupil.position.set(0.22, 0.82, 0.58);
  botGroup.add(rightPupil);

  // Eye highlights - Multiple for extra shine
  const highlightGeometry = new THREE.SphereGeometry(0.06, 16, 16);
  const highlightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const leftHighlight = new THREE.Mesh(highlightGeometry, highlightMaterial);
  leftHighlight.position.set(-0.18, 0.88, 0.62);
  botGroup.add(leftHighlight);

  const rightHighlight = new THREE.Mesh(highlightGeometry, highlightMaterial);
  rightHighlight.position.set(0.26, 0.88, 0.62);
  botGroup.add(rightHighlight);

  // Small highlights
  const smallHighlightGeometry = new THREE.SphereGeometry(0.03, 12, 12);
  const leftSmallHighlight = new THREE.Mesh(
    smallHighlightGeometry,
    highlightMaterial,
  );
  leftSmallHighlight.position.set(-0.27, 0.76, 0.62);
  botGroup.add(leftSmallHighlight);

  const rightSmallHighlight = new THREE.Mesh(
    smallHighlightGeometry,
    highlightMaterial,
  );
  rightSmallHighlight.position.set(0.17, 0.76, 0.62);
  botGroup.add(rightSmallHighlight);

  // Cute smile
  const smileCurve = new THREE.EllipseCurve(
    0,
    0,
    0.24,
    0.14,
    0,
    Math.PI,
    false,
    0,
  );
  const smilePoints = smileCurve.getPoints(22);
  const smileGeometry = new THREE.BufferGeometry().setFromPoints(smilePoints);
  const smileMaterial = new THREE.LineBasicMaterial({
    color: 0x000000,
    linewidth: 3,
  });
  const smile = new THREE.Line(smileGeometry, smileMaterial);
  smile.position.set(0, 0.6, 0.5);
  smile.rotation.z = Math.PI;
  botGroup.add(smile);

  // Arms - Cyan colored, positioned to hold the lock
  const armGeometry = new THREE.CylinderGeometry(0.14, 0.15, 0.7, 20);

  const leftArm = new THREE.Mesh(armGeometry, cyanMaterial);
  leftArm.position.set(-0.68, 0, 0);
  leftArm.rotation.z = Math.PI / 4.5;
  botGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeometry, cyanMaterial);
  rightArm.position.set(0.68, 0, 0);
  rightArm.rotation.z = -Math.PI / 4.5;
  botGroup.add(rightArm);

  // Hands - Bigger and rounder cyan hands
  const handGeometry = new THREE.SphereGeometry(0.16, 20, 20);
  const handMaterial = new THREE.MeshPhongMaterial({
    color: 0x3ab8c9,
    shininess: 120,
  });

  const leftHand = new THREE.Mesh(handGeometry, handMaterial);
  leftHand.position.set(-0.85, -0.3, 0.25);
  botGroup.add(leftHand);

  const rightHand = new THREE.Mesh(handGeometry, handMaterial);
  rightHand.position.set(0.85, -0.3, 0.25);
  botGroup.add(rightHand);

  // Lock - BLACK and SHINY (held in both hands)
  const lockGroup = new THREE.Group();
  const lockBodyGeometry = new THREE.BoxGeometry(0.45, 0.55, 0.22);
  const lockMaterial = new THREE.MeshPhongMaterial({
    color: 0x0a0a0a,
    shininess: 200,
    emissive: 0x555555,
    emissiveIntensity: 0.4,
    specular: 0xffffff,
    reflectivity: 0.8,
  });
  const lockBody = new THREE.Mesh(lockBodyGeometry, lockMaterial);
  lockBody.castShadow = true;
  lockGroup.add(lockBody);

  // Rounded corners for the lock
  const cornerGeometry = new THREE.SphereGeometry(0.045, 14, 14);
  const cornerPositions = [
    [-0.225, 0.275, 0.11],
    [0.225, 0.275, 0.11],
    [-0.225, -0.275, 0.11],
    [0.225, -0.275, 0.11],
    [-0.225, 0.275, -0.11],
    [0.225, 0.275, -0.11],
    [-0.225, -0.275, -0.11],
    [0.225, -0.275, -0.11],
  ];
  cornerPositions.forEach((pos) => {
    const corner = new THREE.Mesh(cornerGeometry, lockMaterial);
    corner.position.set(...pos);
    lockGroup.add(corner);
  });

  // Keyhole - centered on lock face
  const keyholeGeometry = new THREE.CircleGeometry(0.075, 18);
  const keyholeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const keyhole = new THREE.Mesh(keyholeGeometry, keyholeMaterial);
  keyhole.position.set(0, -0.04, 0.12);
  lockGroup.add(keyhole);

  const keyholeSlotGeometry = new THREE.BoxGeometry(0.038, 0.14, 0.01);
  const keyholeSlot = new THREE.Mesh(keyholeSlotGeometry, keyholeMaterial);
  keyholeSlot.position.set(0, -0.17, 0.12);
  lockGroup.add(keyholeSlot);

  // Lock shank - the U-shaped part on top
  const shankGeometry = new THREE.TorusGeometry(0.2, 0.055, 18, 36, Math.PI);
  const shank = new THREE.Mesh(shankGeometry, lockMaterial);
  shank.rotation.x = Math.PI / 2;
  shank.position.y = 0.42;
  shank.castShadow = true;
  lockGroup.add(shank);

  const shankInnerGeometry = new THREE.TorusGeometry(
    0.2,
    0.038,
    14,
    28,
    Math.PI,
  );
  const shankInnerMaterial = new THREE.MeshBasicMaterial({
    color: 0x666666,
    transparent: true,
    opacity: 0.3,
  });
  const shankInner = new THREE.Mesh(shankInnerGeometry, shankInnerMaterial);
  shankInner.rotation.x = Math.PI / 2;
  shankInner.position.y = 0.42;
  lockGroup.add(shankInner);

  // Position lock in right hand
  lockGroup.position.set(0.7, -0.25, 0.35);
  lockGroup.scale.set(1.3, 1.3, 1.3);
  botGroup.add(lockGroup);

  // Scale the whole cute officer bot to appropriate size
  botGroup.scale.set(1.0, 1.0, 1.0);

  bot = botGroup;
  bot.userData.lock = lockGroup;
  bot.userData.lockBody = lockBody;
  bot.userData.shank = shank;
  bot.userData.shankInner = shankInner;
  bot.userData.leftArm = leftArm;
  bot.userData.rightArm = rightArm;
  bot.userData.leftEye = leftEyeWhite;
  bot.userData.rightEye = rightEyeWhite;
  bot.userData.leftPupil = leftPupil;
  bot.userData.rightPupil = rightPupil;
  bot.userData.leftLeg = leftLeg;
  bot.userData.rightLeg = rightLeg;
  scene.add(bot);
}
function animate() {
  requestAnimationFrame(animate);

  if (bot) {
    // Gentle idle animation for officer bot
    const time = Date.now() * 0.001;
    bot.rotation.y = Math.sin(time * 0.3) * 0.05;
    bot.position.y = Math.sin(time * 1.5) * 0.05;

    // Slight arm movement
    if (bot.userData.leftArm && bot.userData.rightArm) {
      bot.userData.leftArm.rotation.z =
        Math.PI / 6 + Math.sin(time * 1.5) * 0.03;
      bot.userData.rightArm.rotation.z =
        -Math.PI / 6 - Math.sin(time * 1.5) * 0.03;
    }

    // Eye blink occasionally
    if (Math.random() < 0.01) {
      if (bot.userData.leftEye && bot.userData.rightEye) {
        bot.userData.leftEye.scale.y = 0.1;
        bot.userData.rightEye.scale.y = 0.1;
        setTimeout(() => {
          bot.userData.leftEye.scale.y = 1;
          bot.userData.rightEye.scale.y = 1;
        }, 100);
      }
    }
  }

  if (mixer) {
    mixer.update(clock.getDelta());
  }

  renderer.render(scene, camera);
}

function playLockAnimation() {
  if (!bot || !bot.userData.lock) return;

  lockState = "closing";
  const shank = bot.userData.shank;
  const shankInner = bot.userData.shankInner;
  const lockBody = bot.userData.lockBody;

  // Animate shank closing with smooth easing
  let progress = 0;
  const animateClosure = () => {
    progress += 0.04;
    if (progress <= 1) {
      // Ease-out animation for smooth closing
      const eased = 1 - Math.pow(1 - progress, 3);
      const newY = 0.65 - eased * 0.4;
      shank.position.y = newY;
      if (shankInner) shankInner.position.y = newY;
      requestAnimationFrame(animateClosure);
    } else {
      lockState = "locked";
      // Increase shine when locked
      lockBody.material.emissiveIntensity = 0.6;
      shank.material.emissiveIntensity = 0.6;
    }
  };
  animateClosure();
}

function resetLock() {
  if (!bot || !bot.userData.lock) return;

  lockState = "open";
  const shank = bot.userData.shank;
  const shankInner = bot.userData.shankInner;
  const lockBody = bot.userData.lockBody;
  shank.position.y = 0.65; // Position up for OPEN
  if (shankInner) shankInner.position.y = 0.65;
  // Keep black shiny color, just reset emissive intensity
  lockBody.material.emissiveIntensity = 0.4;
  shank.material.emissiveIntensity = 0.4;
}

// Form Functions
function switchTab(tab) {
  const loginBtn = document.querySelectorAll(".tab-btn")[0];
  const registerBtn = document.querySelectorAll(".tab-btn")[1];
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const title = document.getElementById("form-title");
  const subtitle = document.getElementById("form-subtitle");

  if (tab === "login") {
    loginBtn.classList.add("active");
    registerBtn.classList.remove("active");
    loginForm.classList.add("active");
    registerForm.classList.remove("active");
    title.textContent = "Welcome Back!";
    subtitle.textContent = "Login to access your account";
    resetLock();
  } else {
    registerBtn.classList.add("active");
    loginBtn.classList.remove("active");
    registerForm.classList.add("active");
    loginForm.classList.remove("active");
    title.textContent = "Create Account";
    subtitle.textContent = "Register to get started";
    resetLock();
  }
  hideMessage();
}

function validatePassword() {
  const password = document.getElementById("reg-password").value;
  const req = document.getElementById("password-req");
  const btn = document.getElementById("register-btn");

  const hasUpper = /[A-Z]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasLength = password.length >= 8;

  const isValid = hasUpper && hasSpecial && hasNumber && hasLength;

  req.classList.toggle("valid", isValid);
  btn.disabled = !isValid;

  return isValid;
}

function handleRegister(event) {
  event.preventDefault();

  if (!db) {
    showMessage(
      "Database not ready. Please wait a moment and try again.",
      "error",
    );
    return;
  }

  const firstname = document.getElementById("reg-firstname").value;
  const middlename = document.getElementById("reg-middlename").value;
  const lastname = document.getElementById("reg-lastname").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;
  const usertype = document.getElementById("reg-usertype").value;

  if (!validatePassword()) {
    showMessage("Password does not meet requirements", "error");
    return;
  }

  try {
    // Check if email already exists
    const checkStmt = db.prepare("SELECT * FROM users WHERE email = ?");
    checkStmt.bind([email]);
    if (checkStmt.step()) {
      showMessage("Email already registered", "error");
      checkStmt.free();
      return;
    }
    checkStmt.free();

    // Insert new user
    db.run(
      `INSERT INTO users (firstname, middlename, lastname, email, password, usertype) 
                VALUES (?, ?, ?, ?, ?, ?)`,
      [firstname, middlename, lastname, email, password, usertype],
    );

    saveDatabase();

    // Show success animation
    playLockAnimation();
    setTimeout(() => {
      showMessage("Registration successful! You can now login.", "success");
      setTimeout(() => {
        switchTab("login");
        document.getElementById("register-form").reset();
      }, 2000);
    }, 1000);
  } catch (error) {
    showMessage("Registration failed: " + error.message, "error");
  }
}

function handleLogin(event) {
  event.preventDefault();

  if (!db) {
    showMessage(
      "Database not ready. Please wait a moment and try again.",
      "error",
    );
    return;
  }

  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const stmt = db.prepare(
      "SELECT * FROM users WHERE email = ? AND password = ?",
    );
    stmt.bind([email, password]);

    if (stmt.step()) {
      const user = stmt.getAsObject();
      stmt.free();

      // Store session
      localStorage.setItem("currentUser", JSON.stringify(user));

      // Check if user has a profile set up
      const userProfile = localStorage.getItem("userProfile");

      if (!userProfile) {
        // First time login - show avatar selection
        showMessage(
          `Welcome, ${user.firstname}! Let's set up your profile.`,
          "success",
        );

        // Play lock animation
        playLockAnimation();

        // Show avatar selector after animation
        setTimeout(() => {
          showFirstTimeAvatarSelector(user);
        }, 1500);
      } else {
        // Returning user
        showMessage(`Welcome back, ${user.firstname}!`, "success");

        // Play lock animation
        playLockAnimation();

        // Redirect based on user type after 2 seconds
        setTimeout(() => {
          switch (user.usertype) {
            case "artisan":
            case "viewer":
              window.location.href = "crafts.html";
              break;
            case "middleman":
              window.location.href = "middlemen.html";
              break;
            default:
              window.location.href = "index.html";
          }
        }, 2000);
      }
    } else {
      stmt.free();
      showMessage("Invalid email or password", "error");
    }
  } catch (error) {
    showMessage("Login failed: " + error.message, "error");
  }
}

function showMessage(text, type) {
  const msg = document.getElementById("message");
  msg.textContent = text;
  msg.className = "message " + type;
  msg.style.display = "block";
}

function hideMessage() {
  document.getElementById("message").style.display = "none";
}

// First-time avatar selector for new logins
function showFirstTimeAvatarSelector(user) {
  const overlay = document.createElement("div");
  overlay.className = "first-time-overlay";
  overlay.innerHTML = `
    <div class="first-time-modal">
      <div class="first-time-header">
        <h2>🎉 Welcome to AICraft, ${user.firstname}!</h2>
        <p>Let's personalize your profile by choosing an avatar</p>
      </div>
      
      <div class="first-time-body">
        <div class="avatar-preview-section">
          <div class="avatar-preview-label">Your Avatar</div>
          <img src="../images/avatars/avatar1.svg" alt="Avatar Preview" class="avatar-preview" id="firstTimeAvatarPreview">
          <div class="avatar-preview-name">${user.firstname} ${user.lastname}</div>
        </div>
        
        <div class="avatar-selection-section">
          <h3>Choose Your Avatar</h3>
          <div class="avatar-grid">
            <div class="avatar-option selected" onclick="selectFirstTimeAvatar('../images/avatars/avatar1.svg', this)">
              <img src="../images/avatars/avatar1.svg" alt="Avatar 1">
            </div>
            <div class="avatar-option" onclick="selectFirstTimeAvatar('../images/avatars/avatar2.svg', this)">
              <img src="../images/avatars/avatar2.svg" alt="Avatar 2">
            </div>
            <div class="avatar-option" onclick="selectFirstTimeAvatar('../images/avatars/avatar3.svg', this)">
              <img src="../images/avatars/avatar3.svg" alt="Avatar 3">
            </div>
            <div class="avatar-option" onclick="selectFirstTimeAvatar('../images/avatars/avatar4.svg', this)">
              <img src="../images/avatars/avatar4.svg" alt="Avatar 4">
            </div>
            <div class="avatar-option" onclick="selectFirstTimeAvatar('../images/avatars/avatar5.svg', this)">
              <img src="../images/avatars/avatar5.svg" alt="Avatar 5">
            </div>
            <div class="avatar-option" onclick="selectFirstTimeAvatar('../images/avatars/avatar6.svg', this)">
              <img src="../images/avatars/avatar6.svg" alt="Avatar 6">
            </div>
          </div>
          
          <div class="avatar-divider"><span>OR</span></div>
          
          <div class="avatar-upload-section">
            <input type="file" id="firstTimeAvatarUpload" accept="image/*" style="display: none;" onchange="handleFirstTimeAvatarUpload(event)">
            <button class="avatar-upload-btn" onclick="document.getElementById('firstTimeAvatarUpload').click()">
              <i class="fas fa-upload"></i> Upload Your Photo
            </button>
            <p class="avatar-upload-hint">Square image recommended, max 5MB</p>
          </div>
        </div>
      </div>
      
      <div class="first-time-footer">
        <button class="btn-continue" onclick="saveFirstTimeAvatar()">
          Continue <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  // Add styles
  const style = document.createElement("style");
  style.textContent = `
    .first-time-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.3s ease;
    }
    
    .first-time-modal {
      background: rgba(20, 20, 20, 0.98);
      border-radius: 20px;
      max-width: 900px;
      width: 90%;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      animation: slideUp 0.3s ease;
      overflow: hidden;
    }
    
    .first-time-header {
      text-align: center;
      padding: 30px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      flex-shrink: 0;
    }
    
    .first-time-header h2 {
      color: #fff;
      font-size: 1.8rem;
      margin-bottom: 10px;
    }
    
    .first-time-header p {
      color: #9ca3af;
      font-size: 1rem;
    }
    
    .first-time-body {
      padding: 30px;
      display: grid;
      grid-template-columns: 1fr 2fr;
      gap: 30px;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    
    .first-time-body::-webkit-scrollbar {
      width: 8px;
    }
    
    .first-time-body::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 10px;
    }
    
    .first-time-body::-webkit-scrollbar-thumb {
      background: rgba(77, 208, 225, 0.3);
      border-radius: 10px;
    }
    
    .first-time-body::-webkit-scrollbar-thumb:hover {
      background: rgba(77, 208, 225, 0.5);
    }
    
    .first-time-footer {
      padding: 20px 30px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      text-align: center;
      flex-shrink: 0;
      background: rgba(20, 20, 20, 0.98);
    }
    
    .btn-continue {
      background: linear-gradient(135deg, #4dd0e1, #00bcd4);
      color: #fff;
      border: none;
      padding: 15px 40px;
      border-radius: 10px;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      transition: all 0.3s ease;
    }
    
    .btn-continue:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(77, 208, 225, 0.4);
    }
    
    @media (max-width: 768px) {
      .first-time-modal {
        width: 95%;
        max-height: 90vh;
      }
      
      .first-time-header h2 {
        font-size: 1.4rem;
      }
      
      .first-time-body {
        grid-template-columns: 1fr;
        padding: 20px;
      }
      
      .avatar-preview-section {
        position: static;
      }
      
      .avatar-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 480px) {
      .first-time-header {
        padding: 20px;
      }
      
      .first-time-header h2 {
        font-size: 1.2rem;
      }
      
      .first-time-header p {
        font-size: 0.9rem;
      }
      
      .btn-continue {
        width: 100%;
        justify-content: center;
      }
    }
  `;
  document.head.appendChild(style);
}

let selectedFirstTimeAvatar = "../images/avatars/avatar1.svg";
let isFirstTimeCustom = false;

function selectFirstTimeAvatar(avatarPath, element) {
  selectedFirstTimeAvatar = avatarPath;
  isFirstTimeCustom = false;

  // Update preview
  const preview = document.getElementById("firstTimeAvatarPreview");
  if (preview) {
    preview.src = avatarPath;
  }

  // Update selection
  document
    .querySelectorAll(".first-time-overlay .avatar-option")
    .forEach((opt) => {
      opt.classList.remove("selected");
    });
  if (element) {
    element.classList.add("selected");
  }
}

function handleFirstTimeAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert("File size too large. Please choose an image under 5MB.");
    return;
  }

  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image file.");
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    selectedFirstTimeAvatar = e.target.result;
    isFirstTimeCustom = true;

    const preview = document.getElementById("firstTimeAvatarPreview");
    if (preview) {
      preview.src = selectedFirstTimeAvatar;
    }

    document
      .querySelectorAll(".first-time-overlay .avatar-option")
      .forEach((opt) => {
        opt.classList.remove("selected");
      });
  };
  reader.readAsDataURL(file);
}

function saveFirstTimeAvatar() {
  const userProfile = {
    avatar: selectedFirstTimeAvatar,
    isCustomAvatar: isFirstTimeCustom,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem("userProfile", JSON.stringify(userProfile));

  // Get current user for redirect
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  // Redirect based on user type
  setTimeout(() => {
    switch (currentUser.usertype) {
      case "artisan":
      case "viewer":
        window.location.href = "crafts.html";
        break;
      case "middleman":
        window.location.href = "middlemen.html";
        break;
      default:
        window.location.href = "index.html";
    }
  }, 300);
}

// Initialize
window.addEventListener("load", () => {
  initThreeJS();
});

// Handle window resize
window.addEventListener("resize", () => {
  const canvas = document.getElementById("bot-canvas");
  if (canvas && camera && renderer) {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  }
});
