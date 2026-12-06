const AUTH_SESSION_KEY = "libros-auth-v1";

async function passwordHash(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

async function loadHashes() {
  const response = await fetch("./auth-hashes.json", { cache: "no-store" });
  if (!response.ok) throw new Error("No fue posible cargar las autorizaciones.");
  return response.json();
}

const loginOverlay = document.getElementById("loginOverlay");
const loginForm = document.getElementById("loginForm");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");
const loginSubmit = document.getElementById("loginSubmit");

function unlock() {
  document.body.classList.remove("app-lock");
  loginOverlay.hidden = true;
  sessionStorage.setItem(AUTH_SESSION_KEY, "1");
}

if (sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
  unlock();
} else {
  document.body.classList.add("app-lock");
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  loginSubmit.disabled = true;
  loginError.textContent = "";
  try {
    const [hash, hashes] = await Promise.all([
      passwordHash(loginPassword.value),
      loadHashes()
    ]);
    if (hashes.includes(hash)) {
      loginPassword.value = "";
      unlock();
    } else {
      loginError.textContent = "Contraseña incorrecta.";
      loginPassword.select();
    }
  } catch (error) {
    loginError.textContent = "No fue posible verificar el acceso.";
  } finally {
    loginSubmit.disabled = false;
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  loginError.textContent = "";
  document.body.classList.add("app-lock");
  loginOverlay.hidden = false;
  loginPassword.value = "";
  loginPassword.focus();
});
