// ── SUPABASE CONFIG ───────────────────────────────────────
const SUPABASE_URL  = 'https://jixcnomdezbltmdfiaye.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppeGNub21kZXpibHRtZGZpYXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0NDEyOTUsImV4cCI6MjA5MTAxNzI5NX0.k2gA46nbztPHchBOMAi3r8lJeu1dl9wz0tAvM8-jwd0';
const INVENTARIO_URL = 'https://raspy-mud-a1b5.zapatamarindanilo.workers.dev';
let _sb = null;
function getSB() {
    if (!_sb && typeof supabase !== 'undefined') {
        _sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
    }
    return _sb;
}
let _productosCache = null;
let _stockCache = null;
let _stockCacheTime = 0;
// ─────────────────────────────────────────────────────────

// ============================================================
//  SISTEMA DE PRECIOS DISTRIBUIDOR — 20% descuento
// ============================================================
const DESCUENTO_DISTRIBUIDOR = 0.20; // Ya no se usa — cada producto tiene su precioDistribuidor

function isDistribuidor() {
    try { return !!localStorage.getItem('dz_distribuidor'); } catch { return false; }
}

function getDistribuidorInfo() {
    try { return JSON.parse(localStorage.getItem('dz_distribuidor')); } catch { return null; }
}

function getPrice(originalPrice, producto) {
    if (isDistribuidor()) {
        if (producto && producto.precioDistribuidor) return producto.precioDistribuidor;
        return originalPrice;
    }
    return originalPrice;
}

function cerrarSesionDistribuidor() {
    localStorage.removeItem('dz_distribuidor');
    localStorage.removeItem('dz_admin');
    window.location.reload();
}

function copiarLinkDistribuidor() {
    const link = window.location.origin + '/distribuidores.html';
    navigator.clipboard.writeText(link).then(() => {
        const btn = event.target.closest('button');
        const original = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Copiado!';
        btn.style.background = '#f0fdf4';
        btn.style.borderColor = '#86efac';
        btn.style.color = '#16a34a';
        setTimeout(() => {
            btn.innerHTML = original;
            btn.style.background = 'rgba(37,211,102,.1)';
            btn.style.borderColor = 'rgba(37,211,102,.3)';
            btn.style.color = '#16a34a';
        }, 2000);
    });
}

