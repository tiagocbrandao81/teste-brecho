// State Management
const state = {
  currentUser: null,
  products: [],
  cart: [],
  userProducts: [],
}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage()
  setupEventListeners()

  if (state.currentUser) {
    showApp()
  } else {
    showAuth()
  }
})

// Event Listeners Setup
function setupEventListeners() {
  // Auth
  document.getElementById("loginForm").addEventListener("submit", handleLogin)
  document.getElementById("signupForm").addEventListener("submit", handleSignup)
  document.getElementById("goToSignup").addEventListener("click", () => switchAuthPage("signup"))
  document.getElementById("goToLogin").addEventListener("click", () => switchAuthPage("login"))

  // Navigation
  document.getElementById("navHome").addEventListener("click", () => switchPage("home"))
  document.getElementById("navSeller").addEventListener("click", () => switchPage("seller"))
  document.getElementById("navCart").addEventListener("click", () => switchPage("cart"))
  document.getElementById("navProfile").addEventListener("click", () => switchPage("profile"))
  document.getElementById("navLogout").addEventListener("click", handleLogout)

  // Seller
  document.getElementById("productForm").addEventListener("submit", handleAddProduct)

  // Filters
  document.getElementById("searchInput").addEventListener("input", filterProducts)
  document.getElementById("categoryFilter").addEventListener("change", filterProducts)
  document.getElementById("priceFilter").addEventListener("change", filterProducts)

  // Cart
  document.getElementById("checkoutBtn").addEventListener("click", handleCheckout)
}

// Auth Functions
function handleLogin(e) {
  e.preventDefault()
  const form = e.target
  const email = form.querySelector('input[type="email"]').value
  const password = form.querySelector('input[type="password"]').value

  // Simple validation
  if (email && password) {
    state.currentUser = {
      id: Date.now(),
      email,
      type: "buyer",
      name: email.split("@")[0],
    }

    saveToLocalStorage()
    showApp()
    form.reset()
  }
}

function handleSignup(e) {
  e.preventDefault()
  const form = e.target
  const name = form.querySelector('input[type="text"]').value
  const email = form.querySelector('input[type="email"]').value
  const password = form.querySelector('input[type="password"]').value
  const type = form.querySelector("select").value

  if (name && email && password && type) {
    state.currentUser = {
      id: Date.now(),
      email,
      name,
      type,
    }

    saveToLocalStorage()
    showApp()
    form.reset()
  }
}

function handleLogout() {
  state.currentUser = null
  state.cart = []
  state.userProducts = []
  localStorage.removeItem("brecoState")
  showAuth()
}

function switchAuthPage(page) {
  document.querySelectorAll(".auth-page").forEach((p) => p.classList.remove("active"))
  document.getElementById(page + "Page").classList.add("active")
}

// Page Navigation
function switchPage(page) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"))
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.remove("active"))

  switch (page) {
    case "home":
      document.getElementById("homePage").classList.add("active")
      document.getElementById("navHome").classList.add("active")
      renderProducts()
      break
    case "seller":
      if (state.currentUser.type !== "seller") {
        alert("Apenas vendedores podem acessar esta página")
        return
      }
      document.getElementById("sellerPage").classList.add("active")
      document.getElementById("navSeller").classList.add("active")
      renderSellerProducts()
      break
    case "cart":
      document.getElementById("cartPage").classList.add("active")
      document.getElementById("navCart").classList.add("active")
      renderCart()
      break
    case "profile":
      document.getElementById("profilePage").classList.add("active")
      document.getElementById("navProfile").classList.add("active")
      renderProfile()
      break
  }
}

// Product Management
function handleAddProduct(e) {
  e.preventDefault()
  const form = e.target
  const inputs = form.querySelectorAll("input, select, textarea")

  const product = {
    id: Date.now(),
    name: inputs[0].value,
    description: inputs[1].value,
    category: inputs[2].value,
    price: Number.parseFloat(inputs[3].value),
    size: inputs[4].value,
    color: inputs[5].value,
    image: inputs[6].value,
    seller: state.currentUser.name,
    sellerId: state.currentUser.id,
  }

  state.userProducts.push(product)
  state.products.push(product)

  saveToLocalStorage()
  renderSellerProducts()
  form.reset()
  alert("Roupa cadastrada com sucesso!")
}

