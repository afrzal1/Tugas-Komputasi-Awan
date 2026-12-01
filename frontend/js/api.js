/**
 * FacilityBook — HTTP API Client & Session Helpers
 * Komunikasi Front-End <-> Back-End menggunakan protokol HTTP (REST + JSON).
 */

const API_BASE_URL = "http://127.0.0.1:5000/api";
const SESSION_KEY = "facilitybook_user";

async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkErr) {
    throw new Error(
      "Cannot connect to Back-End API (http://127.0.0.1:5000). Make sure Flask server is running."
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `HTTP Error ${response.status}`);
  }
  return data;
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "index.html";
}

function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "index.html";
    return null;
  }
  return user;
}

function getInitials(name = "JD") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function hydrateSidebarUser(user) {
  const avatarEl = document.getElementById("sidebarAvatar");
  const nameEl = document.getElementById("sidebarUserName");
  const roleEl = document.getElementById("sidebarUserRole");
  const logoutBtn = document.getElementById("logoutBtn");

  if (avatarEl) avatarEl.textContent = getInitials(user.full_name);
  if (nameEl) nameEl.textContent = user.full_name;
  if (roleEl) roleEl.textContent = user.role;
  if (logoutBtn) logoutBtn.addEventListener("click", logoutUser);
}

function showToast(message, type = "default") {
  let toast = document.getElementById("globalToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "globalToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function getBadgeClass(status) {
  const key = (status || "").toLowerCase();
  if (key === "available") return "badge badge-available";
  if (key === "booked") return "badge badge-booked";
  if (key === "maintenance") return "badge badge-maintenance";
  if (key === "active") return "badge badge-active";
  if (key === "cancelled") return "badge badge-cancelled";
  return "badge badge-completed";
}
