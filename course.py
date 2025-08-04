from flask_sqlalchemy import SQLAlchemy
from src.models.user import db

class Course(db.Model):
    course_id = db.Column(db.Integer, primary_key=True)
    course_name = db.Column(db.String(100), nullable=False)
    course_code = db.Column(db.String(20), unique=True, nullable=False)

    def __repr__(self):
        return f'<Course {self.course_name}>'

    def to_dict(self):
        return {
            'course_id': self.course_id,
            'course_name': self.course_name,
            'course_code': self.course_code
        }

