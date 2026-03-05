// --- Admin Authentication Check ---
firebase.auth().onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = "../login.html";
        return;
    }

    const doc = await db.collection("users").doc(user.uid).get();
    const data = doc.data();

    if (data.role !== "admin") {
        alert("Access Denied");
        window.location.href = "../products.html";
    }
});

document.addEventListener('DOMContentLoaded', () => {

    // --- 7. Sidebar Toggle Logic (Mobile Responsiveness) ---
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.getElementById('hamburger');
    const closeSidebarBtn = document.getElementById('close-sidebar');

    // Open Sidebar
    hamburger.addEventListener('click', () => {
        sidebar.classList.add('active');
    });

    // Close Sidebar
    closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('active');
    });

    // Close sidebar if clicking outside of it (on mobile)
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
            if (!sidebar.contains(e.target) && !hamburger.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });

    // --- Utility: Format Currency (INR) ---
    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    // --- 10. Real Dashboard Data from Firebase ---
    
    // Load Statistics from Firebase
    let dashboardStats = {
        totalProducts: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalRevenue: 0
    };

    async function loadDashboardStats() {
        try {
            // Get total products
            const productsSnapshot = await db.collection('products').get();
            dashboardStats.totalProducts = productsSnapshot.size;

            // Get all orders and calculate stats
            const ordersSnapshot = await db.collection('orders').get();
            dashboardStats.totalOrders = ordersSnapshot.size;
            dashboardStats.pendingOrders = 0;
            dashboardStats.totalRevenue = 0;

            ordersSnapshot.forEach(doc => {
                const data = doc.data();
                dashboardStats.totalRevenue += data.total || 0;
                if (data.status === 'Pending') {
                    dashboardStats.pendingOrders++;
                }
            });

            // Inject Stats into DOM
            const statProducts = document.getElementById('stat-products');
            const statOrders = document.getElementById('stat-orders');
            const statPending = document.getElementById('stat-pending');
            const statRevenue = document.getElementById('stat-revenue');

            if (statProducts) statProducts.innerText = dashboardStats.totalProducts;
            if (statOrders) statOrders.innerText = dashboardStats.totalOrders;
            if (statPending) statPending.innerText = dashboardStats.pendingOrders;
            if (statRevenue) statRevenue.innerText = formatPrice(dashboardStats.totalRevenue);

            loadRecentOrders();
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }

    // Load Recent Orders from Firebase
    let recentOrders = [];

    async function loadRecentOrders() {
        try {
            const snapshot = await db.collection('orders').orderBy('date', 'desc').limit(5).get();
            recentOrders = [];

            snapshot.forEach(doc => {
                const data = doc.data();
                const orderDate = new Date(data.date);
                const formattedDate = orderDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
                const packageNames = data.items.map(item => item.name).join(', ');

                recentOrders.push({
                    id: doc.id,
                    customerName: data.userName || 'Unknown',
                    package: packageNames,
                    date: formattedDate,
                    total: data.total,
                    status: data.status
                });
            });

            renderRecentOrders();
        } catch (error) {
            console.error('Error loading recent orders:', error);
        }
    }

    // Helper function to assign CSS badge classes based on status
    const getStatusBadge = (status) => {
        const s = status.toLowerCase();
        if (s === 'pending') return 'badge-pending';
        if (s === 'confirmed') return 'badge-confirmed';
        if (s === 'delivered') return 'badge-delivered';
        if (s === 'cancelled') return 'badge-cancelled';
        return 'badge-pending'; // default
    };

    // --- Render Recent Orders Table ---
    const renderRecentOrders = () => {
        const tableBody = document.getElementById('recent-orders-body');
        if (!tableBody) return;
        
        tableBody.innerHTML = ''; // Clear empty placeholder

        recentOrders.forEach(order => {
            const badgeClass = getStatusBadge(order.status);
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>#${order.id.substring(0, 8)}</strong></td>
                <td>${order.customerName}</td>
                <td>${order.package}</td>
                <td>${order.date}</td>
                <td>${formatPrice(order.total)}</td>
                <td><span class="badge ${badgeClass}">${order.status}</span></td>
            `;
            tableBody.appendChild(tr);
        });
    };

    // Load dashboard data on page load
    loadDashboardStats();
});


// --------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Sidebar Toggle Logic (Mobile Responsiveness) ---
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.getElementById('hamburger');
    const closeSidebarBtn = document.getElementById('close-sidebar');

    if (hamburger && sidebar && closeSidebarBtn) {
        hamburger.addEventListener('click', () => sidebar.classList.add('active'));
        closeSidebarBtn.addEventListener('click', () => sidebar.classList.remove('active'));

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 992) {
                if (!sidebar.contains(e.target) && !hamburger.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            }
        });
    }

    // --- ADD PRODUCT PAGE LOGIC ---
    
    const addProductForm = document.getElementById('add-product-form');
    
    // Proceed only if we are on the Add Product page
    if (addProductForm) {
        
        const fileInput = document.getElementById('packageImage');
        const uploadArea = document.getElementById('upload-area');
        const previewContainer = document.getElementById('image-preview-container');
        const imagePreview = document.getElementById('image-preview');
        const removeImageBtn = document.getElementById('remove-image');
        const resetBtn = document.getElementById('reset-btn');

        // --- 5. Image Preview Logic ---
        
        // Handle file selection
        fileInput.addEventListener('change', function() {
            const file = this.files[0];
            
            if (file) {
                // Ensure it's an image
                if (!file.type.startsWith('image/')) {
                    alert('Please select a valid image file.');
                    this.value = ''; // clear input
                    return;
                }

                // Use FileReader to read the image file and create a data URL
                const reader = new FileReader();
                reader.onload = function(e) {
                    imagePreview.src = e.target.result;
                    previewContainer.classList.remove('hidden');
                    // Optional: hide the upload area if you only want 1 image
                    // uploadArea.style.display = 'none'; 
                }
                reader.readAsDataURL(file);
            }
        });

        // Handle image removal
        removeImageBtn.addEventListener('click', () => {
            fileInput.value = ''; // clear input
            imagePreview.src = '';
            previewContainer.classList.add('hidden');
            // uploadArea.style.display = 'block'; 
        });

        // Add slight visual feedback on drag-over
        fileInput.addEventListener('dragover', () => {
            uploadArea.classList.add('dragover');
        });
        fileInput.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        fileInput.addEventListener('drop', () => {
            uploadArea.classList.remove('dragover');
        });

        // Clean up preview on form reset
        resetBtn.addEventListener('click', () => {
            imagePreview.src = '';
            previewContainer.classList.add('hidden');
        });

        // --- 10. addProduct() Logic with Firebase Storage ---
        
        addProductForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const name = document.getElementById('packageName').value;
            const category = document.getElementById('category').value;
            const price = parseFloat(document.getElementById('price').value);
            const maxGuests = parseInt(document.getElementById('maxGuests').value);
            const availableDate = document.getElementById('availableDate').value;
            const description = document.getElementById('description').value;

            const file = document.getElementById('packageImage').files[0];

            if (!file) {
                alert('Please upload an image');
                return;
            }

            try {
                // Upload image to Firebase Storage
                const fileName = Date.now() + '_' + file.name;
                const storageRef = storage.ref('products/' + fileName);
                await storageRef.put(file);
                const imageURL = await storageRef.getDownloadURL();

                // Save product data to Firestore with image URL
                await db.collection('products').add({
                    name: name,
                    category: category,
                    price: price,
                    description: description,
                    maxGuests: maxGuests,
                    availableDate: availableDate,
                    image: imageURL,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });

                alert('Product added successfully');
                this.reset();
                imagePreview.src = '';
                previewContainer.classList.add('hidden');
            } catch (error) {
                alert('Error adding product: ' + error.message);
            }
        });
    }

});

// ------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {

    // --- Ensure Sidebar Toggle Logic exists (from previous steps) ---
    // (Assuming sidebar logic is already present globally in admin.js)

    // --- MANAGE PRODUCTS PAGE LOGIC ---
    const productsTableBody = document.getElementById('products-table-body');

    // Proceed only if we are on the Manage Products page
    if (productsTableBody) {
        
        const searchInput = document.getElementById('search-product');
        const categoryFilter = document.getElementById('filter-category');
        const noProductsMsg = document.getElementById('no-products-msg');

        // Modal Elements
        const editModal = document.getElementById('edit-modal');
        const deleteModal = document.getElementById('delete-modal');
        const editForm = document.getElementById('edit-product-form');

        // --- Load Products from Firebase ---
        let adminProducts = [];

        async function loadProducts() {
            try {
                const snapshot = await db.collection('products').get();
                adminProducts = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    adminProducts.push({
                        id: doc.id,
                        name: data.name,
                        category: data.category,
                        price: data.price,
                        status: 'Active',
                        image: data.image || ''
                    });
                });
                renderTable();
            } catch (error) {
                console.error('Error loading products: ', error);
            }
        }

        loadProducts();

        // --- Utility: Format Currency ---
        const formatPrice = (price) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0
            }).format(price);
        };

        // --- Render Table ---
        const renderTable = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const selectedCategory = categoryFilter.value;

            // Filter data
            const filteredProducts = adminProducts.filter(product => {
                const matchesSearch = product.name.toLowerCase().includes(searchTerm) || product.id.toLowerCase().includes(searchTerm);
                const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
                return matchesSearch && matchesCategory;
            });

            productsTableBody.innerHTML = ''; // Clear table

            if (filteredProducts.length === 0) {
                noProductsMsg.classList.remove('hidden');
            } else {
                noProductsMsg.classList.add('hidden');
                
                filteredProducts.forEach(product => {
                    const statusClass = product.status === 'Active' ? 'badge-active' : 'badge-inactive';
                    
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td><img src="${product.image}" alt="${product.name}" class="product-thumbnail"></td>
                        <td class="product-name-cell">${product.name}<br><small class="text-muted">ID: ${product.id}</small></td>
                        <td>${product.category}</td>
                        <td>${formatPrice(product.price)}</td>
                        <td><span class="badge ${statusClass}">${product.status}</span></td>
                        <td>
                            <div class="action-btns">
                                <button class="btn-icon btn-edit" onclick="openEditModal('${product.id}')" title="Edit">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-icon btn-delete" onclick="openDeleteModal('${product.id}')" title="Delete">
                                    <i class="fas fa-trash-alt"></i>
                                </button>
                            </div>
                        </td>
                    `;
                    productsTableBody.appendChild(tr);
                });
            }
        };

        // --- Search and Filter Listeners ---
        searchInput.addEventListener('input', renderTable);
        categoryFilter.addEventListener('change', renderTable);

        // --- Edit Modal Logic ---
        window.openEditModal = (id) => {
            const product = adminProducts.find(p => p.id === id);
            if (!product) return;

            // Populate form
            document.getElementById('edit-id').value = product.id;
            document.getElementById('edit-name').value = product.name;
            document.getElementById('edit-category').value = product.category;
            document.getElementById('edit-price').value = product.price;
            document.getElementById('edit-status').value = product.status;

            editModal.classList.add('show');
        };

        const closeEditModal = () => editModal.classList.remove('show');
        document.getElementById('close-edit-modal').addEventListener('click', closeEditModal);
        document.getElementById('cancel-edit-btn').addEventListener('click', closeEditModal);

        // Submit Edit Form
        editForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-id').value;
            const index = adminProducts.findIndex(p => p.id === id);
            
            if (index !== -1) {
                // Update object
                adminProducts[index].name = document.getElementById('edit-name').value;
                adminProducts[index].category = document.getElementById('edit-category').value;
                adminProducts[index].price = parseFloat(document.getElementById('edit-price').value);
                adminProducts[index].status = document.getElementById('edit-status').value;

                renderTable(); // Refresh UI
                closeEditModal();
                alert('Package updated successfully!');
            }
        });

        // --- Delete Modal Logic ---
        window.openDeleteModal = (id) => {
            document.getElementById('delete-id').value = id;
            deleteModal.classList.add('show');
        };

        const closeDeleteModal = () => deleteModal.classList.remove('show');
        document.getElementById('cancel-delete-btn').addEventListener('click', closeDeleteModal);

        // Confirm Delete
        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            const id = document.getElementById('delete-id').value;
            // Filter out the deleted item
            adminProducts = adminProducts.filter(p => p.id !== id);
            
            renderTable(); // Refresh UI
            closeDeleteModal();
        });

        // Close modals on outside click
        window.addEventListener('click', (e) => {
            if (e.target === editModal) closeEditModal();
            if (e.target === deleteModal) closeDeleteModal();
        });

        // Initial Render
        renderTable();
    }
});

