from flask_sqlalchemy import SQLAlchemy
from src.models.user import db
from datetime import datetime

class Exam(db.Model):
    exam_id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey('course.course_id'), nullable=False)
    exam_date = db.Column(db.Date, nullable=False, default=datetime.utcnow().date())
    
    course = db.relationship('Course', backref=db.backref('exams', lazy=True))

    def __repr__(self):
        return f'<Exam {self.exam_id} for Course {self.course_id}>'

    def to_dict(self):
        return {
            'exam_id': self.exam_id,
            'course_id': self.course_id,
            'exam_date': self.exam_date.isoformat() if self.exam_date else None,
            'course': self.course.to_dict() if self.course else None
        }

