let cartItems = [];

function init() {
    const toggleBtn = document.getElementById('dark-mode-toggle');
    const body = document.body;

    // Theme Mode Controller
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme === 'dark') {
        body.setAttribute('data-theme', 'dark');
        if (toggleBtn) toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            if (body.getAttribute('data-theme') === 'dark') {
                body.removeAttribute('data-theme');
                toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
                localStorage.setItem('theme', 'light');
            } else {
                body.setAttribute('data-theme', 'dark');
                toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
                localStorage.setItem('theme', 'dark');
            }
        });
    }

    // Pre-populate a test user for the live site if empty
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.length === 0) {
        users.push({
            name: "Test User",
            email: "test@example.com",
            password: "password123"
        });
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Add to Cart Button Logic
    const cartBtns = document.querySelectorAll('.btn-cart');
    cartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productCard = btn.closest('.product-card');
            if (productCard) {
                const nameElem = productCard.querySelector('h3');
                const priceElem = productCard.querySelector('.price');
                if (nameElem && priceElem) {
                    const name = nameElem.innerText;
                    const priceText = priceElem.innerText;
                    const price = parseFloat(priceText.replace('$', '').replace(',', ''));

                    cartItems.push({ name, price });
                    updateCartUI();

                    btn.innerText = "Added!";
                    btn.style.background = "#10b981";
                    btn.style.color = "white";
                    
                    setTimeout(() => {
                        btn.innerHTML = '<i class="fas fa-cart-plus"></i> Add to Cart';
                        btn.style.background = "";
                        btn.style.color = "";
                    }, 1000);
                }
            }
        });
    });

    // Buy Now Button Logic
    const buyBtns = document.querySelectorAll('.btn-buy');
    buyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productCard = btn.closest('.product-card');
            if (productCard) {
                const nameElem = productCard.querySelector('h3');
                const priceElem = productCard.querySelector('.price');
                if (nameElem && priceElem) {
                    const name = nameElem.innerText;
                    const priceText = priceElem.innerText;
                    const price = parseFloat(priceText.replace('$', '').replace(',', ''));

                    let orders = JSON.parse(localStorage.getItem('userOrders')) || [];
                    const order = {
                        id: 'ORD-' + Math.floor(Math.random() * 10000),
                        date: new Date().toLocaleDateString(),
                        product: name,
                        status: 'Processing',
                        total: price
                    };
                    orders.push(order);
                    localStorage.setItem('userOrders', JSON.stringify(orders));

                    alert(`Order placed successfully for ${name} (${priceText})!`);
                    updateDashboardUI();
                }
            }
        });
    });

    // Profile Settings Form Logic
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById('dash-form-name');
            const emailInput = document.getElementById('dash-form-email');
            const passwordInput = document.getElementById('dash-form-password');

            if (!nameInput || !emailInput) return;

            const newName = nameInput.value.trim();
            const newEmail = emailInput.value.trim();
            const newPassword = passwordInput ? passwordInput.value.trim() : '';
            
            let users = JSON.parse(localStorage.getItem('users')) || [];
            let loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

            if (!loggedInUser) {
                alert('You are not logged in!');
                return;
            }

            if (newEmail !== loggedInUser.email && users.find(u => u.email === newEmail)) {
                alert('A user with that email already exists.');
                return;
            }

            let userIndex = users.findIndex(u => u.email === loggedInUser.email);
            if (userIndex !== -1) {
                users[userIndex].name = newName;
                users[userIndex].email = newEmail;
                if (newPassword !== "") {
                    users[userIndex].password = newPassword;
                }
            } else {
                users.push({
                    name: newName,
                    email: newEmail,
                    password: newPassword || loggedInUser.password || 'password123'
                });
            }

            loggedInUser.name = newName;
            loggedInUser.email = newEmail;
            if (newPassword !== "") {
                loggedInUser.password = newPassword;
            }
            
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('loggedInUser', JSON.stringify(loggedInUser));

            constElem('user-name', loggedInUser.name);
            constElem('user-email', loggedInUser.email);
            
            if (passwordInput) passwordInput.value = '';

            alert('Profile updated successfully!');
            showView('dashboard');
        });
    }

    // Authentication Forms Logic
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('login-email');
            const passwordInput = document.getElementById('login-password');
            if (emailInput && passwordInput) {
                const email = emailInput.value.trim();
                const password = passwordInput.value.trim();

                const users = JSON.parse(localStorage.getItem('users')) || [];
                const user = users.find(u => u.email === email && u.password === password);

                if (user) {
                    localStorage.setItem('loggedInUser', JSON.stringify(user));
                    alert('Login successful! Redirecting to Dashboard...');
                    showView('dashboard');
                } else {
                    if (email === "test@example.com" && password === "password123") {
                        localStorage.setItem('loggedInUser', JSON.stringify({ name: "Test User", email: email, password: password }));
                        alert('Login successful! Redirecting to Dashboard...');
                        showView('dashboard');
                    } else {
                        alert('Invalid email or password. Redirecting to Registration if you do not have an account.');
                        showView('register');
                    }
                }
            }
        });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('register-name');
            const emailInput = document.getElementById('register-email');
            const passwordInput = document.getElementById('register-password');

            if (nameInput && emailInput && passwordInput) {
                const name = nameInput.value.trim();
                const email = emailInput.value.trim();
                const password = passwordInput.value.trim();

                let users = JSON.parse(localStorage.getItem('users')) || [];

                if (users.find(u => u.email === email)) {
                    alert('User with this email already exists! Please log in.');
                    showView('login');
                    return;
                }

                users.push({ name, email, password });
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('loggedInUser', JSON.stringify({ name, email, password }));

                alert('Registration successful! Redirecting to Dashboard...');
                showView('dashboard');
            }
        });
    }

    updateAuthLink();
    updateDashboardUI();
}

