/**
 * FacilityBook — Dashboard & Browse Facilities Controller
 * Fetches live stats & facility catalog via HTTP GET from Flask Back-End.
 */

document.addEventListener("DOMContentLoaded", () => {
  const user = requireAuth();
  if (!user) return;

  hydrateSidebarUser(user);
  hydrateWelcomeBanner(user);

  loadDashboardStats(user.id);
  loadFacilities();

  const filterForm = document.getElementById("facilityFilterForm");
  if (filterForm) {
    filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      loadFacilities();
    });
  }

  const categorySelect = document.getElementById("categoryFilter");
  if (categorySelect) {
    categorySelect.addEventListener("change", () => loadFacilities());
  }

  // Detail modal close handlers
  const closeDetailBtn = document.getElementById("closeDetailModal");
  const detailOkBtn = document.getElementById("detailOkBtn");
  const detailBackdrop = document.getElementById("facilityDetailModal");

  [closeDetailBtn, detailOkBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", () => detailBackdrop.classList.remove("open"));
  });
  if (detailBackdrop) {
    detailBackdrop.addEventListener("click", (e) => {
      if (e.target === detailBackdrop) detailBackdrop.classList.remove("open");
    });
  }
});

function hydrateWelcomeBanner(user) {
  const titleEl = document.getElementById("welcomeTitle");
  const dateEl = document.getElementById("welcomeDate");

  if (titleEl) titleEl.textContent = `Welcome back, ${user.full_name}!`;
  if (dateEl) {
    const today = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    dateEl.textContent = `${today} • Campus Facility Booking Portal`;
  }
}

async function loadDashboardStats(userId) {
  try {
    const stats = await apiRequest(
      `/dashboard/stats?user_id=${encodeURIComponent(userId)}`
    );
    document.getElementById("statAvailable").textContent =
      stats.total_available_facilities;
    document.getElementById("statActiveBookings").textContent =
      stats.my_active_bookings;
    document.getElementById("statUpcoming").textContent =
      stats.upcoming_schedule;
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadFacilities() {
  const grid = document.getElementById("facilitiesGrid");
  const search = (document.getElementById("searchInput")?.value || "").trim();
  const category = document.getElementById("categoryFilter")?.value || "All";

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category && category !== "All") params.set("category", category);

  const query = params.toString() ? `?${params.toString()}` : "";

  grid.innerHTML = `<div class="empty-state">Loading facilities from server...</div>`;

  try {
    const res = await apiRequest(`/facilities${query}`);
    renderFacilityCards(res.facilities || []);
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

function renderFacilityCards(facilities) {
  const grid = document.getElementById("facilitiesGrid");
  if (!facilities.length) {
    grid.innerHTML = `<div class="empty-state">No facilities matched your search criteria.</div>`;
    return;
  }

  grid.innerHTML = facilities
    .map((fac) => {
      const isAvailable = fac.status === "Available";
      const badgeClass = getBadgeClass(fac.status);
      const actionBtn = isAvailable
        ? `<button class="btn btn-primary btn-full btn-sm" onclick="handleBookNow('${fac.id}')">Book Now</button>`
        : `<button class="btn btn-outline btn-full btn-sm" onclick="openFacilityDetail('${fac.id}')">View Detail</button>`;

      return `
        <article class="facility-card">
          <img
            src="${fac.image}"
            alt="${escapeHtml(fac.name)}"
            class="facility-thumb"
          />
          <div class="facility-body">
            <div class="facility-header">
              <h3 class="facility-name">${escapeHtml(fac.name)}</h3>
              <span class="${badgeClass}">${escapeHtml(fac.status)}</span>
            </div>
            <div class="facility-meta">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span>Max ${fac.capacity} persons &bull; ${escapeHtml(fac.location)}</span>
            </div>
            <div class="facility-actions">
              ${actionBtn}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

async function openFacilityDetail(facilityId) {
  try {
    const { facility } = await apiRequest(`/facilities/${facilityId}`);
    document.getElementById("detailTitle").textContent = facility.name;
    document.getElementById("detailImage").src = facility.image;
    document.getElementById("detailCategory").textContent = facility.category;
    document.getElementById("detailLocation").textContent = facility.location;
    document.getElementById("detailCapacity").textContent = `Max ${facility.capacity} persons`;
    document.getElementById("detailStatus").innerHTML = `<span class="${getBadgeClass(facility.status)}">${escapeHtml(facility.status)}</span>`;
    document.getElementById("detailDescription").textContent = facility.description || "-";

    document.getElementById("facilityDetailModal").classList.add("open");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function handleBookNow(facilityId) {
  // Booking form akan diimplementasikan penuh pada Minggu 12-13;
  // sementara tampilkan detail + arahkan ke halaman Book a Facility placeholder.
  window.location.href = `book.html?facility=${encodeURIComponent(facilityId)}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
