const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

const loginTab = document.getElementById("login-tab");
const registerTab = document.getElementById("register-tab");

function showLogin() {
  loginForm.hidden = false;
  registerForm.hidden = true;
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
}

function showRegister() {
  loginForm.hidden = true;
  registerForm.hidden = false;
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
}

loginTab.addEventListener("click", showLogin);
registerTab.addEventListener("click", showRegister);

async function makeHash(value) {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getAccounts() {
  return JSON.parse(localStorage.getItem("PitakaBaiAccounts") || "[]");
}

function saveAccounts(accounts) {
  localStorage.setItem("PitakaBaiAccounts", JSON.stringify(accounts));
}

registerForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim().toLowerCase();
  const password = document.getElementById("register-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;
  const pin = document.getElementById("register-pin").value;
  const confirmPin = document.getElementById("confirm-pin").value;
  const message = document.getElementById("register-message");

  message.textContent = "";

  if (password !== confirmPassword) {
    message.textContent = "Passwords do not match.";
    return;
  }

  if (pin !== confirmPin) {
    message.textContent = "PINs do not match.";
    return;
  }

  if (!/^\d{6}$/.test(pin)) {
    message.textContent = "Your PIN must contain exactly 6 digits.";
    return;
  }

  const accounts = getAccounts();

  if (accounts.some(account => account.email === email)) {
    message.textContent = "This email is already registered.";
    return;
  }

  const newAccount = {
    name,
    email,
    passwordHash: await makeHash(password),
    pinHash: await makeHash(pin)
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  alert("Account created successfully! You can now log in.");
  registerForm.reset();
  showLogin();
});

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;
  const message = document.getElementById("login-message");

  message.textContent = "";

  const accounts = getAccounts();
  const account = accounts.find(item => item.email === email);

  if (!account) {
    message.textContent = "Account not found. Please register first.";
    return;
  }

  const passwordHash = await makeHash(password);

  if (passwordHash !== account.passwordHash) {
    message.textContent = "Incorrect email or password.";
    return;
  }

  localStorage.setItem("PitakaBaiSession", email);

  window.location.href = "PitakaBai.html";
});