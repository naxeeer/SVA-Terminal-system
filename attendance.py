from flask_sqlalchemy import SQLAlchemy
from src.models.user import db
from datetime import datetime

class Attendance(db.Model):
    attendance_id = db.Column(db.Integer, primary_key=True)
    exam_id = db.Column(db.Integer, db.ForeignKey('exam.exam_id'), nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey('student.student_id'), nullable=False)
    timestamp = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    exam = db.relationship('Exam', backref=db.backref('attendance_records', lazy=True))
    student = db.relationship('Student', backref=db.backref('attendance_records', lazy=True))

    def __repr__(self):
        return f'<Attendance {self.attendance_id}>'

    def to_dict(self):
        return {
            'attendance_id': self.attendance_id,
            'exam_id': self.exam_id,
            'student_id': self.student_id,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'exam': self.exam.to_dict() if self.exam else None,
            'student': self.student.to_dict() if self.student else None
        }

