// login.js
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');

    // Initialize default users if not exists
    initDefaultUsers();

    function initDefaultUsers() {
        let users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        
        // Add default admin if not exists
        if (!users.find(user => user.email === 'admin@taskmanager.com')) {
            users.push({
                id: Date.now().toString(),
                name: 'Admin User',
                email: 'admin@taskmanager.com',
                password: 'admin123',
                type: 'admin',
                createdAt: new Date().toISOString(),
                tasks: []
            });
            localStorage.setItem('taskManagerUsers', JSON.stringify(users));
        }
        
        // Add default user if not exists
        if (!users.find(user => user.email === 'user@taskmanager.com')) {
            users.push({
                id: (Date.now() + 1).toString(),
                name: 'Regular User',
                email: 'user@taskmanager.com',
                password: 'user123',
                type: 'user',
                createdAt: new Date().toISOString(),
                tasks: []
            });
            localStorage.setItem('taskManagerUsers', JSON.stringify(users));
        }
    }

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const userType = document.querySelector('input[name="userType"]:checked').value;

        // Reset errors
        emailError.style.display = 'none';
        passwordError.style.display = 'none';

        // Validate email
        if (!email) {
            emailError.textContent = 'Email is required';
            emailError.style.display = 'block';
            return;
        }

        // Validate password
        if (!password) {
            passwordError.textContent = 'Password is required';
            passwordError.style.display = 'block';
            return;
        }

        // Find user
        const users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        const user = users.find(u => 
            u.email === email && 
            u.password === password && 
            u.type === userType
        );

        if (user) {
            // Save current user session
            sessionStorage.setItem('currentUser', JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email,
                type: user.type
            }));

            // Show success message
            showMessage('Login successful! Redirecting...', 'success');
            
            // Redirect based on user type
            setTimeout(() => {
                if (user.type === 'admin') {
                    window.location.href = 'admin-dashboard.html';
                } else {
                    window.location.href = 'user-dashboard.html';
                }
            }, 1000);
        } else {
            passwordError.textContent = 'Invalid email, password, or user type';
            passwordError.style.display = 'block';
        }
    });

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
        messageDiv.style.transition = 'all 0.3s';
        
        if (type === 'success') {
            messageDiv.style.backgroundColor = '#2ed573';
        } else if (type === 'error') {
            messageDiv.style.backgroundColor = '#ff4757';
        } else {
            messageDiv.style.backgroundColor = '#6a11cb';
        }
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }
});