function setupDistribuidorUI() {
    if (!isDistribuidor()) return;
    const info = getDistribuidorInfo();
    const email = info?.email || 'Distribuidor';
    const esAdmin = localStorage.getItem('dz_admin') === '1';

    // Banner verde eliminado — el distribuidor ya sabe que tiene descuento aplicado

    // Actualizar dropdown del header
    const dropdown = document.getElementById('accountDropdown');
    if (dropdown) {
        if (esAdmin) {
            // Vista de administrador
            const distLink = window.location.origin + '/distribuidores.html';
            const waText = encodeURIComponent('Hola! Te comparto el formulario para registrarte como distribuidor de Suplementos DZ: ' + distLink);
            dropdown.style.overflowY = 'auto';
            dropdown.style.webkitOverflowScrolling = 'touch';
            dropdown.style.maxHeight = '80vh';
            dropdown.innerHTML =
                '<div style="padding:12px 16px;border-bottom:1px solid #2a2a2a;">'
                + '<div style="font-size:11px;color:#7ed321;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;"><i class=\"fas fa-user-shield\"></i> Administrador</div>'
                + '<div style="font-size:12px;color:#999;">' + email + '</div>'
                + '</div>'
                + '<a href="admin-productos.html" style="display:flex;align-items:center;gap:10px;padding:13px 16px;color:#f0f0f0;text-decoration:none;font-size:14px;font-weight:600;transition:background .15s;" onmouseover="this.style.background=\'#1c1c1c\'" onmouseout="this.style.background=\'transparent\'">'
                + '<i class="fas fa-shield-alt" style="color:#6b7280"></i> Panel de administración</a>'
                + '<a href="admin.html" style="display:flex;align-items:center;gap:10px;padding:13px 16px;color:#f0f0f0;text-decoration:none;font-size:14px;font-weight:600;transition:background .15s;" onmouseover="this.style.background=\'#1c1c1c\'" onmouseout="this.style.background=\'transparent\'">'
                + '<i class="fas fa-box" style="color:#6b7280"></i> Pedidos de distribuidores</a>'
                + '<a href="catalogo.html" target="_blank" style="display:flex;align-items:center;gap:10px;padding:13px 16px;color:#f0f0f0;text-decoration:none;font-size:14px;font-weight:600;transition:background .15s;" onmouseover="this.style.background=\'#1c1c1c\'" onmouseout="this.style.background=\'transparent\'">'
                + '<i class="fas fa-file-pdf" style="color:#6b7280"></i> Cat\u00e1logo PDF</a>'
                + '<a href="' + INVENTARIO_URL + '" target="_blank" style="display:flex;align-items:center;gap:10px;padding:13px 16px;color:#f0f0f0;text-decoration:none;font-size:14px;font-weight:600;transition:background .15s;" onmouseover="this.style.background=\'#1c1c1c\'" onmouseout="this.style.background=\'transparent\'">'
                + '<i class="fas fa-boxes" style="color:#6b7280"></i> Control de inventario</a>'
                + '<div style="height:1px;background:#2a2a2a;margin:0 12px;"></div>'
                + '<div style="padding:10px 16px;">'
                + '<div style="font-size:11px;color:#999;font-weight:600;text-transform:uppercase;letter-spacing:.8px;margin-bottom:8px;">Enviar a distribuidor</div>'
                + '<div style="background:#1c1c1c;border:1px solid #333;border-radius:8px;padding:8px 10px;font-size:11px;color:#999;word-break:break-all;line-height:1.4;">' + distLink + '</div>'
                + '<button onclick="copiarLinkDistribuidor()" style="margin-top:8px;width:100%;background:#7ed321;border:none;color:#000;border-radius:7px;padding:7px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;font-family:inherit;">'
                + '<i class="fas fa-copy"></i> Copiar link</button>'
                + '<a href="https://wa.me/?text=' + waText + '" target="_blank" style="margin-top:6px;width:100%;background:#7ed321;border:none;color:#000;border-radius:7px;padding:7px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;">'
                + '<i class="fab fa-whatsapp"></i> Enviar por WhatsApp</a>'
                + '</div>'
                + '<div style="height:1px;background:#2a2a2a;margin:0 12px;"></div>'
                + '<div onclick="cerrarSesionDistribuidor()" style="padding:12px 16px;color:#ef4444;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:10px;" onmouseover="this.style.background=\'rgba(239,68,68,.05)\'" onmouseout="this.style.background=\'transparent\'">'
                + '<i class="fas fa-sign-out-alt"></i> Cerrar sesi\u00f3n</div>';
        } else {
            // Vista de distribuidor normal
            dropdown.innerHTML = `
                <div style="padding:12px 16px;border-bottom:1px solid #2a2a2a;">
                    <div style="font-size:11px;color:#7ed321;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;"><i class="fas fa-check-circle"></i> Distribuidor activo</div>
                    <div style="font-size:12px;color:#999;">${email}</div>
                </div>
                <div style="padding:10px 16px;font-size:13px;color:#f0f0f0;font-weight:700;display:flex;align-items:center;gap:8px;"><i class="fas fa-tag" style="color:#7ed321;"></i> 20% descuento activo</div>
                <div style="height:1px;background:#2a2a2a;margin:0 12px;"></div>
                <a href="mis-pedidos.html" style="padding:12px 16px;color:#f0f0f0;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:10px;text-decoration:none;" onmouseover="this.style.background='#1c1c1c'" onmouseout="this.style.background='transparent'">
                    <i class="fas fa-box" style="color:#7ed321;width:16px;text-align:center;"></i> Mis Pedidos
                </a>
                <div style="height:1px;background:#2a2a2a;margin:0 12px;"></div>
                <div onclick="cerrarSesionDistribuidor()" style="padding:12px 16px;color:#ef4444;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:10px;" onmouseover="this.style.background='rgba(239,68,68,.05)'" onmouseout="this.style.background='transparent'"><i class="fas fa-sign-out-alt"></i> Cerrar sesión</div>
            `;
        }
    }
}
// ============================================================

// Cart functionality
let cart = [];
let selectedFlavor = ''; // Variable global para el sabor seleccionado

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
        updateCartTotal();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartTotal();
}

// Update cart count
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Format price
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Update cart total
function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('cartTotal').textContent = `$${formatPrice(total)}`;
}

