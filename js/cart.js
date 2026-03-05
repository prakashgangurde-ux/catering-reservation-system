// --- Protect Page (Check if User is Logged In) ---
firebase.auth().onAuthStateChanged((user)=>{
    if(!user){
        window.location.href="login.html";
    }
});

document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const cartLayout = document.getElementById('cart-layout');
    const emptyState = document.getElementById('empty-cart-state');
    const cartItemsList = document.getElementById('cart-items-list');
    
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryTax = document.getElementById('summary-tax');
    const summaryTotal = document.getElementById('summary-total');
    const placeOrderBtn = document.getElementById('place-order-btn');

    // Set minimum delivery date to tomorrow
    const deliveryDateInput = document.getElementById('delivery-date');
    if (deliveryDateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const minDate = tomorrow.toISOString().split('T')[0];
        deliveryDateInput.setAttribute('min', minDate);
        // Set default value to 3 days from today
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 3);
        deliveryDateInput.value = defaultDate.toISOString().split('T')[0];
    }

    // --- Utility: Format Currency ---
    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    // --- 9. LocalStorage Logic ---

    // Function to get cart from LocalStorage
    const getCart = () => {
        const cart = localStorage.getItem('cateringCart');
        return cart ? JSON.parse(cart) : [];
    };

    // Function to save cart to LocalStorage
    const saveCart = (cart) => {
        localStorage.setItem('cateringCart', JSON.stringify(cart));
    };

    // Function to calculate and update totals
    const calculateTotal = (cart) => {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.05; // 5% GST Placeholder
        const total = subtotal + tax;

        summarySubtotal.innerText = formatPrice(subtotal);
        summaryTax.innerText = formatPrice(tax);
        summaryTotal.innerText = formatPrice(total);
    };

    // Function to render cart items dynamically
    const renderCart = () => {
        const cart = getCart();

        // Check for Empty State
        if (cart.length === 0) {
            cartLayout.classList.add('hidden');
            emptyState.classList.remove('hidden');
            return;
        } else {
            cartLayout.classList.remove('hidden');
            emptyState.classList.add('hidden');
        }

        // Clear existing items
        cartItemsList.innerHTML = '';

        // Render each item
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            
            const cartItemHTML = `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    
                    <div class="cart-item-details">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <div class="cart-item-price">${formatPrice(item.price)} per package</div>
                        
                        <div class="qty-selector">
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                            <span class="qty-value">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                    </div>

                    <div class="cart-item-actions">
                        <div class="item-total">${formatPrice(itemTotal)}</div>
                        <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Remove Item">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
            `;
            cartItemsList.insertAdjacentHTML('beforeend', cartItemHTML);
        });

        // Update Order Summary
        calculateTotal(cart);
    };

    // --- Global Functions (Accessible from inline HTML onclick) ---

    // Update Quantity
    window.updateQuantity = (productId, change) => {
        let cart = getCart();
        const itemIndex = cart.findIndex(item => item.id === productId);

        if (itemIndex > -1) {
            let newQuantity = cart[itemIndex].quantity + change;
            
            // Prevent quantity from dropping below 1 (use remove button instead)
            if (newQuantity >= 1) {
                cart[itemIndex].quantity = newQuantity;
                saveCart(cart);
                renderCart(); // Re-render UI
            }
        }
    };

    // Remove Item
    window.removeFromCart = (productId) => {
        let cart = getCart();
        // Filter out the item to be removed
        cart = cart.filter(item => item.id !== productId);
        
        saveCart(cart);
        renderCart(); // Re-render UI
    };

    // --- Initialization ---
    renderCart();

    // Place Order Button - Save to Firebase
    placeOrderBtn.addEventListener('click', async () => {
        const cart = getCart();
        
        if (cart.length === 0) {
            alert('Your cart is empty. Please add items before placing an order.');
            return;
        }

        // Validate delivery date
        const deliveryDate = document.getElementById('delivery-date').value;
        if (!deliveryDate) {
            alert('Please select a preferred delivery date.');
            return;
        }

        // Validate that delivery date is in the future
        const selectedDate = new Date(deliveryDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
            alert('Please select a future date for delivery.');
            return;
        }

        const originalText = placeOrderBtn.innerText;
        placeOrderBtn.innerText = 'Processing...';
        placeOrderBtn.style.opacity = '0.8';
        placeOrderBtn.disabled = true;

        try {
            // Get current user and their profile data
            const user = firebase.auth().currentUser;
            if (!user) {
                alert('Please login to place an order.');
                placeOrderBtn.innerText = originalText;
                placeOrderBtn.style.opacity = '1';
                placeOrderBtn.disabled = false;
                return;
            }

            // Get user profile for delivery details
            const userDoc = await db.collection('users').doc(user.uid).get();
            const userData = userDoc.data() || {};

            // Get payment method
            const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;
            const specialNotes = document.getElementById('special-notes').value;

            // Calculate order summary
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const tax = subtotal * 0.05;
            const total = subtotal + tax;

            // Calculate estimated delivery (add 2-3 days)
            const estimatedDelivery = new Date(selectedDate);
            estimatedDelivery.setDate(estimatedDelivery.getDate() + 2);

            // Create order object
            const order = {
                userId: user.uid,
                items: cart,
                subtotal: subtotal,
                tax: tax,
                total: total,
                status: 'Pending',
                date: new Date().toISOString(),
                deliveryDate: deliveryDate,
                estimatedDelivery: estimatedDelivery.toISOString(),
                deliveryAddress: userData.address || 'Not specified',
                contactPhone: userData.phone || 'Not specified',
                userEmail: user.email,
                userName: userData.name || 'Guest',
                paymentMethod: paymentMethod,
                specialNotes: specialNotes,
                paymentStatus: paymentMethod === 'cod' ? 'Pending' : 'Processing',
                timeline: [
                    { status: 'Pending', date: new Date().toISOString(), description: 'Order placed' }
                ]
            };

            // Save order to Firebase
            const orderRef = await db.collection('orders').add(order);
            const orderId = orderRef.id;

            alert(`Order placed successfully! Order ID: ${orderId}\n\nPayment Method: ${paymentMethod.toUpperCase()}\n\nThank you for choosing CateringHub.`);
            
            // Clear cart after successful order
            localStorage.setItem('cateringCart', JSON.stringify([]));
            renderCart();
            
            // Redirect to orders page after 1.5 seconds
            setTimeout(() => {
                window.location.href = 'orders.html';
            }, 1500);
        } catch (error) {
            console.error('Error placing order:', error);
            alert('Error placing order. Please try again.');
            placeOrderBtn.innerText = originalText;
            placeOrderBtn.style.opacity = '1';
            placeOrderBtn.disabled = false;
        }
    });

});

// --- Logout Function ---
function logout(){
    firebase.auth().signOut().then(()=>{
        window.location.href="login.html";
    });
}