// ---------------------------------------
document.addEventListener('DOMContentLoaded', () => {

    // --- Ensure Sidebar Toggle Logic exists (from previous steps) ---
    // (Assuming sidebar logic is already present globally in admin.js)

    // --- VIEW ORDERS PAGE LOGIC ---
    const ordersTableBody = document.getElementById('orders-table-body');

    // Proceed only if we are on the View Orders page
    if (ordersTableBody) {
        
        const searchInput = document.getElementById('search-order');
        const noOrdersMsg = document.getElementById('no-orders-msg');
        
        // Modal Elements
        const orderModal = document.getElementById('order-details-modal');
        const currentOrderIdInput = { value: null }; // State to hold currently viewed order ID

        // --- Load Orders from Firebase ---
        let adminOrders = [];

        async function loadOrders() {
            try {
                const snapshot = await db.collection('orders').orderBy('date', 'desc').get();
                adminOrders = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    const orderDate = new Date(data.date);
                    const formattedDate = orderDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
                    
                    // Get package names from items
                    const packageNames = data.items.map(item => item.name).join(', ');
                    
                    adminOrders.push({
                        id: doc.id,
                        customer: data.userName || 'Unknown',
                        email: data.userEmail || 'N/A',
                        phone: data.contactPhone || 'N/A',
                        package: packageNames,
                        price: data.total,
                        status: data.status,
                        date: formattedDate,
                        address: data.deliveryAddress || 'N/A',
                        eventDate: formattedDate,
                        qty: data.items.length,
                        items: data.items
                    });
                });
                renderOrders();
            } catch (error) {
                console.error('Error loading orders: ', error);
            }
        }

        loadOrders();

        // --- Utility: Format Currency ---
        const formatPrice = (price) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0
            }).format(price);
        };

        // --- Utility: Get Status Class ---
        const getStatusClass = (status) => {
            const s = status.toLowerCase();
            if (s === 'pending') return 'status-pending';
            if (s === 'confirmed') return 'status-confirmed';
            if (s === 'preparing') return 'status-preparing';
            if (s === 'delivered') return 'status-delivered';
            if (s === 'cancelled') return 'status-cancelled';
            return 'status-pending';
        };

        // --- Update Order Status ---
        // Attached to the window so inline onchange attributes can access it
        window.updateOrderStatus = async (orderId, selectElement) => {
            const newStatus = selectElement.value;
            const index = adminOrders.findIndex(o => o.id === orderId);
            
            if (index !== -1) {
                adminOrders[index].status = newStatus;
                // Update the select element's class to reflect new color
                selectElement.className = `status-select ${getStatusClass(newStatus)}`;
                
                // Save to Firebase
                try {
                    await db.collection('orders').doc(orderId).update({
                        status: newStatus
                    });
                    console.log(`Order ${orderId} updated to ${newStatus} in Firebase`);
                } catch (error) {
                    console.error('Error updating order status:', error);
                    alert('Failed to update order status');
                }
            }
        };

        // --- Render Orders Table ---
        const renderOrders = () => {
            const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

            // Filter data
            const filteredOrders = adminOrders.filter(order => {
                return order.id.toLowerCase().includes(searchTerm) || 
                       order.customer.toLowerCase().includes(searchTerm);
            });

            ordersTableBody.innerHTML = '';

            if (filteredOrders.length === 0) {
                noOrdersMsg.classList.remove('hidden');
            } else {
                noOrdersMsg.classList.add('hidden');
                
                filteredOrders.forEach(order => {
                    const statusClass = getStatusClass(order.status);
                    
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td data-label="Order ID"><strong>#${order.id}</strong></td>
                        <td data-label="Customer Name">${order.customer}</td>
                        <td data-label="Package Name">${order.package}</td>
                        <td data-label="Total Price" class="text-red"><strong>${formatPrice(order.price)}</strong></td>
                        <td data-label="Order Date">${order.date}</td>
                        <td data-label="Status">
                            <select class="status-select ${statusClass}" onchange="updateOrderStatus('${order.id}', this)">
                                <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                                <option value="Confirmed" ${order.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                                <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
                                <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                                <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                            </select>
                        </td>
                        <td data-label="Actions">
                            <div class="action-btns" style="justify-content: flex-end;">
                                <button class="btn-icon btn-edit" onclick="viewOrderDetails('${order.id}')" title="View Order">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                        </td>
                    `;
                    ordersTableBody.appendChild(tr);
                });
            }
        };

        // --- Search Listener ---
        if(searchInput) {
            searchInput.addEventListener('input', renderOrders);
        }

        // --- View Order Details (Modal) ---
        window.viewOrderDetails = (orderId) => {
            const order = adminOrders.find(o => o.id === orderId);
            if (!order) return;

            currentOrderIdInput.value = order.id;

            // Populate Modal Fields
            document.getElementById('modal-order-id').innerText = `#${order.id}`;
            document.getElementById('modal-customer-name').innerText = order.customer;
            document.getElementById('modal-customer-email').innerText = order.email;
            document.getElementById('modal-customer-phone').innerText = order.phone;
            document.getElementById('modal-event-date').innerText = order.eventDate;
            document.getElementById('modal-delivery-address').innerText = order.address;
            document.getElementById('modal-package-name').innerText = order.package;
            document.getElementById('modal-qty').innerText = order.qty;
            document.getElementById('modal-total-price').innerText = formatPrice(order.price);
            
            // Set Select Value
            document.getElementById('modal-status-select').value = order.status;

            orderModal.classList.add('show');
        };

        // --- Modal Event Listeners ---
        const closeOrderModal = () => orderModal.classList.remove('show');
        
        document.getElementById('close-order-modal').addEventListener('click', closeOrderModal);
        document.getElementById('cancel-order-modal').addEventListener('click', closeOrderModal);

        // Handle Status Update from inside Modal
        document.getElementById('update-status-btn').addEventListener('click', async () => {
            const orderId = currentOrderIdInput.value;
            const newStatus = document.getElementById('modal-status-select').value;
            
            const index = adminOrders.findIndex(o => o.id === orderId);
            if (index !== -1) {
                adminOrders[index].status = newStatus;
                
                // Update in Firebase
                try {
                    await db.collection('orders').doc(orderId).update({
                        status: newStatus
                    });
                    renderOrders(); // Re-render table to reflect changes
                    closeOrderModal();
                    alert(`Order #${orderId} status successfully updated to ${newStatus}.`);
                } catch (error) {
                    console.error('Error updating order:', error);
                    alert('Failed to update order status');
                }
            }
        });

        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target === orderModal) closeOrderModal();
        });

        // Initial Render
        renderOrders();
    }
});

