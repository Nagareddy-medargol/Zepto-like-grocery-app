const PRODUCTS = [
    {
        id: 1,
        name: "Banana (1 dozen)",
        category: "Fruits",
        price: 60,
        img: "https://upload.wikimedia.org/wikipedia/commons/8/8a/Banana-Single.jpg",
    },
    {
        id: 2,
        name: "Apple (1 kg)",
        category: "Fruits",
        price: 180,
        img: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=600&q=60",
    },
    {
        id: 3,
        name: "Patato",
        category: "Vegetables",
        price: 50,
        img: "https://i.pinimg.com/736x/ed/96/07/ed960703424c28012e2f4c68850fb7f8.jpg",
    },
    {
        id: 4,
        name: "Paneer (200g)",
        category: "Dairy",
        price: 120,
        img: "https://4.imimg.com/data4/CA/SR/ANDROID-55243616/product-500x500.jpeg",
    },
    {
        id: 5,
        name: "Milk (1L)",
        category: "Dairy",
        price: 45,
        img: "https://manmul.coop/wp-content/uploads/2022/01/Pasteurised-Toned-Milk-b.png",
    },
    {
        id: 6,
        name: "Chips",
        category: "Snacks",
        price: 30,
        img: "https://images.unsplash.com/photo-1718385016727-667220315ac9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1470",
    },
    {
        id: 7,
        name: "Almonds (100g)",
        category: "Snacks",
        price: 150,
        img: "https://images.unsplash.com/photo-1608797178948-33eecffb3728?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fEFsbW9uZHN8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=500",
    },
    {
        id: 8,
        name: "Tomato (1 kg)",
        category: "Vegetables",
        price: 55,
        img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhMXDM79n4Np_y1XYZq-S3jXwErtajQLCHNQ&s",
    },
];

const state = {
    cart: JSON.parse(localStorage.getItem("zp_cart") || "{}"),
    filter: "All",
    query: "",
};
const els = {
    grid: document.getElementById("productGrid"),
    cats: document.getElementById("categories"),
    search: document.getElementById("searchInput"),
    cartCount: document.getElementById("cartCount"),
    modal: document.getElementById("modalBackdrop"),
    cartItems: document.getElementById("cartItems"),
    cartTotal: document.getElementById("cartTotal"),
    closeCart: document.getElementById("closeCart"),
    clearCart: document.getElementById("clearCart"),
    cartBtn: document.getElementById("cartBtn"),
    proceedPay: document.getElementById("proceedPay"),
    payModal: document.getElementById("paymentModal"),
    confirmPay: document.getElementById("confirmPay"),
    successMsg: document.getElementById("successMsg"),
};

function saveCart() {
    localStorage.setItem("zp_cart", JSON.stringify(state.cart));
}
function updateCartCount() {
    els.cartCount.textContent = Object.values(state.cart).reduce(
        (a, b) => a + b.qty,
        0
    );
}
function showToast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => (t.style.opacity = 1));
    setTimeout(() => {
        t.style.opacity = 0;
        setTimeout(() => t.remove(), 300);
    }, 1300);
}

function renderCategories() {
    const all = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
    els.cats.innerHTML = "";
    all.forEach((c) => {
        const d = document.createElement("div");
        d.className = "category" + (c === state.filter ? " active" : "");
        d.textContent = c;
        d.onclick = () => {
            state.filter = c;
            renderCategories();
            renderProducts();
        };
        els.cats.appendChild(d);
    });
}

function renderProducts() {
    els.grid.innerHTML = "";
    const q = state.query.toLowerCase();
    const items = PRODUCTS.filter(
        (p) =>
            (state.filter === "All" || p.category === state.filter) &&
            p.name.toLowerCase().includes(q)
    );
    if (items.length === 0) {
        els.grid.innerHTML =
            '<div style="text-align:center;padding:20px;color:#6b7280;">No products found</div>';
        return;
    }
    items.forEach((p) => {
        const c = document.createElement("div");
        c.className = "card";
        c.innerHTML = `<img src="${p.img}" alt="${p.name}"><div><strong>${p.name}</strong></div><div class='meta'><span>₹${p.price}</span><button class='add'>Add</button></div>`;
        c.querySelector(".add").onclick = () => addToCart(p);
        els.grid.appendChild(c);
    });
}

