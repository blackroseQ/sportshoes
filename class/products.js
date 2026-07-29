const PRODUCTS = [
    {
        id: 1,
        name: "Air Jordan 1 Retro Low OG SP Travis Scott",
        price: 717,
        image: "Air jordan1.jpg",
        category: "men",
        tag: "new",
        heroBg: "ROSE A"
    },
    {
        id: 2,
        name: "Nike SB Dunk Low Pro Championship",
        price: 599,
        image: "NIKE+SB.avif",
        category: "men",
        tag: "new",
        heroBg: "NIKE SB"
    },
    {
        id: 3,
        name: "Adidas Samba OG",
        price: 520,
        image: "Samba_OG.avif",
        category: "women",
        tag: "sale",
        heroBg: "SAMBA"
    },
    {
        id: 4,
        name: "New Balance 990v6 Cream",
        price: 185,
        image: "New Balance .jpg",
        category: "men",
        tag: "new",
        heroBg: "990V6"
    },
    {
        id: 5,
        name: "Converse Chuck Taylor All Star High Top",
        price: 65,
        image: "CHUCK.jpg",
        category: "kids",
        tag: "sale",
        heroBg: "CHUCK"
    },
    {
        id: 6,
        name: "NET UNISEX - Trainers",
        price: 130,
        image: "DC Shoes Net.webp",
        category: "women",
        tag: "new",
        heroBg: "DC NET"
    }
];

const STORAGE_KEYS = {
    cart: "roseA_cart",
    users: "roseA_users",
    session: "roseA_session"
};

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart)) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
}

function getCartCount() {
    return getCart().reduce((total, item) => total + item.quantity, 0);
}

function addToCart(productId, quantity = 1) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return null;

    const cart = getCart();
    const existing = cart.find((item) => item.id === productId);

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity
        });
    }

    saveCart(cart);
    return cart;
}

function removeFromCart(productId) {
    const cart = getCart().filter((item) => item.id !== productId);
    saveCart(cart);
    return cart;
}

function updateCartQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find((entry) => entry.id === productId);
    if (!item) return cart;

    if (quantity <= 0) {
        return removeFromCart(productId);
    }

    item.quantity = quantity;
    saveCart(cart);
    return cart;
}

function getCartTotal() {
    return getCart().reduce((total, item) => total + item.price * item.quantity, 0);
}

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function getSession() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
    } catch {
        return null;
    }
}

function setSession(user) {
    localStorage.setItem(
        STORAGE_KEYS.session,
        JSON.stringify({ name: user.name, email: user.email })
    );
}

function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.session);
}

function formatPrice(amount) {
    return `$${amount.toLocaleString()} USD`;
}

function filterProducts(query = "", category = "all") {
    const normalizedQuery = query.trim().toLowerCase();

    return PRODUCTS.filter((product) => {
        const matchesQuery =
            !normalizedQuery ||
            product.name.toLowerCase().includes(normalizedQuery) ||
            product.category.toLowerCase().includes(normalizedQuery);

        let matchesCategory = category === "all" || category === "home";

        if (category === "new") {
            matchesCategory = product.tag === "new";
        } else if (category === "sale") {
            matchesCategory = product.tag === "sale";
        } else if (["men", "women", "kids"].includes(category)) {
            matchesCategory = product.category === category;
        }

        return matchesQuery && matchesCategory;
    });
}
