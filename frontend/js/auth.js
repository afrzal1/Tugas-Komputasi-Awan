/**
 * FacilityBook — Authentication Controller (Login & Register via HTTP POST)
 */

document.addEventListener("DOMContentLoaded", () => {
  // Password show/hide toggles
  document.querySelectorAll(".toggle-password-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;
      input.type = input.type === "password" ? "text" : "password";
    });
  });

  // Login Form Handler
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById("authAlert");
      const submitBtn = loginForm.querySelector("button[type='submit']");

      const identifier = document.getElementById("identifier").value.trim();
      const password = document.getElementById("password").value;

      hideAlert(alertBox);
      submitBtn.disabled = true;
      submitBtn.textContent = "Logging in...";

      try {
        const res = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({ identifier, password }),
        });
        setCurrentUser(res.user);
        window.location.href = "dashboard.html";
      } catch (err) {
        showAlert(alertBox, err.message, "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Login";
      }
    });
  }

  // Register Form Handler
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById("authAlert");
      const submitBtn = registerForm.querySelector("button[type='submit']");

      const full_name = document.getElementById("fullName").value.trim();
      const nim_nip = document.getElementById("nimNip").value.trim();
      const email = document.getElementById("campusEmail").value.trim();
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;
      const role = document.getElementById("role").value;

      hideAlert(alertBox);

      if (password !== confirmPassword) {
        showAlert(alertBox, "Passwords do not match.", "error");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Creating Account...";

      try {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ full_name, nim_nip, email, password, role }),
        });
        showAlert(
          alertBox,
          "Account created successfully! Redirecting to login...",
          "success"
        );
        setTimeout(() => {
          window.location.href = "index.html";
        }, 1100);
      } catch (err) {
        showAlert(alertBox, err.message, "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Account";
      }
    });
  }
});

function showAlert(el, message, type) {
  if (!el) return;
  el.textContent = message;
  el.className = `alert alert-${type} show`;
}

function hideAlert(el) {
  if (!el) return;
  el.className = "alert";
  el.textContent = "";
}
