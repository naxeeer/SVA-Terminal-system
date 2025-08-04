// Global variables
let students = [];
let courses = [];
let exams = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    updateCurrentDate();
    loadDashboardStats();
    loadStudents();
    loadCourses();
    loadExams();
    loadExamOptions();
});

// Update current date
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
}

// Show alert messages
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alertContainer');
    const alertId = 'alert-' + Date.now();
    
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" id="${alertId}" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    alertContainer.insertAdjacentHTML('beforeend', alertHTML);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        const alertElement = document.getElementById(alertId);
        if (alertElement) {
            const alert = new bootstrap.Alert(alertElement);
            alert.close();
        }
    }, 5000);
}

// API helper function
async function apiCall(url, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(url, options);
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        showAlert('API call failed: ' + error.message, 'danger');
        return null;
    }
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const [studentsData, coursesData, examsData] = await Promise.all([
            apiCall('/api/students'),
            apiCall('/api/courses'),
            apiCall('/api/exams')
        ]);
        
        document.getElementById('totalStudents').textContent = studentsData ? studentsData.length : 0;
        document.getElementById('totalCourses').textContent = coursesData ? coursesData.length : 0;
        document.getElementById('totalExams').textContent = examsData ? examsData.length : 0;
        
        // Get today's attendance (simplified - would need actual API endpoint)
        document.getElementById('todayAttendance').textContent = '0';
    } catch (error) {
        console.error('Failed to load dashboard stats:', error);
    }
}

// Student Management Functions
async function loadStudents() {
    const data = await apiCall('/api/students');
    if (data) {
        students = data;
        renderStudentsTable();
    }
}

function renderStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const row = `
            <tr>
                <td>${student.student_id}</td>
                <td>${student.name}</td>
                <td>${student.class}</td>
                <td>${student.department}</td>
                <td>${student.faculty}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="registerForCourse(${student.student_id})">
                        <i class="fas fa-book"></i> Register Course
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteStudent(${student.student_id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', row);
    });
}

function showAddStudentModal() {
    const modal = new bootstrap.Modal(document.getElementById('addStudentModal'));
    modal.show();
}

async function addStudent() {
    const form = document.getElementById('addStudentForm');
    const formData = new FormData(form);
    
    const studentData = {
        name: document.getElementById('studentName').value,
        class: document.getElementById('studentClass').value,
        department: document.getElementById('studentDepartment').value,
        faculty: document.getElementById('studentFaculty').value,
        fingerprint_data: document.getElementById('fingerprintData').value
    };
    
    const result = await apiCall('/api/students', 'POST', studentData);
    
    if (result && result.student_id) {
        // Upload photo if provided
        const photoFile = document.getElementById('studentPhoto').files[0];
        if (photoFile) {
            const photoFormData = new FormData();
            photoFormData.append('file', photoFile);
            
            await fetch(`/api/students/${result.student_id}/upload_image`, {
                method: 'POST',
                body: photoFormData
            });
        }
        
        showAlert('Student added successfully!');
        bootstrap.Modal.getInstance(document.getElementById('addStudentModal')).hide();
        form.reset();
        loadStudents();
        loadDashboardStats();
    } else {
        showAlert('Failed to add student', 'danger');
    }
}

async function deleteStudent(studentId) {
    if (confirm('Are you sure you want to delete this student?')) {
        const result = await apiCall(`/api/students/${studentId}`, 'DELETE');
        if (result) {
            showAlert('Student deleted successfully!');
            loadStudents();
            loadDashboardStats();
        }
    }
}

function registerForCourse(studentId) {
    document.getElementById('registerStudentId').value = studentId;
    loadCoursesForRegistration();
    const modal = new bootstrap.Modal(document.getElementById('registerCourseModal'));
    modal.show();
}

async function loadCoursesForRegistration() {
    const select = document.getElementById('registerCourse');
    select.innerHTML = '<option value="">Select a course</option>';
    
    courses.forEach(course => {
        const option = `<option value="${course.course_id}">${course.course_name} (${course.course_code})</option>`;
        select.insertAdjacentHTML('beforeend', option);
    });
}

async function registerStudentForCourse() {
    const studentId = document.getElementById('registerStudentId').value;
    const courseId = document.getElementById('registerCourse').value;
    
    if (!courseId) {
        showAlert('Please select a course', 'warning');
        return;
    }
    
    const result = await apiCall(`/api/students/${studentId}/register_course`, 'POST', {
        course_id: parseInt(courseId)
    });
    
    if (result) {
        showAlert('Student registered for course successfully!');
        bootstrap.Modal.getInstance(document.getElementById('registerCourseModal')).hide();
    }
}

// Course Management Functions
async function loadCourses() {
    const data = await apiCall('/api/courses');
    if (data) {
        courses = data;
        renderCoursesTable();
    }
}

function renderCoursesTable() {
    const tbody = document.getElementById('coursesTableBody');
    tbody.innerHTML = '';
    
    courses.forEach(course => {
        const row = `
            <tr>
                <td>${course.course_id}</td>
                <td>${course.course_name}</td>
                <td>${course.course_code}</td>
                <td>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteCourse(${course.course_id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', row);
    });
}

