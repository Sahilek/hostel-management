// ==================== Authentication ====================

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    
    // Load user data on protected pages
    if (document.getElementById('userNameDisplay')) {
        loadUserData();
    }

    // Handle login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Handle registration form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Handle feedback submission
    const feedbackForm = document.getElementById('feedbackForm');
    if (feedbackForm) {
        feedbackForm.addEventListener('submit', handleFeedbackSubmit);
    }

    // Load feedbacks on my-feedbacks page
    if (document.getElementById('feedbacksList')) {
        loadUserFeedbacks();
        
        // Filter listeners
        document.getElementById('filterType').addEventListener('change', filterFeedbacks);
        document.getElementById('filterStatus').addEventListener('change', filterFeedbacks);
    }

    // Modal close button
    const closeModal = document.querySelector('.close');
    if (closeModal) {
        closeModal.addEventListener('click', function() {
            document.getElementById('feedbackModal').style.display = 'none';
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('feedbackModal');
        if (modal && event.target === modal) {
            modal.style.display = 'none';
        }
    });
});

function checkAuthStatus() {
    const currentUser = localStorage.getItem('currentUser');
    const currentPage = window.location.pathname;

    if (!currentUser && !currentPage.includes('index.html') && !currentPage.includes('register.html') && currentPage !== '/') {
        // Redirect to login if not authenticated
        window.location.href = 'index.html';
    } else if (currentUser && (currentPage.includes('index.html') || currentPage.includes('register.html'))) {
        // Redirect to dashboard if already logged in
        window.location.href = 'dashboard.html';
    }
}

function loadUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        document.getElementById('userNameDisplay').textContent = `Welcome, ${currentUser.fullName}!`;
    }
}

// ==================== Login Functionality ====================

function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');

    // Get all registered users
    const allUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');

    // Find user
    const user = allUsers.find(u => u.email === email && u.password === password);

    if (user) {
        // Store current logged-in user
        localStorage.setItem('currentUser', JSON.stringify({
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            branch: user.branch
        }));

        // Clear login form
        document.getElementById('loginForm').reset();
        errorDiv.style.display = 'none';

        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 500);
    } else {
        errorDiv.textContent = 'Invalid email or password!';
        errorDiv.style.display = 'block';
    }
}

// ==================== Registration Functionality ====================

