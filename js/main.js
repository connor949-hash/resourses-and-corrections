const VALID_USERS = [
  { username: "admin", password: "mobiwash123" },
  { username: "user", password: "password123" },
];

const SIDEBAR_CLOSED_WIDTH = "50px";
const SIDEBAR_OPEN_WIDTH = "272px";
const SIDEBAR_TRANSITION_MS = 500; // matches the 0.5s transition in the CSS
const REDIRECT_PAGE = "index.html";

/* ------------------------------------------------------------------ */
/* Element references (filled in once the DOM is ready)                */
/* ------------------------------------------------------------------ */

let loginForm, usernameInput, passwordInput, modal, modalButton;
let toggleButton, sidebar;
let sidebarOpen = false;

// Wait until the whole HTML document has been parsed before touching it
document.addEventListener("DOMContentLoaded", init);

/**
 * Finds the page elements and attaches all event listeners.
 * Each feature only runs if its elements exist on the current page, so
 * the same file works on both login.html and index.html.
 */
function init() {
  // --- Login page elements ---
  loginForm = document.getElementById("login-form");
  usernameInput = document.getElementById("uname");
  passwordInput = document.getElementById("pwd");
  modal = document.querySelector(".modal");
  modalButton = document.querySelector(".modal button");

  // --- Navigation elements (index page) ---
  toggleButton = document.querySelector(".btn-toggle-nav");
  sidebar = document.querySelector(".nav-sidebar");

  // Modal must be hidden by default when the page loads
  hideModal();

  // Login form: run the validation when the form is submitted
  // (this covers both clicking LOG IN and pressing Enter)
  if (loginForm) loginForm.addEventListener("submit", validateLogin);

  // Modal: TRY AGAIN button closes it, so does Escape
  if (modalButton) modalButton.addEventListener("click", dismissModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") dismissModal();
  });

  // Sidebar: start closed and toggle when the menu button is clicked
  if (toggleButton && sidebar) {
    setSidebarState(false);
    toggleButton.addEventListener("click", toggleNav);
  }
}

/* ------------------------------------------------------------------ */
/* Login form validation and authentication                            */
/* ------------------------------------------------------------------ */

/**
 * Validates the login form when it is submitted.
 * @param {SubmitEvent} event
 */
function validateLogin(event) {
  // Stop the browser from submitting/reloading the page
  event.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  // Empty fields count as an incorrect attempt
  if (username === "" || password === "") {
    showModal();
    return;
  }

  if (authenticate(username, password)) {
    window.location.href = REDIRECT_PAGE; // success: go to main app
  } else {
    showModal(); // failure: show error modal
    passwordInput.value = ""; // clear the password for another try
  }
}

/**
 * Checks a username/password pair against the list of valid users.
 * @param {string} username
 * @param {string} password
 * @returns {boolean} true if the credentials match a valid user
 */
function authenticate(username, password) {
  return VALID_USERS.some(
    (user) => user.username === username && user.password === password
  );
}

/* ------------------------------------------------------------------ */
/* Modal management                                                    */
/* ------------------------------------------------------------------ */

/** Shows the error modal. */
function showModal() {
  if (modal) modal.style.display = "block";
}

/** Hides the error modal. */
function hideModal() {
  if (modal) modal.style.display = "none";
}

/** Closes the modal and puts the cursor back in the username field. */
function dismissModal() {
  hideModal();
  if (usernameInput) usernameInput.focus();
}

/* ------------------------------------------------------------------ */
/* Sidebar navigation toggle                                           */
/* ------------------------------------------------------------------ */

/** Flips the sidebar between open and closed. */
function toggleNav() {
  setSidebarState(!sidebarOpen);
}

/**
 * Applies the open or closed look to the sidebar and toggle button
 *  - Sidebar width: 272px open, 50px closed
 *  - Toggle button: rotated 90deg when open
 *  - Links: fade in when opening, fade out when closing
 * @param {boolean} open
 */
function setSidebarState(open) {


  sidebarOpen = open;

  const list = sidebar.querySelector("ul");
  const items = sidebar.querySelectorAll("ul li a, ul li span");

  sidebar.style.width = open ? SIDEBAR_OPEN_WIDTH : SIDEBAR_CLOSED_WIDTH;
  toggleButton.style.transform = open ? "rotate(90deg)" : "rotate(0deg)";

  if (open) {
    // The CSS hides the list with visibility, so show it first,
    // then fade the links in on the next frame.
    list.style.visibility = "visible";
    requestAnimationFrame(() => {
      items.forEach((item) => (item.style.opacity = "1"));
    });
  } else {
    // Fade the links out, then hide the list once the sidebar has shrunk
    items.forEach((item) => (item.style.opacity = "0"));
    setTimeout(() => {
      if (!sidebarOpen) list.style.visibility = "hidden";
    }, SIDEBAR_TRANSITION_MS);
  }
}