let selectedBid = null;
let currentCraft = null;
const API_BASE_URL = window.location.origin;
let bidCatalog = [];
let currentNegotiation = null;

// Load pending craft
window.onload = function () {
  currentCraft = JSON.parse(localStorage.getItem("pendingCraft"));
  if (!currentCraft) {
    alert("No craft data found!");
    window.location.href = "upload-craft.html";
    return;
  }

  displayCraftDetails();
  generateMockBids();
  startTimer();
};

function displayCraftDetails() {
  document.getElementById("item-type").textContent = currentCraft.itemType;
  document.getElementById("craft-type").textContent = currentCraft.craftType;
  document.getElementById("place-origin").textContent =
    currentCraft.placeOrigin;
  document.getElementById("complexity").textContent = currentCraft.complexity;
  document.getElementById("days-taken").textContent = currentCraft.daysTaken;
  document.getElementById("venue").textContent = currentCraft.venue;
  document.getElementById("your-price").textContent =
    currentCraft.estimatedPrice;
}

function addNegotiationMessage(text, role) {
  const box = document.getElementById("neg-chat-messages");
  const item = document.createElement("div");
  item.className = `neg-message ${role}`;
  item.textContent = text;
  box.appendChild(item);
  box.scrollTop = box.scrollHeight;
}

function setNegotiationInputsEnabled(enabled) {
  const input = document.getElementById("neg-offer-input");
  const btn = document.getElementById("neg-send-btn");
  input.disabled = !enabled;
  btn.disabled = !enabled;
}

// Generate mock middleman bids with negotiation
async function generateMockBids() {
  const middlemen = [
    { name: "Rajesh Kumar", rating: 4.8, deals: 152, commission: 8 },
    { name: "Priya Sharma", rating: 4.9, deals: 203, commission: 7 },
    { name: "Amit Patel", rating: 4.7, deals: 98, commission: 9 },
    { name: "Kavita Singh", rating: 4.6, deals: 127, commission: 10 },
    { name: "Suresh Mehta", rating: 4.9, deals: 189, commission: 7.5 },
  ];

  const basePrice = currentCraft.estimatedPrice;
  const bidsContainer = document.getElementById("bids-container");
  bidsContainer.innerHTML = "";
  bidCatalog = [];

  for (let index = 0; index < middlemen.length; index++) {
    const middleman = middlemen[index];

    // Get negotiation counter-offer from Flask API
    const variation = Math.random() * 0.2 - 0.1;
    const buyerOffer = Math.round(basePrice * (1 - 0.15)); // 15% lower initial offer

    try {
      const negotiation = await fetch(`${API_BASE_URL}/api/negotiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seller_price: basePrice,
          buyer_offer: buyerOffer,
          min_acceptable: Math.round(basePrice * 0.7),
        }),
      })
        .then((r) => r.json())
        .catch(() => null);

      const bidAmount =
        negotiation?.counter_offer || Math.round(basePrice * (1 + variation));
      const commission = Math.round(bidAmount * (middleman.commission / 100));
      const artisanReceives = bidAmount - commission;
      bidCatalog.push({
        index,
        middleman,
        bidAmount,
        commission,
        artisanReceives,
      });

      const bidCard = document.createElement("div");
      bidCard.className = "bid-card";
      bidCard.onclick = () => selectBid(index, artisanReceives);

      bidCard.innerHTML = `
                    <div class="bid-header">
                        <div class="middleman-info">
                            <div class="middleman-avatar">${middleman.name.charAt(0)}</div>
                            <div>
                                <div class="middleman-name">${middleman.name}</div>
                            </div>
                        </div>
                        <div class="bid-amount">₹${bidAmount.toLocaleString()}</div>
                    </div>
                    <div class="middleman-stats">
                        <div class="stat">⭐ <strong>${middleman.rating}</strong> Rating</div>
                        <div class="stat">📦 <strong>${middleman.deals}</strong> Deals</div>
                        <div class="stat">💰 <strong>${middleman.commission}%</strong> Commission</div>
                    </div>
                    <div class="bid-message">
                        "Interested in your ${currentCraft.craftType}! I have buyers lined up for ${currentCraft.venue} events. Can guarantee quick sale within 7 days."
                    </div>
                    <div class="commission-info">
                        💡 You receive: ₹${artisanReceives.toLocaleString()} (after ${middleman.commission}% commission)
                    </div>
                `;

      bidsContainer.appendChild(bidCard);
    } catch (error) {
      console.error("Negotiation error:", error);

      // Fallback to local calculation
      const bidAmount = Math.round(basePrice * (1 + variation));
      const commission = Math.round(bidAmount * (middleman.commission / 100));
      const artisanReceives = bidAmount - commission;
      bidCatalog.push({
        index,
        middleman,
        bidAmount,
        commission,
        artisanReceives,
      });

      const bidCard = document.createElement("div");
      bidCard.className = "bid-card";
      bidCard.onclick = () => selectBid(index, artisanReceives);

      bidCard.innerHTML = `
                    <div class="bid-header">
                        <div class="middleman-info">
                            <div class="middleman-avatar">${middleman.name.charAt(0)}</div>
                            <div>
                                <div class="middleman-name">${middleman.name}</div>
                            </div>
                        </div>
                        <div class="bid-amount">₹${bidAmount.toLocaleString()}</div>
                    </div>
                    <div class="middleman-stats">
                        <div class="stat">⭐ <strong>${middleman.rating}</strong> Rating</div>
                        <div class="stat">📦 <strong>${middleman.deals}</strong> Deals</div>
                        <div class="stat">💰 <strong>${middleman.commission}%</strong> Commission</div>
                    </div>
                    <div class="bid-message">
                        "Interested! Looking forward to working with you."
                    </div>
                    <div class="commission-info">
                        💡 You receive: ₹${artisanReceives.toLocaleString()} (after ${middleman.commission}% commission)
                    </div>
                `;

      bidsContainer.appendChild(bidCard);
    }
  }
}

function selectBid(index, amount) {
  document.querySelectorAll(".bid-card").forEach((card) => {
    card.classList.remove("selected");
    const badge = card.querySelector(".selected-badge");
    if (badge) badge.remove();
  });

  const cards = document.querySelectorAll(".bid-card");
  cards[index].classList.add("selected");

  const badge = document.createElement("div");
  badge.className = "selected-badge";
  badge.textContent = "✓ Selected";
  cards[index].appendChild(badge);

  const bid = bidCatalog.find((x) => x.index === index);
  selectedBid = {
    index,
    amount,
    middleman: bid?.middleman?.name || "Middleman",
    bidAmount: bid?.bidAmount || amount,
    minAcceptable: Math.round((currentCraft.estimatedPrice || amount) * 0.7),
  };

  currentNegotiation = {
    sellerPrice: selectedBid.bidAmount,
    minAcceptable: selectedBid.minAcceptable,
  };

  const chatBox = document.getElementById("neg-chat-messages");
  chatBox.innerHTML = "";
  document.getElementById("chat-note").textContent =
    `Negotiating with ${selectedBid.middleman}. Current bid ₹${selectedBid.bidAmount.toLocaleString()}.`;
  setNegotiationInputsEnabled(true);
  addNegotiationMessage(
    `Hi! I can offer ₹${selectedBid.bidAmount.toLocaleString()} for your craft. Send your counter offer.`,
    "bot",
  );

  document.getElementById("finalize-btn").disabled = false;
}

async function sendNegotiationOffer() {
  if (!selectedBid || !currentNegotiation) {
    return;
  }

  const input = document.getElementById("neg-offer-input");
  const value = parseInt(input.value, 10);
  if (Number.isNaN(value) || value <= 0) {
    addNegotiationMessage("Please enter a valid offer amount.", "bot");
    return;
  }

  addNegotiationMessage(`My offer is ₹${value.toLocaleString()}.`, "user");
  input.value = "";

  try {
    const response = await fetch(`${API_BASE_URL}/api/negotiate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seller_price: currentNegotiation.sellerPrice,
        buyer_offer: value,
        min_acceptable: currentNegotiation.minAcceptable,
      }),
    });

    const data = await response.json();

    if (data.status === "accepted") {
      const finalPrice = Math.round(data.final_price || value);
      selectedBid.amount = finalPrice;
      addNegotiationMessage(
        `Accepted. Deal closed at ₹${finalPrice.toLocaleString()}. Click Finalize Deal.`,
        "bot",
      );
      setNegotiationInputsEnabled(false);
      return;
    }

    if (data.status === "rejected") {
      const counter = Math.round(
        data.counter_offer || currentNegotiation.minAcceptable,
      );
      currentNegotiation.sellerPrice = counter;
      addNegotiationMessage(
        `That is too low. My counter is ₹${counter.toLocaleString()}.`,
        "bot",
      );
      return;
    }

    const counter = Math.round(
      data.counter_offer || currentNegotiation.sellerPrice,
    );
    currentNegotiation.sellerPrice = counter;
    selectedBid.amount = counter;
    addNegotiationMessage(
      `Counter offer: ₹${counter.toLocaleString()}. You can send another offer or finalize this.`,
      "bot",
    );
  } catch (error) {
    console.error("Negotiation chat error:", error);
    addNegotiationMessage(
      "Negotiation service is unavailable. Please try again.",
      "bot",
    );
  }
}