function handleRegister(e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('registrationEmail').value;
    const rollNumber = document.getElementById('rollNumber').value;
    const branch = document.getElementById('branch').value;
    const phoneNumber = document.getElementById('phoneNumber').value;
    const password = document.getElementById('registrationPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    const errorDiv = document.getElementById('registerError');
    const successDiv = document.getElementById('registerSuccess');

    // Validate passwords match
    if (password !== confirmPassword) {
        errorDiv.textContent = 'Passwords do not match!';
        errorDiv.style.display = 'block';
        successDiv.style.display = 'none';
        return;
    }

    // Validate password length
    if (password.length < 6) {
        errorDiv.textContent = 'Password must be at least 6 characters long!';
        errorDiv.style.display = 'block';
        successDiv.style.display = 'none';
        return;
    }

    // Get all users
    let allUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');

    // Check if email already exists
    if (allUsers.find(u => u.email === email)) {
        errorDiv.textContent = 'Email already registered!';
        errorDiv.style.display = 'block';
        successDiv.style.display = 'none';
        return;
    }

    // Create new user
    const newUser = {
        id: Date.now(),
        fullName: fullName,
        email: email,
        rollNumber: rollNumber,
        branch: branch,
        phoneNumber: phoneNumber,
        password: password, // In real app, this should be hashed
        createdAt: new Date().toLocaleString()
    };

    // Add user to storage
    allUsers.push(newUser);
    localStorage.setItem('allUsers', JSON.stringify(allUsers));

    // Show success message
    successDiv.textContent = 'Account created successfully! Redirecting to login...';
    successDiv.style.display = 'block';
    errorDiv.style.display = 'none';

    // Clear form
    document.getElementById('registerForm').reset();

    // Redirect to login after 2 seconds
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// ==================== Feedback Functionality ====================

function handleFeedbackSubmit(e) {
    e.preventDefault();

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    const branch = document.getElementById('feedbackBranch').value;
    const type = document.getElementById('feedbackType').value;
    const description = document.getElementById('problemDescription').value;
    const severity = document.getElementById('severity').value;
    const roomNumber = document.getElementById('roomNumber').value;

    const errorDiv = document.getElementById('feedbackError');
    const successDiv = document.getElementById('feedbackSuccess');

    // Validate description
    if (description.trim().length < 10) {
        errorDiv.textContent = 'Description must be at least 10 characters long!';
        errorDiv.style.display = 'block';
        successDiv.style.display = 'none';
        return;
    }

    // Create feedback object
    const feedback = {
        id: Date.now(),
        userId: currentUser.id,
        userName: currentUser.fullName,
        userBranch: branch,
        type: type,
        description: description,
        severity: severity,
        roomNumber: roomNumber,
        status: 'Pending',
        response: '',
        submittedAt: new Date().toLocaleString(),
        respondedAt: ''
    };

    // Get existing feedbacks
    let allFeedbacks = JSON.parse(localStorage.getItem('allFeedbacks') || '[]');
    allFeedbacks.push(feedback);
    localStorage.setItem('allFeedbacks', JSON.stringify(allFeedbacks));

    // Show success message
    successDiv.textContent = 'Feedback submitted successfully!';
    successDiv.style.display = 'block';
    errorDiv.style.display = 'none';

    // Clear form
    document.getElementById('feedbackForm').reset();

    // Redirect to my-feedbacks after 2 seconds
    setTimeout(() => {
        window.location.href = 'my-feedbacks.html';
    }, 2000);
}

// ==================== View Feedbacks ====================

function loadUserFeedbacks() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    const allFeedbacks = JSON.parse(localStorage.getItem('allFeedbacks') || '[]');
    const userFeedbacks = allFeedbacks.filter(f => f.userId === currentUser.id);

    const feedbacksList = document.getElementById('feedbacksList');
    const noFeedbacks = document.getElementById('noFeedbacks');

    if (userFeedbacks.length === 0) {
        feedbacksList.style.display = 'none';
        noFeedbacks.style.display = 'block';
        return;
    }

    noFeedbacks.style.display = 'none';
    feedbacksList.style.display = 'grid';
    displayFeedbacks(userFeedbacks);
}

function displayFeedbacks(feedbacksToDisplay) {
    const feedbacksList = document.getElementById('feedbacksList');
    feedbacksList.innerHTML = '';

    if (feedbacksToDisplay.length === 0) {
        feedbacksList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">No feedbacks found.</p>';
        return;
    }

    feedbacksToDisplay.forEach(feedback => {
        const feedbackCard = document.createElement('div');
        feedbackCard.className = 'feedback-card';
        feedbackCard.innerHTML = `
            <div class="feedback-header">
                <div>
                    <span class="feedback-type">${feedback.type}</span>
                </div>
                <span class="feedback-status status-${feedback.status.toLowerCase().replace(' ', '-')}">${feedback.status}</span>
            </div>
            <div class="feedback-content">
                <strong>Severity:</strong> ${feedback.severity}
                ${feedback.roomNumber ? `<br><strong>Room:</strong> ${feedback.roomNumber}` : ''}
                <p class="feedback-description">${feedback.description}</p>
            </div>
            ${feedback.response ? `
                <div class="response-section">
                    <h4>Response from Management:</h4>
                    <p class="response-text">${feedback.response}</p>
                    <small>Responded on: ${feedback.respondedAt}</small>
                </div>
            ` : ''}
            <div class="feedback-meta">
                <span>📅 Submitted: ${feedback.submittedAt}</span>
                <span>🏢 Branch: ${feedback.userBranch}</span>
            </div>
        `;
        
        feedbackCard.addEventListener('click', () => showFeedbackDetails(feedback));
        feedbacksList.appendChild(feedbackCard);
    });
}

function showFeedbackDetails(feedback) {
    const modal = document.getElementById('feedbackModal');
    const modalBody = document.getElementById('modalBody');

    let detailsHTML = `
        <h3>${feedback.type} - ${feedback.status}</h3>
        <hr>
        <p><strong>Feedback Type:</strong> ${feedback.type}</p>
        <p><strong>Severity Level:</strong> ${feedback.severity}</p>
        <p><strong>Branch:</strong> ${feedback.userBranch}</p>
        <p><strong>Status:</strong> <span style="color: ${getStatusColor(feedback.status)}">${feedback.status}</span></p>
        ${feedback.roomNumber ? `<p><strong>Room Number:</strong> ${feedback.roomNumber}</p>` : ''}
        <p><strong>Submitted on:</strong> ${feedback.submittedAt}</p>
        <hr>
        <h4>Description:</h4>
        <p>${feedback.description}</p>
    `;

    if (feedback.response) {
        detailsHTML += `
            <hr>
            <h4>Response from Management:</h4>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #667eea;">
                <p>${feedback.response}</p>
                <small>Responded on: ${feedback.respondedAt}</small>
            </div>
        `;
    } else {
        detailsHTML += `
            <hr>
            <p style="color: #999; font-style: italic;">No response from management yet.</p>
        `;
    }

    modalBody.innerHTML = detailsHTML;
    modal.style.display = 'block';
}

function getStatusColor(status) {
    switch(status) {
        case 'Pending':
            return '#ffc107';
        case 'In Progress':
            return '#17a2b8';
        case 'Resolved':
            return '#28a745';
        default:
            return '#333';
    }
}

function filterFeedbacks() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const allFeedbacks = JSON.parse(localStorage.getItem('allFeedbacks') || '[]');
    const userFeedbacks = allFeedbacks.filter(f => f.userId === currentUser.id);

    const typeFilter = document.getElementById('filterType').value;
    const statusFilter = document.getElementById('filterStatus').value;

    let filtered = userFeedbacks;

    if (typeFilter) {
        filtered = filtered.filter(f => f.type === typeFilter);
    }

    if (statusFilter) {
        filtered = filtered.filter(f => f.status === statusFilter);
    }

    if (filtered.length === 0) {
        document.getElementById('feedbacksList').innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">No feedbacks match your filters.</p>';
    } else {
        displayFeedbacks(filtered);
    }
}

