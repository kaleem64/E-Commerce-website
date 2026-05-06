// ==================== PRODUCT DATA ====================
const products = [
    {
        id: 1,
        name: "Miami Satin Paisley One Shoulder Dress",
        price: "$89.00",
        category: "dress, party, satin",
        image: "images/Feelin It Shift Ribbed Off Shoulder Top.jpg"  // Replace with your image path
    },
    {
        id: 2,
        name: "Daytime Diva Belted Wrap Jumpsuit",
        price: "$99.00",
        category: "jumpsuit, wrap, casual",
        image: "images/Solid Color Long-sleeved Fitted Waist Pleated Elegant Midi Dress.webp"  // Replace with your image path
    },
    {
        id: 3,
        name: "Allure Tie-Front Plunge Maxi Dress",
        price: "$79.00",
        category: "dress, maxi, plunge, evening",
        image: "images/Solid Color Round Neck Long-sleeved Casual Loose Knit Sweater.webp"  // Replace with your image path
    },
    {
        id: 4,
        name: "Allure Tie-Front Plunge Maxi Dress",
        price: "$79.00",
        category: "dress, maxi, plunge, evening",
        image: "images/Work Style Lapel Long Sleeve Jacket and Button Belt Pocketed Slit Midi Skirt Set.webp"  // Replace with your image path
    }
   
     
];