// Show product details
async function showProductDetails(productId) {
    const allProducts = await loadAllProducts();
    const stockMap = await loadStock();
    const product = allProducts.find(p => String(p.id) === String(productId));
    
    if (product) {
        // Reset selected flavor
        selectedFlavor = '';
        
        // Update modal content
        document.getElementById('modalImage').src = product.image;
        document.getElementById('modalImage').alt = product.name;
        // Optional nutrition image
        const modalNutritionImage = document.getElementById('modalNutritionImage');
        if (modalNutritionImage) {
            if (product.nutritionImage) {
                modalNutritionImage.src = product.nutritionImage;
                modalNutritionImage.style.display = '';
                modalNutritionImage.alt = `Información nutricional de ${product.name}`;
            } else {
                modalNutritionImage.style.display = 'none';
                modalNutritionImage.src = '';
            }
        }
        document.getElementById('modalTitle').textContent = product.name;
        document.getElementById('modalPrice').textContent = `$${formatPrice(getPrice(product.price, product))}`;
        document.getElementById('modalDescription').textContent = product.description || '';
        
        // Update benefits
        const benefitsList = document.getElementById('modalBenefits');
        benefitsList.innerHTML = product.benefits.map(benefit => 
            `<li><i class="fas fa-check"></i>${benefit}</li>`
        ).join('');
        
        // Ocultar sección de nutrición en texto (la imagen ya la muestra)
        const nutritionSection = document.getElementById('modalNutrition')?.closest('.nutrition-section');
        if (nutritionSection) nutritionSection.style.display = 'none';
        
        // Ocultar sección de dosaje si no hay dato
        const dosageSection = document.getElementById('modalDosage')?.closest('.dosage-section');
        if (dosageSection) dosageSection.style.display = 'none';

        // Stock badge en modal
        const modalStockInfo = stockMap[product.name];
        const modalTotal = modalStockInfo ? modalStockInfo.total : 1;
        let stockBadgeEl = document.getElementById('modalStockBadge');
        if (!stockBadgeEl) {
            stockBadgeEl = document.createElement('div');
            stockBadgeEl.id = 'modalStockBadge';
            stockBadgeEl.style.cssText = 'margin:8px 0;';
            const priceEl = document.querySelector('.modal-price') || document.querySelector('.modal .price');
            if (priceEl) priceEl.parentNode.insertBefore(stockBadgeEl, priceEl);
        }
        stockBadgeEl.innerHTML = getStockBadge(modalTotal);

        // Sabores filtrados por stock del inventario
        const stockSabores = modalStockInfo && modalStockInfo.sabores && modalStockInfo.sabores.length > 0
            ? modalStockInfo.sabores
            : (product.flavors || []);

        const flavorsContainer = document.getElementById('modalFlavors');
        const flavorsSection = flavorsContainer.closest('.flavors-section');
        if (stockSabores.length > 0) {
            flavorsContainer.innerHTML = stockSabores.map((flavor, index) => 
                `<label class="flavor-option">
                    <input type="radio" name="flavor" value="${flavor}" ${index === 0 ? 'checked' : ''} style="display:none;">
                    <span class="flavor-tag" style="${index === 0 ? 'background:#7ed321;color:#000;border-color:#7ed321;' : ''}">${flavor}</span>
                </label>`
            ).join('');
            
            // Seleccionar el primer sabor por defecto
            selectedFlavor = stockSabores[0];
            
            // Agregar event listeners a los radio buttons
            flavorsContainer.querySelectorAll('input[type="radio"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    selectedFlavor = e.target.value;
                    flavorsContainer.querySelectorAll('span').forEach(span => {
                        span.style.background = '';
                        span.style.color = '';
                        span.style.borderColor = '';
                    });
                    e.target.nextElementSibling.style.background = '#7ed321';
                    e.target.nextElementSibling.style.color = '#000';
                    e.target.nextElementSibling.style.borderColor = '#7ed321';
                });
            });
            
            flavorsSection.style.display = 'block';
        } else {
            // Try original flavors if no stock sabores
            if (product.flavors && product.flavors.length > 0) {
                flavorsContainer.innerHTML = product.flavors.map((flavor, index) => 
                    `<label class="flavor-option">
                        <input type="radio" name="flavor" value="${flavor}" ${index === 0 ? 'checked' : ''} style="display:none;">
                        <span class="flavor-tag" style="${index === 0 ? 'background:#7ed321;color:#000;border-color:#7ed321;' : ''}">${flavor}</span>
                    </label>`
                ).join('');

                selectedFlavor = product.flavors[0];

                flavorsContainer.querySelectorAll('input[type="radio"]').forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        selectedFlavor = e.target.value;
                        flavorsContainer.querySelectorAll('span').forEach(span => {
                            span.style.background = '';
                            span.style.color = '';
                            span.style.borderColor = '';
                        });
                        e.target.nextElementSibling.style.background = '#7ed321';
                        e.target.nextElementSibling.style.color = '#000';
                        e.target.nextElementSibling.style.borderColor = '#7ed321';
                    });
                });

                flavorsSection.style.display = 'block';
            } else {
                flavorsSection.style.display = 'none';
            }
        }
        
        // Setup add to cart button
        const addToCartBtn = document.getElementById('modalAddToCart');
        addToCartBtn.onclick = () => {
            addToCart(productId);
            document.getElementById('productModal').classList.remove('active');
            document.body.style.overflow = '';
        };
        
        // Show modal
        const modal = document.getElementById('productModal');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// Simple image lightbox for modal images
