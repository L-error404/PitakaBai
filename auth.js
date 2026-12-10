
(function() {
    const sessionEmail = localStorage.getItem("PitakaBaiSession");

    const accounts = JSON.parse(
        localStorage.getItem("PitakaBaiAccounts") || "[]"
    );

    const currentAccount = accounts.find(
        account => account.email === sessionEmail
    );

    if (!sessionEmail || !currentAccount) {
        localStorage.removeItem("PitakaBaiSession");
        window.location.replace("Log-in.html");
        return;
    }

    window.pitakaBaiUser = currentAccount;
})();

async function hashWalletPin(pin) {
    const data = new TextEncoder().encode(pin);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

function verifyWalletPin() {
    const pinModal = document.getElementById("pin-modal");
    const pinForm = document.getElementById("pin-form");
    const pinInput = document.getElementById("wallet-pin");
    const pinMessage = document.getElementById("pin-message");

    if (!pinModal || !pinForm || !pinInput || !pinMessage) {
        console.error("PIN modal elements not found.");
        return;
    }

    let pinAttempts = 0;

    pinModal.classList.add("show");
    document.body.classList.add("modal-open");

    pinForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const pin = pinInput.value;

        if (!/^\d{6}$/.test(pin)) {
            pinMessage.textContent = "Enter exactly 6 digits.";
            return;
        }

        const email = localStorage.getItem("PitakaBaiSession");

        const accounts = JSON.parse(
            localStorage.getItem("PitakaBaiAccounts") || "[]"
        );

        const account = accounts.find(
            item => item.email === email
        );

        if (!account) {
            logoutPitakaBai();
            return;
        }

        const pinHash = await hashWalletPin(pin);

        if (pinHash === account.pinHash) {
            pinModal.classList.remove("show");
            document.body.classList.remove("modal-open");
            pinInput.value = "";
            return;
        }

        pinAttempts++;
        pinInput.value = "";

        if (pinAttempts >= 3) {
            logoutPitakaBai();
            return;
        }

        pinMessage.textContent =
            "Incorrect PIN. Attempts remaining: " +
            (3 - pinAttempts);
    });
}

function logoutPitakaBai() {
    localStorage.removeItem("PitakaBaiSession");
    window.location.replace("Log-in.html");
}

document.addEventListener("DOMContentLoaded", function() {
    verifyWalletPin();
});
