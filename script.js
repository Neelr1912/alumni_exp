// Global variables
let currentUser = null;
let currentSection = 'home';
let jobs = [];
let events = [];
let alumni = [];
let applications = [];
let conversations = [];
let currentChat = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    updateStats();
    setupHashRouting();
    showSection(getHashSection() || 'home');
    setupEventListeners();
    updateAuthState();
});

// Hash routing
function setupHashRouting() {
    window.addEventListener('hashchange', handleHashChange);
}

function handleHashChange() {
    const section = getHashSection();
    if (section) {
        showSection(section);
    }
}

function getHashSection() {
    const hash = window.location.hash.substring(1);
    const validSections = ['home', 'jobs', 'events', 'alumni', 'chat', 'register', 'dashboard'];
    return validSections.includes(hash) ? hash : null;
}

// Load data from localStorage
function loadData() {
    jobs = JSON.parse(localStorage.getItem('alumniJobs') || '[]');
    events = JSON.parse(localStorage.getItem('alumniEvents') || '[]');
    alumni = JSON.parse(localStorage.getItem('alumniProfiles') || '[]');
    applications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
    conversations = JSON.parse(localStorage.getItem('conversations') || '[]');
    currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('alumniJobs', JSON.stringify(jobs));
    localStorage.setItem('alumniEvents', JSON.stringify(events));
    localStorage.setItem('alumniProfiles', JSON.stringify(alumni));
    localStorage.setItem('jobApplications', JSON.stringify(applications));
    localStorage.setItem('conversations', JSON.stringify(conversations));
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // User type selector
    const userTypeRadios = document.querySelectorAll('input[name="userType"]');
    userTypeRadios.forEach(radio => {
        radio.addEventListener('change', toggleAlumniFields);
    });

    // Search and filters
    const searchJobs = document.getElementById('search-jobs');
    if (searchJobs) {
        searchJobs.addEventListener('input', filterJobs);
    }

    const searchAlumni = document.getElementById('search-alumni');
    if (searchAlumni) {
        searchAlumni.addEventListener('input', filterAlumni);
    }

    // Message input
    const messageInput = document.getElementById('message-input');
    if (messageInput) {
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
}

// Navigation functions
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionId;
        
        // Load section-specific data
        switch(sectionId) {
            case 'jobs':
                displayJobs();
                break;
            case 'events':
                displayEvents();
                break;
            case 'alumni':
                displayAlumni();
                break;
            case 'chat':
                displayConversations();
                break;
            case 'dashboard':
                showDashboard();
                break;
        }
        
        // Update URL hash
        if (window.location.hash !== '#' + sectionId) {
            window.location.hash = sectionId;
        }
    }
}

// Authentication functions
function toggleAuthMode() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    loginForm.classList.toggle('hidden');
    registerForm.classList.toggle('hidden');
}

function toggleAlumniFields() {
    const alumniFields = document.getElementById('alumni-fields');
    const selectedType = document.querySelector('input[name="userType"]:checked').value;
    
    if (selectedType === 'alumni') {
        alumniFields.classList.remove('hidden');
    } else {
        alumniFields.classList.add('hidden');
    }
}

function handleLogin(event) {
    event.preventDefault();
    const form = event.target;
    const email = form.querySelector('input[type="email"]').value;
    const password = form.querySelector('input[type="password"]').value;

    // Find user and validate password
    const user = alumni.find(a => a.email === email);
    if (user && user.password && hashPassword(password) === user.password) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateAuthState();
        showSection('dashboard');
        alert('Login successful!');
    } else {
        alert('Invalid email or password');
    }
}