function setupImageLightbox() {
    const lightbox = document.getElementById('imageLightbox');
    const lightboxImg = document.getElementById('lightboxImage');
    const modalImage = document.getElementById('modalImage');
    const modalNutritionImage = document.getElementById('modalNutritionImage');

    function openLightbox(src, alt) {
        if (!lightbox || !lightboxImg || !src) return;
        lightboxImg.src = src;
        lightboxImg.alt = alt || '';
        lightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.style.display = 'none';
        document.body.style.overflow = '';
    }

    if (lightbox) {
        lightbox.addEventListener('click', closeLightbox);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.style.display !== 'none') {
                closeLightbox();
            }
        });
    }

    if (modalImage) {
        modalImage.style.cursor = 'zoom-in';
        modalImage.addEventListener('click', () => openLightbox(modalImage.src, modalImage.alt));
    }
    if (modalNutritionImage) {
        modalNutritionImage.style.cursor = 'zoom-in';
        modalNutritionImage.addEventListener('click', () => openLightbox(modalNutritionImage.src, modalNutritionImage.alt));
    }
}

// Add to cart - ACTUALIZADO CON SABOR
async function addToCart(productId) {
    try {
        const allProducts = await loadAllProducts();
        const product = allProducts.find(p => String(p.id) === String(productId));
        
        if (product) {
            const cartItemId = selectedFlavor ? `${productId}-${selectedFlavor}` : productId.toString();
            const existingItem = cart.find(item => item.cartItemId === cartItemId);
            
            const productNameWithFlavor = selectedFlavor 
                ? `${product.name} - Sabor: ${selectedFlavor}`
                : product.name;
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: product.id,
                    cartItemId: cartItemId,
                    name: productNameWithFlavor,
                    price: getPrice(product.price, product),
                    image: product.image,
                    quantity: 1,
                    flavor: selectedFlavor || ''
                });
            }
            
            saveCart();
            renderCart();
            
            const cartSidebar = document.getElementById('cartSidebar');
            const overlay = document.querySelector('.cart-overlay');
            if (cartSidebar && overlay) {
                cartSidebar.classList.add('active');
                overlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }
    } catch (error) {
        console.error('Error al agregar al carrito:', error);
    }
}

// Update item quantity
function updateQuantity(itemId, change) {
    itemId = String(itemId);
    const item = cart.find(item => String(item.cartItemId || item.id) === itemId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            saveCart();
            renderCart();
        }
    }
}

// Remove from cart
function removeFromCart(itemId) {
    itemId = String(itemId);
    cart = cart.filter(item => String(item.cartItemId || item.id) !== itemId);
    saveCart();
    renderCart();
}

// Render cart items
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Tu carrito está vacío</p>';
        return;
    }

    cartItems.innerHTML = cart.map(item => {
        const itemIdentifier = item.cartItemId || item.id;
        return `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p class="cart-item-price">$${formatPrice(item.price)}</p>
                <div class="quantity-controls">
                    <button onclick="updateQuantity('${itemIdentifier}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity('${itemIdentifier}', 1)">+</button>
                </div>
            </div>
            <button class="remove-item" onclick="removeFromCart('${itemIdentifier}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `}).join('');
}

// Clear cart
function clearCart() {
    if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
        cart = [];
        saveCart();
        renderCart();
    }
}

// Send WhatsApp order
async function sendWhatsAppOrder() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const _distInfo = getDistribuidorInfo();

    let message = '*!Hola Suplementos DZ!*%0A%0A';
    if (_distInfo) {
        message += '*PEDIDO DISTRIBUIDOR*%0A';
        message += 'Email: ' + (_distInfo.email || '') + '%0A%0A';
    } else {
        message += 'Me gustaria confirmar el siguiente pedido:%0A%0A';
    }
    message += '*RESUMEN DEL PEDIDO*%0A';
    message += '━━━━━━━━━━━━━━━━━━━━━━%0A';
    cart.forEach(item => {
        message += `${item.name}%0A`;
        message += `Cantidad: ${item.quantity} | Precio: $${formatPrice(item.price)}%0A`;
        message += '%0A';
    });
    message += '━━━━━━━━━━━━━━━━━━━━━━%0A';
    message += `*TOTAL A PAGAR: $${formatPrice(total)}*%0A%0A`;

    const phoneNumber = '573187399877';
    const waUrl = `https://wa.me/${phoneNumber}?text=${message}`;

    const waWindow = window.open(waUrl, '_blank');
    if (!waWindow) {
        window.location.href = waUrl;
    }

    const cartSnapshot = [...cart];

    cart = [];
    saveCart();
    renderCart();

    if (_distInfo) {
        try {
            const sb = getSB();
            if (sb) {
                await sb.from('pedidos_distribuidores').insert([{
                    distribuidor_email: _distInfo.email,
                    distribuidor_uid:   _distInfo.uid || null,
                    items: cartSnapshot.map(i => ({
                        id:       i.id,
                        nombre:   i.name,
                        cantidad: i.quantity,
                        precio:   i.price,
                        subtotal: i.price * i.quantity,
                        sabor:    i.selectedFlavor || null
                    })),
                    total:  total,
                    estado: 'pendiente',
                    notas:  null
                }]);
            }
        } catch(e) { console.warn('No se pudo guardar el pedido:', e.message); }
    }
}

