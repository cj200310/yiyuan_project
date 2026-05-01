from app import db
from datetime import datetime

class WindowOperation(db.Model):
    __tablename__ = 'window_operations'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    device_id = db.Column(db.Integer, db.ForeignKey('devices.id', ondelete='CASCADE'), nullable=False, comment='设备ID')
    operation_type = db.Column(db.Enum('auto', 'manual'), nullable=False, comment='操作类型：auto-自动，manual-手动')
    trigger_condition = db.Column(db.String(255), comment='触发条件（自动模式下）')
    angle = db.Column(db.Integer, nullable=False, comment='开窗角度（0-180°）')
    timestamp = db.Column(db.DATETIME, nullable=False, comment='操作时间')
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'device_name': self.device.name if self.device else None,
            'operation_type': self.operation_type,
            'trigger_condition': self.trigger_condition,
            'angle': self.angle,
            'timestamp': self.timestamp.strftime('%Y-%m-%d %H:%M:%S') if self.timestamp else None,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }
