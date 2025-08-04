from flask_sqlalchemy import SQLAlchemy
from src.models.user import db

class Registration(db.Model):
    registration_id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('student.student_id'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('course.course_id'), nullable=False)
    
    student = db.relationship('Student', backref=db.backref('registrations', lazy=True))
    course = db.relationship('Course', backref=db.backref('registrations', lazy=True))

    def __repr__(self):
        return f'<Registration {self.registration_id}>'

    def to_dict(self):
        return {
            'registration_id': self.registration_id,
            'student_id': self.student_id,
            'course_id': self.course_id,
            'student': self.student.to_dict() if self.student else None,
            'course': self.course.to_dict() if self.course else None
        }

