// ---------- ROYAL HOTELS MASTER DATA STACK ----------
const HOTELS_DATABASE = [
  { id: 1, name: "Royal Grand Palace", location: "France", city: "Paris", price: 320, rating: 4, img: "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=600", desc: "Experience unmatched European luxury steps away from iconic structural architectural landmarks." },
  { id: 2, name: "Royal Blue Bay Resort", location: "Maldives", city: "Male", price: 580, rating: 5, img: "https://images.pexels.com/photos/1320686/pexels-photo-1320686.jpeg?auto=compress&cs=tinysrgb&w=600", desc: "Serene overwater ocean bungalows featuring dedicated personal concierge hospitality." },
  { id: 3, name: "Royal Urban Suites", location: "England", city: "London", price: 350, rating: 3, img: "https://images.pexels.com/photos/1645957/pexels-photo-1645957.jpeg?auto=compress&cs=tinysrgb&w=600", desc: "Modern architectural executive suites optimized for high-performance travelers." },
  { id: 4, name: "Royal Ocean Pearl", location: "Greece", city: "Santorini", price: 410, rating: 5, img: "https://images.pexels.com/photos/1012437/pexels-photo-1012437.jpeg?auto=compress&cs=tinysrgb&w=600", desc: "Stunning cliffside white properties featuring panoramic volcanic ocean sunset views." },
  { id: 5, name: "Royal Desert Mirage", location: "UAE", city: "Dubai", price: 620, rating: 5, img: "https://images.pexels.com/photos/2041556/pexels-photo-2041556.jpeg?auto=compress&cs=tinysrgb&w=600", desc: "High-tier desert oasis wellness resort blending local traditions with top-tier amenities." },
  { id: 6, name: "Royal Alpine Lodge", location: "Switzerland", city: "Zermatt", price: 490, rating: 4, img: "https://images.pexels.com/photos/753626/pexels-photo-753626.jpeg?auto=compress&cs=tinysrgb&w=600", desc: "A cozy high-altitude wooden lodge setup featuring direct access to primary ski slopes." },
  { id: 7, name: "Royal Garden Haven", location: "Japan", city: "Tokyo", price: 290, rating: 5, img: "https://images.pexels.com/photos/237272/pexels-photo-237272.jpeg?auto=compress&cs=tinysrgb&w=600", desc: "Tranquil living zones embedded beautifully inside the heart of urban technical centers." }
];

// ---------- CORE UTILITIES AND RESERVATIONS TRACKING ----------
function getReservations() { return JSON.parse(localStorage.getItem("royal_reservations") || "[]"); }
function addReservation(hotelId, checkIn, checkOut, rooms) {
  const current = getReservations();
  current.push({ id: Date.now(), hotelId, checkIn, checkOut, rooms, status: "Confirmed" });
  localStorage.setItem("royal_reservations", JSON.stringify(current));
  updateNavBadge();
}
function cancelReservation(id) {
  let filtered = getReservations().filter(x => x.id !== id);
  localStorage.setItem("royal_reservations", JSON.stringify(filtered));
  updateNavBadge();
}
function updateNavBadge() {
  const badge = document.getElementById("reservation-badge");
  if (badge) {
    const count = getReservations().length;
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  }
}

// ---------- NAV MENU MOBILE TOGGLE CONTROLS ----------
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
if (menuBtn && navLinks) {
  const menuBtnIcon = menuBtn.querySelector("i");
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    if (menuBtnIcon) {
      menuBtnIcon.setAttribute("class", navLinks.classList.contains("open") ? "ri-close-line" : "ri-menu-3-line");
    }
  });
}

