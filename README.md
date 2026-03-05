# 🍽️ CateringHub - Catering Reservation System

A modern, full-featured catering reservation and management system built with Firebase, JavaScript, and HTML/CSS. This web application allows users to browse catering packages, place orders with flexible payment options, and track their reservations in real-time. Includes a comprehensive admin dashboard for managing products, orders, and users.

---

## ✨ Features

### 👥 **User Features**
- **Authentication** - Secure login/registration with Firebase Auth
- **Browse Catering Packages** - Explore menu with search, filters, and sorting
- **Shopping Cart** - Add/remove items, adjust quantities
- **Flexible Checkout** - Multiple payment methods (COD, Cards, UPI, Bank Transfer)
- **Delivery Scheduling** - Select preferred delivery date
- **Special Instructions** - Add dietary preferences and custom requests
- **Order Management** - View complete order history with timestamps
- **Order Editing** - Modify quantities/notes for pending orders
- **Order Cancellation** - Cancel pending orders before preparation
- **Reorder Feature** - Quick reorder from past orders
- **Invoice Download** - Generate and download order invoices
- **Order Tracking** - Real-time status updates with timeline
- **User Profile** - Manage personal information and addresses
- **Responsive Design** - Works seamlessly on desktop and mobile

### 🛠️ **Admin Features**
- **Admin Dashboard** - Overview of orders, users, and products statistics
- **Product Management** - Add, edit, delete catering packages
- **Image Upload** - Upload and manage product images with Firebase Storage
- **Order Management** - View all orders, update status, track timeline
- **User Management** - View registered users and their details
- **Order Status Updates** - Update order status (Pending → Confirmed → Preparing → Delivered)
- **Analytics** - View order statistics and trends

---

## 🛠️ **Tech Stack**

### **Frontend**
- HTML5
- CSS3 (Custom styling)
- JavaScript (Vanilla JS - No frameworks)
- Font Awesome Icons (6.4.0)
- Google Fonts (Poppins, Roboto)

### **Backend/Database**
- Firebase Authentication (Email/Password)
- Firebase Firestore (Real-time Database)
- Firebase Storage (Image uploads)

### **Tools**
- Git/GitHub
- VS Code (recommended)
- Firebase CLI (for deployment)

---

## 📁 **Project Structure**

```
catering-reservation-system/
│
├── dsd/                          # Main application folder
│   ├── index.html               # Home page
│   ├── login.html               # User login page
│   ├── register.html            # User registration page
│   ├── products.html            # Browse catering packages
│   ├── cart.html                # Shopping cart
│   ├── orders.html              # Order history & tracking
│   ├── profile.html             # User profile management
│   │
│   ├── admin/                   # Admin dashboard
│   │   ├── dashboard.html       # Admin overview
│   │   ├── add-product.html     # Add new products
│   │   ├── manage-products.html # Edit/delete products
│   │   ├── view-orders.html     # Manage all orders
│   │   └── users.html           # Manage users
│   │
│   ├── css/                     # Stylesheets
│   │   ├── style.css            # Main styles
│   │   └── admin.css            # Admin dashboard styles
│   │
│   └── js/                      # JavaScript files
│       ├── firebase.js          # Firebase configuration
│       ├── auth.js              # Authentication logic
│       ├── main.js              # Home page logic
│       ├── products.js          # Product browsing logic
│       ├── cart.js              # Shopping cart logic
│       ├── orders.js            # Order history & management
│       ├── profile.js           # User profile logic
│       └── admin.js             # Admin dashboard logic
│
└── README.md                    # This file
```

---

## 🚀 **Getting Started**

### **Prerequisites**
- Web browser (Chrome, Firefox, Safari, Edge)
- Firebase account (free tier available)
- Code editor (VS Code recommended)

### **Installation Steps**

#### 1. **Clone the Repository**
```bash
git clone https://github.com/yourusername/catering-reservation-system.git
cd catering-reservation-system
```

