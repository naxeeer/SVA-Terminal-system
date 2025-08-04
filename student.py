from flask_sqlalchemy import SQLAlchemy
from src.models.user import db

class Student(db.Model):
    student_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    class_name = db.Column(db.String(50), nullable=False)
    department = db.Column(db.String(100), nullable=False)
    faculty = db.Column(db.String(100), nullable=False)
    student_image_path = db.Column(db.String(255), nullable=True)
    fingerprint_data = db.Column(db.Text, nullable=True)

    def __repr__(self):
        return f'<Student {self.name}>'

    def to_dict(self):
        return {
            'student_id': self.student_id,
            'name': self.name,
            'class': self.class_name,
            'department': self.department,
            'faculty': self.faculty,
            'student_image_path': self.student_image_path,
            'fingerprint_data': self.fingerprint_data
        }