// Simple password hashing with salt (in production, use proper crypto like bcrypt)
function hashPassword(password) {
    // Add a simple salt to improve security slightly
    const salt = 'alumni_network_salt_2025';
    const saltedPassword = password + salt;
    
    let hash = 0;
    for (let i = 0; i < saltedPassword.length; i++) {
        const char = saltedPassword.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
}

function handleRegister(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const userType = document.querySelector('input[name="userType"]:checked').value;
    
    const password = form.querySelector('input[placeholder="Password"]').value;
    
    const newUser = {
        id: Date.now(),
        name: form.querySelector('input[placeholder="Full Name"]').value,
        email: form.querySelector('input[placeholder="Email"]').value,
        password: hashPassword(password),
        college: form.querySelector('input[placeholder="College/University"]').value,
        course: form.querySelector('input[placeholder="Course/Department"]').value,
        graduationYear: form.querySelector('input[placeholder="Graduation Year"]').value,
        userType: userType,
        joinDate: new Date().toISOString()
    };

    if (userType === 'alumni') {
        newUser.company = form.querySelector('input[placeholder="Company"]').value;
        newUser.jobTitle = form.querySelector('input[placeholder="Job Title"]').value;
        newUser.linkedin = form.querySelector('input[placeholder="LinkedIn Profile"]').value;
        newUser.location = form.querySelector('input[placeholder="Location"]').value;
    }

    alumni.push(newUser);
    currentUser = newUser;
    saveData();
    updateAuthState();
    updateStats();
    showSection('dashboard');
    alert('Registration successful!');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateAuthState();
    showSection('home');
}

function updateAuthState() {
    const authLink = document.getElementById('auth-link');
    const postJobBtn = document.getElementById('post-job-btn');
    const postEventBtn = document.getElementById('post-event-btn');
    
    if (currentUser) {
        authLink.textContent = 'Logout';
        authLink.onclick = logout;
        
        if (currentUser.userType === 'alumni') {
            postJobBtn.style.display = 'block';
        } else {
            postJobBtn.style.display = 'none';
        }
        
        // Only show event creation for admin/alumni
        postEventBtn.style.display = 'block';
    } else {
        authLink.textContent = 'Login';
        authLink.onclick = () => showSection('register');
        postJobBtn.style.display = 'none';
        postEventBtn.style.display = 'none';
    }
}

// Missing core functions
function filterJobs() {
    const searchTerm = document.getElementById('search-jobs').value.toLowerCase();
    const locationFilter = document.getElementById('location-filter').value;
    const companyFilter = document.getElementById('company-filter').value;
    
    let filteredJobs = jobs;
    
    if (searchTerm) {
        filteredJobs = filteredJobs.filter(job => 
            job.title.toLowerCase().includes(searchTerm) ||
            job.company.toLowerCase().includes(searchTerm) ||
            job.description.toLowerCase().includes(searchTerm)
        );
    }
    
    if (locationFilter) {
        filteredJobs = filteredJobs.filter(job => job.location === locationFilter);
    }
    
    if (companyFilter) {
        filteredJobs = filteredJobs.filter(job => job.company === companyFilter);
    }
    
    displayFilteredJobs(filteredJobs);
}

function displayFilteredJobs(jobsList) {
    const container = document.getElementById('jobs-container');
    
    if (jobsList.length === 0) {
        container.innerHTML = '<div class="text-center"><p>No jobs match your criteria.</p></div>';
        return;
    }
    
    container.innerHTML = jobsList.map(job => `
        <div class="job-card">
            <h3>${job.title}</h3>
            <div class="company">${job.company}</div>
            <div class="location">${job.location}</div>
            <div class="type">${job.type}</div>
            <p>${job.description.substring(0, 100)}...</p>
            <div class="requirements">
                <strong>Skills:</strong> ${job.skills}
            </div>
            ${job.salary ? `<div class="salary"><strong>Salary:</strong> ${job.salary}</div>` : ''}
            <button class="btn btn-primary apply-btn" onclick="showApplicationForm(${job.id})">
                Apply Now
            </button>
        </div>
    `).join('');
}

function filterAlumni() {
    const searchTerm = document.getElementById('search-alumni').value.toLowerCase();
    const companyFilter = document.getElementById('company-filter-alumni').value;
    const locationFilter = document.getElementById('location-filter-alumni').value;
    
    let filteredAlumni = alumni.filter(person => person.userType === 'alumni');
    
    if (searchTerm) {
        filteredAlumni = filteredAlumni.filter(person => 
            person.name.toLowerCase().includes(searchTerm) ||
            (person.company && person.company.toLowerCase().includes(searchTerm)) ||
            (person.jobTitle && person.jobTitle.toLowerCase().includes(searchTerm))
        );
    }
    
    if (companyFilter) {
        filteredAlumni = filteredAlumni.filter(person => person.company === companyFilter);
    }
    
    if (locationFilter) {
        filteredAlumni = filteredAlumni.filter(person => person.location === locationFilter);
    }
    
    displayFilteredAlumni(filteredAlumni);
}

function displayFilteredAlumni(alumniList) {
    const container = document.getElementById('alumni-container');
    
    if (alumniList.length === 0) {
        container.innerHTML = '<div class="text-center"><p>No alumni match your criteria.</p></div>';
        return;
    }
    
    container.innerHTML = alumniList.map(person => `
        <div class="alumni-card">
            <h3>${person.name}</h3>
            <div class="position">${person.jobTitle || 'Position not specified'} at ${person.company || 'Company not specified'}</div>
            <div class="location">${person.location || 'Location not specified'}</div>
            <div class="education">${person.course}, ${person.college} (${person.graduationYear})</div>
            <button class="btn btn-primary view-btn" onclick="viewAlumniProfile(${person.id})">
                View Profile
            </button>
            ${currentUser && currentUser.userType === 'student' ? `<button class="btn btn-secondary" onclick="startChat(${person.id})">Message</button>` : ''}
        </div>
    `).join('');
}

function displayConversations() {
    const container = document.getElementById('conversation-list');
    
    if (!currentUser) {
        container.innerHTML = '<div class="text-center"><p>Please login to view messages.</p></div>';
        return;
    }
    
    const userConversations = conversations.filter(conv => 
        conv.participant1 === currentUser.id || conv.participant2 === currentUser.id
    );
    
    if (userConversations.length === 0) {
        container.innerHTML = '<div class="text-center"><p>No conversations yet.</p></div>';
        return;
    }
    
    container.innerHTML = userConversations.map(conv => {
        const otherParticipant = alumni.find(a => 
            a.id === (conv.participant1 === currentUser.id ? conv.participant2 : conv.participant1)
        );
        
        return `
            <div class="conversation-item" onclick="openChat(${conv.id})">
                <strong>${otherParticipant ? otherParticipant.name : 'Unknown'}</strong>
                <div style="font-size: 0.9em; color: #666;">
                    ${conv.lastMessage ? conv.lastMessage.substring(0, 50) + '...' : 'No messages yet'}
                </div>
            </div>
        `;
    }).join('');
}

// Job functions
function displayJobs() {
    const container = document.getElementById('jobs-container');
    
    if (jobs.length === 0) {
        container.innerHTML = '<div class="text-center"><p>No jobs available at the moment.</p></div>';
        return;
    }
    
    container.innerHTML = jobs.map(job => `
        <div class="job-card">
            <h3>${job.title}</h3>
            <div class="company">${job.company}</div>
            <div class="location">${job.location}</div>
            <div class="type">${job.type}</div>
            <p>${job.description.substring(0, 100)}...</p>
            <div class="requirements">
                <strong>Skills:</strong> ${job.skills}
            </div>
            ${job.salary ? `<div class="salary"><strong>Salary:</strong> ${job.salary}</div>` : ''}
            <button class="btn btn-primary apply-btn" onclick="showApplicationForm(${job.id})">
                Apply Now
            </button>
        </div>
    `).join('');
}

function showJobForm() {
    if (!currentUser || currentUser.userType !== 'alumni') {
        alert('Only alumni can post jobs');
        return;
    }
    document.getElementById('job-form-modal').classList.remove('hidden');
}

function hideJobForm() {
    document.getElementById('job-form-modal').classList.add('hidden');
}

function handleJobPost(event) {
    event.preventDefault();
    const form = event.target;
    
    const newJob = {
        id: Date.now(),
        title: form.querySelector('input[placeholder="Job Title"]').value,
        company: form.querySelector('input[placeholder="Company"]').value,
        location: form.querySelector('input[placeholder="Location"]').value,
        type: form.querySelector('select').value,
        description: form.querySelector('textarea[placeholder="Job Description"]').value,
        requirements: form.querySelector('textarea[placeholder="Requirements"]').value,
        skills: form.querySelector('input[placeholder="Skills Required"]').value,
        salary: form.querySelector('input[placeholder="Salary Range"]').value,
        postedBy: currentUser.id,
        postedDate: new Date().toISOString(),
        applications: []
    };

    jobs.push(newJob);
    saveData();
    updateStats();
    displayJobs();
    hideJobForm();
    form.reset();
    alert('Job posted successfully!');
}

function showApplicationForm(jobId) {
    if (!currentUser) {
        alert('Please login to apply for jobs');
        showSection('register');
        return;
    }
    
    if (currentUser.userType === 'alumni') {
        alert('Alumni cannot apply for jobs');
        return;
    }
    
    currentApplicationJob = jobId;
    document.getElementById('application-modal').classList.remove('hidden');
}

function hideApplicationModal() {
    document.getElementById('application-modal').classList.add('hidden');
}

function handleJobApplication(event) {
    event.preventDefault();
    const form = event.target;
    
    const application = {
        id: Date.now(),
        jobId: currentApplicationJob,
        applicantId: currentUser.id,
        name: form.querySelector('input[placeholder="Full Name"]').value,
        email: form.querySelector('input[placeholder="Email"]').value,
        phone: form.querySelector('input[placeholder="Phone Number"]').value,
        coverLetter: form.querySelector('textarea[placeholder="Cover Letter"]').value,
        linkedin: form.querySelector('input[placeholder="LinkedIn Profile"]').value,
        applicationDate: new Date().toISOString(),
        status: 'Applied',
        rounds: [
            { round: 'Application', status: 'Completed', date: new Date().toISOString() },
            { round: 'Aptitude Test', status: 'Pending', date: null },
            { round: 'Coding Round', status: 'Pending', date: null },
            { round: 'HR Interview', status: 'Pending', date: null }
        ]
    };

    applications.push(application);
    
    // Update job with application
    const job = jobs.find(j => j.id === currentApplicationJob);
    if (job) {
        job.applications.push(application.id);
    }
    
    saveData();
    hideApplicationModal();
    form.reset();
    alert('Application submitted successfully! You will receive updates about the selection rounds.');
}

function filterJobs() {
    const searchTerm = document.getElementById('search-jobs').value.toLowerCase();
    const locationFilter = document.getElementById('location-filter').value;
    const companyFilter = document.getElementById('company-filter').value;
    
    // This would filter and re-display jobs based on criteria
    displayJobs();
}

// Event functions
function displayEvents() {
    const container = document.getElementById('events-container');
    
    if (events.length === 0) {
        container.innerHTML = '<div class="text-center"><p>No events scheduled at the moment.</p></div>';
        return;
    }
    
    container.innerHTML = events.map(event => `
        <div class="event-card">
            <h3>${event.title}</h3>
            <div class="date">${new Date(event.date).toLocaleDateString()} at ${event.time}</div>
            <div class="location">${event.location}</div>
            <div class="type">${event.type}</div>
            <p>${event.description}</p>
            <button class="btn btn-primary view-btn" onclick="viewEvent(${event.id})">
                View Details
            </button>
        </div>
    `).join('');
}

function showEventForm() {
    if (!currentUser) {
        alert('Please login to create events');
        return;
    }
    document.getElementById('event-form-modal').classList.remove('hidden');
}

function hideEventForm() {
    document.getElementById('event-form-modal').classList.add('hidden');
}

function handleEventPost(event) {
    event.preventDefault();
    const form = event.target;
    
    const newEvent = {
        id: Date.now(),
        title: form.querySelector('input[placeholder="Event Title"]').value,
        date: form.querySelector('input[type="date"]').value,
        time: form.querySelector('input[type="time"]').value,
        location: form.querySelector('input[placeholder="Location"]').value,
        description: form.querySelector('textarea[placeholder="Event Description"]').value,
        type: form.querySelector('select').value,
        createdBy: currentUser.id,
        createdDate: new Date().toISOString(),
        attendees: []
    };

    events.push(newEvent);
    saveData();
    updateStats();
    displayEvents();
    hideEventForm();
    form.reset();
    alert('Event created successfully!');
}

function viewEvent(eventId) {
    const event = events.find(e => e.id === eventId);
    if (event) {
        const isAttending = event.attendees.includes(currentUser?.id);
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>${event.title}</h3>
                <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()} at ${event.time}</p>
                <p><strong>Location:</strong> ${event.location}</p>
                <p><strong>Type:</strong> ${event.type}</p>
                <p><strong>Description:</strong> ${event.description}</p>
                <p><strong>Attendees:</strong> ${event.attendees.length}</p>
                ${currentUser ? `
                    <button class="btn ${isAttending ? 'btn-secondary' : 'btn-primary'}" 
                            onclick="toggleEventAttendance(${eventId}, ${isAttending})">
                        ${isAttending ? 'Cancel RSVP' : 'RSVP'}
                    </button>
                ` : ''}
            </div>
        `;
        document.body.appendChild(modal);
    }
}

function toggleEventAttendance(eventId, isCurrentlyAttending) {
    if (!currentUser) {
        alert('Please login to RSVP for events');
        return;
    }
    
    const event = events.find(e => e.id === eventId);
    if (event) {
        if (isCurrentlyAttending) {
            event.attendees = event.attendees.filter(id => id !== currentUser.id);
            alert('RSVP cancelled successfully!');
        } else {
            event.attendees.push(currentUser.id);
            alert('RSVP confirmed! You will receive event updates.');
        }
        saveData();
        
        // Refresh the modal
        document.querySelector('.modal').remove();
        viewEvent(eventId);
    }
}

// Alumni functions
function displayAlumni() {
    const container = document.getElementById('alumni-container');
    
    if (alumni.length === 0) {
        container.innerHTML = '<div class="text-center"><p>No alumni profiles available.</p></div>';
        return;
    }
    
    container.innerHTML = alumni.filter(person => person.userType === 'alumni').map(person => `
        <div class="alumni-card">
            <h3>${person.name}</h3>
            <div class="position">${person.jobTitle || 'Position not specified'} at ${person.company || 'Company not specified'}</div>
            <div class="location">${person.location || 'Location not specified'}</div>
            <div class="education">${person.course}, ${person.college} (${person.graduationYear})</div>
            <button class="btn btn-primary view-btn" onclick="viewAlumniProfile(${person.id})">
                View Profile
            </button>
            ${currentUser && currentUser.userType === 'student' ? `<button class="btn btn-secondary" onclick="startChat(${person.id})">Message</button>` : ''}
        </div>
    `).join('');
}

function viewAlumniProfile(alumniId) {
    const alumni = window.alumni.find(a => a.id === alumniId);
    if (alumni) {
        const profileContent = `
            <h3>${alumni.name}</h3>
            <p><strong>Position:</strong> ${alumni.jobTitle || 'Not specified'}</p>
            <p><strong>Company:</strong> ${alumni.company || 'Not specified'}</p>
            <p><strong>Location:</strong> ${alumni.location || 'Not specified'}</p>
            <p><strong>Education:</strong> ${alumni.course}, ${alumni.college} (${alumni.graduationYear})</p>
            ${alumni.linkedin ? `<p><strong>LinkedIn:</strong> <a href="${alumni.linkedin}" target="_blank">View Profile</a></p>` : ''}
            <p><strong>Member since:</strong> ${new Date(alumni.joinDate).toLocaleDateString()}</p>
        `;
        
        document.getElementById('profile-content').innerHTML = profileContent;
        document.getElementById('profile-modal').classList.remove('hidden');
    }
}

function hideProfileModal() {
    document.getElementById('profile-modal').classList.add('hidden');
}

function filterAlumni() {
    const searchTerm = document.getElementById('search-alumni').value.toLowerCase();
    // This would filter and re-display alumni based on search criteria
    displayAlumni();
}

// Chat functions
function displayConversations() {
    const container = document.getElementById('conversation-list');
    
    if (conversations.length === 0) {
        container.innerHTML = '<div class="text-center"><p>No conversations yet.</p></div>';
        return;
    }
    
    container.innerHTML = conversations.map(conv => `
        <div class="conversation-item" onclick="openChat(${conv.id})">
            <strong>${conv.participantName}</strong>
            <div style="font-size: 0.9em; color: #666;">
                ${conv.lastMessage ? conv.lastMessage.substring(0, 50) + '...' : 'No messages yet'}
            </div>
        </div>
    `).join('');
}

function startChat(recipientId) {
    if (!currentUser) {
        alert('Please login to send messages');
        return;
    }
    
    const recipient = alumni.find(a => a.id === recipientId);
    if (!recipient) return;
    
    // Find or create conversation
    let conversation = conversations.find(c => 
        (c.participant1 === currentUser.id && c.participant2 === recipientId) ||
        (c.participant1 === recipientId && c.participant2 === currentUser.id)
    );
    
    if (!conversation) {
        conversation = {
            id: Date.now(),
            participant1: currentUser.id,
            participant2: recipientId,
            participantName: recipient.name,
            messages: [],
            lastMessage: '',
            lastMessageDate: new Date().toISOString()
        };
        conversations.push(conversation);
        saveData();
    }
    
    showSection('chat');
    openChat(conversation.id);
}

function openChat(conversationId) {
    currentChat = conversations.find(c => c.id === conversationId);
    if (!currentChat) return;
    
    document.getElementById('chat-recipient').textContent = currentChat.participantName;
    displayMessages();
    
    // Mark conversation as active
    const items = document.querySelectorAll('.conversation-item');
    items.forEach(item => item.classList.remove('active'));
    event.target.closest('.conversation-item').classList.add('active');
}

function displayMessages() {
    if (!currentChat) return;
    
    const container = document.getElementById('chat-messages');
    container.innerHTML = currentChat.messages.map(message => `
        <div class="message ${message.senderId === currentUser.id ? 'sent' : 'received'}">
            ${message.content}
            <div style="font-size: 0.8em; margin-top: 0.5rem; opacity: 0.7;">
                ${new Date(message.timestamp).toLocaleTimeString()}
            </div>
        </div>
    `).join('');
    
    container.scrollTop = container.scrollHeight;
}

function sendMessage() {
    if (!currentChat || !currentUser) return;
    
    const input = document.getElementById('message-input');
    const content = input.value.trim();
    
    if (!content) return;
    
    const message = {
        id: Date.now(),
        senderId: currentUser.id,
        content: content,
        timestamp: new Date().toISOString()
    };
    
    currentChat.messages.push(message);
    currentChat.lastMessage = content;
    currentChat.lastMessageDate = message.timestamp;
    
    saveData();
    displayMessages();
    input.value = '';
}

// Utility functions
function updateStats() {
    document.getElementById('alumni-count').textContent = alumni.filter(a => a.userType === 'alumni').length;
    document.getElementById('job-count').textContent = jobs.length;
    document.getElementById('event-count').textContent = events.length;
}

// Sample data (remove in production)
function loadSampleData() {
    if (localStorage.getItem('sampleDataLoaded')) return;
    
    // Sample alumni
    const sampleAlumni = [
        {
            id: 1,
            name: "Sarah Johnson",
            email: "sarah@example.com",
            college: "Tech University",
            course: "Computer Science",
            graduationYear: "2020",
            userType: "alumni",
            company: "Google",
            jobTitle: "Software Engineer",
            location: "San Francisco, CA",
            linkedin: "https://linkedin.com/in/sarahjohnson",
            joinDate: new Date().toISOString()
        },
        {
            id: 2,
            name: "Michael Chen",
            email: "michael@example.com",
            college: "Tech University",
            course: "Computer Science",
            graduationYear: "2019",
            userType: "alumni",
            company: "Microsoft",
            jobTitle: "Senior Developer",
            location: "Seattle, WA",
            linkedin: "https://linkedin.com/in/michaelchen",
            joinDate: new Date().toISOString()
        }
    ];
    
    // Sample jobs
    const sampleJobs = [
        {
            id: 1,
            title: "Frontend Developer",
            company: "Tech Startup Inc",
            location: "Remote",
            type: "full-time",
            description: "We are looking for a talented Frontend Developer to join our team...",
            requirements: "3+ years of React experience, JavaScript, CSS",
            skills: "React, JavaScript, CSS, HTML",
            salary: "$80,000 - $100,000",
            postedBy: 1,
            postedDate: new Date().toISOString(),
            applications: []
        }
    ];
    
    // Sample events
    const sampleEvents = [
        {
            id: 1,
            title: "Annual Tech Conference",
            date: "2025-10-15",
            time: "10:00",
            location: "University Auditorium",
            description: "Join us for our annual technology conference featuring industry leaders...",
            type: "seminar",
            createdBy: 1,
            createdDate: new Date().toISOString(),
            attendees: []
        }
    ];
    
    alumni.push(...sampleAlumni);
    jobs.push(...sampleJobs);
    events.push(...sampleEvents);
    
    saveData();
    localStorage.setItem('sampleDataLoaded', 'true');
}

// Dashboard functions
function showDashboard() {
    if (!currentUser) {
        showSection('register');
        return;
    }
    
    // Show appropriate auth form sections
    const authContainer = document.querySelector('.auth-container');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const userDashboard = document.getElementById('user-dashboard');
    
    if (authContainer && loginForm && registerForm && userDashboard) {
        loginForm.classList.add('hidden');
        registerForm.classList.add('hidden');
        userDashboard.classList.remove('hidden');
    }
    
    showDashboardTab('overview');
}

function showDashboardTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    if (event && event.target) event.target.classList.add('active');
    
    const content = document.getElementById('dashboard-content');
    
    switch(tabName) {
        case 'overview':
            content.innerHTML = `
                <h3>Welcome, ${currentUser.name}!</h3>
                <div class="dashboard-stats">
                    <div class="stat-card">
                        <h4>Profile</h4>
                        <p><strong>Type:</strong> ${currentUser.userType}</p>
                        <p><strong>College:</strong> ${currentUser.college}</p>
                        <p><strong>Course:</strong> ${currentUser.course}</p>
                        <p><strong>Year:</strong> ${currentUser.graduationYear}</p>
                        ${currentUser.userType === 'alumni' ? `
                            <p><strong>Company:</strong> ${currentUser.company || 'Not specified'}</p>
                            <p><strong>Position:</strong> ${currentUser.jobTitle || 'Not specified'}</p>
                        ` : ''}
                    </div>
                    <div class="stat-card">
                        <h4>Activity</h4>
                        ${currentUser.userType === 'student' ? `
                            <p><strong>Applications:</strong> ${applications.filter(a => a.applicantId === currentUser.id).length}</p>
                        ` : `
                            <p><strong>Jobs Posted:</strong> ${jobs.filter(j => j.postedBy === currentUser.id).length}</p>
                            <p><strong>Total Applications:</strong> ${jobs.filter(j => j.postedBy === currentUser.id).reduce((sum, job) => sum + job.applications.length, 0)}</p>
                        `}
                        <p><strong>Messages:</strong> ${conversations.filter(c => c.participant1 === currentUser.id || c.participant2 === currentUser.id).length}</p>
                    </div>
                </div>
            `;
            break;
        case 'applications':
            displayMyApplications();
            break;
        case 'posted-jobs':
            displayMyJobs();
            break;
    }
}

function displayMyApplications() {
    const content = document.getElementById('dashboard-content');
    const myApplications = applications.filter(a => a.applicantId === currentUser.id);
    
    content.innerHTML = `
        <h3>My Applications</h3>
        ${myApplications.length === 0 ? '<p>No applications yet.</p>' : 
            myApplications.map(app => {
                const job = jobs.find(j => j.id === app.jobId);
                return `
                    <div class="application-card">
                        <h4>${job ? job.title : 'Job not found'}</h4>
                        <p><strong>Company:</strong> ${job ? job.company : 'N/A'}</p>
                        <p><strong>Applied:</strong> ${new Date(app.applicationDate).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> ${app.status}</p>
                        <div class="application-progress">
                            ${app.rounds.map(round => `
                                <div class="round ${round.status.toLowerCase()}">
                                    <span>${round.round}</span>
                                    <span>${round.status}</span>
                                    ${round.date ? `<span>${new Date(round.date).toLocaleDateString()}</span>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }).join('')
        }
    `;
}

function displayMyJobs() {
    const content = document.getElementById('dashboard-content');
    const myJobs = jobs.filter(j => j.postedBy === currentUser.id);
    
    content.innerHTML = `
        <h3>My Posted Jobs</h3>
        ${myJobs.length === 0 ? '<p>No jobs posted yet.</p>' : 
            myJobs.map(job => {
                const jobApplications = applications.filter(a => a.jobId === job.id);
                return `
                    <div class="job-management-card">
                        <h4>${job.title}</h4>
                        <p><strong>Company:</strong> ${job.company}</p>
                        <p><strong>Posted:</strong> ${new Date(job.postedDate).toLocaleDateString()}</p>
                        <p><strong>Applications:</strong> ${jobApplications.length}</p>
                        <button class="btn btn-primary" onclick="viewJobApplications(${job.id})">View Applications</button>
                    </div>
                `;
            }).join('')
        }
    `;
}

function viewJobApplications(jobId) {
    const jobApplications = applications.filter(a => a.jobId === jobId);
    const job = jobs.find(j => j.id === jobId);
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h3>Applications for ${job.title}</h3>
            ${jobApplications.length === 0 ? '<p>No applications yet.</p>' : 
                jobApplications.map(app => `
                    <div class="applicant-card">
                        <h4>${app.name}</h4>
                        <p><strong>Email:</strong> ${app.email}</p>
                        <p><strong>Phone:</strong> ${app.phone}</p>
                        <p><strong>Applied:</strong> ${new Date(app.applicationDate).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> ${app.status}</p>
                        <details>
                            <summary>Cover Letter</summary>
                            <p>${app.coverLetter}</p>
                        </details>
                        <div class="applicant-actions">
                            <button class="btn btn-primary" onclick="updateApplicationStatus(${app.id}, 'Interview Scheduled')">Schedule Interview</button>
                            <button class="btn btn-secondary" onclick="updateApplicationStatus(${app.id}, 'Rejected')">Reject</button>
                        </div>
                    </div>
                `).join('')
            }
        </div>
    `;
    
    document.body.appendChild(modal);
}

function updateApplicationStatus(applicationId, newStatus) {
    const app = applications.find(a => a.id === applicationId);
    if (app) {
        app.status = newStatus;
        
        // Update rounds based on status
        if (newStatus === 'Interview Scheduled') {
            const aptitudeRound = app.rounds.find(r => r.round === 'Aptitude Test');
            if (aptitudeRound) {
                aptitudeRound.status = 'Scheduled';
                aptitudeRound.date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days from now
            }
        }
        
        saveData();
        alert(`Application status updated to: ${newStatus}`);
    }
}

// Load sample data on first visit
loadSampleData();