#### 2. **Set Up Firebase Project**
- Go to [Firebase Console](https://console.firebase.google.com/)
- Create a new project named "catering-reservation-system"
- Enable the following services:
  - ✅ Authentication (Email/Password)
  - ✅ Firestore Database
  - ✅ Storage

#### 3. **Configure Firebase**
- Copy your Firebase config from Console → Project Settings
- Update `dsd/js/firebase.js` with your credentials:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

#### 4. **Create Firestore Database Structure**
Create the following collections in Firestore:

**Collection: `users`**
```
userId (doc ID)
├── name (string)
├── email (string)
├── phone (string)
├── address (string)
├── role (string: "user" or "admin")
├── createdAt (timestamp)
```

**Collection: `products`**
```
productId (doc ID)
├── name (string)
├── description (string)
├── price (number)
├── image (string - URL)
├── category (string)
├── createdAt (timestamp)
```

**Collection: `orders`**
```
orderId (doc ID)
├── userId (string)
├── items (array)
├── subtotal (number)
├── tax (number)
├── total (number)
├── status (string: "Pending", "Confirmed", "Preparing", "Delivered", "Cancelled")
├── date (timestamp)
├── deliveryDate (string)
├── deliveryAddress (string)
├── contactPhone (string)
├── paymentMethod (string: "cod", "card", "upi", "bank-transfer")
├── paymentStatus (string: "Pending", "Completed")
├── specialNotes (string)
├── timeline (array of status updates)
```

#### 5. **Create Required Firestore Index** (Important!)
For the orders page to work:
1. Go to Firebase Console → Firestore → Indexes
2. Create composite index with:
   - Collection: `orders`
   - Field 1: `userId` (Ascending)
   - Field 2: `date` (Descending)

#### 6. **Open in Browser**
- Navigate to `dsd/index.html` in your browser
- Or use Live Server extension in VS Code

---

## 👤 **User Workflow**

### **Registration**
1. Click "Register" on login page
2. Enter email, password, name, phone, address
3. Account created in Firebase

### **Browsing Products**
1. Navigate to "Packages" page
2. Search by name/description
3. Filter by category
4. Sort by price (low to high / high to low)
5. Click "Add to Cart"

### **Checkout**
1. Go to "My Cart"
2. Adjust quantities or remove items
3. Select **Delivery Date** (minimum tomorrow)
4. Choose **Payment Method**:
   - Cash on Delivery (COD)
   - Debit/Credit Card
   - UPI/Digital Wallet
   - Bank Transfer
5. Add special instructions (optional)
6. Click "Place Order"

### **Order Management**
1. Go to "My Orders"
2. View all past orders with status
3. For **Pending Orders**:
   - Edit quantities and special notes
   - Cancel order
4. Download invoice as text file
5. Reorder items back to cart

---

## 👨‍💼 **Admin Workflow**

### **Access Admin Panel**
1. Create admin account (set role as "admin" in Firestore)
2. Navigate to `/admin/dashboard.html`
3. Must be logged in and have admin role

### **Manage Products**
- **Add Product**: Upload image, set name, price, category, description
- **Edit Product**: Modify product details
- **Delete Product**: Remove from catalog

### **Manage Orders**
- View all user orders
- Update order status (timeline tracking)
- Filter by status
- View order details and items

### **Manage Users**
- View registered users
- See user contact information
- Track user orders

---

## 💳 **Payment Methods**

The system supports 4 payment methods:

| Method | Icon | Status | Use Case |
|--------|------|--------|----------|
| **Cash on Delivery (COD)** | 💵 | Pending Payment | Pay on delivery |
| **Debit/Credit Card** | 💳 | Processing | Online card payment |
| **UPI/Digital Wallet** | 📱 | Processing | Quick digital payment |
| **Bank Transfer** | 🏦 | Processing | Direct bank transfer |

---

## 📊 **Order Status Timeline**

Orders progress through these statuses:

```
Pending → Confirmed → Preparing → Delivered
                    ↓
                 Cancelled (if customer requests)
```

Each status change is logged in the order timeline for tracking.

---

## 🔐 **Security Features**

- ✅ Firebase Authentication (Secure password)
- ✅ Firestore Security Rules (User can only see own orders)
- ✅ Role-based access control (Admin vs User)
- ✅ Protected pages (Redirect if not logged in)

### **Recommended Security Rules**

**Auth Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    // Users can only see their own orders
    match /orders/{orderId} {
      allow read: if request.auth.uid == resource.data.userId;
      allow write: if request.auth.uid == resource.data.userId;
    }
    // Products readable by all authenticated users
    match /products/{productId} {
      allow read: if request.auth != null;
      allow write: if false; // Only admin via app logic
    }
  }
}
```

---

## 🐛 **Common Issues & Solutions**

### **Issue: Firebase Storage not a function**
**Solution:** Add firebase-storage script:
```html
<script src="https://www.gstatic.com/firebasejs/8.10.0/firebase-storage.js"></script>
```

### **Issue: Orders not loading**
**Solution:** 
- Check Firebase authentication is working
- Verify Firestore composite index is created
- Check browser console for errors

### **Issue: Images not uploading**
**Solution:**
- Verify Firebase Storage is enabled
- Check storage bucket name in firebase.js
- Ensure storage.js script is loaded

### **Issue: Payment method not showing**
**Solution:**
- Clear browser cache (Ctrl+Shift+Delete)
- Update to latest version from Git
- Check browser console for JS errors

---

## 🎨 **Customization Guide**

### **Change Color Scheme**
Edit `dsd/css/style.css` - Update CSS variables:
```css
:root {
    --color-red: #D32F2F;
    --color-orange: #F57C00;
    --color-gold: #FFB300;
    /* ... other colors ... */
}
```

### **Add New Product Category**
1. Go to admin panel
2. Add product with new category name
3. Category auto-appears in filter dropdown

### **Modify Delivery Date Range**
Edit `dsd/js/cart.js`:
```javascript
// Change default delivery days from 3
defaultDate.setDate(defaultDate.getDate() + 3); // Change 3 to desired days
```

---

## 📱 **Responsive Design**

The system is fully responsive:
- ✅ Desktop (1200px+)
- ✅ Tablet (768px - 1199px)
- ✅ Mobile (320px - 767px)

---

## 🚢 **Deployment**

### **Deploy to Firebase Hosting**

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase in project:
```bash
firebase init hosting
```

4. Deploy:
```bash
firebase deploy
```

---

## 📝 **License**

This project is open source and available under the MIT License.

---

## 👨‍💻 **Contributors**

- **Lead Developer**: Your Name
- **Project Type**: Full Stack Web Application
- **Status**: Active Development

---

## 📞 **Support & Contact**

For issues, questions, or suggestions:
- 📧 Email: your-email@example.com
- 🐙 GitHub Issues: [Create an issue](https://github.com/yourusername/catering-reservation-system/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/catering-reservation-system/discussions)

---

## 🎯 **Future Enhancements**

- [ ] Email notifications for orders
- [ ] SMS alerts for order updates
- [ ] Payment gateway integration (Razorpay, Stripe)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Rating & review system
- [ ] Loyalty points program
- [ ] Bulk order discounts
- [ ] Recurring order scheduling

---

## 📚 **Resources**

- [Firebase Documentation](https://firebase.google.com/docs)
- [JavaScript MDN Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/)
- [HTML5 Guide](https://developer.mozilla.org/en-US/docs/Web/HTML)
- [CSS3 Tutorial](https://www.w3schools.com/css/)
- [Firebase Best Practices](https://firebase.google.com/docs/guides)

---

## ⭐ **Star this repository if you find it useful!**

---

**Last Updated**: March 5, 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅
