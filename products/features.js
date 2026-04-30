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
    window.location.reload();
}

function setupDistribuidorUI() {
    if (!isDistribuidor()) return;
    const info = getDistribuidorInfo();
    const email = info?.email || 'Distribuidor';
    const esAdmin = localStorage.getItem('dz_admin') === '1';

    // Banner verde superior (solo para distribuidores, no admin)
    if (!esAdmin) {
        const banner = document.createElement('div');
        banner.id = 'dist-banner';
        banner.innerHTML = `
            <i class="fas fa-handshake"></i>
            Modo Distribuidor activo &nbsp;·&nbsp; <strong>20% de descuento</strong> aplicado a todos los precios
            &nbsp;&nbsp;<span style="opacity:.7;font-size:12px">${email}</span>
            <button onclick="cerrarSesionDistribuidor()"><i class="fas fa-sign-out-alt"></i> Salir</button>
        `;
        banner.style.cssText = `position:sticky;top:0;z-index:10000;background:linear-gradient(135deg,#7ed321,#5fa818);color:#000;padding:10px 20px;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;box-shadow:0 2px 12px rgba(126,211,33,.4);`;
        banner.querySelector('button').style.cssText = `margin-left:auto;background:rgba(0,0,0,.15);border:none;color:#000;border-radius:6px;padding:5px 12px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;`;
        document.body.prepend(banner);
    }

    // Actualizar dropdown del header
    const dropdown = document.getElementById('accountDropdown');
    if (dropdown) {
        if (esAdmin) {
            // Vista de administrador
            dropdown.innerHTML = `
                <div style="padding:12px 16px;border-bottom:1px solid #252525;">
                    <div style="font-size:11px;color:#7ed321;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;"><i class="fas fa-user-shield"></i> Administrador</div>
                    <div style="font-size:12px;color:#888;">${email}</div>
                </div>
                <a href="admin.html" style="display:flex;align-items:center;gap:10px;padding:13px 16px;color:#f0f0f0;text-decoration:none;font-size:14px;font-weight:600;transition:background .15s;" onmouseover="this.style.background='rgba(126,211,33,.1)';this.style.color='#7ed321'" onmouseout="this.style.background='transparent';this.style.color='#f0f0f0'">
                    <i class="fas fa-shield-alt" style="color:#7ed321"></i> Panel de administración
                </a>
                <a href="catalogo.html" target="_blank" style="display:flex;align-items:center;gap:10px;padding:13px 16px;color:#f0f0f0;text-decoration:none;font-size:14px;font-weight:600;transition:background .15s;" onmouseover="this.style.background='rgba(126,211,33,.1)';this.style.color='#7ed321'" onmouseout="this.style.background='transparent';this.style.color='#f0f0f0'">
                    <i class="fas fa-file-pdf" style="color:#7ed321"></i> Catálogo PDF
                </a>
                <div style="height:1px;background:#252525;margin:0 12px;"></div>
                <div onclick="cerrarSesionDistribuidor()" style="padding:12px 16px;color:#ff4757;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:10px;" onmouseover="this.style.background='rgba(255,71,87,.1)'" onmouseout="this.style.background='transparent'"><i class="fas fa-sign-out-alt"></i> Cerrar sesión</div>
            `;
        } else {
            // Vista de distribuidor normal
            dropdown.innerHTML = `
                <div style="padding:12px 16px;border-bottom:1px solid #252525;">
                    <div style="font-size:11px;color:#7ed321;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;"><i class="fas fa-check-circle"></i> Distribuidor activo</div>
                    <div style="font-size:12px;color:#888;">${email}</div>
                </div>
                <div style="padding:10px 16px;font-size:13px;color:#7ed321;font-weight:700;display:flex;align-items:center;gap:8px;"><i class="fas fa-tag"></i> 20% descuento activo</div>
                <div style="height:1px;background:#252525;margin:0 12px;"></div>
                <div onclick="cerrarSesionDistribuidor()" style="padding:12px 16px;color:#ff4757;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:10px;" onmouseover="this.style.background='rgba(255,71,87,.1)'" onmouseout="this.style.background='transparent'"><i class="fas fa-sign-out-alt"></i> Cerrar sesión</div>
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
    // CORREGIDO: Convertir productId a número
    productId = parseInt(productId);
    
    const allProducts = await loadAllProducts();
    const product = allProducts.find(p => p.id === productId);
    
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
        
        // Update nutrition info if available
        const nutritionInfo = document.getElementById('modalNutrition');
        const nutritionSection = nutritionInfo.closest('.nutrition-section');
        if (product.nutrition) {
            nutritionInfo.innerHTML = Object.entries(product.nutrition).map(([key, value]) => 
                `<div>
                    <span>${key}</span>
                    <span>${value}</span>
                </div>`
            ).join('');
            nutritionSection.style.display = 'block';
        } else {
            nutritionSection.style.display = 'none';
        }
        
        // Update dosage if available
        const dosageText = document.getElementById('modalDosage');
        const dosageSection = dosageText.closest('.dosage-section');
        if (product.dosage) {
            dosageText.textContent = product.dosage;
            dosageSection.style.display = 'block';
        } else {
            dosageSection.style.display = 'none';
        }

        // Update flavors if available - CON SELECCIÓN
        const flavorsContainer = document.getElementById('modalFlavors');
        const flavorsSection = flavorsContainer.closest('.flavors-section');
        if (product.flavors && product.flavors.length > 0) {
            flavorsContainer.innerHTML = product.flavors.map((flavor, index) => 
                `<label class="flavor-option">
                    <input type="radio" name="flavor" value="${flavor}" ${index === 0 ? 'checked' : ''}>
                    <span class="flavor-tag">${flavor}</span>
                </label>`
            ).join('');
            
            // Seleccionar el primer sabor por defecto
            selectedFlavor = product.flavors[0];
            
            // Agregar event listeners a los radio buttons
            flavorsContainer.querySelectorAll('input[type="radio"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    selectedFlavor = e.target.value;
                });
            });
            
            flavorsSection.style.display = 'block';
        } else {
            flavorsSection.style.display = 'none';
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
        // CORREGIDO: Convertir productId a número
        productId = parseInt(productId);
        
        const allProducts = await loadAllProducts();
        const product = allProducts.find(p => p.id === productId);
        
        if (product) {
            // Crear un identificador único que incluya el sabor
            const cartItemId = selectedFlavor ? `${productId}-${selectedFlavor}` : productId.toString();
            const existingItem = cart.find(item => item.cartItemId === cartItemId);
            
            // Nombre del producto con sabor
            const productNameWithFlavor = selectedFlavor 
                ? `${product.name} - Sabor: ${selectedFlavor}`
                : product.name;
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: product.id,
                    cartItemId: cartItemId, // ID único para el carrito
                    name: productNameWithFlavor, // Nombre con sabor
                    price: getPrice(product.price, product),
                    image: product.image,
                    quantity: 1,
                    flavor: selectedFlavor || '' // Guardar el sabor
                });
            }
            
            saveCart();
            renderCart();
            
            // Show cart after adding item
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

// Update item quantity - ACTUALIZADO Y COMPATIBLE
function updateQuantity(itemId, change) {
    // Convertir a string para comparación consistente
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

// Remove from cart - ACTUALIZADO Y COMPATIBLE
function removeFromCart(itemId) {
    // Convertir a string para comparación consistente
    itemId = String(itemId);
    cart = cart.filter(item => String(item.cartItemId || item.id) !== itemId);
    saveCart();
    renderCart();
}

// Render cart items - ACTUALIZADO Y COMPATIBLE
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Tu carrito está vacío</p>';
        return;
    }

    cartItems.innerHTML = cart.map(item => {
        // Usar cartItemId si existe, sino usar id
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

// Send WhatsApp order - SIN EMOJIS (VERSION ESTABLE)
function sendWhatsAppOrder() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Construir el mensaje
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
    
    // Agregar cada producto del carrito
    cart.forEach(item => {
        message += `${item.name}%0A`;
        message += `Cantidad: ${item.quantity} | Precio: $${formatPrice(item.price)}%0A`;
        message += '%0A';
    });
    
    message += '━━━━━━━━━━━━━━━━━━━━━━%0A';
    message += `*TOTAL A PAGAR: $${formatPrice(total)}*%0A%0A`;
    
    // Tu número de WhatsApp
    const phoneNumber = '573187399877';
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
}

// CORREGIDO: Función simplificada para cargar productos
async function loadAllProducts() {
    try {
        // Si existe el archivo products.js con la variable products
        if (typeof products !== 'undefined') {
            return products;
        }
        
        // Si no, intentar cargar desde los archivos individuales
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
    } catch (error) {
        console.error('Error al cargar los productos:', error);
        return [];
    }
}

// Display products
async function displayProducts(category = 'todos') {
    const productGrid = document.getElementById('productGrid');
    if (!productGrid) return;

    const allProducts = await loadAllProducts();
    const filteredProducts = category === 'todos' 
        ? allProducts 
        : allProducts.filter(product => product.category === category);

    productGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-product-id="${product.id}" data-category="${product.category}">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <h3>${product.name}</h3>
            <div class="price">$${formatPrice(getPrice(product.price, product))}</div>
            <button class="add-to-cart" data-product-id="${product.id}">
                AÑADIR A LA CESTA
            </button>
        </div>
    `).join('');

    // Agregar event listener para abrir el modal al hacer clic en la tarjeta
    productGrid.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', async (e) => {
            if (!e.target.classList.contains('add-to-cart')) {
                const productId = card.dataset.productId;
                await showProductDetails(productId);
            }
        });
    });

    // Agregar event listeners a los botones después de crear los elementos
    productGrid.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', async (e) => {
            e.stopPropagation(); // Evitar que se abra el modal
            const productId = e.target.dataset.productId;
            await addToCart(productId);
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

    // Toggle menú móvil
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            navLinks.classList.toggle('show');
            
            // Cambiar ícono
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

    // Cerrar menú al hacer clic en cualquier enlace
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

    // Cerrar menú al hacer clic fuera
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
            
            // Limpiar el timeout anterior
            clearTimeout(searchTimeout);
            
            // Esperar a que el usuario termine de escribir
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

                        // Agregar event listeners a las tarjetas
                        productGrid.querySelectorAll('.product-card').forEach(card => {
                            card.addEventListener('click', async (e) => {
                                if (!e.target.classList.contains('add-to-cart')) {
                                    const productId = card.dataset.productId;
                                    await showProductDetails(productId);
                                }
                            });
                        });

                        // Agregar event listeners a los botones
                        productGrid.querySelectorAll('.add-to-cart').forEach(button => {
                            button.addEventListener('click', async (e) => {
                                e.stopPropagation();
                                const productId = e.target.dataset.productId;
                                await addToCart(productId);
                            });
                        });
                    }
                } else if (searchTerm.length === 0) {
                    document.querySelector('.products-count').textContent = 
                        '¡Más de 50 productos disponibles!';
                    displayProducts('todos');
                }
            }, 300); // Esperar 300ms después de que el usuario deje de escribir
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

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        // Close modal with Escape key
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
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const category = link.dataset.category;
            
            document.querySelectorAll('[data-category]').forEach(btn => {
                btn.classList.remove('active');
            });
            link.classList.add('active');

            displayProducts(category);
            
            document.querySelector('.products-count').textContent = 
                category === 'todos' 
                    ? '¡Más de 130 productos disponibles!' 
                    : `Mostrando productos de ${category}`;
        });
    });

    // Load cart and display products
    setupDistribuidorUI();
    loadCart();
    renderCart();
    displayProducts('todos');
    setupImageLightbox();
});