// admin-dashboard.js
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is admin
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    
    if (!currentUser || currentUser.type !== 'admin') {
        window.location.href = 'login.html';
        return;
    }

    // Update user info in header
    document.getElementById('user-name').textContent = currentUser.name;
    document.getElementById('user-avatar').textContent = currentUser.name.charAt(0).toUpperCase();

    // DOM Elements
    const logoutBtn = document.getElementById('logout-btn');
    const userList = document.getElementById('user-list');
    const allTasks = document.getElementById('all-tasks');
    const userSearch = document.getElementById('user-search');
    const deleteModal = document.getElementById('delete-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete');
    const cancelDeleteBtn = document.getElementById('cancel-delete');
    const deleteMessage = document.getElementById('delete-message');

    // Statistics elements
    const totalUsersEl = document.getElementById('total-users');
    const totalTasksEl = document.getElementById('total-tasks');
    const completedTasksEl = document.getElementById('completed-tasks');
    const pendingTasksEl = document.getElementById('pending-tasks');

    let users = [];
    let allTasksData = [];
    let userToDelete = null;

    // Initialize
    loadData();
    setupEventListeners();

    // Load all data
    function loadData() {
        users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        allTasksData = getAllTasks();
        updateStatistics();
        renderUsers();
        renderAllTasks();
    }

    // Get all tasks from all users
    function getAllTasks() {
        const tasks = [];
        users.forEach(user => {
            if (user.tasks && Array.isArray(user.tasks)) {
                user.tasks.forEach(task => {
                    tasks.push({
                        ...task,
                        ownerName: user.name,
                        ownerEmail: user.email,
                        ownerType: user.type
                    });
                });
            }
        });
        return tasks;
    }

    // Update statistics
    function updateStatistics() {
        // User statistics
        const totalUsers = users.length;
        const adminUsers = users.filter(u => u.type === 'admin').length;
        const regularUsers = users.filter(u => u.type === 'user').length;

        // Task statistics
        const totalTasksCount = allTasksData.length;
        const completedTasksCount = allTasksData.filter(t => t.completed).length;
        const pendingTasksCount = totalTasksCount - completedTasksCount;

        // Update UI
        totalUsersEl.textContent = totalUsers;
        totalTasksEl.textContent = totalTasksCount;
        completedTasksEl.textContent = completedTasksCount;
        pendingTasksEl.textContent = pendingTasksCount;
    }

    // Render users list
    function renderUsers() {
        userList.innerHTML = '';
        
        if (users.length === 0) {
            userList.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-users"></i>
                    <p>No users found</p>
                </div>
            `;
            return;
        }

        users.forEach(user => {
            const userItem = document.createElement('li');
            userItem.className = 'user-item';
            userItem.dataset.id = user.id;
            
            const firstLetter = user.name.charAt(0).toUpperCase();
            const userTypeClass = user.type === 'admin' ? 'type-admin' : 'type-user';
            const userTypeText = user.type === 'admin' ? 'Admin' : 'User';
            
            userItem.innerHTML = `
                <div class="user-details">
                    <div class="user-avatar-small">${firstLetter}</div>
                    <div class="user-info-text">
                        <div class="user-name">${user.name}</div>
                        <div class="user-email">${user.email}</div>
                    </div>
                </div>
                <div class="user-actions">
                    <span class="user-type ${userTypeClass}">${userTypeText}</span>
                    <button class="btn-admin btn-make-admin make-admin-btn" data-id="${user.id}">
                        ${user.type === 'admin' ? 'Demote' : 'Make Admin'}
                    </button>
                    ${user.id !== currentUser.id ? 
                        `<button class="btn-admin btn-delete-user delete-user-btn" data-id="${user.id}">
                            <i class="fas fa-trash"></i>
                        </button>` : ''
                    }
                </div>
            `;
            
            userList.appendChild(userItem);
        });

        // Add event listeners to buttons
        document.querySelectorAll('.delete-user-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const userId = this.dataset.id;
                showDeleteModal(userId);
            });
        });

        document.querySelectorAll('.make-admin-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const userId = this.dataset.id;
                toggleAdminStatus(userId);
            });
        });
    }

    // Render all tasks
    function renderAllTasks() {
        allTasks.innerHTML = '';
        
        if (allTasksData.length === 0) {
            allTasks.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-clipboard-list"></i>
                    <p>No tasks found</p>
                </div>
            `;
            return;
        }

        // Sort by creation date (newest first)
        const sortedTasks = [...allTasksData].sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        sortedTasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `task-item-admin ${task.completed ? 'completed' : ''}`;
            
            const date = new Date(task.createdAt);
            const formattedDate = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            
            taskItem.innerHTML = `
                <div class="task-owner">
                    <strong>${task.ownerName}</strong> (${task.ownerEmail})
                </div>
                <div class="task-title-admin">${task.title}</div>
                <div class="task-description-admin">${task.description || 'No description'}</div>
                <div class="task-info">
                    <span>Added: ${formattedDate}</span>
                    <span>Status: ${task.completed ? 'Completed' : 'Pending'}</span>
                </div>
            `;
            
            allTasks.appendChild(taskItem);
        });
    }

    // Show delete confirmation modal
    function showDeleteModal(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) return;
        
        userToDelete = userId;
        deleteMessage.textContent = `Are you sure you want to delete user "${user.name}" (${user.email})? This action cannot be undone.`;
        deleteModal.classList.add('active');
    }

    // Toggle admin status
    function toggleAdminStatus(userId) {
        const users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex !== -1) {
            const newType = users[userIndex].type === 'admin' ? 'user' : 'admin';
            users[userIndex].type = newType;
            
            localStorage.setItem('taskManagerUsers', JSON.stringify(users));
            
            // Update current session if it's the same user
            const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
            if (currentUser && currentUser.id === userId) {
                currentUser.type = newType;
                sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                if (newType === 'user') {
                    alert('You have been demoted to user. Redirecting to user dashboard...');
                    setTimeout(() => {
                        window.location.href = 'user-dashboard.html';
                    }, 1000);
                    return;
                }
            }
            
            loadData();
            showMessage(`User role updated to ${newType}`, 'success');
        }
    }

    // Delete user
    function deleteUser(userId) {
        let users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        users = users.filter(u => u.id !== userId);
        
        localStorage.setItem('taskManagerUsers', JSON.stringify(users));
        
        // Clear session if user deleted themselves
        const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
        if (currentUser && currentUser.id === userId) {
            logout();
            return;
        }
        
        loadData();
        showMessage('User deleted successfully', 'success');
    }

    // Setup event listeners
    function setupEventListeners() {
        // Logout
        logoutBtn.addEventListener('click', function() {
            logout();
        });

        // Delete modal buttons
        confirmDeleteBtn.addEventListener('click', function() {
            if (userToDelete) {
                deleteUser(userToDelete);
                deleteModal.classList.remove('active');
                userToDelete = null;
            }
        });

        cancelDeleteBtn.addEventListener('click', function() {
            deleteModal.classList.remove('active');
            userToDelete = null;
        });

        // Close modal on overlay click
        deleteModal.addEventListener('click', function(e) {
            if (e.target === deleteModal) {
                deleteModal.classList.remove('active');
                userToDelete = null;
            }
        });

        // User search
        userSearch.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const userItems = document.querySelectorAll('.user-item');
            
            userItems.forEach(item => {
                const userName = item.querySelector('.user-name').textContent.toLowerCase();
                const userEmail = item.querySelector('.user-email').textContent.toLowerCase();
                
                if (userName.includes(searchTerm) || userEmail.includes(searchTerm)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }

    // Logout function
    function logout() {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }

    // Show message function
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