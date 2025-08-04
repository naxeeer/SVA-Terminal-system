
## System Design: Student Verification Assistant (SVA)

### 1. Database Schema

The database will consist of the following tables:

**Students**
- `student_id` (Primary Key, Auto-increment)
- `name` (String)
- `class` (String)
- `department` (String)
- `faculty` (String)
- `student_image_path` (String) - Path to the student's picture for face verification.
- `fingerprint_data` (String) - The fingerprint data.

**Courses**
- `course_id` (Primary Key, Auto-increment)
- `course_name` (String)
- `course_code` (String, Unique)

**Exams**
- `exam_id` (Primary Key, Auto-increment)
- `course_id` (Foreign Key to Courses)
- `exam_date` (Date)

**Registrations**
- `registration_id` (Primary Key, Auto-increment)
- `student_id` (Foreign Key to Students)
- `course_id` (Foreign Key to Courses)

**Attendance**
- `attendance_id` (Primary Key, Auto-increment)
- `exam_id` (Foreign Key to Exams)
- `student_id` (Foreign Key to Students)
- `timestamp` (DateTime)




### 2. API Endpoints for Arduino Communication

The Arduino Mega will communicate with the web application via RESTful API endpoints. These endpoints will facilitate student verification and attendance logging.

**Endpoint 1: Student Face Verification**
- **URL:** `/api/verify_face`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "image_data": "<base64_encoded_image>"
  }
  ```
- **Response:**
  - **Success (Student Found):**
    ```json
    {
      "status": "success",
      "student_id": "<student_id>",
      "name": "<student_name>",
      "class": "<student_class>",
      "department": "<student_department>",
      "faculty": "<student_faculty>",
      "registered_courses": [
        {"course_id": "<course_id>", "course_name": "<course_name>", "course_code": "<course_code>"}
      ],
      "exam_course_id": "<exam_course_id>" // The course ID of the exam being written
    }
    ```
  - **Failure (Student Not Found):**
    ```json
    {
      "status": "error",
      "message": "Student not found or face not recognized."
    }
    ```

**Endpoint 2: Student Fingerprint Verification**
- **URL:** `/api/verify_fingerprint`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "student_id": "<student_id>",
    "fingerprint_data": "<fingerprint_data>"
  }
  ```
- **Response:**
  - **Success (Fingerprint Matched):**
    ```json
    {
      "status": "success",
      "message": "Fingerprint matched. Identity confirmed."
    }
    ```
  - **Failure (Fingerprint Mismatch):**
    ```json
    {
      "status": "error",
      "message": "Fingerprint mismatch or student ID not found."
    }
    ```

**Endpoint 3: Log Attendance**
- **URL:** `/api/log_attendance`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "student_id": "<student_id>",
    "exam_id": "<exam_id>"
  }
  ```
- **Response:**
  - **Success:**
    ```json
    {
      "status": "success",
      "message": "Attendance logged successfully."
    }
    ```
  - **Failure:**
    ```json
    {
      "status": "error",
      "message": "Failed to log attendance."
    }
    ```




### 3. System Architecture

The SVA system will be composed of the following components:

- **Frontend:** A web-based interface built with Flask and HTML/CSS/JavaScript for administrators to manage students, courses, and exams. It will also allow for downloading attendance records.
- **Backend:** A Flask web application that will serve the frontend, handle API requests from the Arduino, and interact with the database.
- **Database:** A relational database (e.g., SQLite for development, PostgreSQL for production) to store all the data.
- **Arduino Terminal:** An Arduino Mega with a camera and fingerprint scanner that will be used to verify students during exams. It will communicate with the backend via the REST API.

**Workflow:**

1.  **Admin:** The administrator uses the web interface to add/edit student information (including pictures and fingerprint data), courses, and the exam for the day.
2.  **Student:** The student stands in front of the Arduino terminal.
3.  **Face Scan:** The OV7670 camera scans the student's face.
4.  **API Call 1 (Face Verification):** The Arduino sends the captured image to the backend's `/api/verify_face` endpoint.
5.  **Backend Processing 1:** The backend receives the image, uses a face recognition library to compare it with the images in the database, and if a match is found, returns the student's information and the current exam's course ID.
6.  **Display Info:** The Arduino displays the student's information on the TFT screen.
7.  **Course Check:** The Arduino checks if the student is registered for the course being examined.
8.  **Fingerprint Scan:** If the course is registered, the Arduino prompts the student to scan their fingerprint.
9.  **API Call 2 (Fingerprint Verification):** The Arduino sends the student's ID and the scanned fingerprint data to the backend's `/api/verify_fingerprint` endpoint.
10. **Backend Processing 2:** The backend compares the received fingerprint data with the stored data for that student.
11. **Approval/Rejection:** If the fingerprint matches, the backend returns a success message. Otherwise, it returns an error.
12. **Display Result:** The Arduino displays "Approved" or the specific error message on the screen.
13. **API Call 3 (Log Attendance):** If approved, the Arduino sends a request to the `/api/log_attendance` endpoint to record the student's attendance.
14. **Next Student:** The system is ready for the next student.