function addToCart(p) {
    state.cart[p.id]
        ? state.cart[p.id].qty++
        : (state.cart[p.id] = { ...p, qty: 1 });
    saveCart();
    updateCartCount();
    showToast(`${p.name} added`);
}

function renderCart() {
    const items = Object.values(state.cart);
    els.cartItems.innerHTML = "";
    if (items.length === 0) {
        els.cartItems.innerHTML =
            '<p style="text-align:center;color:#888;">Cart empty</p>';
        els.cartTotal.textContent = "Total: ₹0";
        return;
    }
    let total = 0;
    items.forEach((it) => {
        total += it.price * it.qty;
        const d = document.createElement("div");
        d.className = "cart-item";
        d.innerHTML = `<img src='${it.img}'><div style='flex:1'><b>${it.name}</b><br>₹${it.price} x ${it.qty}</div>
        <div class='qty'><button class='btn secondary'>-</button><span>${it.qty}</span><button class='btn'>+</button></div>
        <button class='remove-btn'>🗑️</button>`;
        const [dec, inc] = d.querySelectorAll(".btn");
        d.querySelector(".remove-btn").onclick = () => removeItem(it.id);
        dec.onclick = () => updateQty(it.id, -1);
        inc.onclick = () => updateQty(it.id, 1);
        els.cartItems.appendChild(d);
    });
    els.cartTotal.textContent = "Total: ₹" + total;
}

function updateQty(id, d) {
    if (!state.cart[id]) return;
    state.cart[id].qty += d;
    if (state.cart[id].qty <= 0) delete state.cart[id];
    saveCart();
    renderCart();
    updateCartCount();
}
function removeItem(id) {
    delete state.cart[id];
    saveCart();
    renderCart();
    updateCartCount();
    showToast("Item removed");
}

els.cartBtn.onclick = () => {
    renderCart();
    els.modal.style.display = "flex";
};
els.closeCart.onclick = () => (els.modal.style.display = "none");
els.clearCart.onclick = () => {
    state.cart = {};
    saveCart();
    renderCart();
    updateCartCount();
};
els.modal.onclick = (e) => {
    if (e.target === els.modal) els.modal.style.display = "none";
};
els.search.oninput = (e) => {
    state.query = e.target.value;
    renderProducts();
};

els.proceedPay.onclick = () => {
    if (Object.keys(state.cart).length === 0) {
        alert("Cart is empty!");
        return;
    }
    els.payModal.style.display = "flex";
};
els.confirmPay.onclick = () => {
    const name = document.getElementById("payName").value.trim();
    const card = document.getElementById("payCard").value.trim();
    const exp = document.getElementById("payExp").value.trim();
    const cvv = document.getElementById("payCVV").value.trim();
    if (!name || card.length < 16 || exp.length < 4 || cvv.length < 3) {
        alert("Enter valid payment details");
        return;
    }
    els.successMsg.style.display = "block";
    setTimeout(() => {
        els.successMsg.style.display = "none";
        els.payModal.style.display = "none";
        els.modal.style.display = "none";
        state.cart = {};
        saveCart();
        updateCartCount();
        showToast("Payment Successful!");
    }, 1500);
};
els.payModal.onclick = (e) => {
    if (e.target === els.payModal) els.payModal.style.display = "none";
};

(function () {
    const slides = document.getElementById("slides");
    const dots = document.getElementById("dots");
    const n = slides.children.length;
    let i = 0;
    for (let j = 0; j < n; j++) {
        const d = document.createElement("div");
        d.className = "dot" + (j === 0 ? " active" : "");
        d.onclick = () => {
            i = j;
            go();
        };
        dots.appendChild(d);
    }
    function go() {
        slides.style.transform = `translateX(-${i * 100}%)`;
        dots
            .querySelectorAll(".dot")
            .forEach((dot, idx) => dot.classList.toggle("active", idx === i));
    }
    setInterval(() => {
        i = (i + 1) % n;
        go();
    }, 3000);
})();

renderCategories();
renderProducts();
updateCartCount();
