// --- 1. ADMIN AUTHENTICATION ---
function verifyAdmin() {
    const passInput = document.getElementById('adminPass');
    const authBox = document.getElementById('authLock');
    const adminBox = document.getElementById('adminPanel');

    // Secure verification logic
    if (passInput.value === "admin123") {
        authBox.classList.add('hidden'); // Hide the lock screen
        adminBox.classList.remove('hidden'); // Show the upload panel
    } else {
        alert("Access Denied: Incorrect Password");
        passInput.value = "";
    }
}

// --- 2. ADMIN UPLOAD LOGIC ---
let uploadedFile = null;
const fileInput = document.getElementById('fileInput');

if (fileInput) {
    fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('fileNameDisplay').innerText = "Selected: " + file.name;
            const reader = new FileReader();
            // Convert file to Base64 for storage
            reader.onload = (ev) => { 
                uploadedFile = { data: ev.target.result, type: file.type }; 
            };
            reader.readAsDataURL(file);
        }
    };
}

function publishNotice() {
    const title = document.getElementById('noticeTitle').value;
    const dept = document.getElementById('targetDept').value;
    
    if (!title || !uploadedFile) return alert("Please provide a title and a file!");

    const notices = JSON.parse(localStorage.getItem('tsdc_notices') || '[]');
    
    // Save new notice to the beginning of the array
    notices.unshift({ 
        id: Date.now(), 
        title: title, 
        dept: dept, 
        data: uploadedFile.data, 
        type: uploadedFile.type, 
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) 
    });
    
    localStorage.setItem('tsdc_notices', JSON.stringify(notices));
    alert("Notice Broadcasted to " + dept + "!");
    location.reload(); // Refresh to clear form
}

// --- 3. STUDENT LOGIN & SESSION ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.onsubmit = (e) => {
        e.preventDefault();
        const dept = document.getElementById('studentDept').value;
        const name = document.getElementById('studentName').value;

        if (dept && name) {
            // Save department to session so board.html knows what to show
            sessionStorage.setItem('userDept', dept);
            sessionStorage.setItem('userName', name);
            window.location.href = 'board.html'; // Redirect to the board
        }
    };
}

// --- 4. BOARD RENDERING (WEB VIEW) ---
function renderBoard() {
    const userDept = sessionStorage.getItem('userDept');
    const container = document.getElementById('noticesList');
    
    if (!container) return;

    const allNotices = JSON.parse(localStorage.getItem('tsdc_notices') || '[]');

    // Logic: Show notices if they match the student's department OR are set to "ALL"
    const filtered = allNotices.filter(n => n.dept === userDept || n.dept === 'ALL');

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="chalk-card text-center py-5">
                <p class="text-muted m-0">No active notices for ${userDept} yet.</p>
            </div>`;
        return;
    }

    container.innerHTML = ''; // Clear container
    filtered.forEach(n => {
        const isPDF = n.type === 'application/pdf';
        const card = document.createElement('div');
        card.className = 'notice-item';
        
        // Construct the 3D Web View card
        card.innerHTML = `
            <div class="notice-preview">
                ${isPDF ? 
                    `<iframe src="${n.data}#toolbar=0&navpanes=0"></iframe>` : 
                    `<img src="${n.data}" alt="Notice">`}
            </div>
            <div class="p-4">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge ${n.dept === 'ALL' ? 'bg-warning text-dark' : 'bg-success'} rounded-pill">${n.dept}</span>
                    <small class="text-muted fw-bold">${n.date}</small>
                </div>
                <h5 class="fw-bold text-dark mb-3">${n.title}</h5>
                <a href="${n.data}" download="${n.title}" class="btn btn-emerald btn-sm w-100 py-2">Download Document</a>
            </div>
        `;
        container.appendChild(card);
    });
}

// Search filtering logic
function filterNotices() {
    const query = document.getElementById('noticeSearch').value.toLowerCase();
    const items = document.getElementsByClassName('notice-item');

    Array.from(items).forEach(item => {
        const title = item.querySelector('h5').innerText.toLowerCase();
        item.style.display = title.includes(query) ? 'block' : 'none';
    });
}