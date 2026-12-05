
/* KENVA TEMPLATE SHOP */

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

// LOAD PRODUCTS FROM SUPABASE
const templateGrid = document.getElementById("templateGrid");

async function loadProducts() {
  console.log("LOAD PRODUCTS FUNCTION STARTED!");
  templateGrid.innerHTML = "<p>Loading products...</p>";

  const { data: products, error } = await supabaseClient
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("PRODUCT LOADING ERROR:", error.message);
    templateGrid.innerHTML = "<p>Unable to load products. Please try again.</p>";
    return;
  }

  if (!products || products.length === 0) {
    templateGrid.innerHTML = "<p>No products available yet.</p>";
    return;
  }

  templateGrid.innerHTML = products.map((/** @type {any} */ product) => `
    <div class="product-card">
      <div class="product-preview">
  ${
    product.preview_image_url
      ? `<img
          src="${product.preview_image_url}"
          alt="${product.name}"
          loading="lazy"
        >`
      : `<span>📦</span>`
  }
</div>

      <div class="product-info">
        <p class="product-category">${product.category || "Template"}</p>

        <h3>${product.name}</h3>

        <div class="product-bottom">
          <strong>₱${Number(product.price).toFixed(2)}</strong>

          <button
            class="view-details-btn"
            data-id="${product.id}">
            View Details
         </button>

          <button
            class="add-cart-btn"
            data-id="${product.id}">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

loadProducts();
// PRODUCT DETAILS AND IMAGE GALLERY

const productModal = document.getElementById("productModal");
const productGallery = document.getElementById("productGallery");
const detailProductName = document.getElementById("detailProductName");
const detailProductDescription = document.getElementById("detailProductDescription");
const detailProductPrice = document.getElementById("detailProductPrice");
const closeProductModal = document.getElementById("closeProductModal");

templateGrid.addEventListener("click", async function(event) {
  const button = event.target.closest(".view-details-btn");

  if (!button) return;

  const productId = button.dataset.id;

  productModal.hidden = false;
  productGallery.textContent = "Loading images...";
  detailProductName.textContent = "";
  detailProductDescription.textContent = "";
  detailProductPrice.textContent = "";

  const { data: product, error: productError } = await supabaseClient
    .from("products")
    .select("*")
    .eq("id", productId)
    .single();

  if (productError) {
    productGallery.textContent = "Unable to load product details.";
    console.error("PRODUCT DETAILS ERROR:", productError.message);
    return;
  }

  const { data: images, error: imagesError } = await supabaseClient
    .from("product_images")
    .select("image_url, sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });

  detailProductName.textContent = product.name;
  detailProductDescription.textContent =
    product.description || "Explore this beautiful template.";

  detailProductPrice.textContent =
    "₱" + Number(product.price).toFixed(2);

  productGallery.innerHTML = "";

  const imageUrls = [];

  if (product.preview_image_url) {
    imageUrls.push(product.preview_image_url);
  }

  if (!imagesError && images) {
    images.forEach(function(/** @type {any} */ image) {
      imageUrls.push(image.image_url);
    });
  }

  if (imageUrls.length === 0) {
    productGallery.textContent = "No preview images available.";
  } else {
    imageUrls.forEach(function(url, index) {
      const imageElement = document.createElement("img");

      imageElement.src = url;
      imageElement.alt = product.name + " preview " + (index + 1);
      imageElement.loading = "lazy";

      productGallery.appendChild(imageElement);
    });
  }

  if (imagesError) {
    console.error("GALLERY LOADING ERROR:", imagesError.message);
  }
});

// CLOSE PRODUCT DETAILS
closeProductModal.addEventListener("click", function() {
  productModal.hidden = true;
});

productModal.addEventListener("click", function(event) {
  if (event.target === productModal) {
    productModal.hidden = true;
  }
});


// SHOPPING CART
let cart = [];

const cartBtn = document.getElementById("cartBtn");

function updateCartCount() {
  const totalItems = cart.reduce(function(total, item) {
    return total + item.quantity;
  }, 0);

  cartBtn.textContent = `Cart (${totalItems})`;
}

function addToCart(/** @type {any} */ product) {
  const existingItem = cart.find(function(item) {
    return item.id === product.id;
  });

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1
    });
  }

  updateCartCount();
  alert(product.name + " added to cart!");
}

templateGrid.addEventListener("click", async function(event) {
  const button = event.target.closest(".add-cart-btn");

  if (!button) return;

  const productId = button.dataset.id;

  button.disabled = true;

  const { data: product, error } = await supabaseClient
    .from("products")
    .select("id, name, price")
    .eq("id", productId)
    .eq("is_active", true)
    .single();

  button.disabled = false;

  if (error || !product) {
    alert("Unable to add this product. Please try again.");
    console.error("ADD TO CART ERROR:", error?.message);
    return;
  }

  addToCart(product);
});

// CART WINDOW
const cartModal = document.getElementById("cartModal");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const closeCartBtn = document.getElementById("closeCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");

function renderCart() {
  cartItems.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    cartTotal.textContent = "₱0.00";
    checkoutBtn.disabled = true;
    return;
  }

  cart.forEach(function(item) {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    const itemElement = document.createElement("div");
    itemElement.className = "cart-item";

    itemElement.innerHTML = `
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>₱${item.price.toFixed(2)} each</p>
        <strong>₱${subtotal.toFixed(2)}</strong>
      </div>

      <div class="cart-quantity">
        <button type="button" class="decrease-quantity" data-id="${item.id}">−</button>
        <span>${item.quantity}</span>
        <button type="button" class="increase-quantity" data-id="${item.id}">+</button>
      </div>

      <button type="button" class="remove-cart-item" data-id="${item.id}">
        Remove
      </button>
    `;

    cartItems.appendChild(itemElement);
  });

  cartTotal.textContent = "₱" + total.toFixed(2);
  checkoutBtn.disabled = false;
}

cartBtn.addEventListener("click", function() {
  renderCart();
  cartModal.hidden = false;
});

closeCartBtn.addEventListener("click", function() {
  cartModal.hidden = true;
});

cartModal.addEventListener("click", function(event) {
  if (event.target === cartModal) {
    cartModal.hidden = true;
  }
});

cartItems.addEventListener("click", function(event) {
  const button = event.target.closest("button");

  if (!button) return;

  const productId = button.dataset.id;
  const item = cart.find(function(product) {
    return product.id === productId;
  });

  if (!item) return;

  if (button.classList.contains("increase-quantity")) {
    item.quantity++;
  }

  if (button.classList.contains("decrease-quantity")) {
    item.quantity--;

    if (item.quantity <= 0) {
      cart = cart.filter(function(product) {
        return product.id !== productId;
      });
    }
  }

  if (button.classList.contains("remove-cart-item")) {
    cart = cart.filter(function(product) {
      return product.id !== productId;
    });
  }

  updateCartCount();
  renderCart();
});
 
// CHECKOUT WINDOW
const checkoutModal = document.getElementById("checkoutModal");
const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
const checkoutSummary = document.getElementById("checkoutSummary");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutMessage = document.getElementById("checkoutMessage");

checkoutBtn.addEventListener("click", function() {
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  let summary = "";
  let total = 0;

  cart.forEach(function(item) {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    summary += `
      <p>
        <strong>${item.name}</strong><br>
        ₱${item.price.toFixed(2)} × ${item.quantity}
        = ₱${subtotal.toFixed(2)}
      </p>
    `;
  });

  summary += `
    <hr>
    <h3>Total: ₱${total.toFixed(2)}</h3>
  `;

  checkoutSummary.innerHTML = summary;
  checkoutMessage.textContent = "";
  cartModal.hidden = true;
  checkoutModal.hidden = false;
});

closeCheckoutBtn.addEventListener("click", function() {
  checkoutModal.hidden = true;
});

checkoutModal.addEventListener("click", function(event) {
  if (event.target === checkoutModal) {
    checkoutModal.hidden = true;
  }
});


checkoutForm.addEventListener("submit", function(event) {
  event.preventDefault();

  checkoutMessage.textContent =
    "Checkout form submitted. Payment processing is not yet available.";

  console.log("Checkout form submitted.");
});


updateCartCount();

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