function constElem(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Navigation Controller for Views
function showView(viewName) {
    const views = ['home', 'login', 'register', 'dashboard'];
    views.forEach(v => {
        const viewEl = document.getElementById(v + '-view');
        if (viewEl) {
            viewEl.style.display = (v === viewName) ? (v === 'home' ? 'block' : 'flex') : 'none';
        }
    });

    if (viewName === 'dashboard') {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (loggedInUser) {
            const userNameElem = document.getElementById('user-name');
            if (userNameElem) userNameElem.innerText = loggedInUser.name;
            
            const userEmailElem = document.getElementById('user-email');
            if (userEmailElem) userEmailElem.innerText = loggedInUser.email;
            
            const dashFormName = document.getElementById('dash-form-name');
            if (dashFormName) dashFormName.value = loggedInUser.name;
            
            const dashFormEmail = document.getElementById('dash-form-email');
            if (dashFormEmail) dashFormEmail.value = loggedInUser.email;
        }
        updateDashboardUI();
    }
    updateAuthLink();
    window.scrollTo(0, 0);
}

// Section Controller for Dashboard
function showDashboardSection(sectionName, element) {
    const sections = document.querySelectorAll('.dash-section');
    sections.forEach(sec => sec.style.display = 'none');

    const selectedSec = document.getElementById('dash-' + sectionName);
    if (selectedSec) {
        selectedSec.style.display = 'block';
    }

    const items = document.querySelectorAll('.dash-sidebar .dash-nav li');
    items.forEach(item => item.classList.remove('active'));
    
    if (element) {
        element.classList.add('active');
    }
}

// Interactivity Functions
function scrollToProducts() {
    showView('home');
    setTimeout(() => {
        const productsSec = document.getElementById('products');
        if (productsSec) {
            productsSec.scrollIntoView({ behavior: 'smooth' });
        }
    }, 50);
}

// About Modal Toggler
function toggleAboutModal() {
    const modal = document.getElementById('about-modal');
    if (modal) {
        if (modal.style.display === 'none' || modal.style.display === '') {
            modal.style.display = 'flex';
        } else {
            modal.style.display = 'none';
        }
    }
}

// Modal Toggler for generic overlays
function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        if (modal.style.display === 'none' || modal.style.display === '') {
            modal.style.display = 'flex';
        } else {
            modal.style.display = 'none';
        }
    }
}

function handleAuthClick() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (loggedInUser) {
        showView('dashboard');
    } else {
        showView('login');
    }
}

function updateAuthLink() {
    const loginLink = document.getElementById('nav-login-link');
    const logoutLink = document.getElementById('nav-logout-link');
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (loginLink && logoutLink) {
        if (loggedInUser) {
            loginLink.innerText = 'Dashboard';
            loginLink.setAttribute('onclick', "showView('dashboard')");
            logoutLink.style.display = 'inline-block';
        } else {
            loginLink.innerText = 'Login';
            loginLink.setAttribute('onclick', "showView('login')");
            logoutLink.style.display = 'none';
        }
    }
}

function logout() {
    localStorage.removeItem('loggedInUser');
    alert('You have logged out successfully.');
    showView('home');
}

// Cart Drawer Controller
function toggleCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (drawer) {
        drawer.classList.toggle('open');
    }
    updateCartUI();
}

