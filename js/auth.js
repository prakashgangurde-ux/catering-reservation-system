document.addEventListener('DOMContentLoaded', () => {
    
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    
    // Error display elements
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');

    // Utility function to validate email format using Regex
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(String(email).toLowerCase());
    };

    // Function to set error styling and message
    const setError = (element, errorElement, message) => {
        element.classList.add('error');
        element.classList.remove('success');
        errorElement.innerText = message;
    };

    // Function to set success styling and clear message
    const setSuccess = (element, errorElement) => {
        element.classList.remove('error');
        element.classList.add('success');
        errorElement.innerText = '';
    };

    // Real-time validation for Email
    emailInput.addEventListener('input', () => {
        const emailValue = emailInput.value.trim();
        if (emailValue === '') {
            setError(emailInput, emailError, 'Email is required');
        } else if (!isValidEmail(emailValue)) {
            setError(emailInput, emailError, 'Please enter a valid email format');
        } else {
            setSuccess(emailInput, emailError);
        }
    });

    // Real-time validation for Password
    passwordInput.addEventListener('input', () => {
        const passwordValue = passwordInput.value.trim();
        if (passwordValue === '') {
            setError(passwordInput, passwordError, 'Password is required');
        } else {
            setSuccess(passwordInput, passwordError);
        }
    });

    // Handle Form Submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent page reload
        
        let isValid = true;
        
        const emailValue = emailInput.value.trim();
        const passwordValue = passwordInput.value.trim();

        // 1. Validate Email on Submit
        if (emailValue === '') {
            setError(emailInput, emailError, 'Email is required');
            isValid = false;
        } else if (!isValidEmail(emailValue)) {
            setError(emailInput, emailError, 'Please enter a valid email address');
            isValid = false;
        }

        // 2. Validate Password on Submit
        if (passwordValue === '') {
            setError(passwordInput, passwordError, 'Password is required');
            isValid = false;
        }

        // 3. If everything is valid, proceed with Firebase
        if (isValid) {
            const btn = loginForm.querySelector('button[type="submit"]');
            const originalText = btn.innerText;
            btn.innerText = 'Logging in...';
            btn.disabled = true;
            
            firebase.auth().signInWithEmailAndPassword(emailValue, passwordValue)
                .then(async (userCredential) => {
                    const user = userCredential.user;
                    
                    // Check user role from Firestore
                    const doc = await db.collection("users").doc(user.uid).get();
                    const data = doc.data();
                    
                    if (data.role === "admin") {
                        window.location.href = "admin/dashboard.html";
                    } else {
                        window.location.href = "products.html";
                    }
                })
                .catch((error) => {
                    alert(error.message);
                    btn.innerText = originalText;
                    btn.disabled = false;
                });
        }
    });
});

// 00000000000000000000000000000000000000000000000000000000000000000

document.addEventListener('DOMContentLoaded', () => {
    
    // --- UTILITY FUNCTIONS ---
    
    // Validate email format using Regex
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(String(email).toLowerCase());
    };

    // Set error styling and message
    const setError = (element, errorElement, message) => {
        element.classList.add('error');
        element.classList.remove('success');
        errorElement.innerText = message;
    };

    // Set success styling and clear message
    const setSuccess = (element, errorElement) => {
        element.classList.remove('error');
        element.classList.add('success');
        errorElement.innerText = '';
    };


    // --- REGISTRATION FORM LOGIC ---
    const registerForm = document.getElementById('register-form');
    
    if (registerForm) {
        const nameInput = document.getElementById('fullname');
        const phoneInput = document.getElementById('phone');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirm-password');

        // Error elements
        const nameError = document.getElementById('fullname-error');
        const phoneError = document.getElementById('phone-error');
        const emailError = document.getElementById('email-error');
        const passwordError = document.getElementById('password-error');
        const confirmPasswordError = document.getElementById('confirm-password-error');

        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let isValid = true;

            // 1. Validate Full Name
            if (nameInput.value.trim() === '') {
                setError(nameInput, nameError, 'Full name is required');
                isValid = false;
            } else {
                setSuccess(nameInput, nameError);
            }

            // 2. Validate Phone (Basic empty check, can be expanded with regex)
            if (phoneInput.value.trim() === '') {
                setError(phoneInput, phoneError, 'Phone number is required');
                isValid = false;
            } else {
                setSuccess(phoneInput, phoneError);
            }

            // 3. Validate Email
            if (emailInput.value.trim() === '') {
                setError(emailInput, emailError, 'Email is required');
                isValid = false;
            } else if (!isValidEmail(emailInput.value.trim())) {
                setError(emailInput, emailError, 'Please enter a valid email');
                isValid = false;
            } else {
                setSuccess(emailInput, emailError);
            }

            // 4. Validate Password Length
            if (passwordInput.value.trim() === '') {
                setError(passwordInput, passwordError, 'Password is required');
                isValid = false;
            } else if (passwordInput.value.length < 6) {
                setError(passwordInput, passwordError, 'Password must be at least 6 characters');
                isValid = false;
            } else {
                setSuccess(passwordInput, passwordError);
            }

            // 5. Confirm Password Match
            if (confirmPasswordInput.value.trim() === '') {
                setError(confirmPasswordInput, confirmPasswordError, 'Please confirm your password');
                isValid = false;
            } else if (confirmPasswordInput.value !== passwordInput.value) {
                setError(confirmPasswordInput, confirmPasswordError, 'Passwords do not match');
                isValid = false;
            } else {
                setSuccess(confirmPasswordInput, confirmPasswordError);
            }

            // 6. Final Submission Check
            if (isValid) {
                const btn = registerForm.querySelector('button[type="submit"]');
                const originalText = btn.innerText;
                btn.innerText = 'Creating Account...';
                btn.disabled = true;
                
                // Firebase registration
                firebase.auth().createUserWithEmailAndPassword(emailInput.value.trim(), passwordInput.value.trim())
                    .then((userCredential) => {
                        const user = userCredential.user;
                        
                        // Save user info to Firestore
                        db.collection("users").doc(user.uid).set({
                            name: nameInput.value.trim(),
                            email: emailInput.value.trim(),
                            phone: phoneInput.value.trim(),
                            role: "user",
                            createdAt: new Date()
                        }).then(() => {
                            alert("Registration Successful!");
                            registerForm.reset();
                            window.location.href = "login.html";
                        }).catch((error) => {
                            alert("Error saving user info: " + error.message);
                            btn.innerText = originalText;
                            btn.disabled = false;
                        });
                    })
                    .catch((error) => {
                        alert("Registration Error: " + error.message);
                        btn.innerText = originalText;
                        btn.disabled = false;
                    });
            }
        });
    }

    // --- LOGIN FORM LOGIC (From previous step, preserved for a unified auth.js file) ---
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        // ... (Keep the previous login validation logic here) ...
    }
});