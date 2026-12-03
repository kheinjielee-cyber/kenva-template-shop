
/* KENVA TEMPLATE SHOP */

// SAMPLE PRODUCTS
const products = [
  {
    id: 1,
    name: "Business Planner",
    category: "Business",
    price: 199,
    icon: "📊"
  },
  {
    id: 2,
    name: "Social Media Kit",
    category: "Social Media",
    price: 149,
    icon: "🎨"
  },
  {
    id: 3,
    name: "Wedding Invitation",
    category: "Invitation",
    price: 99,
    icon: "💌"
  },
  {
    id: 4,
    name: "Digital Planner",
    category: "Productivity",
    price: 179,
    icon: "📒"
  },
  {
    id: 5,
    name: "Resume Template",
    category: "Career",
    price: 129,
    icon: "📄"
  },
  {
    id: 6,
    name: "Presentation Kit",
    category: "Education",
    price: 159,
    icon: "📽️"
  }
];

// DISPLAY PRODUCTS
const templateGrid = document.getElementById("templateGrid");

templateGrid.innerHTML = products.map(product => `
  <div class="product-card">
    <div class="product-preview">
      <span>${product.icon}</span>
    </div>

    <div class="product-info">
      <p class="product-category">${product.category}</p>

      <h3>${product.name}</h3>

      <div class="product-bottom">
        <strong>₱${product.price.toFixed(2)}</strong>

        <button
          class="add-cart-btn"
          data-id="${product.id}">
          Add to Cart
        </button>
      </div>
    </div>
  </div>
`).join("");

// SHOPPING CART
let cartCount = 0;
const cartBtn = document.getElementById("cartBtn");

templateGrid.addEventListener("click", function(event) {
  const button = event.target.closest(".add-cart-btn");

  if (!button) return;

  cartCount++;
  cartBtn.textContent = `Cart (${cartCount})`;
  alert("Product added to cart!");
});

// CART BUTTON
cartBtn.addEventListener("click", function() {
  alert(`You have ${cartCount} item(s) in your cart.`);
});


// CUSTOMER AUTHENTICATION
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");

const authModal = document.getElementById("authModal");
const closeAuthBtn = document.getElementById("closeAuthBtn");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const authMessage = document.getElementById("authMessage");

const showSignupBtn = document.getElementById("showSignupBtn");
const showLoginBtn = document.getElementById("showLoginBtn");
const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");

/** @param {string} mode */
function openAuthForm(mode) {
  authModal.hidden = false;
  authMessage.textContent = "";

  if (mode === "signup") {
    loginForm.hidden = true;
    signupForm.hidden = false;
    authTitle.textContent = "Create Account";
    authDescription.textContent = "Join KenVa Template Shop.";
  } else {
    signupForm.hidden = true;
    loginForm.hidden = false;
    authTitle.textContent = "Welcome Back";
    authDescription.textContent = "Login to your KenVa account.";
  }
}

function closeAuthForm() {
  authModal.hidden = true;
  authMessage.textContent = "";
}

loginBtn.addEventListener("click", async function() {
  const { data } = await supabaseClient.auth.getSession();

  if (data.session) {
    await supabaseClient.auth.signOut();
    loginBtn.textContent = "Login";
    alert("You have logged out.");
  } else {
    openAuthForm("login");
  }
});

signupBtn.addEventListener("click", function() {
  openAuthForm("signup");
});

closeAuthBtn.addEventListener("click", closeAuthForm);

showSignupBtn.addEventListener("click", function() {
  openAuthForm("signup");
});

showLoginBtn.addEventListener("click", function() {
  openAuthForm("login");
});
// FORGOT PASSWORD
forgotPasswordBtn.addEventListener("click", async function() {
  const email = document.getElementById("loginEmail").value.trim();

  if (!email) {
    authMessage.textContent = "Please enter your email address first.";
    return;
  }

  authMessage.textContent = "Sending password reset email...";

  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + "/reset-password.html"
  });

  if (error) {
    authMessage.textContent = error.message;
    return;
  }

  authMessage.textContent =
    "Password reset link sent! Please check your email.";
});
// CUSTOMER REGISTRATION
signupForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  authMessage.textContent = "Creating your account...";

  const fullName = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;

  const { data, error } = await supabaseClient.auth.signUp({
    email: email,
    password: password,
    options: {
      data: {
        full_name: fullName
      }
    }
  });

  if (error) {
    authMessage.textContent = error.message;
    return;
  }

  if (data.session) {
    authMessage.textContent = "Account created successfully!";
    signupForm.reset();
    setTimeout(closeAuthForm, 1500);
  } else {
    authMessage.textContent =
      "Registration successful! Please check your email to confirm your account.";
    signupForm.reset();
  }
});

// CUSTOMER LOGIN
loginForm.addEventListener("submit", /** @param {SubmitEvent} event */ async function(event) {
  event.preventDefault();

  authMessage.textContent = "Logging in...";

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    authMessage.textContent = error.message;
    return;
  }

  if (data.session) {
    authMessage.textContent = "Login successful!";
    loginBtn.textContent = "Logout";
    loginForm.reset();
    setTimeout(closeAuthForm, 1500);
  }
});

// BIBLE ICON - SECRET ACCESS TRIGGER
const bibleBtn = document.getElementById("bibleBtn");

let secretClicks = 0;

bibleBtn.addEventListener("click", function() {
  secretClicks++;

  if (secretClicks >= 5) {
    secretClicks = 0;

    alert("Seller login will be connected soon.");
  }
});

console.log("KenVa Template Shop loaded successfully!");
// SUPABASE CONFIGURATION
// SUPABASE CONFIGURATION
const SUPABASE_URL = "https://vvcpfmlhfebslazoczlz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KwNZ1Oag_b8577sAxYF3jg_IKvAL9SO";
// CONNECT TO SUPABASE
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

console.log("Supabase connected successfully!");
console.log("Supabase client:", supabaseClient);
// TEST SUPABASE DATABASE
async function testSupabaseConnection() {
  const { data, error } = await supabaseClient
    .from("connection_test")
    .select("*");

  if (error) {
    console.log("SUPABASE TEST ERROR:", error.message);
  } else {
    console.log("SUPABASE TEST SUCCESS:", data);
  }
}

testSupabaseConnection();
// RESTORE LOGIN STATE
async function restoreLoginState() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (!error) {
    loginBtn.textContent = data.session ? "Logout" : "Login";
  }
}

restoreLoginState();