// ---------- INITIALIZE RENDER ENGINE CHANNELS ----------
document.addEventListener("DOMContentLoaded", () => {
  updateNavBadge();

  // 1. ANIMATION SCROLL REVEAL DRIVER
  if (typeof ScrollReveal !== 'undefined') {
    const sro = { distance: "50px", origin: "bottom", duration: 1000 };
    ScrollReveal().reveal(".header__container h1", sro);
    ScrollReveal().reveal(".header__content .section__description", { ...sro, delay: 300 });
    ScrollReveal().reveal(".steps__card", { ...sro, interval: 300 });
  }

  // 2. EXPLORE HOTELS SEARCH GRID RENDERER
  const gridContainer = document.getElementById("dynamic-hotel-grid");
  if (gridContainer) {
    function renderHotels(dataset) {
      if(dataset.length === 0) {
        gridContainer.innerHTML = `<p class='section__description text-center w-full col-span-3' style='grid-column: 1/-1;'>No premium locations match your criteria.</p>`;
        return;
      }
      gridContainer.innerHTML = dataset.map(h => `
        <div class="hotel__card card-premium p-3 bg-white shadow-sm" style="border-radius:0.75rem;">
          <div class="hotel__image relative overflow-hidden mb-2">
            <div class="hotel__rating absolute top-3 left-3 bg-white px-2 py-0.5 rounded-full shadow d-flex gap-1" style="z-index:2;">
              ${Array.from({ length: h.rating }, () => '<span class="text-warning"><i class="ri-star-fill"></i></span>').join('')}
            </div>
            <img src="${h.img}" alt="${h.name}" style="height: 220px; width:100%; object-fit: cover; border-radius: 0.5rem;" />
          </div>
          <h4 class="text-xl font-bold mt-2">${h.name}</h4>
          <p class="text-sm text-gray-500 mb-2"><i class="ri-map-pin-line"></i> ${h.city}, ${h.location}</p>
          <p class="section__description text-left text-sm mb-3" style="text-align: left; line-height:1.3rem;">${h.desc}</p>
          <div class="d-flex justify-content-between align-items-center pt-2 border-top" style="display:flex; justify-content:space-between; align-items:center;">
            <p class="m-0 font-bold text-lg text-amber-700">$${h.price}<span class="text-xs text-dark font-normal">/night</span></p>
            <a href="hotel-details.html?id=${h.id}" class="btn px-3 py-1 text-sm text-white" style="background-color:#c49c74; border-radius:4px;">Book Now</a>
          </div>
        </div>
      `).join("");
    }
    renderHotels(HOTELS_DATABASE);

    const searchInp = document.getElementById("search-hotel");
    const filterSelect = document.getElementById("filter-location");
    if (searchInp && filterSelect) {
      const runFilters = () => {
        const query = searchInp.value.toLowerCase();
        const country = filterSelect.value;
        const filtered = HOTELS_DATABASE.filter(h => {
          return (country === "All" || h.location === country) && 
                 (h.name.toLowerCase().includes(query) || h.city.toLowerCase().includes(query));
        });
        renderHotels(filtered);
      };
      searchInp.addEventListener("input", runFilters);
      filterSelect.addEventListener("change", runFilters);
    }
  }

  // 3. SELECTION MATRIX VIEW DETAILED PAGES RENDERER
  const detailsContainer = document.getElementById("dynamic-details-container");
  if (detailsContainer) {
    const params = new URLSearchParams(window.location.search);
    const targetId = Number(params.get("id") || "1");
    const item = HOTELS_DATABASE.find(x => x.id === targetId) || HOTELS_DATABASE[0];

    detailsContainer.innerHTML = `
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2.5rem; align-items:start;">
        <div><img src="${item.img}" style="border-radius:1rem; box-shadow: 0 10px 30px rgba(0,0,0,0.15); width:100%;" /></div>
        <div class="card-premium p-4 bg-white shadow-sm" style="border-radius:0.75rem;">
          <span class="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full uppercase">Luxury Premium Option</span>
          <h2 class="text-3xl font-bold mt-2 mb-1" style="text-align:left;">${item.name}</h2>
          <p class="text-gray-500 mb-3"><i class="ri-map-pin-line"></i> ${item.city}, ${item.location}</p>
          <hr class="my-3">
          <p class="section__description text-start text-base mb-4" style="text-align:left; line-height:1.6rem;">${item.desc}</p>
          <h3 class="text-2xl font-bold text-amber-700 mb-4">$${item.price} <span class="text-sm text-gray-600 font-normal">/ base stay night</span></h3>
          <form id="booking-execution-form">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;" class="mb-3">
              <div><label class="block text-xs font-bold mb-1">CHECK-IN</label><input type="date" class="form-input-royal" id="book-in" required></div>
              <div><label class="block text-xs font-bold mb-1">CHECK-OUT</label><input type="date" class="form-input-royal" id="book-out" required></div>
            </div>
            <div class="mb-4">
              <label class="block text-xs font-bold mb-1">ACCOMMODATION CAPACITY</label>
              <select class="form-input-royal" id="book-rooms"><option>1 Executive Suite</option><option>2 Presidential Suites</option><option>3 Family Deluxe Rooms</option></select>
            </div>
            <button class="btn w-full py-3 text-white font-bold tracking-wide" type="submit" style="width:100%; background-color:#c49c74; border-radius:5px;">Lock In Booking Slot</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById("booking-execution-form").addEventListener("submit", (e) => {
      e.preventDefault();
      addReservation(item.id, document.getElementById("book-in").value, document.getElementById("book-out").value, document.getElementById("book-rooms").value);
      window.location.href = "cart.html";
    });
  }

  // 4. ITINERARY LIST MANAGEMENT VIEW RENDERER
  const cartTableBody = document.getElementById("royal-cart-tbody");
  if (cartTableBody) {
    const active = getReservations();
    if (!active.length) {
      cartTableBody.innerHTML = '<tr><td colspan="5" class="text-center text-gray-400 py-5">Your booking shelf is empty.</td></tr>';
      return;
    }
    cartTableBody.innerHTML = active.map(res => {
      const targetHotel = HOTELS_DATABASE.find(x => x.id === res.hotelId) || HOTELS_DATABASE[0];
      return `
        <tr class="border-b">
          <td class="p-3"><strong>${targetHotel.name}</strong><br><small class="text-gray-400">${targetHotel.city}</small></td>
          <td class="p-3">${res.checkIn} to ${res.checkOut}</td>
          <td class="p-3">${res.rooms}</td>
          <td class="p-3"><span class="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full font-bold">LOGGED</span></td>
          <td class="p-3"><button class="bg-red-500 text-white text-xs px-3 py-1 rounded" onclick="cancelReservation(${res.id}); window.location.reload();">Release</button></td>
        </tr>`;
    }).join("");
  }
});