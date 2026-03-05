document.addEventListener('DOMContentLoaded', () => {

    // --- Placeholder User Data ---
    let userData = {
        name: "Rahul Sharma",
        email: "rahul@email.com",
        phone: "+91 98765 43210",
        address: "A-204, Sunshine Apartments, Andheri West, Mumbai, Maharashtra, India - 400053",
        avatar: "https://randomuser.me/api/portraits/men/32.jpg"
    };

    // --- Load Logged-In User from Firebase ---
    firebase.auth().onAuthStateChanged(async (user) => {
        if (!user) {
            window.location.href = "login.html";
            return;
        }

        const userDoc = await db.collection("users").doc(user.uid).get();

        if(userDoc.exists){
            const data = userDoc.data();

            userData = {
                name: data.name,
                email: data.email,
                phone: data.phone || "",
                address: data.address || "",
                avatar: data.avatar || "https://randomuser.me/api/portraits/men/32.jpg"
            };

            populateData();
        }
    });

    // --- DOM Elements ---
    
    // Display Elements (Left Column)
    const displayName = document.getElementById('display-name');
    const displayEmail = document.getElementById('display-email');
    const displayAvatar = document.getElementById('display-avatar');

    // Form Elements (Right Column)
    const profileForm = document.getElementById('profile-form');
    const inputName = document.getElementById('fullName');
    const inputEmail = document.getElementById('email');
    const inputPhone = document.getElementById('phone');
    const inputAddress = document.getElementById('address');
    
    // Action Elements
    const editBtn = document.getElementById('edit-profile-btn');
    const saveActions = document.getElementById('save-actions');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    const formControls = profileForm.querySelectorAll('.form-control');

    // Password Form Elements
    const passwordForm = document.getElementById('password-form');
    const currentPwd = document.getElementById('current-password');
    const newPwd = document.getElementById('new-password');
    const confirmPwd = document.getElementById('confirm-password');

    // --- Utility Functions ---
    
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(String(email).toLowerCase());
    };

    const setError = (element, id, message) => {
        element.classList.add('error');
        document.getElementById(id).innerText = message;
    };

    const clearError = (element, id) => {
        element.classList.remove('error');
        document.getElementById(id).innerText = '';
    };

    // --- Populate Form Data ---
    const populateData = () => {
        // Left Column
        displayName.innerText = userData.name;
        displayEmail.innerText = userData.email;
        displayAvatar.src = userData.avatar;

        // Right Column Form
        inputName.value = userData.name;
        inputEmail.value = userData.email;
        inputPhone.value = userData.phone;
        inputAddress.value = userData.address;
    };

    // --- Toggle Edit Mode ---
    const toggleEditMode = (isEditing) => {
        formControls.forEach(input => {
            if (isEditing) {
                input.removeAttribute('readonly');
            } else {
                input.setAttribute('readonly', true);
            }
        });

        if (isEditing) {
            saveActions.classList.remove('hidden');
            editBtn.classList.add('hidden');
            inputName.focus(); // Set focus to first field
        } else {
            saveActions.classList.add('hidden');
            editBtn.classList.remove('hidden');
            
            // Clear any lingering errors
            clearError(inputName, 'name-error');
            clearError(inputEmail, 'email-error');
            clearError(inputPhone, 'phone-error');
        }
    };

    // Event: Click Edit Button
    editBtn.addEventListener('click', () => {
        toggleEditMode(true);
    });

    // Event: Click Cancel Button
    cancelBtn.addEventListener('click', () => {
        populateData(); // Reset to original data
        toggleEditMode(false);
    });

    // --- Handle Profile Update ---
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        // Validation
        if (inputName.value.trim() === '') {
            setError(inputName, 'name-error', 'Name is required');
            isValid = false;
        } else {
            clearError(inputName, 'name-error');
        }

        if (inputEmail.value.trim() === '') {
            setError(inputEmail, 'email-error', 'Email is required');
            isValid = false;
        } else if (!isValidEmail(inputEmail.value.trim())) {
            setError(inputEmail, 'email-error', 'Enter a valid email');
            isValid = false;
        } else {
            clearError(inputEmail, 'email-error');
        }

        if (inputPhone.value.trim() === '') {
            setError(inputPhone, 'phone-error', 'Phone number is required');
            isValid = false;
        } else {
            clearError(inputPhone, 'phone-error');
        }

        // If valid, save data to Firebase
        if (isValid) {
            const submitBtn = profileForm.querySelector('button[type="submit"]');
            submitBtn.innerText = 'Saving...';

            const user = firebase.auth().currentUser;

            db.collection("users").doc(user.uid).update({
                name: inputName.value,
                email: inputEmail.value,
                phone: inputPhone.value,
                address: inputAddress.value
            }).then(()=>{
                // Update local object
                userData.name = inputName.value.trim();
                userData.email = inputEmail.value.trim();
                userData.phone = inputPhone.value.trim();
                userData.address = inputAddress.value.trim();

                // Refresh UI and exit edit mode
                populateData();
                toggleEditMode(false);
                submitBtn.innerText = 'Save Changes';
                
                alert("Profile updated successfully!");
            }).catch(error => {
                alert("Error updating profile: " + error.message);
                submitBtn.innerText = 'Save Changes';
            });
        }
    });

    // --- Handle Password Update ---
    passwordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        // Validate Current Password
        if (currentPwd.value.trim() === '') {
            setError(currentPwd, 'current-pwd-error', 'Current password required');
            isValid = false;
        } else {
            clearError(currentPwd, 'current-pwd-error');
        }

        // Validate New Password
        if (newPwd.value.trim() === '') {
            setError(newPwd, 'new-pwd-error', 'New password required');
            isValid = false;
        } else if (newPwd.value.length < 6) {
            setError(newPwd, 'new-pwd-error', 'Must be at least 6 characters');
            isValid = false;
        } else {
            clearError(newPwd, 'new-pwd-error');
        }

        // Validate Confirm Password
        if (confirmPwd.value.trim() === '') {
            setError(confirmPwd, 'confirm-pwd-error', 'Please confirm password');
            isValid = false;
        } else if (confirmPwd.value !== newPwd.value) {
            setError(confirmPwd, 'confirm-pwd-error', 'Passwords do not match');
            isValid = false;
        } else {
            clearError(confirmPwd, 'confirm-pwd-error');
        }

        // If valid, submit
        if (isValid) {
            const submitBtn = passwordForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Updating...';
            
            setTimeout(() => {
                alert('Password updated successfully!');
                passwordForm.reset(); // Clear fields
                submitBtn.innerText = originalText;
            }, 1000);
        }
    });

    // Initialize Page Data
    populateData();
});

// --- Logout Function ---
function logout(){
    firebase.auth().signOut().then(()=>{
        window.location.href="login.html";
    });
}