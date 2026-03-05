// --- Protect Page (Check if User is Logged In) ---
firebase.auth().onAuthStateChanged((user)=>{
    if(!user){
        window.location.href="login.html";
    }
});

// GLOBAL PRODUCTS ARRAY
let productsData = [];
let filteredProducts = [];

document.addEventListener('DOMContentLoaded', () => {
    
    // Load Products from Firebase Firestore
    async function loadProducts(){
        const snapshot = await db.collection("products").get();
        productsData = [];
        snapshot.forEach(doc => {
            const product = doc.data();
            productsData.push({
                id: doc.id,
                name: product.name,
                description: product.description,
                price: product.price,
                image: product.image,
                category: product.category
            });
        });
        filteredProducts = [...productsData];
        renderProducts();
    }

    // DOM Elements
    const productsGrid = document.getElementById('products-grid');
    const emptyState = document.getElementById('empty-state');
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const priceSort = document.getElementById('price-sort');
    const clearFiltersBtn = document.getElementById('clear-filters');
    const loadMoreBtn = document.getElementById('load-more-btn');

    // Variables for current state
    filteredProducts = [...productsData];
    let itemsToShow = 6; // To simulate pagination

    // Function to format price as Indian Rupee
    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    // Function to render products dynamically
    const renderProducts = () => {
        productsGrid.innerHTML = ''; // Clear current grid

        // Slice array based on itemsToShow for pagination simulation
        const currentProducts = filteredProducts.slice(0, itemsToShow);

        // Handle Empty State
        if (currentProducts.length === 0) {
            productsGrid.classList.add('hidden');
            emptyState.classList.remove('hidden');
            loadMoreBtn.parentElement.classList.add('hidden');
            return;
        } else {
            productsGrid.classList.remove('hidden');
            emptyState.classList.add('hidden');
        }

        // Render Cards
        currentProducts.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-desc">${product.description}</p>
                    <div class="product-price">${formatPrice(product.price)}</div>
                    <div class="product-actions">
                        <a href="#" class="btn btn-outline" onclick="event.preventDefault()">View Details</a>
                        <button class="btn btn-gradient" onclick="addToCart('${product.id}')">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                    </div>
                </div>
            `;
            productsGrid.appendChild(card);
        });

        // Toggle Load More button visibility
        if (filteredProducts.length > itemsToShow) {
            loadMoreBtn.parentElement.classList.remove('hidden');
        } else {
            loadMoreBtn.parentElement.classList.add('hidden');
        }
    };

    // Filter and Sort Logic
    const applyFilters = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const category = categoryFilter.value;
        const sortValue = priceSort.value;

        // 1. Filter by Search and Category
        filteredProducts = productsData.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                                  product.description.toLowerCase().includes(searchTerm);
            const matchesCategory = category === 'All' || product.category === category;
            return matchesSearch && matchesCategory;
        });

        // 2. Sort by Price
        if (sortValue === 'low-to-high') {
            filteredProducts.sort((a, b) => a.price - b.price);
        } else if (sortValue === 'high-to-low') {
            filteredProducts.sort((a, b) => b.price - a.price);
        }

        // Reset pagination when filters change
        itemsToShow = 6;
        renderProducts();
    };

    // Event Listeners for controls
    searchInput.addEventListener('input', applyFilters);
    categoryFilter.addEventListener('change', applyFilters);
    priceSort.addEventListener('change', applyFilters);

    // Event Listener for Clear Filters button (in empty state)
    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        categoryFilter.value = 'All';
        priceSort.value = 'default';
        applyFilters();
    });

    // Event Listener for Load More
    loadMoreBtn.addEventListener('click', () => {
        // In a real app, this would fetch more data. Here we just increase the slice size.
        itemsToShow += 3; 
        renderProducts();
    });

    // Load Products from Firebase after auth is ready
    firebase.auth().onAuthStateChanged((user) => {
        if(user){
            loadProducts();
        }
    });
});

// Mock Add to Cart function (Global scope so inline onclick can reach it)
window.addToCart = (productId) => {

    const product = productsData.find(p => p.id === productId);

    let cart = JSON.parse(localStorage.getItem("cateringCart")) || [];

    const existing = cart.find(item => item.id === productId);

    if(existing){
        existing.quantity += 1;
    }else{
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        });
    }

    localStorage.setItem("cateringCart", JSON.stringify(cart));

    alert(product.name + " added to cart!");
};

// --- Logout Function ---
function logout(){
    firebase.auth().signOut().then(()=>{
        window.location.href="login.html";
    });
}