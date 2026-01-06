// user-dashboard.js
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // Update user info in header
    document.getElementById('user-name').textContent = currentUser.name;
    document.getElementById('user-avatar').textContent = currentUser.name.charAt(0).toUpperCase();
    document.getElementById('welcome-name').textContent = currentUser.name;

    // DOM Elements
    const logoutBtn = document.getElementById('logout-btn');
    const addTaskForm = document.getElementById('add-task-form');
    const taskTitleInput = document.getElementById('task-title');
    const taskDescriptionInput = document.getElementById('task-description');
    const clearFormBtn = document.getElementById('clear-form');
    const taskList = document.getElementById('task-list');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const editModal = document.getElementById('edit-modal');
    const closeEditModalBtn = document.getElementById('close-edit-modal');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const saveEditBtn = document.getElementById('save-edit-btn');
    const editTitleInput = document.getElementById('edit-title');
    const editDescriptionInput = document.getElementById('edit-description');
    const titleError = document.getElementById('title-error');
    const editTitleError = document.getElementById('edit-title-error');

    // Statistics elements
    const userTotalTasksEl = document.getElementById('user-total-tasks');
    const userCompletedTasksEl = document.getElementById('user-completed-tasks');
    const userPendingTasksEl = document.getElementById('user-pending-tasks');

    let currentUserData = null;
    let tasks = [];
    let currentFilter = 'all';
    let taskToEdit = null;

    // Initialize
    loadUserData();
    setupEventListeners();

    // Load user data from localStorage
    function loadUserData() {
        const users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        currentUserData = users.find(u => u.id === currentUser.id);
        
        if (currentUserData) {
            tasks = currentUserData.tasks || [];
            updateStatistics();
            renderTasks();
        } else {
            // User not found in localStorage, redirect to login
            sessionStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        }
    }

    // Save user data to localStorage
    function saveUserData() {
        const users = JSON.parse(localStorage.getItem('taskManagerUsers')) || [];
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        
        if (userIndex !== -1) {
            users[userIndex] = currentUserData;
            localStorage.setItem('taskManagerUsers', JSON.stringify(users));
        }
    }

    // Update statistics
    function updateStatistics() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const pending = total - completed;

        userTotalTasksEl.textContent = total;
        userCompletedTasksEl.textContent = completed;
        userPendingTasksEl.textContent = pending;
    }

    // Render tasks based on current filter
    function renderTasks() {
        taskList.innerHTML = '';
        
        let filteredTasks = tasks;
        
        if (currentFilter === 'pending') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }
        
        if (filteredTasks.length === 0) {
            let message = 'No tasks yet. Add your first task above!';
            
            if (currentFilter === 'pending') {
                message = 'No pending tasks. Great job!';
            } else if (currentFilter === 'completed') {
                message = 'No completed tasks yet.';
            }
            
            taskList.innerHTML = `
                <div class="no-tasks">
                    <i class="fas fa-clipboard-list"></i>
                    <p>${message}</p>
                </div>
            `;
            return;
        }
        
        // Sort by creation date (newest first)
        const sortedTasks = [...filteredTasks].sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
        
        sortedTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
        });
    }

    // Create task HTML element
    function createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskDiv.dataset.id = task.id;
        
        const date = new Date(task.createdAt);
        const formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        
        taskDiv.innerHTML = `
            <div class="task-content">
                <div class="task-title">${task.title}</div>
                <div class="task-description">${task.description || 'No description'}</div>
                <div class="task-date">Added: ${formattedDate}</div>
            </div>
            <div class="task-actions">
                <button class="btn-action btn-complete" title="${task.completed ? 'Mark as pending' : 'Mark as complete'}">
                    <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="btn-action btn-edit" title="Edit task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action btn-delete" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Add event listeners to action buttons
        const completeBtn = taskDiv.querySelector('.btn-complete');
        const editBtn = taskDiv.querySelector('.btn-edit');
        const deleteBtn = taskDiv.querySelector('.btn-delete');
        
        completeBtn.addEventListener('click', () => {
            toggleTaskCompletion(task.id);
        });
        
        editBtn.addEventListener('click', () => {
            openEditModal(task.id);
        });
        
        deleteBtn.addEventListener('click', () => {
            deleteTask(task.id);
        });
        
        return taskDiv;
    }

    // Add new task
    function addNewTask(title, description) {
        const newTask = {
            id: Date.now().toString(),
            title: title,
            description: description,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        currentUserData.tasks = tasks;
        saveUserData();
        updateStatistics();
        renderTasks();
        showMessage('Task added successfully!', 'success');
    }

    // Toggle task completion status
    function toggleTaskCompletion(taskId) {
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        
        if (taskIndex !== -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            currentUserData.tasks = tasks;
            saveUserData();
            updateStatistics();
            renderTasks();
            
            const status = tasks[taskIndex].completed ? 'completed' : 'pending';
            showMessage(`Task marked as ${status}`, 'info');
        }
    }

    // Delete task
    function deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            tasks = tasks.filter(task => task.id !== taskId);
            currentUserData.tasks = tasks;
            saveUserData();
            updateStatistics();
            renderTasks();
            showMessage('Task deleted successfully', 'success');
        }
    }

    // Open edit modal
    function openEditModal(taskId) {
        taskToEdit = tasks.find(task => task.id === taskId);
        
        if (taskToEdit) {
            editTitleInput.value = taskToEdit.title;
            editDescriptionInput.value = taskToEdit.description || '';
            editTitleError.textContent = '';
            editModal.classList.add('active');
            editTitleInput.focus();
        }
    }

    // Save edited task
    function saveEditedTask() {
        const newTitle = editTitleInput.value.trim();
        
        if (!newTitle) {
            editTitleError.textContent = 'Task title is required';
            editTitleInput.focus();
            return;
        }
        
        const taskIndex = tasks.findIndex(task => task.id === taskToEdit.id);
        
        if (taskIndex !== -1) {
            tasks[taskIndex].title = newTitle;
            tasks[taskIndex].description = editDescriptionInput.value.trim();
            currentUserData.tasks = tasks;
            saveUserData();
            renderTasks();
            closeEditModal();
            showMessage('Task updated successfully', 'success');
        }
    }

    // Close edit modal
    function closeEditModal() {
        editModal.classList.remove('active');
        taskToEdit = null;
        editTitleInput.value = '';
        editDescriptionInput.value = '';
        editTitleError.textContent = '';
    }

    // Setup event listeners
    function setupEventListeners() {
        // Logout
        logoutBtn.addEventListener('click', function() {
            logout();
        });

        // Add task form
        addTaskForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const title = taskTitleInput.value.trim();
            const description = taskDescriptionInput.value.trim();
            
            if (!title) {
                titleError.textContent = 'Task title is required';
                taskTitleInput.focus();
                return;
            }
            
            titleError.textContent = '';
            addNewTask(title, description);
            
            // Clear form
            taskTitleInput.value = '';
            taskDescriptionInput.value = '';
            taskTitleInput.focus();
        });

        // Clear form
        clearFormBtn.addEventListener('click', function() {
            taskTitleInput.value = '';
            taskDescriptionInput.value = '';
            titleError.textContent = '';
            taskTitleInput.focus();
        });

        // Filter buttons
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                currentFilter = this.dataset.filter;
                renderTasks();
            });
        });

        // Edit modal buttons
        closeEditModalBtn.addEventListener('click', closeEditModal);
        cancelEditBtn.addEventListener('click', closeEditModal);
        saveEditBtn.addEventListener('click', saveEditedTask);

        // Close modal on overlay click
        editModal.addEventListener('click', function(e) {
            if (e.target === editModal) {
                closeEditModal();
            }
        });

        // Press Enter in title field to add task
        taskTitleInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                addTaskForm.dispatchEvent(new Event('submit'));
            }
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
        } else if (type === 'info') {
            messageDiv.style.backgroundColor = '#1e90ff';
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