// ==================== LOAD PRODUCTS WITH ADD TO CART BUTTON ====================
function loadProducts() {
    const productGrid = document.getElementById('product-grid');
    if (!productGrid) return;
    
    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" 
                     onerror="this.src='https://placehold.co/400x500/e8e8e8/cccccc?text=Product'">
                <div class="product-overlay">
                    <button class="quick-view-btn" data-id="${product.id}">QUICK VIEW</button>
                </div>
            </div>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-price">${product.price}</p>
            <button class="add-to-cart-btn" data-id="${product.id}">ADD TO CART</button>
        </div>
    `).join('');
    
    // Add quick view event listeners
    document.querySelectorAll('.quick-view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = btn.getAttribute('data-id');
            const product = products.find(p => p.id == productId);
            if (product) {
                alert(`Quick View: ${product.name}\nPrice: ${product.price}`);
            }
        });
    });
}

// ==================== SHOPPING CART CLASS ====================
class ShoppingCart {
    constructor() {
        this.cart = this.loadCart();
        this.cartModal = document.getElementById('cartModal');
        this.cartItems = document.getElementById('cartItems');
        this.cartFooter = document.getElementById('cartFooter');
        this.cartCountSpan = document.getElementById('cartCount');
        this.cartSubtotalSpan = document.getElementById('cartSubtotal');
        this.cartGrandTotalSpan = document.getElementById('cartGrandTotal');
        this.toast = document.getElementById('cartToast');
        this.init();
    }
    
    init() {
        this.updateCartDisplay();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Cart icon click
        const cartIcon = document.querySelector('.fa-shopping-bag')?.parentElement;
        if (cartIcon) {
            cartIcon.addEventListener('click', (e) => {
                e.preventDefault();
                this.openCart();
            });
        }
        
        // Close cart modal
        const closeBtn = document.getElementById('closeCartBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeCart());
        }
        
        // Click outside to close
        if (this.cartModal) {
            this.cartModal.addEventListener('click', (e) => {
                if (e.target === this.cartModal) {
                    this.closeCart();
                }
            });
        }
        
        // Continue shopping buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('continue-shopping-btn') || 
                e.target.classList.contains('continue-shopping-btn-link')) {
                this.closeCart();
            }
        });
        
        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.cartModal?.classList.contains('active')) {
                this.closeCart();
            }
        });
        
        // Add to cart buttons (event delegation for dynamically added buttons)
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart-btn')) {
                const productId = parseInt(e.target.getAttribute('data-id'));
                this.addToCart(productId);
            }
        });
    }
    
    loadCart() {
        const savedCart = localStorage.getItem('rinogress_cart');
        return savedCart ? JSON.parse(savedCart) : [];
    }
    
    saveCart() {
        localStorage.setItem('rinogress_cart', JSON.stringify(this.cart));
    }
    
    addToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartDisplay();
        this.showToast(`${product.name} added to cart!`);
        this.animateCartIcon();
    }
    
    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartDisplay();
        this.showToast('Item removed from cart');
    }
    
    updateQuantity(productId, newQuantity) {
        if (newQuantity < 1) {
            this.removeFromCart(productId);
            return;
        }
        
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCart();
            this.updateCartDisplay();
        }
    }
    
    updateCartDisplay() {
        // Update cart count
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        if (this.cartCountSpan) {
            this.cartCountSpan.textContent = totalItems;
        }
        
        // Update cart badge in header
        this.updateCartBadge(totalItems);
        
        // Update cart modal content
        if (!this.cartItems) return;
        
        if (this.cart.length === 0) {
            this.cartItems.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-bag"></i>
                    <p>Your cart is empty</p>
                    <button class="btn btn-primary continue-shopping-btn">Continue Shopping</button>
                </div>
            `;
            if (this.cartFooter) this.cartFooter.style.display = 'none';
        } else {
            // Render cart items
            this.cartItems.innerHTML = this.cart.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image" 
                         onerror="this.src='https://placehold.co/80x100/e8e8e8/cccccc?text=No+Image'">
                    <div class="cart-item-details">
                        <div class="cart-item-name">${this.escapeHtml(item.name)}</div>
                        <div class="cart-item-price">${item.price}</div>
                        <div class="cart-item-quantity">
                            <button class="quantity-btn decrease-qty" data-id="${item.id}">-</button>
                            <span class="quantity-value">${item.quantity}</span>
                            <button class="quantity-btn increase-qty" data-id="${item.id}">+</button>
                        </div>
                    </div>
                    <div class="cart-item-total">
                        ${this.calculateItemTotal(item)}
                    </div>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `).join('');
            
            if (this.cartFooter) this.cartFooter.style.display = 'block';
            
            // Calculate and update totals
            const subtotal = this.calculateSubtotal();
            if (this.cartSubtotalSpan) this.cartSubtotalSpan.textContent = `$${subtotal.toFixed(2)}`;
            if (this.cartGrandTotalSpan) this.cartGrandTotalSpan.textContent = `$${subtotal.toFixed(2)}`;
            
            // Add event listeners to cart item buttons
            document.querySelectorAll('.decrease-qty').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(btn.getAttribute('data-id'));
                    const item = this.cart.find(i => i.id === id);
                    if (item) {
                        this.updateQuantity(id, item.quantity - 1);
                    }
                });
            });
            
            document.querySelectorAll('.increase-qty').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(btn.getAttribute('data-id'));
                    const item = this.cart.find(i => i.id === id);
                    if (item) {
                        this.updateQuantity(id, item.quantity + 1);
                    }
                });
            });
            
            document.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(btn.getAttribute('data-id'));
                    this.removeFromCart(id);
                });
            });
        }
    }
    
    calculateItemTotal(item) {
        const price = parseFloat(item.price.replace('$', ''));
        const total = price * item.quantity;
        return `$${total.toFixed(2)}`;
    }
    
    calculateSubtotal() {
        return this.cart.reduce((sum, item) => {
            const price = parseFloat(item.price.replace('$', ''));
            return sum + (price * item.quantity);
        }, 0);
    }
    
    updateCartBadge(totalItems) {
        let badge = document.querySelector('.cart-badge');
        const cartIconWrapper = document.querySelector('.cart-icon-wrapper');
        
        if (totalItems > 0) {
            if (!badge && cartIconWrapper) {
                badge = document.createElement('span');
                badge.className = 'cart-badge';
                cartIconWrapper.appendChild(badge);
            }
            if (badge) badge.textContent = totalItems > 99 ? '99+' : totalItems;
            if (badge) badge.style.display = 'flex';
        } else if (badge) {
            badge.style.display = 'none';
        }
    }
    
    animateCartIcon() {
        const cartIcon = document.querySelector('.fa-shopping-bag');
        if (cartIcon) {
            cartIcon.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartIcon.style.transform = 'scale(1)';
            }, 200);
        }
    }
    
    showToast(message) {
        if (!this.toast) return;
        
        const toastSpan = this.toast.querySelector('span');
        if (toastSpan) toastSpan.textContent = message;
        
        this.toast.classList.add('show');
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 2500);
    }
    
    openCart() {
        if (this.cartModal) {
            this.cartModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    
    closeCart() {
        if (this.cartModal) {
            this.cartModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
    
    proceedToCheckout() {
        if (this.cart.length === 0) {
            this.showToast('Your cart is empty!');
            return;
        }
        
        const subtotal = this.calculateSubtotal();
        const totalItems = this.cart.reduce((s, i) => s + i.quantity, 0);
        
        alert(`Order Summary:\n\nItems: ${totalItems}\nSubtotal: $${subtotal.toFixed(2)}\n\nThank you for shopping at Rinogress!`);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// ==================== HERO SLIDER ====================
class HeroSlider {
    constructor() {
        this.slides = document.querySelectorAll('.slide');
        this.dots = document.querySelectorAll('.dot');
        this.prevBtn = document.querySelector('.prev-btn');
        this.nextBtn = document.querySelector('.next-btn');
        this.currentSlide = 0;
        this.slideInterval = null;
        this.intervalTime = 5000;
        
        this.init();
    }
    
    init() {
        if (this.slides.length === 0) return;
        
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prevSlide());
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.nextSlide());
        }
        
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToSlide(index));
        });
        
        this.startAutoSlide();
        
        const sliderContainer = document.querySelector('.hero-slider');
        if (sliderContainer) {
            sliderContainer.addEventListener('mouseenter', () => this.stopAutoSlide());
            sliderContainer.addEventListener('mouseleave', () => this.startAutoSlide());
        }
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prevSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
        });
    }
    
    updateSlides() {
        this.slides.forEach((slide, index) => {
            if (index === this.currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });
        
        this.dots.forEach((dot, index) => {
            if (index === this.currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    nextSlide() {
        this.currentSlide = (this.currentSlide + 1) % this.slides.length;
        this.updateSlides();
        this.resetAutoSlide();
    }
    
    prevSlide() {
        this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
        this.updateSlides();
        this.resetAutoSlide();
    }
    
    goToSlide(index) {
        this.currentSlide = index;
        this.updateSlides();
        this.resetAutoSlide();
    }
    
    startAutoSlide() {
        if (this.slideInterval) return;
        this.slideInterval = setInterval(() => this.nextSlide(), this.intervalTime);
    }
    
    stopAutoSlide() {
        if (this.slideInterval) {
            clearInterval(this.slideInterval);
            this.slideInterval = null;
        }
    }
    
    resetAutoSlide() {
        this.stopAutoSlide();
        this.startAutoSlide();
    }
}

// ==================== SEARCH FUNCTIONALITY ====================
class SearchFeature {
    constructor() {
        this.searchIcon = document.querySelector('.fa-search')?.parentElement;
        this.searchModal = document.getElementById('searchModal');
        this.searchInput = document.getElementById('searchInput');
        this.searchResults = document.getElementById('searchResults');
        this.clearSearchBtn = document.getElementById('clearSearchBtn');
        this.closeSearchBtn = document.getElementById('closeSearchBtn');
        this.suggestionTags = document.querySelectorAll('.suggestion-tag');
        this.init();
    }
    
    init() {
        if (this.searchIcon) {
            this.searchIcon.addEventListener('click', (e) => {
                e.preventDefault();
                this.openSearchModal();
            });
        }
        
        if (this.closeSearchBtn) {
            this.closeSearchBtn.addEventListener('click', () => this.closeSearchModal());
        }
        
        if (this.searchModal) {
            this.searchModal.addEventListener('click', (e) => {
                if (e.target === this.searchModal) this.closeSearchModal();
            });
        }
        
        if (this.searchInput) {
            this.searchInput.addEventListener('input', (e) => {
                this.performSearch(e.target.value.trim());
                this.toggleClearButton(e.target.value.trim());
            });
        }
        
        if (this.clearSearchBtn) {
            this.clearSearchBtn.addEventListener('click', () => {
                this.searchInput.value = '';
                this.performSearch('');
                this.toggleClearButton('');
                this.searchInput.focus();
            });
        }
        
        this.suggestionTags.forEach(tag => {
            tag.addEventListener('click', () => {
                this.searchInput.value = tag.textContent;
                this.performSearch(tag.textContent);
                this.toggleClearButton(tag.textContent);
            });
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.searchModal?.classList.contains('active')) {
                this.closeSearchModal();
            }
        });
    }
    
    openSearchModal() {
        this.searchModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        setTimeout(() => this.searchInput?.focus(), 100);
    }
    
    closeSearchModal() {
        this.searchModal.classList.remove('active');
        document.body.style.overflow = '';
        if (this.searchInput) this.searchInput.value = '';
        this.performSearch('');
        this.toggleClearButton('');
    }
    
    toggleClearButton(query) {
        if (this.clearSearchBtn) {
            if (query.length > 0) {
                this.clearSearchBtn.classList.add('visible');
            } else {
                this.clearSearchBtn.classList.remove('visible');
            }
        }
    }
    
    performSearch(query) {
        if (!this.searchResults) return;
        
        if (query.length === 0) {
            this.searchResults.innerHTML = '';
            return;
        }
        
        const searchTerm = query.toLowerCase();
        const results = products.filter(product => {
            return product.name.toLowerCase().includes(searchTerm) ||
                   product.price.toLowerCase().includes(searchTerm) ||
                   (product.category && product.category.toLowerCase().includes(searchTerm));
        });
        
        this.displayResults(results, query);
    }
    
    displayResults(results, query) {
        if (results.length === 0) {
            this.searchResults.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <p>No products found for "<strong>${this.escapeHtml(query)}</strong>"</p>
                </div>
            `;
            return;
        }
        
        const highlightText = (text, query) => {
            if (!query) return text;
            const regex = new RegExp(`(${this.escapeRegex(query)})`, 'gi');
            return text.replace(regex, '<span class="search-highlight">$1</span>');
        };
        
        this.searchResults.innerHTML = results.map(product => `
            <div class="result-item" data-product-id="${product.id}">
                <img src="${product.image}" alt="${product.name}" class="result-img"
                     onerror="this.src='https://placehold.co/60x75/e8e8e8/cccccc?text=No+Image'">
                <div class="result-info">
                    <div class="result-name">${highlightText(this.escapeHtml(product.name), query)}</div>
                    <div class="result-price">${product.price}</div>
                </div>
                <i class="fas fa-arrow-right" style="color: #ccc;"></i>
            </div>
        `).join('');
        
        document.querySelectorAll('.result-item').forEach(item => {
            item.addEventListener('click', () => {
                const productId = parseInt(item.getAttribute('data-product-id'));
                const product = products.find(p => p.id === productId);
                if (product) {
                    alert(`${product.name}\n${product.price}`);
                    this.closeSearchModal();
                }
            });
        });
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
}

