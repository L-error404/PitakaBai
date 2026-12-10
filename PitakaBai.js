const DEFAULT_ACCOUNT = {
    name: "Leza",
    number: "09XXXXXXXXX",
    balance: 1500,
    transactions: []
};

const STORAGE_KEY = "PitakaBaiWallet";

let account;
let balanceVisible = true;
let currentAction = "";
let currentFilter = "all";
let isProcessing = false;

function loadAccount() {

    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return structuredClone(DEFAULT_ACCOUNT);
        }

        const data = JSON.parse(saved);

        if (
            typeof data.name !== "string" ||
            !Number.isFinite(data.balance) ||
            data.balance < 0 ||
            !Array.isArray(data.transactions)
        ) {
            return structuredClone(DEFAULT_ACCOUNT);
        }

        return {
            ...DEFAULT_ACCOUNT,
            ...data
        };

    } catch (error) {
        console.error("Error loading wallet:", error);
        return structuredClone(DEFAULT_ACCOUNT);
    }
}

account = loadAccount();


function saveAccount() {

    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(account)
        );

        return true;

    } catch (error) {
        alert("Unable to save wallet information.");
        console.error(error);
        return false;
    }
}

function formatMoney(amount) {

    return "₱" + Number(amount).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function getInitials(name) {

    return name.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("");
}

function updateGreeting() {
    const hour = new Date().getHours();
    const greeting = document.getElementById("greeting");

    if (!greeting) {
        console.error("Greeting element not found!");
        return;
    }

    let message;

    if (hour >= 5 && hour < 12) {
        message = "GOOD MORNING! Sana all may ipon.";
    } else if (hour >= 12 && hour < 18) {
        message = "GOOD AFTERNOON! Keep saving!";
    } else {
        message = "GOOD EVENING! Rest and save.";
    }

    greeting.innerText = message;

    console.log("Current hour:", hour);
    console.log("Greeting updated:", message);
}

function showPage(pageName) {

    const page = document.getElementById(pageName);

    if (!page) return;

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    page.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );

    });

    renderAll();

    closeModal();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

document.querySelectorAll("[data-page]").forEach(button => {

    button.addEventListener("click", () => {

        showPage(button.dataset.page);

    });

});

function updateBalance() {

    const display = balanceVisible
        ? formatMoney(account.balance)
        : "₱ ••••••";

    document.getElementById("balance").textContent =
        display;

    document.getElementById("wallet-balance").textContent =
        display;

    document.getElementById("toggle-balance").textContent =
        balanceVisible ? "◉" : "◎";
}

document.getElementById("toggle-balance")
    .addEventListener("click", () => {

        balanceVisible = !balanceVisible;

        updateBalance();

    });


function addTransaction(type, description, amount) {

    const transaction = {

        id: crypto.randomUUID(),

        type: type,

        description: description,

        amount: amount,

        date: new Date().toLocaleString("en-PH")

    };

    account.transactions.unshift(transaction);

    if (!saveAccount()) {
        account.transactions.shift();
        return false;
    }

    return true;
}

function createTransactionElement(transaction) {

    const isIncome = transaction.type === "in";

    const li = document.createElement("li");

    li.className = "transaction-item";

    const info = document.createElement("div");

    info.className = "transaction-info";

    const icon = document.createElement("div");

    icon.className = isIncome
        ? "transaction-icon plus"
        : "transaction-icon minus";

    icon.textContent = isIncome ? "↓" : "↗";

    const details = document.createElement("div");

    details.className = "transaction-details";

    const title = document.createElement("h4");

    title.textContent = transaction.description;

    const date = document.createElement("p");

    date.textContent = transaction.date;

    details.appendChild(title);

    details.appendChild(date);

    info.appendChild(icon);

    info.appendChild(details);

    const amount = document.createElement("span");

    amount.className = isIncome
        ? "transaction-amount plus"
        : "transaction-amount minus";

    amount.textContent =
        (isIncome ? "+" : "-") +
        formatMoney(transaction.amount);

    li.appendChild(info);

    li.appendChild(amount);

    return li;
}

function renderTransactionList(elementId, transactions) {

    const list = document.getElementById(elementId);

    list.replaceChildren();

    if (transactions.length === 0) {

        const empty = document.createElement("li");

        empty.className = "empty-message";

        empty.textContent = "No transactions found.";

        list.appendChild(empty);

        return;
    }

    transactions.forEach(transaction => {

        list.appendChild(
            createTransactionElement(transaction)
        );

    });

}

function updateWalletTotals() {

    let totalIn = 0;

    let totalOut = 0;

    account.transactions.forEach(transaction => {

        if (transaction.type === "in") {

            totalIn += transaction.amount;

        } else {

            totalOut += transaction.amount;

        }

    });

    document.getElementById("total-in").textContent =
        formatMoney(totalIn);

    document.getElementById("total-out").textContent =
        formatMoney(totalOut);

}

function renderActivity() {

    const filtered = account.transactions.filter(transaction => {

        if (currentFilter === "all") {
            return true;
        }

        return transaction.type === currentFilter;

    });

    renderTransactionList("activity-list", filtered);

}

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn")
            .forEach(btn => btn.classList.remove("selected"));

        button.classList.add("selected");

        renderActivity();

    });

});