// -------------------------------
document.addEventListener('DOMContentLoaded', () => {

    // --- Ensure Sidebar Toggle Logic exists (from previous steps) ---
    // (Assuming sidebar logic is already present globally in admin.js)

    // --- MANAGE USERS PAGE LOGIC ---
    const usersTableBody = document.getElementById('users-table-body');

    if (usersTableBody) {
        
        const searchInput = document.getElementById('search-user');
        const roleFilter = document.getElementById('filter-role');
        const noUsersMsg = document.getElementById('no-users-msg');

        // Modal Elements
        const editUserModal = document.getElementById('edit-user-modal');
        const editUserForm = document.getElementById('edit-user-form');

        // --- Load Users from Firebase ---
        let adminUsers = [];

        async function loadUsers() {
            try {
                const snapshot = await db.collection('users').get();
                adminUsers = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    adminUsers.push({
                        id: doc.id,
                        name: data.name,
                        email: data.email,
                        role: data.role,
                        status: 'Active'
                    });
                });
                renderUsers();
            } catch (error) {
                console.error('Error loading users: ', error);
            }
        }

        loadUsers();

        // --- Utility Classes ---
        const getRoleClass = (role) => role === 'Admin' ? 'badge-admin' : 'badge-customer';
        const getStatusClass = (status) => status === 'Active' ? 'badge-active' : 'badge-blocked';

        // --- Render Users Table ---
        const renderUsers = () => {
            const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
            const selectedRole = roleFilter ? roleFilter.value : 'All';

            // Filter data
            const filteredUsers = adminUsers.filter(user => {
                const matchesSearch = user.name.toLowerCase().includes(searchTerm) || 
                                      user.email.toLowerCase().includes(searchTerm);
                const matchesRole = selectedRole === "All" || user.role === selectedRole;
                return matchesSearch && matchesRole;
            });

            usersTableBody.innerHTML = '';

            if (filteredUsers.length === 0) {
                noUsersMsg.classList.remove('hidden');
            } else {
                noUsersMsg.classList.add('hidden');
                
                filteredUsers.forEach(user => {
                    const roleClass = getRoleClass(user.role);
                    const statusClass = getStatusClass(user.status);
                    
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td data-label="User" class="user-cell">
                            <img src="${user.avatar}" alt="${user.name}" class="user-avatar">
                            <div>
                                <p class="user-name">${user.name}</p>
                                <p class="user-id">#${user.id}</p>
                            </div>
                        </td>
                        <td data-label="Contact Info" class="contact-info">
                            <p><i class="fas fa-envelope"></i> ${user.email}</p>
                            <p><i class="fas fa-phone"></i> ${user.phone}</p>
                        </td>
                        <td data-label="Registration Date">${user.date}</td>
                        <td data-label="Role"><span class="badge ${roleClass}">${user.role}</span></td>
                        <td data-label="Status"><span class="badge ${statusClass}">${user.status}</span></td>
                        <td data-label="Actions">
                            <div class="action-btns" style="justify-content: flex-end;">
                                <button class="btn-icon btn-edit" onclick="openEditUserModal('${user.id}')" title="Edit Access">
                                    <i class="fas fa-user-edit"></i>
                                </button>
                            </div>
                        </td>
                    `;
                    usersTableBody.appendChild(tr);
                });
            }
        };

        // --- Search & Filter Listeners ---
        if (searchInput) searchInput.addEventListener('input', renderUsers);
        if (roleFilter) roleFilter.addEventListener('change', renderUsers);

        // --- Edit User Modal Logic ---
        window.openEditUserModal = (id) => {
            const user = adminUsers.find(u => u.id === id);
            if (!user) return;

            // Populate Modal Header
            document.getElementById('modal-user-avatar').src = user.avatar;
            document.getElementById('modal-user-name').innerText = user.name;
            document.getElementById('modal-user-email').innerText = user.email;

            // Populate Form Fields
            document.getElementById('edit-user-id').value = user.id;
            document.getElementById('edit-user-role').value = user.role;
            document.getElementById('edit-user-status').value = user.status;

            editUserModal.classList.add('show');
        };

        const closeUserModal = () => editUserModal.classList.remove('show');
        
        document.getElementById('close-user-modal').addEventListener('click', closeUserModal);
        document.getElementById('cancel-user-modal').addEventListener('click', closeUserModal);

        // Submit Form
        editUserForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-user-id').value;
            const index = adminUsers.findIndex(u => u.id === id);
            
            if (index !== -1) {
                // Update object
                adminUsers[index].role = document.getElementById('edit-user-role').value;
                adminUsers[index].status = document.getElementById('edit-user-status').value;

                renderUsers(); // Refresh UI
                closeUserModal();
                alert(`User ${adminUsers[index].name} successfully updated.`);
            }
        });

        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target === editUserModal) closeUserModal();
        });

        // Initial Render
        renderUsers();
    }
});