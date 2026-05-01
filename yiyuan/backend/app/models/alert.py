from app import db
from datetime import datetime

class Alert(db.Model):
    __tablename__ = 'alerts'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    device_id = db.Column(db.Integer, db.ForeignKey('devices.id', ondelete='CASCADE'), nullable=False, comment='设备ID')
    alert_type = db.Column(db.Enum('co_exceed', 'flame', 'temp_humidity_abnormal'), nullable=False, comment='报警类型：co_exceed-CO超标，flame-火焰，temp_humidity_abnormal-温湿度异常')
    message = db.Column(db.String(255), nullable=False, comment='报警信息')
    status = db.Column(db.Enum('unprocessed', 'viewed', 'processed', 'false_alarm'), default='unprocessed', comment='处理状态：unprocessed-未处理，viewed-已查看，processed-已处理，false_alarm-误报')
    timestamp = db.Column(db.DATETIME, nullable=False, comment='报警时间')
    processed_by = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='SET NULL'), comment='处理人ID')
    processed_at = db.Column(db.DATETIME, comment='处理时间')
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    updated_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'device_name': self.device.name if self.device else None,
            'alert_type': self.alert_type,
            'message': self.message,
            'status': self.status,
            'timestamp': self.timestamp.strftime('%Y-%m-%d %H:%M:%S') if self.timestamp else None,
            'processed_by': self.processed_by,
            'processor_name': self.processor.nickname if self.processor else None,
            'processed_at': self.processed_at.strftime('%Y-%m-%d %H:%M:%S') if self.processed_at else None,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None,
            'updated_at': self.updated_at.strftime('%Y-%m-%d %H:%M:%S') if self.updated_at else None
        }