function updateCartUI() {
    const cartCountElement = document.querySelector('.cart-count');
    const cartItemsContainer = document.getElementById('cart-drawer-items');
    const totalAmountElement = document.getElementById('cart-total-amount');

    if (cartCountElement) {
        cartCountElement.innerText = cartItems.length;
    }

    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = '';

        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-text">Your cart is empty.</p>';
            if (totalAmountElement) totalAmountElement.innerText = "0.00";
            return;
        }

        let total = 0;
        cartItems.forEach((item, index) => {
            total += item.price;
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'cart-item';
            itemDiv.innerHTML = `
                <div>
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)}</p>
                </div>
                <button class="btn-cart" onclick="removeItemFromCart(${index})" style="padding:5px 10px; background:#ef4444; color:white; border:none; border-radius:5px;"><i class="fas fa-trash"></i></button>
            `;
            cartItemsContainer.appendChild(itemDiv);
        });

        if (totalAmountElement) totalAmountElement.innerText = total.toFixed(2);
    }
}

function removeItemFromCart(index) {
    cartItems.splice(index, 1);
    updateCartUI();
}

function proceedToCheckout() {
    if (cartItems.length === 0) {
        alert("Your cart is empty. Add items before checking out!");
        return;
    }

    const totalAmountSpan = document.getElementById('cart-total-amount');
    const totalAmount = totalAmountSpan ? parseFloat(totalAmountSpan.innerText) : 0.00;
    let orders = JSON.parse(localStorage.getItem('userOrders')) || [];
    
    const order = {
        id: 'ORD-' + Math.floor(Math.random() * 10000),
        date: new Date().toLocaleDateString(),
        product: cartItems.map(item => item.name).join(', '),
        status: 'Processing',
        total: totalAmount
    };
    orders.push(order);
    localStorage.setItem('userOrders', JSON.stringify(orders));

    alert(`Proceeding to checkout for all items! Total: $${totalAmount}`);
    cartItems = [];
    updateCartUI();
    toggleCartDrawer();
    updateDashboardUI();
}

function updateDashboardUI() {
    const orders = JSON.parse(localStorage.getItem('userOrders')) || [];
    
    const activeOrdersCount = document.getElementById('active-orders-count');
    if (activeOrdersCount) {
        activeOrdersCount.innerText = orders.length;
    }

    const recentTBody = document.getElementById('dash-recent-transactions');
    const allOrdersTBody = document.getElementById('dash-all-orders');

    if (recentTBody) {
        if (orders.length === 0) {
            recentTBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; opacity: 0.6; padding: 2rem;">No recent transactions found.</td>
                </tr>
            `;
        } else {
            recentTBody.innerHTML = '';
            orders.slice().reverse().slice(0, 5).forEach(o => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${o.id}</td>
                    <td>${o.date}</td>
                    <td>${o.product}</td>
                    <td><span style="background: #dcfce7; color: #15803d; padding: 0.2rem 0.5rem; border-radius: 4px;">${o.status}</span></td>
                    <td>$${o.total.toFixed(2)}</td>
                `;
                recentTBody.appendChild(tr);
            });
        }
    }

    if (allOrdersTBody) {
        if (orders.length === 0) {
            allOrdersTBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 2rem;">You haven't placed any orders yet.</td>
                </tr>
            `;
        } else {
            allOrdersTBody.innerHTML = '';
            orders.slice().reverse().forEach(o => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${o.id}</td>
                    <td>${o.date}</td>
                    <td>${o.product}</td>
                    <td><span style="background: #dcfce7; color: #15803d; padding: 0.2rem 0.5rem; border-radius: 4px;">${o.status}</span></td>
                    <td>$${o.total.toFixed(2)}</td>
                `;
                allOrdersTBody.appendChild(tr);
            });
        }
    }
}

// Track Order System Functionality
function trackOrder() {
    const orderId = document.getElementById('track-order-id').value.trim();
    const resultContainer = document.getElementById('track-result');
    
    if (!orderId) return;

    let orders = JSON.parse(localStorage.getItem('userOrders')) || [];
    let match = orders.find(o => o.id.toUpperCase() === orderId.toUpperCase());

    resultContainer.style.display = 'block';

    if (match) {
        resultContainer.innerHTML = `
            <div style="background: #dcfce7; color: #15803d; padding: 1rem; border-radius: 8px;">
                <p><strong>Order Found:</strong></p>
                <p>ID: ${match.id}</p>
                <p>Date: ${match.date}</p>
                <p>Items: ${match.product}</p>
                <p>Status: ${match.status}</p>
                <p>Total: $${match.total.toFixed(2)}</p>
            </div>
        `;
    } else {
        resultContainer.innerHTML = `
            <div style="background: #fee2e2; color: #b91c1c; padding: 1rem; border-radius: 8px;">
                <p>No order found for ID: <strong>${orderId}</strong></p>
                <p>Check the ID or try placing a test order via Buy/Checkout first.</p>
            </div>
        `;
    }
}

// Toggle mobile menu visibility
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
}