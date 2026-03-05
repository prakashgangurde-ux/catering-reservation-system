// --- Protect Page (Check if User is Logged In) ---
firebase.auth().onAuthStateChanged((user)=>{
    if(!user){
        window.location.href="login.html";
    }
});

// GLOBAL DATA
let ordersData = [];
let currentEditOrderId = null;

document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const ordersList = document.getElementById('orders-list');
    const emptyState = document.getElementById('empty-orders-state');
    
    // Modal Elements
    const modal = document.getElementById('order-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const closeModalFooterBtn = document.getElementById('close-modal-btn');
    const downloadInvoiceBtn = document.getElementById('download-invoice-btn');
    const modalBodyContent = document.getElementById('modal-body-content');

    // Edit Modal Elements
    const editModal = document.getElementById('edit-order-modal');
    const closeEditModalBtn = document.getElementById('close-edit-modal');
    const closeEditModalFooterBtn = document.getElementById('close-edit-modal-btn');
    const saveEditBtn = document.getElementById('save-edit-btn');
    const editModalContent = document.getElementById('edit-modal-content');

    // --- Utility: Format Currency ---
    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    // Helper function to get status CSS class
    const getStatusClass = (status) => {
        switch (status.toLowerCase()) {
            case 'pending': return 'status-pending';
            case 'confirmed': return 'status-confirmed';
            case 'preparing': return 'status-preparing';
            case 'delivered': return 'status-delivered';
            case 'cancelled': return 'status-cancelled';
            default: return 'status-pending';
        }
    };

    // Helper function to get payment method display name and icon
    const getPaymentMethodInfo = (method) => {
        const methods = {
            'cod': { name: 'Cash on Delivery', icon: 'fas fa-money-bill-wave', color: '#FF6B35' },
            'card': { name: 'Debit/Credit Card', icon: 'fas fa-credit-card', color: '#4ECDC4' },
            'upi': { name: 'UPI/Digital Wallet', icon: 'fas fa-mobile-alt', color: '#95E1D3' },
            'bank-transfer': { name: 'Bank Transfer', icon: 'fas fa-university', color: '#F38181' }
        };
        return methods[method] || { name: method, icon: 'fas fa-wallet', color: '#999' };
    };

    // --- Load Orders from Firebase ---
    const loadOrders = async () => {
        try {
            const user = firebase.auth().currentUser;
            if (!user) return;
            
            // Get all orders for the current user
            const snapshot = await db.collection('orders')
                .where('userId', '==', user.uid)
                .orderBy('date', 'desc')
                .get();
            
            ordersData = [];
            snapshot.forEach(doc => {
                const orderData = doc.data();
                const orderDate = new Date(orderData.date);
                const deliveryDate = orderData.deliveryDate ? new Date(orderData.deliveryDate) : null;
                
                ordersData.push({
                    id: doc.id,
                    date: orderDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
                    deliveryDate: deliveryDate ? deliveryDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not specified',
                    items: orderData.items.map(item => item.name),
                    total: orderData.total,
                    status: orderData.status,
                    address: orderData.deliveryAddress,
                    contact: orderData.contactPhone,
                    subtotal: orderData.subtotal,
                    tax: orderData.tax,
                    cartItems: orderData.items,
                    paymentMethod: orderData.paymentMethod || 'cod',
                    paymentStatus: orderData.paymentStatus || 'Pending',
                    specialNotes: orderData.specialNotes || '',
                    timeline: orderData.timeline || []
                });
            });
            
            renderOrders();
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    };

    // --- Render Orders ---
    const renderOrders = () => {
        if (ordersData.length === 0) {
            ordersList.classList.add('hidden');
            emptyState.classList.remove('hidden');
            return;
        }

        ordersList.classList.remove('hidden');
        emptyState.classList.add('hidden');
        ordersList.innerHTML = ''; // Clear container

        ordersData.forEach(order => {
            const statusClass = getStatusClass(order.status);
            const paymentInfo = getPaymentMethodInfo(order.paymentMethod);
            const itemsHTML = order.items.map(item => `<li>${item}</li>`).join('');

            const orderCard = document.createElement('div');
            orderCard.className = `order-card border-${order.status.toLowerCase()}`;
            
            orderCard.innerHTML = `
                <div class="order-header">
                    <div class="order-id-date">
                        <h3>Order #${order.id.substring(0, 8).toUpperCase()}</h3>
                        <p class="order-date">Placed on ${order.date}</p>
                        <p class="order-delivery" style="color: #666; font-size: 13px; margin-top: 4px;">
                            <i class="fas fa-calendar-alt" style="margin-right: 4px;"></i>
                            Delivery: ${order.deliveryDate}
                        </p>
                    </div>
                    <div class="order-status-payment">
                        <div class="status-badge ${statusClass}">
                            ${order.status}
                        </div>
                        <div class="payment-badge" style="margin-top: 8px; display: flex; align-items: center; font-size: 13px; color: #666; background: #f5f5f5; padding: 6px 12px; border-radius: 20px; width: fit-content;">
                            <i class="${paymentInfo.icon}" style="margin-right: 6px; color: ${paymentInfo.color};"></i>
                            ${paymentInfo.name}
                        </div>
                    </div>
                </div>
                
                <div class="order-body">
                    <div class="order-items">
                        <ul>
                            ${itemsHTML}
                        </ul>
                    </div>
                    <div class="order-total">
                        <p>Total Amount</p>
                        <h4>${formatPrice(order.total)}</h4>
                    </div>
                </div>

                <div class="order-footer" style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <button class="btn btn-outline" onclick="viewOrderDetails('${order.id}')">View Details</button>
                    ${order.status.toLowerCase() === 'pending' ? `<button class="btn btn-outline" onclick="editOrder('${order.id}')" style="border-color: #FFA500; color: #FFA500;">Edit Order</button>` : ''}
                    ${order.status.toLowerCase() === 'pending' ? `<button class="btn btn-outline" onclick="cancelOrder('${order.id}')" style="border-color: #FF6B6B; color: #FF6B6B;">Cancel</button>` : ''}
                    <button class="btn btn-outline" onclick="reorderItems('${order.id}')" style="border-color: #4CAF50; color: #4CAF50;">Reorder</button>
                </div>
            `;

            ordersList.appendChild(orderCard);
        });
    };

    // --- View Order Details Modal ---
    window.viewOrderDetails = (orderId) => {
        const order = ordersData.find(o => o.id === orderId);
        if (!order) return;

        const itemsHTML = order.items.map(item => `<li>${item}</li>`).join('');
        const statusClass = getStatusClass(order.status);
        const paymentInfo = getPaymentMethodInfo(order.paymentMethod);

        // Populate Modal Data
        modalBodyContent.innerHTML = `
            <div class="modal-body-section flex" style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                    <h4>Order ID: #${order.id.substring(0, 8).toUpperCase()}</h4>
                    <p><strong>Date:</strong> ${order.date}</p>
                    <p><strong>Delivery Date:</strong> ${order.deliveryDate}</p>
                </div>
                <div style="text-align: right;">
                    <span class="status-badge ${statusClass}" style="display: inline-block; margin-bottom: 8px;">${order.status}</span><br>
                    <span class="payment-badge" style="display: inline-block; font-size: 12px; color: #666; background: #f5f5f5; padding: 6px 12px; border-radius: 20px;">
                        <i class="${paymentInfo.icon}" style="margin-right: 4px; color: ${paymentInfo.color};"></i>
                        ${paymentInfo.name}
                    </span>
                </div>
            </div>
            
            <hr style="border: 0; height: 1px; background: #eee; margin: 15px 0;">
            
            <div class="modal-body-section">
                <h4 style="margin-bottom: 12px;">Items Ordered</h4>
                <ul style="padding-left: 20px;">
                    ${itemsHTML}
                </ul>
            </div>

            <div class="modal-body-section">
                <h4 style="margin-bottom: 12px;">Order Summary</h4>
                <p><strong>Subtotal:</strong> ${formatPrice(order.subtotal)}</p>
                <p><strong>Tax (5%):</strong> ${formatPrice(order.tax)}</p>
                <p style="border-top: 1px solid #eee; padding-top: 8px; margin-top: 8px;"><strong>Total:</strong> ${formatPrice(order.total)}</p>
            </div>
            
            <div class="modal-body-section">
                <h4 style="margin-bottom: 12px;">Delivery Details</h4>
                <p><i class="fas fa-map-marker-alt" style="color: var(--color-orange); margin-right: 5px;"></i> <strong>Address:</strong> ${order.address}</p>
                <p><i class="fas fa-phone" style="color: var(--color-orange); margin-right: 5px;"></i> <strong>Phone:</strong> ${order.contact}</p>
                ${order.specialNotes ? `<p><i class="fas fa-sticky-note" style="color: var(--color-orange); margin-right: 5px;"></i> <strong>Special Notes:</strong> ${order.specialNotes}</p>` : ''}
            </div>

            <div class="modal-body-section">
                <h4 style="margin-bottom: 12px;">Payment Information</h4>
                <p><i class="${paymentInfo.icon}" style="color: ${paymentInfo.color}; margin-right: 5px;"></i> <strong>Method:</strong> ${paymentInfo.name}</p>
                <p><strong>Payment Status:</strong> <span style="color: ${order.paymentStatus === 'Completed' ? '#4CAF50' : '#FFA500'}; font-weight: 600;">${order.paymentStatus}</span></p>
            </div>

            <div class="modal-body-section">
                <h4 style="margin-bottom: 12px;">Order Timeline</h4>
                <div style="border-left: 3px solid #FF6B35; padding-left: 15px;">
                    ${order.timeline.length > 0 ? order.timeline.map(event => `
                        <div style="margin-bottom: 12px;">
                            <p style="font-weight: 600; color: #333;">${event.status}</p>
                            <p style="font-size: 12px; color: #666; margin: 4px 0;">${new Date(event.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                            <p style="font-size: 13px; color: #777;">${event.description || ''}</p>
                        </div>
                    `).join('') : '<p style="color: #666;">Order just placed. Updates coming soon!</p>'}
                </div>
            </div>
        `;

        modal.classList.add('show');
    };

    // --- Download Invoice ---
    downloadInvoiceBtn.addEventListener('click', function() {
        const order = ordersData.find(o => o.id === currentViewOrderId);
        if (!order) return;

        let invoiceContent = `
CATERING HUB - INVOICE
========================================
Order ID: #${order.id.substring(0, 8).toUpperCase()}
Date: ${order.date}
Delivery Date: ${order.deliveryDate}

ITEMS ORDERED:
${order.cartItems.map(item => `${item.name} x${item.quantity}: ${formatPrice(item.price * item.quantity)}`).join('\n')}

SUMMARY:
Subtotal: ${formatPrice(order.subtotal)}
Tax (5%): ${formatPrice(order.tax)}
Total: ${formatPrice(order.total)}

DELIVERY DETAILS:
Address: ${order.address}
Contact: ${order.contact}

PAYMENT METHOD: ${getPaymentMethodInfo(order.paymentMethod).name}
STATUS: ${order.status}

Thank you for your order!
        `;

        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(invoiceContent));
        element.setAttribute('download', `invoice-${order.id.substring(0, 8)}.txt`);
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    });

    // --- Edit Order ---
    window.editOrder = (orderId) => {
        const order = ordersData.find(o => o.id === orderId);
        if (!order || order.status.toLowerCase() !== 'pending') {
            alert('Only pending orders can be edited.');
            return;
        }

        currentEditOrderId = orderId;
        
        const itemsTableHTML = order.cartItems.map(item => `
            <tr>
                <td>${item.name}</td>
                <td>
                    <input type="number" min="1" value="${item.quantity}" class="qty-edit" data-id="${item.id}" style="width: 60px; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
                </td>
                <td>${formatPrice(item.price)}</td>
                <td>${formatPrice(item.price * item.quantity)}</td>
                <td>
                    <button onclick="removeEditItem('${item.id}')" class="btn btn-outline" style="padding: 4px 8px; font-size: 12px; color: #FF6B6B; border-color: #FF6B6B;">Remove</button>
                </td>
            </tr>
        `).join('');

        editModalContent.innerHTML = `
            <div class="modal-body-section">
                <h4>Edit Order Items</h4>
                <p style="color: #666; font-size: 13px; margin-bottom: 12px;">You can modify quantities or remove items. Note: You'll need to add new items from the products page.</p>
                
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="border-bottom: 2px solid #ddd;">
                            <th style="text-align: left; padding: 8px;">Item</th>
                            <th style="text-align: center; padding: 8px;">Quantity</th>
                            <th style="text-align: right; padding: 8px;">Price</th>
                            <th style="text-align: right; padding: 8px;">Total</th>
                            <th style="text-align: center; padding: 8px;">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsTableHTML}
                    </tbody>
                </table>
            </div>

            <div class="modal-body-section">
                <h4>Delivery Information</h4>
                <p><strong>Current Address:</strong> ${order.address}</p>
                <p><strong>Current Phone:</strong> ${order.contact}</p>
                <p style="color: #666; font-size: 13px; margin-top: 10px;">To change delivery details, please edit your profile.</p>
            </div>

            <div class="modal-body-section">
                <h4>Special Instructions</h4>
                <textarea id="edit-special-notes" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; min-height: 80px;" placeholder="Any special requests...">${order.specialNotes}</textarea>
            </div>
        `;

        editModal.classList.add('show');
    };

    // Store current viewing order ID
    let currentViewOrderId = null;
    const originalViewOrderDetails = window.viewOrderDetails;
    window.viewOrderDetails = function(orderId) {
        currentViewOrderId = orderId;
        originalViewOrderDetails(orderId);
    };

    // --- Remove Edit Item ---
    window.removeEditItem = (itemId) => {
        const editQtyInputs = document.querySelectorAll('.qty-edit');
        const itemToRemove = Array.from(editQtyInputs).find(input => input.getAttribute('data-id') === itemId);
        if (itemToRemove) {
            itemToRemove.closest('tr').remove();
        }
    };

    // --- Save Edit Changes ---
    saveEditBtn.addEventListener('click', async () => {
        const editQtyInputs = document.querySelectorAll('.qty-edit');
        const editedItems = [];
        let newTotal = 0;

        editQtyInputs.forEach(input => {
            const itemId = input.getAttribute('data-id');
            const quantity = parseInt(input.value);
            const originalItem = ordersData.find(o => o.id === currentEditOrderId)?.cartItems.find(i => i.id === itemId);
            
            if (originalItem && quantity > 0) {
                editedItems.push({
                    ...originalItem,
                    quantity: quantity
                });
                newTotal += originalItem.price * quantity;
            }
        });

        if (editedItems.length === 0) {
            alert('Please keep at least one item in the order.');
            return;
        }

        const specialNotes = document.getElementById('edit-special-notes').value;
        const newTax = newTotal * 0.05;
        const newGrandTotal = newTotal + newTax;

        try {
            await db.collection('orders').doc(currentEditOrderId).update({
                items: editedItems,
                subtotal: newTotal,
                tax: newTax,
                total: newGrandTotal,
                specialNotes: specialNotes
            });

            alert('Order updated successfully!');
            editModal.classList.remove('show');
            loadOrders();
        } catch (error) {
            console.error('Error updating order:', error);
            alert('Error updating order. Please try again.');
        }
    });

    // --- Cancel Order ---
    window.cancelOrder = (orderId) => {
        if (confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
            const order = ordersData.find(o => o.id === orderId);
            if (order && order.status.toLowerCase() === 'pending') {
                db.collection('orders').doc(orderId).update({
                    status: 'Cancelled'
                }).then(() => {
                    alert('Order cancelled successfully.');
                    loadOrders();
                }).catch(error => {
                    console.error('Error cancelling order:', error);
                    alert('Error cancelling order.');
                });
            }
        }
    };

    // --- Reorder ---
    window.reorderItems = (orderId) => {
        const order = ordersData.find(o => o.id === orderId);
        if (!order) return;

        // Add items back to cart
        let cart = JSON.parse(localStorage.getItem('cateringCart')) || [];
        
        order.cartItems.forEach(item => {
            const existingItem = cart.find(c => c.id === item.id);
            if (existingItem) {
                existingItem.quantity += item.quantity;
            } else {
                cart.push({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.image
                });
            }
        });

        localStorage.setItem('cateringCart', JSON.stringify(cart));
        alert('Items added to cart! Redirecting to cart page...');
        setTimeout(() => {
            window.location.href = 'cart.html';
        }, 1000);
    };

    // --- Modal Close Functions ---
    const closeModal = () => {
        modal.classList.remove('show');
    };

    const closeEditModal = () => {
        editModal.classList.remove('show');
    };

    closeModalBtn.addEventListener('click', closeModal);
    closeModalFooterBtn.addEventListener('click', closeModal);
    closeEditModalBtn.addEventListener('click', closeEditModal);
    closeEditModalFooterBtn.addEventListener('click', closeEditModal);

    // Close modal if clicked outside the content box
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
        if (e.target === editModal) {
            closeEditModal();
        }
    });

    // --- Initialize Page after auth ---
    firebase.auth().onAuthStateChanged((user) => {
        if(user){
            loadOrders();
        }
    });
});

// --- Logout Function ---
function logout(){
    firebase.auth().signOut().then(()=>{
        window.location.href="login.html";
    });
}
