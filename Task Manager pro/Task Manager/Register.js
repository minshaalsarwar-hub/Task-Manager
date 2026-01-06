// register.js
document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirm-password');
    const userTypeSelect = document.getElementById('user-type');
    const strengthBar = document.getElementById('strength-bar');

    // Password strength checker
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        // Update strength bar
        let width = 0;
        let className = '';
        
        if (strength === 0) {
            width = 0;
            className = '';
        } else if (strength === 1) {
            width = 25;
            className = 'strength-weak';
        } else if (strength === 2) {
            width = 50;
            className = 'strength-medium';
        } else if (strength === 3) {
            width = 75;
            className = 'strength-medium';
        } else {
            width = 100;
            className = 'strength-strong';
        }
        
        strengthBar.style.width = width + '%';
        strengthBar.className = 'strength-bar ' + className;
    });

    // Form submission
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const confirmPassword = confirmInput.value.trim();
        const userType = userTypeSelect.value;

        // Reset errors
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });

        let hasError = false;

        // Validate name
        if (!name) {
            document.getElementById('name-error').textContent = 'Name is required';
            document.getElementById('name-error').style.display = 'block';
            hasError = true;
        }

        // Validate email
        if (!email) {
            document.getElementById('email-error').textContent = 'Email is required';
            document.getElementById('email-error').style.display = 'block';
            hasError = true;
        } else if (!isValidEmail(email)) {
            document.getElementById('email-error').textContent = 'Invalid email format';
            document.getElementById('email-error').style.display = 'block';
            hasError = true;
        }

        // Validate password
        if (!password) {
            document.getElementById('password-error').textContent = 'Password is required';
            document.getElementById('password-error').style.display = 'block';
            hasError = true;
        } else if (password.length < 6) {
            document.getElementById('password-error').textContent = 'Password must be at least 6 characters';
            document.getElementById('password-error').style.display = 'block';
            hasError = true;
        }

        // Validate confirm password
        if (password !== confirmPassword) {
            document.getElementById('confirm-error').textContent = 'Passwords do not match';
            document.getElementById('confirm-error').style.display = 'block';
            hasError = true;
        }

        // Validate user type
        if (!userType) {
            document.getElementById('type-error').textContent = 'Please select account type';
            document.getElementById('type-error').style.display = 'block';
            hasError = true;
        }

        if (hasError) return;

        // Check if email already exists
        const users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        if (users.find(user => user.email === email)) {
            document.getElementById('email-error').textContent = 'Email already registered';
            document.getElementById('email-error').style.display = 'block';
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: password,
            type: userType,
            createdAt: new Date().toISOString(),
            tasks: []
        };

        // Save user
        users.push(newUser);
        localStorage.setItem('taskManagerUsers', JSON.stringify(users));

        // Show success message
        showMessage('Registration successful! Redirecting to login...', 'success');
        
        // Redirect to login page
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });

    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'notification';
        messageDiv.textContent = message;
        messageDiv.style.position = 'fixed';
        messageDiv.style.top = '20px';
        messageDiv.style.right = '20px';
        messageDiv.style.padding = '15px 20px';
        messageDiv.style.borderRadius = '8px';
        messageDiv.style.color = 'white';
        messageDiv.style.fontWeight = '600';
        messageDiv.style.zIndex = '1001';
        messageDiv.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        
        if (type === 'success') {
            messageDiv.style.backgroundColor = '#2ed573';
        } else {
            messageDiv.style.backgroundColor = '#ff4757';
        }
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }
});