// ── MIS PEDIDOS ──────────────────────────────────────────────────────────────
async function loadMisPedidos() {
    const distInfo = getDistribuidorInfo();
    if (!distInfo) return;
    const sb = getSB();
    if (!sb) return;

    const container = document.getElementById('misPedidosContainer');
    if (!container) return;
    container.innerHTML = '<p style="color:#666;text-align:center;padding:40px 0;">Cargando pedidos...</p>';

    try {
        const { data, error } = await sb
            .from('pedidos_distribuidores')
            .select('*')
            .eq('distribuidor_email', distInfo.email)
            .order('created_at', { ascending: false });

        if (error) throw error;

        if (!data || data.length === 0) {
            container.innerHTML = `
                <div style="text-align:center;padding:60px 20px;color:#555;">
                    <div style="font-size:48px;margin-bottom:16px;">📦</div>
                    <div style="font-size:16px;font-weight:700;color:#f0f0f0;margin-bottom:8px;">Aún no tienes pedidos</div>
                    <div style="font-size:14px;">Cuando hagas tu primer pedido aparecerá aquí.</div>
                </div>`;
            return;
        }

        const estadoColor = { pendiente:'#ffa502', confirmado:'#7ed321', entregado:'#2ed573', cancelado:'#ff4757' };
        const estadoLabel = { pendiente:'⏳ Pendiente', confirmado:'✅ Confirmado', entregado:'📦 Entregado', cancelado:'❌ Cancelado' };

        container.innerHTML = data.map(p => {
            const fecha = new Date(p.created_at).toLocaleString('es-CO', { dateStyle:'short', timeStyle:'short', timeZone:'America/Bogota' });
            const color = estadoColor[p.estado] || '#888';
            const label = estadoLabel[p.estado] || p.estado;
            const items = (p.items || []).map(i =>
                `<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #1e1e1e;font-size:13px;">
                    <span style="color:#ccc;">${i.nombre}${i.sabor ? ' <em style="color:#555;">(' + i.sabor + ')</em>' : ''} ×${i.cantidad}</span>
                    <span style="color:#7ed321;font-weight:700;">$${formatPrice(i.subtotal)}</span>
                </div>`
            ).join('');

            return `
            <div style="background:#141414;border:1px solid #252525;border-left:3px solid ${color};border-radius:14px;padding:20px 22px;margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
                    <div>
                        <div style="font-size:11px;color:#555;font-weight:600;text-transform:uppercase;letter-spacing:.8px;">Fecha del pedido</div>
                        <div style="font-size:13px;color:#888;margin-top:2px;">${fecha}</div>
                    </div>
                    <span style="background:${color}22;border:1px solid ${color}55;color:${color};border-radius:6px;padding:4px 12px;font-size:12px;font-weight:700;">${label}</span>
                </div>
                <div style="margin-bottom:12px;">${items}</div>
                <div style="display:flex;justify-content:flex-end;align-items:center;gap:8px;padding-top:10px;border-top:1px solid #1e1e1e;">
                    <span style="font-size:13px;color:#555;">Total del pedido</span>
                    <span style="font-size:20px;font-weight:900;color:#7ed321;">$${formatPrice(p.total)}</span>
                </div>
                ${p.notas ? `<div style="margin-top:10px;padding:8px 12px;background:#1a1a1a;border-radius:8px;font-size:12px;color:#666;">${p.notas}</div>` : ''}
            </div>`;
        }).join('');

    } catch(e) {
        container.innerHTML = '<p style="color:#ff4757;text-align:center;padding:40px 0;">Error al cargar pedidos.</p>';
        console.error(e);
    }
}

// Función simplificada para cargar productos
async function loadAllProducts() {
    if (_productosCache) return _productosCache;
    try {
        const sb = getSB();
        if (sb) {
            const { data, error } = await sb
                .from('productos')
                .select('*')
                .eq('active', true)
                .order('category')
                .order('name');
            if (!error && data && data.length > 0) {
                _productosCache = data.map(p => ({
                    ...p,
                    image: p.image_url || '',
                    nutritionImage: p.nutrition_image_url || '',
                    precioDistribuidor: p.precio_distribuidor || 0,
                }));
                return _productosCache;
            }
        }
    } catch (err) {
        console.error('Error cargando desde Supabase:', err);
    }
    // Fallback a archivos JS locales
    const allProducts = [
        ...(window.proteinasProducts || []),
        ...(window.creatinasProducts || []),
        ...(window.aminoacidosProducts || []),
        ...(window.preEntrenoProducts || []),
        ...(window.vitaminasProducts || []),
        ...(window.hormonalesProducts || []),
        ...(window.quemadoresProducts || [])
    ];
    return allProducts;
}

async function loadStock() {
    const now = Date.now();
    if (_stockCache && (now - _stockCacheTime) < 60000) return _stockCache;
    try {
        const res = await fetch(INVENTARIO_URL + '/api/stock');
        if (res.ok) {
            _stockCache = await res.json();
            _stockCacheTime = now;
            return _stockCache;
        }
    } catch(e) { console.log('Stock no disponible:', e.message); }
    return {};
}

function getStockBadge(total) {
    if (total === 0) return '<span style="font-size:.72rem;font-weight:700;color:#ef4444;letter-spacing:.5px;">AGOTADO</span>';
    return '';
}

// ── OFERTAS COUNTDOWN ──────────────────────────────────────
let _ofCountdownInterval = null;
function padZ(n) { return n < 10 ? '0' + n : String(n); }
function startCountdown(endDateStr) {
    clearInterval(_ofCountdownInterval);
    const end = new Date(endDateStr);
    _ofCountdownInterval = setInterval(() => {
        const diff = end - new Date();
        if (diff <= 0) {
            clearInterval(_ofCountdownInterval);
            ['cdDiasNum','cdHrsNum','cdMinNum','cdSecNum'].forEach(id => {
                const el = document.getElementById(id); if (el) el.textContent = '00';
            });
            return;
        }
        const d=Math.floor(diff/86400000), h=Math.floor((diff%86400000)/3600000),
              m=Math.floor((diff%3600000)/60000), s=Math.floor((diff%60000)/1000);
        [['cdDiasNum',d],['cdHrsNum',h],['cdMinNum',m],['cdSecNum',s]].forEach(([id,v]) => {
            const el=document.getElementById(id); if(el) el.textContent=padZ(v);
        });
    }, 1000);
}

function updateOfertasNav() {
    const navOfertas = document.getElementById('navOfertas');
    if (!navOfertas) return;
    const ofMap = window._ofertasMap || {};
    const count = Object.keys(ofMap).length;
    const esAdmin = localStorage.getItem('dz_admin') === '1';
    if (count > 0 || esAdmin) {
        navOfertas.style.display = '';
        navOfertas.innerHTML = '⚡ Ofertas' + (count > 0 ? ' <span style="background:#ef4444;color:#fff;border-radius:20px;padding:1px 7px;font-size:.7rem;font-weight:800;margin-left:2px;">' + count + '</span>' : '');
    } else {
        navOfertas.style.display = 'none';
        navOfertas.innerHTML = '⚡ Ofertas';
    }
}

// ── HELPER: cargar ofertas desde Supabase ──────────────────
async function cargarOfertasDesdeSupabase() {
    try {
        const sb = getSB();
        const { data } = await sb.from('ofertas').select('*');
        window._ofertasMap = {};
        (data || []).forEach(o => {
            window._ofertasMap[String(o.id)] = {
                id: o.id,
                name: o.name,
                originalPrice: o.original_price,
                offerPrice: o.offer_price,
                discount: o.discount,
                image: o.image
            };
        });
    } catch(e) {
        window._ofertasMap = {};
    }
}