function renderProducts() {
  const grid = document.getElementById("productGrid")
  grid.innerHTML = ""

  if (state.products.length === 0) {
    grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #6b7280;">Nenhuma roupa disponível</p>'
    return
  }

  state.products.forEach((product) => {
    const card = document.createElement("div")
    card.className = "product-card"
    card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/250x250?text=${encodeURIComponent(product.name)}'">
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description.substring(0, 60)}...</p>
                <div class="product-footer">
                    <span class="product-price">R$ ${product.price.toFixed(2)}</span>
                </div>
                <div class="product-seller">Por: ${product.seller}</div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-small" onclick="viewProduct(${product.id})">Ver Detalhes</button>
                    <button class="btn btn-secondary btn-small" onclick="addToCart(${product.id})">Adicionar</button>
                </div>
            </div>
        `
    grid.appendChild(card)
  })
}

function viewProduct(productId) {
  const product = state.products.find((p) => p.id === productId)
  if (!product) return

  const detail = document.getElementById("productDetail")
  detail.innerHTML = `
        <button class="btn back-btn" onclick="switchPage('home')">← Voltar</button>
        <div class="product-detail-container">
            <img src="${product.image}" alt="${product.name}" class="product-detail-image" onerror="this.src='https://via.placeholder.com/400x400?text=${encodeURIComponent(product.name)}'">
            <div class="product-detail-info">
                <span class="product-detail-category">${product.category}</span>
                <h2>${product.name}</h2>
                <div class="product-detail-price">R$ ${product.price.toFixed(2)}</div>
                
                <div class="product-detail-specs">
                    <div class="spec-item">
                        <span class="spec-label">Tamanho</span>
                        <span class="spec-value">${product.size}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Cor</span>
                        <span class="spec-value">${product.color}</span>
                    </div>
                </div>
                
                <div class="product-detail-description">
                    <strong>Descrição:</strong><br>
                    ${product.description}
                </div>
                
                <div class="product-detail-seller">
                    <div class="seller-name">Vendedor: ${product.seller}</div>
                    <div class="seller-rating">⭐ 4.8 (125 avaliações)</div>
                </div>
                
                <div class="product-detail-actions">
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">Adicionar ao Carrinho</button>
                    <button class="btn btn-secondary" onclick="switchPage('home')">Continuar Comprando</button>
                </div>
            </div>
        </div>
    `

  switchPage("product-detail")
  document.getElementById("productDetailPage").classList.add("active")
}

function renderSellerProducts() {
  const list = document.getElementById("sellerProductsList")
  const userProducts = state.userProducts.filter((p) => p.sellerId === state.currentUser.id)

  if (userProducts.length === 0) {
    list.innerHTML = '<p style="text-align: center; color: #6b7280;">Você ainda não cadastrou nenhuma roupa</p>'
    return
  }

  list.innerHTML = userProducts
    .map(
      (product) => `
        <div class="seller-product-item">
            <img src="${product.image}" alt="${product.name}" class="seller-product-image" onerror="this.src='https://via.placeholder.com/80x80?text=${encodeURIComponent(product.name)}'">
            <div class="seller-product-info">
                <div class="seller-product-name">${product.name}</div>
                <div class="seller-product-price">R$ ${product.price.toFixed(2)}</div>
                <div style="font-size: 0.85rem; color: #6b7280;">${product.category} - ${product.size}</div>
            </div>
            <div class="seller-product-actions">
                <button class="btn btn-secondary btn-small" onclick="editProduct(${product.id})">Editar</button>
                <button class="btn btn-small" style="background-color: #ef4444; color: white;" onclick="deleteProduct(${product.id})">Deletar</button>
            </div>
        </div>
    `,
    )
    .join("")
}

function deleteProduct(productId) {
  if (confirm("Tem certeza que deseja deletar este produto?")) {
    state.userProducts = state.userProducts.filter((p) => p.id !== productId)
    state.products = state.products.filter((p) => p.id !== productId)
    saveToLocalStorage()
    renderSellerProducts()
  }
}

function editProduct(productId) {
  alert("Funcionalidade de edição em desenvolvimento")
}

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase()
  const category = document.getElementById("categoryFilter").value
  const priceRange = document.getElementById("priceFilter").value

  // Create a filtered copy instead of mutating state.products
  const allProducts = state.userProducts.length > 0 ? state.userProducts : state.products
  const filtered = allProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) || product.description.toLowerCase().includes(search)
    const matchesCategory = !category || product.category === category

    let matchesPrice = true
    if (priceRange) {
      const [min, max] = priceRange.split("-").map(Number)
      if (max) {
        matchesPrice = product.price >= min && product.price <= max
      } else {
        matchesPrice = product.price >= min
      }
    }

    return matchesSearch && matchesCategory && matchesPrice
  })

  // Render filtered products
  const grid = document.getElementById("productGrid")
  grid.innerHTML = ""

  if (filtered.length === 0) {
    grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #6b7280;">Nenhuma roupa encontrada</p>'
    return
  }

  filtered.forEach((product) => {
    const card = document.createElement("div")
    card.className = "product-card"
    card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/250x250?text=${encodeURIComponent(product.name)}'">
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description.substring(0, 60)}...</p>
                <div class="product-footer">
                    <span class="product-price">R$ ${product.price.toFixed(2)}</span>
                </div>
                <div class="product-seller">Por: ${product.seller}</div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-small" onclick="viewProduct(${product.id})">Ver Detalhes</button>
                    <button class="btn btn-secondary btn-small" onclick="addToCart(${product.id})">Adicionar</button>
                </div>
            </div>
        `
    grid.appendChild(card)
  })
}