function finalizeDeal() {
  if (!selectedBid) return;

  // Update user stats locally
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const stats = JSON.parse(
    localStorage.getItem("userStats_" + currentUser.email),
  ) || {
    totalEarnings: 0,
    craftsSold: 0,
    activeListings: 0,
  };

  stats.totalEarnings += selectedBid.amount;
  stats.craftsSold += 1;
  stats.activeListings += 1;
  localStorage.setItem("userStats_" + currentUser.email, JSON.stringify(stats));

  // Update profile via Flask API
  updateProfileViaAPI(currentUser.email, "sold", selectedBid.amount);

  // Save craft with negotiated price
  const crafts = JSON.parse(localStorage.getItem("crafts")) || [];
  crafts.push({
    ...currentCraft,
    finalPrice: selectedBid.amount,
    artisan: currentUser.email,
    status: "listed",
    timestamp: new Date().toISOString(),
  });
  localStorage.setItem("crafts", JSON.stringify(crafts));

  // Clear pending craft
  localStorage.removeItem("pendingCraft");

  alert(
    `✅ Deal finalized! You will receive ₹${selectedBid.amount.toLocaleString()}`,
  );
  window.location.href = "index.html";
}

async function updateProfileViaAPI(userId, action, amount) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/profile/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        action: action,
        amount: amount,
      }),
    });
    console.log("✅ Profile updated:", await response.json());
  } catch (error) {
    console.error("Profile update error:", error);
  }
}

function startTimer() {
  let timeLeft = 24 * 60 * 60; // 24 hours in seconds

  setInterval(() => {
    timeLeft--;
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;

    document.getElementById("timer").textContent =
      `⏱️ ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (timeLeft <= 0) {
      alert("Auction ended!");
    }
  }, 1000);
}

function goBack() {
  if (confirm("Are you sure? Your auction will be cancelled.")) {
    localStorage.removeItem("pendingCraft");
    window.location.href = "upload-craft.html";
  }
}

const negOfferInput = document.getElementById("neg-offer-input");
if (negOfferInput) {
  negOfferInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      sendNegotiationOffer();
    }
  });
}