function updateProfile() {

    const initials = getInitials(account.name);

    document.getElementById("home-name").textContent =
        account.name;

    document.getElementById("wallet-name").textContent =
        account.name;

    document.getElementById("profile-name").textContent =
        account.name;

    document.getElementById("avatar").textContent =
        initials;

    document.querySelector(".header .profile").textContent =
        initials;

    document.getElementById("edit-name").value =
        account.name;

    document.getElementById("qr-name").textContent =
        account.name;

    document.getElementById("qr-number").textContent =
        "Wallet ID: " + account.number;

}

function renderAll() {

    updateBalance();

    updateProfile();

    updateWalletTotals();

    renderTransactionList(
        "recent-list",
        account.transactions.slice(0, 3)
    );

    renderTransactionList(
        "wallet-list",
        account.transactions
    );

    renderActivity();

}

const modal = document.getElementById("transaction-modal");

const modalFields = document.getElementById("modal-fields");

const modalTitle = document.getElementById("modal-title");

const modalSubtitle = document.getElementById("modal-subtitle");

const modalForm = document.getElementById("modal-form");


function openModal(action) {

    currentAction = action;

    const actions = {

        cashin: {
            title: "Cash In",
            subtitle: "Add money to your demo wallet."
        },

        send: {
            title: "Send Money",
            subtitle: "Enter the receiver's information."
        },

        bills: {
            title: "Pay Bills",
            subtitle: "Pay your selected bill."
        },

        load: {
            title: "Buy Load",
            subtitle: "Purchase mobile load."
        }

    };

    const selected = actions[action];

    if (!selected) return;

    modalTitle.textContent = selected.title;

    modalSubtitle.textContent = selected.subtitle;

    let fields = "";

    // CASH IN FORM
    if (action === "cashin") {

        fields = `
            <label for="cashin-method">
                Cash In Method
            </label>

            <select id="cashin-method" required>
                <option value="Gotyme">
                    Gotyme
                </option>

                <option value="Gcash">
                    Gcash
                </option>

                <option value="PayMaya">
                    PayMaya
                </option>

            </select>
        `;

    }

    // SEND MONEY FORM
    if (action === "send") {

        fields = `
            <label for="receiver-name">
                Receiver Name
            </label>

            <input type="text"
                id="receiver-name"
                maxlength="50"
                placeholder="Enter receiver name"
                required>

            <label for="receiver-number">
                Receiver Wallet Number
            </label>

            <input type="text"
                id="receiver-number"
                maxlength="20"
                placeholder="Enter wallet number"
                required>
        `;

    }

    if (action === "bills") {

        fields = `
            <label for="bill-category">
                Select Bill Category
            </label>

            <select id="bill-category" required>

                <option value="Electricity">
                    Electricity
                </option>

                <option value="Water">
                    Water
                </option>

                <option value="Internet">
                    Internet
                </option>

                <option value="Telephone">
                    Telephone
                </option>

                <option value="Other Bills">
                    Other Bills
                </option>

            </select>

            <label for="reference-number">
                Reference Number
            </label>

            <input type="text"
                id="reference-number"
                maxlength="30"
                placeholder="Enter reference number"
                required>
        `;

    }

    if (action === "load") {

        fields = `
            <label for="mobile-number">
                Mobile Number
            </label>

            <input type="tel"
                id="mobile-number"
                maxlength="11"
                placeholder="09XXXXXXXXX"
                required>
            
            <label for="SIM Card">
                Select SIM Card
            </label>
              
             <select id="SIM Card" required>

                <option value="Smart">Smart</option>
                <option value="TNT">TNT</option>
                <option value="Globe">Globe</option>

            </select>

            <label for="load-type">
                Select Load Amount
            </label>

            <select id="load-type" required>

                <option value="20">₱20 Load</option>
                <option value="50">₱50 Load</option>
                <option value="100">₱100 Load</option>
                <option value="200">₱200 Load</option>

            </select>
        `;

    }

    if (action !== "load") {

        fields += `
            <label for="transaction-amount">
                Amount (PHP)
            </label>

            <input type="number"
                id="transaction-amount"
                min="0.01"
                max="100000"
                step="0.01"
                placeholder="₱0.00"
                required>
        `;

    } else {

        fields += `
            <p class="description">
                Your selected load amount will be deducted
                from your demo wallet.
            </p>
        `;

    }

    modalFields.innerHTML = fields;

    modal.classList.add("show");

    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");

}

document.querySelectorAll("[data-action]").forEach(button => {

    button.addEventListener("click", () => {

        openModal(button.dataset.action);

    });

});

function closeModal() {

    modal.classList.remove("show");

    modal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-open");

    modalForm.reset();

    modalFields.innerHTML = "";

}


document.getElementById("close-modal")
    .addEventListener("click", closeModal);


modal.addEventListener("click", event => {

    if (event.target === modal) {

        closeModal();

    }

});