function showAddCourseModal() {
    const modal = new bootstrap.Modal(document.getElementById('addCourseModal'));
    modal.show();
}

async function addCourse() {
    const courseData = {
        course_name: document.getElementById('courseName').value,
        course_code: document.getElementById('courseCode').value
    };
    
    const result = await apiCall('/api/courses', 'POST', courseData);
    
    if (result) {
        showAlert('Course added successfully!');
        bootstrap.Modal.getInstance(document.getElementById('addCourseModal')).hide();
        document.getElementById('addCourseForm').reset();
        loadCourses();
        loadDashboardStats();
        loadExamOptions();
    }
}

async function deleteCourse(courseId) {
    if (confirm('Are you sure you want to delete this course?')) {
        const result = await apiCall(`/api/courses/${courseId}`, 'DELETE');
        if (result) {
            showAlert('Course deleted successfully!');
            loadCourses();
            loadDashboardStats();
        }
    }
}

// Exam Management Functions
async function loadExams() {
    const data = await apiCall('/api/exams');
    if (data) {
        exams = data;
        renderExamsTable();
    }
}

function renderExamsTable() {
    const tbody = document.getElementById('examsTableBody');
    tbody.innerHTML = '';
    
    exams.forEach(exam => {
        const courseName = exam.course ? exam.course.course_name : 'Unknown Course';
        const row = `
            <tr>
                <td>${exam.exam_id}</td>
                <td>${courseName}</td>
                <td>${exam.exam_date}</td>
                <td>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteExam(${exam.exam_id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', row);
    });
}

function showAddExamModal() {
    loadCoursesForExam();
    const modal = new bootstrap.Modal(document.getElementById('addExamModal'));
    modal.show();
}

async function loadCoursesForExam() {
    const select = document.getElementById('examCourse');
    select.innerHTML = '<option value="">Select a course</option>';
    
    courses.forEach(course => {
        const option = `<option value="${course.course_id}">${course.course_name} (${course.course_code})</option>`;
        select.insertAdjacentHTML('beforeend', option);
    });
}

async function addExam() {
    const examData = {
        course_id: parseInt(document.getElementById('examCourse').value),
        exam_date: document.getElementById('examDate').value
    };
    
    const result = await apiCall('/api/exams', 'POST', examData);
    
    if (result) {
        showAlert('Exam scheduled successfully!');
        bootstrap.Modal.getInstance(document.getElementById('addExamModal')).hide();
        document.getElementById('addExamForm').reset();
        loadExams();
        loadDashboardStats();
        loadExamOptions();
    }
}

async function deleteExam(examId) {
    if (confirm('Are you sure you want to delete this exam?')) {
        const result = await apiCall(`/api/exams/${examId}`, 'DELETE');
        if (result) {
            showAlert('Exam deleted successfully!');
            loadExams();
            loadDashboardStats();
        }
    }
}

// Attendance Management Functions
async function loadExamOptions() {
    const select = document.getElementById('examSelect');
    select.innerHTML = '<option value="">Select an exam to view attendance</option>';
    
    exams.forEach(exam => {
        const courseName = exam.course ? exam.course.course_name : 'Unknown Course';
        const option = `<option value="${exam.exam_id}">${courseName} - ${exam.exam_date}</option>`;
        select.insertAdjacentHTML('beforeend', option);
    });
}

async function loadAttendance() {
    const examId = document.getElementById('examSelect').value;
    const downloadBtn = document.getElementById('downloadBtn');
    
    if (!examId) {
        document.getElementById('attendanceTableBody').innerHTML = '';
        downloadBtn.disabled = true;
        return;
    }
    
    const data = await apiCall(`/api/exams/${examId}/attendance`);
    
    if (data) {
        renderAttendanceTable(data);
        downloadBtn.disabled = false;
    }
}

function renderAttendanceTable(attendanceRecords) {
    const tbody = document.getElementById('attendanceTableBody');
    tbody.innerHTML = '';
    
    attendanceRecords.forEach(record => {
        const student = record.student;
        const row = `
            <tr>
                <td>${student.student_id}</td>
                <td>${student.name}</td>
                <td>${student.class}</td>
                <td>${student.department}</td>
                <td>${new Date(record.timestamp).toLocaleString()}</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', row);
    });
}

function downloadAttendance() {
    const examId = document.getElementById('examSelect').value;
    if (examId) {
        window.open(`/api/exams/${examId}/attendance/download`, '_blank');
    }
}