// Cart Functions
function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId)
  if (!product) return

  const existingItem = state.cart.find((item) => item.id === productId)

  if (existingItem) {
    existingItem.quantity++
  } else {
    state.cart.push({
      ...product,
      quantity: 1,
    })
  }

  updateCartBadge()
  saveToLocalStorage()
  alert("Produto adicionado ao carrinho!")
}

function renderCart() {
  const cartItems = document.getElementById("cartItems")

  if (state.cart.length === 0) {
    cartItems.innerHTML =
      '<div class="cart-empty"><p>Seu carrinho está vazio</p><button class="btn btn-primary" onclick="switchPage(\'home\')">Continuar Comprando</button></div>'
    updateCartSummary()
    return
  }

  cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/120x120?text=${encodeURIComponent(item.name)}'">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-seller">Vendedor: ${item.seller}</div>
                <div class="cart-item-price">R$ ${item.price.toFixed(2)}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remover</button>
            </div>
        </div>
    `,
    )
    .join("")

  updateCartSummary()
}

function updateQuantity(productId, change) {
  const item = state.cart.find((item) => item.id === productId)
  if (item) {
    item.quantity += change
    if (item.quantity <= 0) {
      removeFromCart(productId)
    } else {
      saveToLocalStorage()
      renderCart()
    }
  }
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId)
  updateCartBadge()
  saveToLocalStorage()
  renderCart()
}

function updateCartSummary() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal > 0 ? 15 : 0
  const total = subtotal + shipping

  document.getElementById("subtotal").textContent = `R$ ${subtotal.toFixed(2)}`
  document.getElementById("shipping").textContent = `R$ ${shipping.toFixed(2)}`
  document.getElementById("total").textContent = `R$ ${total.toFixed(2)}`
}

function updateCartBadge() {
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0)
  document.getElementById("cartCount").textContent = count
}

function handleCheckout() {
  if (state.cart.length === 0) {
    alert("Seu carrinho está vazio")
    return
  }

  const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0) + 15
  alert(`Pedido finalizado com sucesso!\nTotal: R$ ${total.toFixed(2)}\n\nObrigado pela compra!`)

  state.cart = []
  updateCartBadge()
  saveToLocalStorage()
  switchPage("home")
}

// Profile
function renderProfile() {
  const profileInfo = document.getElementById("profileInfo")
  const purchaseCount = Math.floor(Math.random() * 10)
  const salesCount = state.userProducts.length

  profileInfo.innerHTML = `
        <div class="profile-section">
            <h3>Informações Pessoais</h3>
            <div class="profile-field">
                <div class="profile-label">Nome</div>
                <div class="profile-value">${state.currentUser.name}</div>
            </div>
            <div class="profile-field">
                <div class="profile-label">Email</div>
                <div class="profile-value">${state.currentUser.email}</div>
            </div>
            <div class="profile-field">
                <div class="profile-label">Tipo de Conta</div>
                <div class="profile-value">${state.currentUser.type === "buyer" ? "Comprador" : "Vendedor"}</div>
            </div>
        </div>
        
        <div class="profile-section">
            <h3>Estatísticas</h3>
            <div class="profile-field">
                <div class="profile-label">Compras Realizadas</div>
                <div class="profile-value">${purchaseCount}</div>
            </div>
            <div class="profile-field">
                <div class="profile-label">Produtos Vendidos</div>
                <div class="profile-value">${salesCount}</div>
            </div>
            <div class="profile-field">
                <div class="profile-label">Avaliação</div>
                <div class="profile-value">⭐ 4.8 (${purchaseCount + salesCount} avaliações)</div>
            </div>
        </div>
    `
}

// UI Functions
function showAuth() {
  document.getElementById("authContainer").style.display = "flex"
  document.getElementById("appContainer").classList.add("hidden")
  switchAuthPage("login")
}

function showApp() {
  document.getElementById("authContainer").style.display = "none"
  document.getElementById("appContainer").classList.remove("hidden")
  switchPage("home")
  updateCartBadge()
  initializeSampleProducts()
}

function initializeSampleProducts() {
  if (state.products.length === 0) {
    state.products = [
      {
        id: 1,
        name: "Camiseta Vintage Azul",
        description: "Camiseta vintage em perfeito estado, cor azul marinho, 100% algodão",
        category: "camisetas",
        price: 45.0,
        size: "M",
        color: "Azul",
        image: "/camiseta-azul-vintage.jpg",
        seller: "Maria Silva",
        sellerId: 1,
      },
      {
        id: 2,
        name: "Calça Jeans Skinny",
        description: "Calça jeans skinny azul escuro, tamanho 38, marca conhecida",
        category: "calças",
        price: 65.0,
        size: "P",
        color: "Azul Escuro",
        image: "/cal-a-jeans-skinny.jpg",
        seller: "João Santos",
        sellerId: 2,
      },
      {
        id: 3,
        name: "Vestido Floral",
        description: "Vestido floral lindo, perfeito para festas, tamanho P",
        category: "vestidos",
        price: 85.0,
        size: "P",
        color: "Floral",
        image: "/floral-dress.png",
        seller: "Ana Costa",
        sellerId: 3,
      },
      {
        id: 4,
        name: "Jaqueta de Couro",
        description: "Jaqueta de couro genuíno, cor preta, tamanho M",
        category: "jaquetas",
        price: 150.0,
        size: "M",
        color: "Preto",
        image: "/jaqueta-couro-preta.jpg",
        seller: "Pedro Oliveira",
        sellerId: 4,
      },
      {
        id: 5,
        name: "Tênis Esportivo",
        description: "Tênis esportivo branco, marca famosa, pouco usado",
        category: "sapatos",
        price: 120.0,
        size: "39",
        color: "Branco",
        image: "/t-nis-esportivo-branco.jpg",
        seller: "Lucas Ferreira",
        sellerId: 5,
      },
      {
        id: 6,
        name: "Blusa de Lã",
        description: "Blusa de lã morna, cor cinza, tamanho M, muito confortável",
        category: "camisetas",
        price: 55.0,
        size: "M",
        color: "Cinza",
        image: "/blusa-l--cinza.jpg",
        seller: "Carla Mendes",
        sellerId: 6,
      },
    ]
    saveToLocalStorage()
  }
}

// Local Storage
function saveToLocalStorage() {
  localStorage.setItem("brecoState", JSON.stringify(state))
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("brecoState")
  if (saved) {
    const loaded = JSON.parse(saved)
    state.currentUser = loaded.currentUser
    state.products = loaded.products || []
    state.cart = loaded.cart || []
    state.userProducts = loaded.userProducts || []
  }
}