function validAmount(value) {

    const amount = Number(value);

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 100000 ||
        Math.round(amount * 100) !== amount * 100
    ) {

        alert("Please enter a valid amount.");

        return false;

    }

    return amount;

}

modalForm.addEventListener("submit", event => {

    event.preventDefault();

    if (isProcessing) return;

    let amount;

    let description = "";

    let type = "out";

    if (currentAction === "cashin") {

        amount = validAmount(
            document.getElementById("transaction-amount").value
        );

        if (amount === false) return;

        if (account.balance + amount > 1000000) {

            alert("Maximum demo balance is ₱1,000,000.");

            return;

        }

        description =
            "Cash In - " +
            document.getElementById("cashin-method").value;

        type = "in";

    }

    else if (currentAction === "send") {

        const receiverName =
            document.getElementById("receiver-name").value.trim();

        const receiverNumber =
            document.getElementById("receiver-number").value.trim();

        amount = validAmount(
            document.getElementById("transaction-amount").value
        );

        if (amount === false) return;

        if (!receiverName || !receiverNumber) {

            alert("Please complete receiver information.");

            return;

        }

        if (receiverNumber === account.number) {

            alert("You cannot send money to your own wallet.");

            return;

        }

        description = "Sent to " + receiverName;

    }

    else if (currentAction === "bills") {

        const category =
            document.getElementById("bill-category").value;

        const reference =
            document.getElementById("reference-number").value.trim();

        amount = validAmount(
            document.getElementById("transaction-amount").value
        );

        if (amount === false) return;

        if (!reference) {

            alert("Please enter your reference number.");

            return;

        }

        description = "Bill Payment - " + category;

    }

    else if (currentAction === "load") {

        const phone =
            document.getElementById("mobile-number").value.trim();

        if (!/^09\d{9}$/.test(phone)) {

            alert("Enter a valid 11-digit mobile number.");

            return;

        }

        amount = Number(
            document.getElementById("load-type").value
        );

        description = "Mobile Load - " + phone;

    }

    if (type === "out" && amount > account.balance) {

        alert("Insufficient balance!");

        return;

    }

    const confirmed = confirm(
        "Confirm " + currentAction.toUpperCase() +
        " of " + formatMoney(amount) + "?"
    );

    if (!confirmed) return;


    isProcessing = true;

    const submitButton = modalForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    const previousBalance = account.balance;

    if (type === "in") {

        account.balance += amount;

    } else {

        account.balance -= amount;

    }

    const saved = addTransaction(
        type,
        description,
        amount
    );


    if (!saved) {

        account.balance = previousBalance;

        saveAccount();

        isProcessing = false;

        submitButton.disabled = false;

        alert("Transaction could not be saved.");

        return;

    }

    closeModal();

    renderAll();

    isProcessing = false;

    alert(
        "Transaction successful!\n" +
        "Amount: " + formatMoney(amount) +
        "\nNew balance: " + formatMoney(account.balance)
    );

});

document.getElementById("qr-form")
    .addEventListener("submit", event => {

        event.preventDefault();

        if (isProcessing) return;

        const receiver =
            document.getElementById("qr-receiver").value.trim();

        const amount = validAmount(
            document.getElementById("qr-amount").value
        );

        if (amount === false) return;

        if (!receiver || receiver === account.number) {

            alert("Enter a valid different wallet number.");

            return;

        }

        if (amount > account.balance) {

            alert("Insufficient balance!");

            return;

        }

        if (!confirm(
            "Confirm QR payment of " + formatMoney(amount) + "?"
        )) return;


        isProcessing = true;

        const previousBalance = account.balance;

        account.balance -= amount;

        const saved = addTransaction(
            "out",
            "QR Payment - Wallet " + receiver,
            amount
        );

        if (!saved) {
        account.balance = previousBalance;

            saveAccount();

            isProcessing = false;

            alert("Payment could not be saved.");

            return;

        }

        event.target.reset();

        renderAll();

        isProcessing = false;

        alert("QR payment simulation successful!");

    });

document.getElementById("profile-form")
    .addEventListener("submit", event => {

        event.preventDefault();

        const newName =
            document.getElementById("edit-name").value.trim();

        if (newName.length < 2 || newName.length > 50) {

            alert("Name must be between 2 and 50 characters.");

            return;

        }

        account.name = newName;

        saveAccount();

        renderAll();

        alert("Profile updated successfully!");

    });

document.getElementById("reset-account")
    .addEventListener("click", () => {

        const confirmed = confirm(
            "Are you sure you want to reset your demo wallet?"
        );

        if (!confirmed) return;

        account = structuredClone(DEFAULT_ACCOUNT);

        saveAccount();

        renderAll();

        showPage("home");

        alert("Your demo account has been reset.");

    });

document.getElementById("logout")
    .addEventListener("click", () => {

        const confirmed = confirm(
            "Do you want to clear this demo wallet and return to Home?"
        );

        if (!confirmed) return;

        account = structuredClone(DEFAULT_ACCOUNT);

        saveAccount();

        renderAll();

        showPage("home");

        alert("Demo wallet reset. This is not a real account logout.");

    });

updateGreeting();

renderAll();

showPage("home");