async function displayProducts(category = 'todos') {
    const productGrid = document.getElementById('productGrid');
    if (!productGrid) return;

    const allProducts = await loadAllProducts();
    const stockMap = await loadStock();
    const esAdmin = localStorage.getItem('dz_admin') === '1';
    const ofMap = window._ofertasMap || {};

    let filteredProducts;
    if (category === 'ofertas') {
        filteredProducts = allProducts.filter(p => ofMap[String(p.id)]);
    } else {
        filteredProducts = category === 'todos'
            ? allProducts
            : allProducts.filter(product => product.category === category);
    }

    productGrid.innerHTML = filteredProducts.map(product => {
        const stockInfo = stockMap[product.name];
        const total = stockInfo ? stockInfo.total : 1;
        const badge = getStockBadge(total);
        const agotado = total === 0;
        const oferta = ofMap[String(product.id)];
        const descPct = oferta ? (oferta.discount || Math.round((oferta.originalPrice - oferta.offerPrice) / oferta.originalPrice * 100)) : 0;

        const ofertaBadge = oferta
            ? `<div style="position:absolute;top:10px;left:10px;background:#ef4444;color:#fff;border-radius:20px;padding:3px 10px;font-size:.72rem;font-weight:800;letter-spacing:.3px;z-index:2;box-shadow:0 2px 6px rgba(239,68,68,.3);">⚡ -${descPct}%</div>`
            : '';

        const precioHtml = oferta
            ? `<div class="price" style="display:flex;flex-direction:column;gap:1px;margin:8px 0;">
                <span style="text-decoration:line-through;font-size:.85rem;color:#a1a1aa;font-weight:400;">$${formatPrice(oferta.originalPrice)}</span>
                <span style="color:#ef4444;font-size:1.4rem;font-weight:700;">$${formatPrice(oferta.offerPrice)}</span>
               </div>`
            : `<div class="price">$${formatPrice(getPrice(product.price, product))}</div>`;

        const adminOfBtn = esAdmin
            ? `<button class="admin-oferta-btn" data-product-id="${product.id}" data-product-name="${product.name}" data-product-price="${product.price}" data-product-image="${product.image}" style="width:100%;margin-top:6px;padding:5px 0;background:${oferta ? '#fee2e2' : '#f4f4f5'};border:1px solid ${oferta ? '#fca5a5' : '#e4e4e7'};border-radius:4px;font-size:.72rem;font-weight:700;cursor:pointer;color:${oferta ? '#dc2626' : '#6b7280'};">
                ${oferta ? '✕ Quitar oferta' : '⚡ Poner en oferta'}
               </button>`
            : '';

        return `
        <div class="product-card" data-product-id="${product.id}" data-category="${product.category}" style="position:relative;">
            ${ofertaBadge}
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <h3>${product.name}</h3>
            <div style="margin:4px 0 6px;">${badge}</div>
            ${precioHtml}
            ${adminOfBtn}
        </div>`;
    }).join('');

    // Click en card para modal
    productGrid.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', async (e) => {
            if (!e.target.classList.contains('add-to-cart') && !e.target.classList.contains('admin-oferta-btn')) {
                await showProductDetails(card.dataset.productId);
            }
        });
    });

    // Botón admin para poner/quitar oferta — AHORA USA SUPABASE
    productGrid.querySelectorAll('.admin-oferta-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const pid = btn.dataset.productId;
            const pname = btn.dataset.productName;
            const pprice = parseFloat(btn.dataset.productPrice) || 0;
            const pimage = btn.dataset.productImage || '';
            const ofMap = window._ofertasMap || {};

            if (ofMap[String(pid)]) {
                // ── QUITAR OFERTA ──
                const sb = getSB();
                const { error } = await sb.from('ofertas').delete().eq('id', String(pid));
                if (error) { alert('Error al quitar la oferta: ' + error.message); return; }
                delete ofMap[String(pid)];
                window._ofertasMap = ofMap;
                displayProducts(category);
                updateOfertasNav();
            } else {
                // ── AGREGAR OFERTA ──
                const descInput = prompt('¿Qué % de descuento para "' + pname + '"? (ej: 20)', '20');
                if (!descInput) return;
                const desc = Math.min(99, Math.max(1, parseInt(descInput) || 20));
                const offerPrice = Math.round(pprice * (1 - desc / 100));
                const sb = getSB();
                const { error } = await sb.from('ofertas').upsert({
                    id: String(pid),
                    name: pname,
                    original_price: pprice,
                    offer_price: offerPrice,
                    discount: desc,
                    image: pimage
                });
                if (error) { alert('Error al guardar la oferta: ' + error.message); return; }
                ofMap[String(pid)] = { id: pid, name: pname, originalPrice: pprice, offerPrice, discount: desc };
                window._ofertasMap = ofMap;
                displayProducts(category);
                updateOfertasNav();
            }
        });
    });

    // Event listeners botones agregar al carrito
    productGrid.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', async (e) => {
            e.stopPropagation();
            const productId = e.target.dataset.productId;
            const allProducts = await loadAllProducts();
            const product = allProducts.find(p => String(p.id) === String(productId));
            if (product && product.flavors && product.flavors.length > 0) {
                await showProductDetails(productId);
            } else {
                await addToCart(productId);
            }
        });
    });
}

