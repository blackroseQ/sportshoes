document.addEventListener("DOMContentLoaded", () => {
    let heroIndex = 0;
    let activeCategory = "all";
    let searchQuery = "";

    const heroBgText = document.querySelector(".hero-bg-text");
    const heroImage = document.querySelector(".main-shoe");
    const heroTitle = document.querySelector(".hero-right h1");
    const heroPrev = document.querySelector(".arrow.prev");
    const heroNext = document.querySelector(".arrow.next");
    const shopNowBtn = document.querySelector(".shop-now-btn");
    const cartBtn = document.querySelector(".cart-btn");
    const searchBtn = document.querySelector(".search-btn");
    const cartCountEl = document.querySelector(".cart-count");
    const gridContainer = document.querySelector(".grid-container");
    const navLinks = document.querySelectorAll(".nav-links a");
    const logo = document.querySelector(".logo");
    const cartPanel = document.getElementById("cart-panel");
    const cartItemsEl = document.getElementById("cart-items");
    const cartTotalEl = document.getElementById("cart-total");
    const closeCartBtn = document.getElementById("close-cart");
    const searchOverlay = document.getElementById("search-overlay");
    const searchInput = document.getElementById("search-input");
    const closeSearchBtn = document.getElementById("close-search");
    const loginBtn = document.querySelector(".nav-icons .btn");
    const signupBtn = document.querySelector(".nav-icons .btn1");
    const checkoutBtn = document.querySelector(".checkout-btn");
    const latestDropsSection = document.querySelector(".latest-drops");

    function showToast(message) {
        let toast = document.querySelector(".toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.className = "toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(showToast.timeoutId);
        showToast.timeoutId = setTimeout(() => toast.classList.remove("show"), 2500);
    }

    function updateCartCount() {
        if (cartCountEl) {
            cartCountEl.textContent = getCartCount();
        }
    }

    function renderHero(index) {
        const product = PRODUCTS[index];
        if (!product || !heroImage || !heroTitle || !heroBgText) return;

        heroIndex = index;
        heroBgText.textContent = product.heroBg;
        heroImage.src = product.image;
        heroImage.alt = product.name;
        heroTitle.textContent = product.name;
    }

    function renderProducts() {
        if (!gridContainer) return;

        const products = filterProducts(searchQuery, activeCategory);

        if (products.length === 0) {
            gridContainer.innerHTML =
                '<p class="no-results">No products found. Try a different search or category.</p>';
            return;
        }

        gridContainer.innerHTML = products
            .map(
                (product) => `
            <div class="product-card" data-id="${product.id}">
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>FROM <strong>${formatPrice(product.price)}</strong></p>
                <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
            </div>
        `
            )
            .join("");
    }

    function renderCart() {
        if (!cartItemsEl || !cartTotalEl) return;

        const cart = getCart();

        if (cart.length === 0) {
            cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
            cartTotalEl.textContent = formatPrice(0);
            return;
        }

        cartItemsEl.innerHTML = cart
            .map(
                (item) => `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>${formatPrice(item.price)}</p>
                    <div class="cart-item-controls">
                        <button class="qty-btn" data-action="decrease" data-id="${item.id}">−</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
                        <button class="remove-btn" data-id="${item.id}">Remove</button>
                    </div>
                </div>
            </div>
        `
            )
            .join("");

        cartTotalEl.textContent = formatPrice(getCartTotal());
    }

    function openCart() {
        renderCart();
        cartPanel?.classList.add("open");
        document.body.classList.add("panel-open");
    }

    function closeCart() {
        cartPanel?.classList.remove("open");
        document.body.classList.remove("panel-open");
    }

    function openSearch() {
        searchOverlay?.classList.add("open");
        searchInput?.focus();
    }

    function closeSearch() {
        searchOverlay?.classList.remove("open");
    }

    function setActiveNav(category) {
        navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.category === category);
        });
    }

    function updateAuthButtons() {
        const session = getSession();

        if (!loginBtn || !signupBtn) return;

        if (session) {
            loginBtn.textContent = session.name.split(" ")[0];
            loginBtn.href = "#";
            loginBtn.classList.add("logged-in");
            signupBtn.textContent = "Logout";
            signupBtn.href = "#";
            signupBtn.classList.add("logout-btn");
        }
    }

    heroPrev?.addEventListener("click", () => {
        const nextIndex = (heroIndex - 1 + PRODUCTS.length) % PRODUCTS.length;
        renderHero(nextIndex);
    });

    heroNext?.addEventListener("click", () => {
        const nextIndex = (heroIndex + 1) % PRODUCTS.length;
        renderHero(nextIndex);
    });

    shopNowBtn?.addEventListener("click", () => {
        const product = PRODUCTS[heroIndex];
        addToCart(product.id);
        updateCartCount();
        showToast(`${product.name} added to cart`);
        latestDropsSection?.scrollIntoView({ behavior: "smooth" });
    });

    cartBtn?.addEventListener("click", openCart);
    closeCartBtn?.addEventListener("click", closeCart);

    cartPanel?.addEventListener("click", (event) => {
        if (event.target === cartPanel) {
            closeCart();
        }
    });

    cartItemsEl?.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const productId = Number(target.dataset.id);
        if (!productId) return;

        if (target.classList.contains("remove-btn")) {
            removeFromCart(productId);
        } else if (target.dataset.action === "increase") {
            const item = getCart().find((entry) => entry.id === productId);
            if (item) updateCartQuantity(productId, item.quantity + 1);
        } else if (target.dataset.action === "decrease") {
            const item = getCart().find((entry) => entry.id === productId);
            if (item) updateCartQuantity(productId, item.quantity - 1);
        }

        renderCart();
        updateCartCount();
    });

    searchBtn?.addEventListener("click", openSearch);
    closeSearchBtn?.addEventListener("click", closeSearch);

    searchOverlay?.addEventListener("click", (event) => {
        if (event.target === searchOverlay) {
            closeSearch();
        }
    });

    searchInput?.addEventListener("input", (event) => {
        searchQuery = event.target.value;
        renderProducts();
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            activeCategory = link.dataset.category || "all";
            setActiveNav(activeCategory);
            renderProducts();
            latestDropsSection?.scrollIntoView({ behavior: "smooth" });
        });
    });

    logo?.addEventListener("click", () => {
        activeCategory = "all";
        searchQuery = "";
        if (searchInput) searchInput.value = "";
        setActiveNav("all");
        renderProducts();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    signupBtn?.addEventListener("click", (event) => {
        const session = getSession();
        if (!session) return;

        event.preventDefault();
        clearSession();
        showToast("Logged out successfully");
        window.location.reload();
    });

    checkoutBtn?.addEventListener("click", () => {
        if (getCartCount() === 0) {
            showToast("Your cart is empty");
            return;
        }

        showToast("Order placed! Thank you for shopping with ROSE A.");
        saveCart([]);
        updateCartCount();
        renderCart();
        closeCart();
    });

    gridContainer?.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const addBtn = target.closest(".add-to-cart-btn");
        if (addBtn) {
            event.stopPropagation();
            const productId = Number(addBtn.dataset.id);
            const product = PRODUCTS.find((entry) => entry.id === productId);
            if (!product) return;

            addToCart(productId);
            updateCartCount();
            showToast(`${product.name} added to cart`);
            return;
        }

        const card = target.closest(".product-card");
        if (card) {
            const productId = Number(card.dataset.id);
            const productIndex = PRODUCTS.findIndex((entry) => entry.id === productId);
            if (productIndex >= 0) {
                renderHero(productIndex);
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeCart();
            closeSearch();
        }
    });

    renderHero(0);
    renderProducts();
    updateCartCount();
    updateAuthButtons();
    setActiveNav("all");
});
