from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.student import Student
from src.models.course import Course
from src.models.exam import Exam
from src.models.registration import Registration
from src.models.attendance import Attendance
from datetime import datetime
import base64
import os

api_bp = Blueprint('api', __name__)

@api_bp.route('/verify_face', methods=['POST'])
def verify_face():
    """
    Arduino endpoint to verify student face
    Expected input: {"image_data": "base64_encoded_image"}
    """
    try:
        data = request.get_json()
        image_data = data.get('image_data')
        
        if not image_data:
            return jsonify({'status': 'error', 'message': 'No image data provided'}), 400
        
        # For demo purposes, we'll simulate face recognition
        # In a real implementation, you would use a face recognition library
        # to compare the image with stored student images
        
        # Get today's exam
        today = datetime.utcnow().date()
        today_exam = Exam.query.filter_by(exam_date=today).first()
        
        if not today_exam:
            return jsonify({'status': 'error', 'message': 'No exam scheduled for today'}), 404
        
        # For demo, we'll return the first student (in real implementation, use face recognition)
        # You would implement actual face recognition here
        student = Student.query.first()
        
        if not student:
            return jsonify({'status': 'error', 'message': 'Student not found or face not recognized'}), 404
        
        # Get student's registered courses
        registrations = Registration.query.filter_by(student_id=student.student_id).all()
        registered_courses = [reg.course.to_dict() for reg in registrations]
        
        # Check if student is registered for today's exam course
        is_registered = any(course['course_id'] == today_exam.course_id for course in registered_courses)
        
        response_data = {
            'status': 'success',
            'student_id': student.student_id,
            'name': student.name,
            'class': student.class_name,
            'department': student.department,
            'faculty': student.faculty,
            'registered_courses': registered_courses,
            'exam_course_id': today_exam.course_id,
            'is_registered_for_exam': is_registered
        }
        
        return jsonify(response_data)
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@api_bp.route('/verify_fingerprint', methods=['POST'])
def verify_fingerprint():
    """
    Arduino endpoint to verify student fingerprint
    Expected input: {"student_id": "123", "fingerprint_data": "fingerprint_template"}
    """
    try:
        data = request.get_json()
        student_id = data.get('student_id')
        fingerprint_data = data.get('fingerprint_data')
        
        if not student_id or not fingerprint_data:
            return jsonify({'status': 'error', 'message': 'Student ID and fingerprint data required'}), 400
        
        student = Student.query.get(student_id)
        
        if not student:
            return jsonify({'status': 'error', 'message': 'Student not found'}), 404
        
        # For demo purposes, we'll simulate fingerprint matching
        # In a real implementation, you would compare the fingerprint template
        # with the stored fingerprint data using appropriate algorithms
        
        if student.fingerprint_data and student.fingerprint_data == fingerprint_data:
            return jsonify({'status': 'success', 'message': 'Fingerprint matched. Identity confirmed.'})
        else:
            return jsonify({'status': 'error', 'message': 'Fingerprint mismatch or no fingerprint data stored'}), 401
            
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@api_bp.route('/log_attendance', methods=['POST'])
def log_attendance():
    """
    Arduino endpoint to log student attendance
    Expected input: {"student_id": "123", "exam_id": "456"}
    """
    try:
        data = request.get_json()
        student_id = data.get('student_id')
        exam_id = data.get('exam_id')
        
        if not student_id or not exam_id:
            return jsonify({'status': 'error', 'message': 'Student ID and exam ID required'}), 400
        
        # Check if student and exam exist
        student = Student.query.get(student_id)
        exam = Exam.query.get(exam_id)
        
        if not student:
            return jsonify({'status': 'error', 'message': 'Student not found'}), 404
        
        if not exam:
            return jsonify({'status': 'error', 'message': 'Exam not found'}), 404
        
        # Check if attendance already logged
        existing_attendance = Attendance.query.filter_by(exam_id=exam_id, student_id=student_id).first()
        
        if existing_attendance:
            return jsonify({'status': 'error', 'message': 'Attendance already logged for this student'}), 400
        
        # Log attendance
        new_attendance = Attendance(
            exam_id=exam_id,
            student_id=student_id,
            timestamp=datetime.utcnow()
        )
        
        db.session.add(new_attendance)
        db.session.commit()
        
        return jsonify({'status': 'success', 'message': 'Attendance logged successfully'})
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@api_bp.route('/get_today_exam', methods=['GET'])
def get_today_exam():
    """
    Arduino endpoint to get today's exam information
    """
    try:
        today = datetime.utcnow().date()
        exam = Exam.query.filter_by(exam_date=today).first()
        
        if exam:
            return jsonify({'status': 'success', 'exam': exam.to_dict()})
        else:
            return jsonify({'status': 'error', 'message': 'No exam scheduled for today'}), 404
            
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

