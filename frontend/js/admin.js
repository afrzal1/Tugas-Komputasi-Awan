/**
 * FacilityBook — Admin Facility Management Controller
 * Full CRUD (GET, POST, PUT, DELETE) via HTTP REST API.
 */

let allFacilities = [];

document.addEventListener("DOMContentLoaded", () => {
  const user = requireAuth();
  if (!user) return;
  hydrateSidebarUser(user);

  loadAdminFacilities();

  const searchInput = document.getElementById("adminSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      loadAdminFacilities(searchInput.value.trim());
    });
  }

  const addBtn = document.getElementById("addFacilityBtn");
  const modalBackdrop = document.getElementById("facilityModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const cancelModalBtn = document.getElementById("cancelModalBtn");
  const facilityForm = document.getElementById("facilityForm");

  if (addBtn) {
    addBtn.addEventListener("click", () => openFacilityModal(null));
  }

  [closeModalBtn, cancelModalBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", closeFacilityModal);
  });

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeFacilityModal();
    });
  }

  if (facilityForm) {
    facilityForm.addEventListener("submit", handleSaveFacility);
  }
});

async function loadAdminFacilities(search = "") {
  const tbody = document.getElementById("facilitiesTableBody");
  const footerCount = document.getElementById("tableFooterCount");
  const query = search ? `?search=${encodeURIComponent(search)}` : "";

  try {
    const res = await apiRequest(`/facilities${query}`);
    allFacilities = res.facilities || [];
    renderFacilitiesTable(allFacilities);
    if (footerCount) {
      footerCount.textContent = `Showing ${allFacilities.length} facilities`;
    }
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#B91C1C;padding:24px;">${err.message}</td></tr>`;
  }
}

function renderFacilitiesTable(facilities) {
  const tbody = document.getElementById("facilitiesTableBody");
  if (!facilities.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#64748B;padding:28px;">No facilities found.</td></tr>`;
    return;
  }

  tbody.innerHTML = facilities
    .map(
      (fac, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(fac.name)}</strong></td>
        <td>${escapeHtml(fac.category)}</td>
        <td>${escapeHtml(fac.location)}</td>
        <td>${fac.capacity}</td>
        <td><span class="${getBadgeClass(fac.status)}">${escapeHtml(fac.status)}</span></td>
        <td>
          <div style="display:flex;gap:4px;">
            <button class="icon-btn" title="Edit Facility" onclick="editFacility('${fac.id}')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
            </button>
            <button class="icon-btn danger" title="Delete Facility" onclick="deleteFacility('${fac.id}', '${escapeHtml(fac.name)}')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

function openFacilityModal(facility) {
  const modal = document.getElementById("facilityModal");
  const titleEl = document.getElementById("modalTitle");
  const idInput = document.getElementById("facilityId");
  const nameInput = document.getElementById("facilityName");
  const categoryInput = document.getElementById("facilityCategory");
  const statusInput = document.getElementById("facilityStatus");
  const locationInput = document.getElementById("facilityLocation");
  const capacityInput = document.getElementById("facilityCapacity");
  const descInput = document.getElementById("facilityDescription");

  if (facility) {
    titleEl.textContent = "Edit Facility";
    idInput.value = facility.id;
    nameInput.value = facility.name;
    categoryInput.value = facility.category;
    statusInput.value = facility.status;
    locationInput.value = facility.location;
    capacityInput.value = facility.capacity;
    descInput.value = facility.description || "";
  } else {
    titleEl.textContent = "Add New Facility";
    idInput.value = "";
    nameInput.value = "";
    categoryInput.value = "Lab";
    statusInput.value = "Available";
    locationInput.value = "";
    capacityInput.value = "";
    descInput.value = "";
  }

  modal.classList.add("open");
}

function closeFacilityModal() {
  document.getElementById("facilityModal").classList.remove("open");
}

function editFacility(facilityId) {
  const found = allFacilities.find((f) => f.id === facilityId);
  if (found) openFacilityModal(found);
}

async function handleSaveFacility(e) {
  e.preventDefault();
  const id = document.getElementById("facilityId").value;
  const payload = {
    name: document.getElementById("facilityName").value.trim(),
    category: document.getElementById("facilityCategory").value,
    status: document.getElementById("facilityStatus").value,
    location: document.getElementById("facilityLocation").value.trim(),
    capacity: Number(document.getElementById("facilityCapacity").value),
    description: document.getElementById("facilityDescription").value.trim(),
  };

  try {
    if (id) {
      await apiRequest(`/facilities/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      showToast("Facility updated successfully!", "success");
    } else {
      await apiRequest("/facilities", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      showToast("New facility added successfully!", "success");
    }
    closeFacilityModal();
    loadAdminFacilities(document.getElementById("adminSearchInput")?.value.trim() || "");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function deleteFacility(facilityId, facilityName) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${facilityName}"?`
  );
  if (!confirmed) return;

  try {
    await apiRequest(`/facilities/${facilityId}`, { method: "DELETE" });
    showToast(`Facility "${facilityName}" deleted.`, "success");
    loadAdminFacilities(document.getElementById("adminSearchInput")?.value.trim() || "");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
