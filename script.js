const menuData = [
  {
    id: 1,
    name: "Kopi Susu Kala",
    category: "coffee",
    price: 24000,
    desc: "Espresso blend arabika-robusta, susu segar, dan gula aren organik.",
    image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 2,
    name: "V60 Pangalengan",
    category: "coffee",
    price: 28000,
    desc: "Manual brew dengan notes buah peach, madu, dan aftertaste bersih.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 3,
    name: "Iced Caramel Macchiato",
    category: "coffee",
    price: 30000,
    desc: "Lapisan susu dingin, sirup vanilla lembut, espresso, dan saus karamel.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 4,
    name: "Uji Matcha Latte",
    category: "non-coffee",
    price: 29000,
    desc: "Matcha ceremonial grade dari Kyoto berpadu dengan susu creamy.",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 5,
    name: "Dark Artisan Chocolate",
    category: "non-coffee",
    price: 27000,
    desc: "Cokelat hitam 70% hangat atau dingin dengan tekstur pekat dan seimbang.",
    image: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 6,
    name: "Butter Croissant",
    category: "pastry",
    price: 22000,
    desc: "Renyah di luar, lembut berongga di dalam dengan mentega Prancis asli.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80"
  }
];

let cart = [];
let toastTimer;

// DOM Elements
const menuGrid = document.getElementById("menuGrid");
const filterBar = document.getElementById("filterBar");
const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const toastEl = document.getElementById("toast");

const formatRupiah = (num) => "Rp " + num.toLocaleString("id-ID");

function showToast(message) {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.add("show");
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function renderMenu(category = "all") {
  const filtered = category === "all"
    ? menuData
    : menuData.filter(item => item.category === category);

  menuGrid.innerHTML = filtered.map(item => `
    <article class="menu-card">
      <div class="menu-card-media">
        <img src="${item.image}" alt="${item.name}" width="700" height="525" loading="lazy">
      </div>
      <div class="menu-card-body">
        <div class="menu-card-top">
          <h3>${item.name}</h3>
          <span class="menu-price">${formatRupiah(item.price)}</span>
        </div>
        <p>${item.desc}</p>
        <button class="add-btn" onclick="addToCart(${item.id})" aria-label="Tambah ${item.name} ke pesanan">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Tambah ke Pesanan
        </button>
      </div>
    </article>
  `).join("");
}

// Filter kategori dengan state ARIA
filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  filterBar.querySelectorAll(".filter-btn").forEach(b => {
    b.classList.remove("active");
    b.setAttribute("aria-selected", "false");
  });

  btn.classList.add("active");
  btn.setAttribute("aria-selected", "true");
  renderMenu(btn.dataset.category);
});

// Logika Keranjang
function addToCart(id) {
  const item = menuData.find(m => m.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  updateCartUI();
  showToast(`${item.name} ditambahkan`);
}

function changeQty(id, delta) {
  const existing = cart.find(c => c.id === id);
  if (!existing) return;
  existing.qty += delta;
  if (existing.qty <= 0) {
    cart = cart.filter(c => c.id !== id);
  }
  updateCartUI();
}

function updateCartUI() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalQty;
  cartTotalEl.textContent = formatRupiah(totalPrice);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="empty-cart">Keranjang masih kosong. Pilih menu dulu untuk memulai pesanan.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <span>${formatRupiah(item.price)} × ${item.qty}</span>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)" aria-label="Kurangi jumlah ${item.name}">−</button>
        <span aria-label="Jumlah">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)" aria-label="Tambah jumlah ${item.name}">+</button>
      </div>
    </div>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  openCartBtn.setAttribute("aria-expanded", "true");
  closeCartBtn.focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  openCartBtn.setAttribute("aria-expanded", "false");
  openCartBtn.focus();
}

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartDrawer.classList.contains("open")) {
    closeCart();
  }
});

// Checkout WhatsApp
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Pilih minimal satu menu terlebih dahulu");
    return;
  }

  const nomorWA = "6281234567890";
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  let pesan = "Halo Kopi Kala, saya mau pesan:\n\n";
  cart.forEach(item => {
    pesan += `- ${item.name} (${item.qty}x) = ${formatRupiah(item.price * item.qty)}\n`;
  });
  pesan += `\nTotal Estimasi: *${formatRupiah(totalPrice)}*`;

  window.open(`https://wa.me/${nomorWA}?text=${encodeURIComponent(pesan)}`, "_blank");
});

// Efek scroll ringan untuk semua halaman
if (navbar) {
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 20);
  }, { passive: true });
}

// Mobile Navigation
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Init
renderMenu();
updateCartUI();

// Handler Form Reservasi Meja ke WhatsApp (lokasi.html)
const reserveForm = document.getElementById("reserveForm");
if (reserveForm) {
  reserveForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("resName").value;
    const orang = document.getElementById("resPeople").value;
    const tanggal = document.getElementById("resDate").value;
    const area = document.getElementById("resArea").value;
    const nomorWA = "6281234567890";

    const pesan = `Halo Kopi Kala, saya ingin reservasi meja:\n\nNama: ${nama}\nJumlah: ${orang} orang\nWaktu: ${tanggal}\nArea: ${area}`;
    window.open(`https://wa.me/${nomorWA}?text=${encodeURIComponent(pesan)}`, "_blank");
  });
}