// ==================== Logout ====================

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// ==================== Add sample responses (for demo) ====================

function addSampleResponse(feedbackId, response) {
    let allFeedbacks = JSON.parse(localStorage.getItem('allFeedbacks') || '[]');
    const feedback = allFeedbacks.find(f => f.id === feedbackId);
    
    if (feedback) {
        feedback.response = response;
        feedback.status = 'Resolved';
        feedback.respondedAt = new Date().toLocaleString();
        localStorage.setItem('allFeedbacks', JSON.stringify(allFeedbacks));
    }
}

// Helper function for development/testing - adds sample responses to all feedbacks
function addSampleResponses() {
    const responses = [
        'We have assigned the maintenance team to fix this issue. It should be resolved by tomorrow.',
        'Thank you for reporting this. We are working on improving the cleanliness standards.',
        'Your feedback has been forwarded to the food vendor. We will ensure quality improvement.',
        'Water supply maintenance is scheduled for this weekend.',
        'The electrical issue has been reported to the concerned department.',
        'Security patrol has been increased in the reported area.',
        'We have noted your feedback about staff behavior. Action will be taken accordingly.',
        'New facilities will be added in the next quarter as per student feedback.'
    ];

    let allFeedbacks = JSON.parse(localStorage.getItem('allFeedbacks') || '[]');
    
    allFeedbacks.forEach((feedback, index) => {
        if (!feedback.response) {
            feedback.response = responses[index % responses.length];
            feedback.status = 'Resolved';
            feedback.respondedAt = new Date().toLocaleString();
        }
    });

    localStorage.setItem('allFeedbacks', JSON.stringify(allFeedbacks));
}
// ==================== Information Section Toggle ====================

function toggleInfo() {
    const infoSection = document.getElementById('infoSection');
    if (infoSection) {
        if (infoSection.style.display === 'none') {
            infoSection.style.display = 'block';
        } else {
            infoSection.style.display = 'none';
        }
    }
}