// Función de búsqueda de productos
async function searchProducts(searchTerm) {
    const allProducts = await loadAllProducts();
    searchTerm = searchTerm.toLowerCase().trim();
    
    if (searchTerm === '') {
        return allProducts;
    }

    return allProducts.filter(product => {
        const productName = product.name.toLowerCase();
        return productName.includes(searchTerm);
    });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // ===== MENÚ MÓVIL - BOTÓN HAMBURGUESA =====
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            navLinks.classList.toggle('show');
            const icon = this.querySelector('i');
            if (navLinks.classList.contains('show')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    const navLinkItems = document.querySelectorAll('.nav-links a');
    navLinkItems.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                navLinks.classList.remove('show');
                if (mobileMenuBtn) {
                    const icon = mobileMenuBtn.querySelector('i');
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    });

    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            if (!navLinks.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                navLinks.classList.remove('show');
                if (mobileMenuBtn) {
                    const icon = mobileMenuBtn.querySelector('i');
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        }
    });
    // ===== FIN MENÚ MÓVIL =====

    // Configurar búsqueda
    const searchInput = document.querySelector('.search-bar input');
    let searchTimeout;

    if (searchInput) {
        searchInput.addEventListener('input', async (e) => {
            const searchTerm = e.target.value;
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(async () => {
                if (searchTerm.length >= 2) {
                    const searchResults = await searchProducts(searchTerm);
                    document.querySelector('.products-count').textContent = 
                        `${searchResults.length} productos encontrados`;
                    const productGrid = document.getElementById('productGrid');
                    if (productGrid) {
                        productGrid.innerHTML = searchResults.map(product => `
                            <div class="product-card" data-product-id="${product.id}" data-category="${product.category}">
                                <img src="${product.image}" alt="${product.name}" loading="lazy">
                                <h3>${product.name}</h3>
                                <div class="price">$${formatPrice(getPrice(product.price, product))}</div>
                                <button class="add-to-cart" data-product-id="${product.id}">
                                    AÑADIR A LA CESTA
                                </button>
                            </div>
                        `).join('');

                        productGrid.querySelectorAll('.product-card').forEach(card => {
                            card.addEventListener('click', async (e) => {
                                if (!e.target.classList.contains('add-to-cart')) {
                                    const productId = card.dataset.productId;
                                    await showProductDetails(productId);
                                }
                            });
                        });

                        productGrid.querySelectorAll('.add-to-cart').forEach(button => {
                            button.addEventListener('click', async (e) => {
                                e.stopPropagation();
                                const productId = e.target.dataset.productId;
                                const allProducts = await loadAllProducts();
                                const product = allProducts.find(p => String(p.id) === String(productId));
                                if (product && product.flavors && product.flavors.length > 0) {
                                    await showProductDetails(productId);
                                } else {
                                    await addToCart(productId);
                                }
                            });
                        });
                    }
                } else if (searchTerm.length === 0) {
                    document.querySelector('.products-count').textContent = 
                        '¡Más de 50 productos disponibles!';
                    displayProducts('todos');
                }
            }, 300);
        });
    }

    // Cart functionality
    const cartButton = document.getElementById('cartButton');
    const cartSidebar = document.getElementById('cartSidebar');
    const closeCart = document.querySelector('.close-cart');
    const clearCartButton = document.getElementById('clearCart');
    const whatsappOrderButton = document.getElementById('whatsappOrder');
    const overlay = document.querySelector('.cart-overlay');

    if (cartButton && cartSidebar && closeCart && overlay) {
        cartButton.addEventListener('click', (e) => {
            e.preventDefault();
            cartSidebar.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        function closeCartSidebar() {
            cartSidebar.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        closeCart.addEventListener('click', closeCartSidebar);
        overlay.addEventListener('click', closeCartSidebar);
    }

    if (clearCartButton) {
        clearCartButton.addEventListener('click', () => {
            if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
                clearCart();
            }
        });
    }

    if (whatsappOrderButton) {
        whatsappOrderButton.addEventListener('click', sendWhatsAppOrder);
    }

    // Setup modal functionality
    const modal = document.getElementById('productModal');
    const closeModal = document.querySelector('.close-modal');

    if (closeModal && modal) {
        closeModal.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // Category filters
    const categoryLinks = document.querySelectorAll('[data-category]');
    categoryLinks.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            const category = link.dataset.category;

            document.querySelectorAll('[data-category]').forEach(btn => {
                btn.classList.remove('active');
            });
            link.classList.add('active');

            const countEl = document.querySelector('.products-count');

            if (category === 'ofertas') {
                // ── CARGAR OFERTAS DESDE SUPABASE ──
                const banner = document.getElementById('ofertasBanner');
                if (countEl) countEl.textContent = 'Cargando ofertas...';
                await cargarOfertasDesdeSupabase();
                const prods = Object.values(window._ofertasMap || {});
                if (banner) banner.style.display = prods.length > 0 ? 'block' : 'none';
                updateOfertasNav();
                displayProducts('ofertas');
                if (countEl) countEl.textContent = prods.length > 0
                    ? `${prods.length} producto${prods.length > 1 ? 's' : ''} en oferta esta semana`
                    : 'Sin ofertas activas esta semana';
            } else {
                const banner = document.getElementById('ofertasBanner');
                if (banner && category !== 'todos') banner.style.display = 'none';
                displayProducts(category);
                if (countEl) countEl.textContent =
                    category === 'todos'
                        ? '¡Más de 130 productos disponibles!'
                        : `Mostrando productos de ${category}`;
            }
        });
    });

    // ── INICIO: cargar ofertas desde Supabase y renderizar ──
    setupDistribuidorUI();
    loadCart();
    renderCart();
    (async () => {
        await cargarOfertasDesdeSupabase();
        updateOfertasNav();
        displayProducts('todos');
        setupImageLightbox();
    })();
});