// ==================== NEWSLETTER FORM ====================
function setupNewsletter() {
    const form = document.querySelector('.newsletter-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = form.querySelector('input[type="email"]').value;
            if (email) {
                alert(`Thank you for subscribing with: ${email}\nYou'll receive 15% off your first order!`);
                form.reset();
            }
        });
    }
}

// ==================== MOBILE MENU ====================
function setupMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.main-nav');
    
    if (menuBtn && nav) {
        menuBtn.addEventListener('click', () => {
            nav.classList.toggle('active');
            if (nav.classList.contains('active')) {
                nav.style.display = 'block';
                nav.style.position = 'absolute';
                nav.style.top = '80px';
                nav.style.left = '0';
                nav.style.width = '100%';
                nav.style.backgroundColor = 'white';
                nav.style.padding = '20px';
                nav.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                nav.style.zIndex = '999';
                const ul = nav.querySelector('ul');
                if (ul) {
                    ul.style.flexDirection = 'column';
                    ul.style.gap = '1rem';
                }
            } else {
                nav.style.display = '';
            }
        });
    }
}

// ==================== INITIALIZE EVERYTHING ====================
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();           // Load products with Add to Cart buttons
    setupNewsletter();       // Setup newsletter form
    setupMobileMenu();       // Setup mobile responsive menu
    new HeroSlider();        // Initialize hero slider
    new SearchFeature();     // Initialize search functionality
    window.cart = new ShoppingCart(); // Initialize shopping cart
});


// ==================== DROPDOWN MENU FOR MOBILE ====================
function setupMobileDropdowns() {
    // Only for mobile view
    if (window.innerWidth <= 768) {
        const dropdowns = document.querySelectorAll('.dropdown');
        
        dropdowns.forEach(dropdown => {
            const link = dropdown.querySelector('a');
            
            // Remove existing event listeners to avoid duplicates
            const newLink = link.cloneNode(true);
            link.parentNode.replaceChild(newLink, link);
            
            newLink.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Close other dropdowns
                dropdowns.forEach(d => {
                    if (d !== dropdown && d.classList.contains('active')) {
                        d.classList.remove('active');
                    }
                });
                
                // Toggle current dropdown
                dropdown.classList.toggle('active');
            });
        });
    }
}

// Handle window resize for dropdowns
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (window.innerWidth > 768) {
            // Remove all active classes on desktop
            document.querySelectorAll('.dropdown').forEach(d => {
                d.classList.remove('active');
            });
        } else {
            setupMobileDropdowns();
        }
    }, 250);
});

// Call this in DOMContentLoaded