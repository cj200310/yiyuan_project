from app import db
from datetime import datetime

class EnvironmentData(db.Model):
    __tablename__ = 'environment_data'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    device_id = db.Column(db.Integer, db.ForeignKey('devices.id', ondelete='CASCADE'), nullable=False, comment='设备ID')
    temperature = db.Column(db.Float, comment='温度（℃）')
    humidity = db.Column(db.Float, comment='湿度（%）')
    co_concentration = db.Column(db.Float, comment='CO浓度')
    flame_detected = db.Column(db.Boolean, default=False, comment='火焰检测状态')
    light_intensity = db.Column(db.Integer, comment='光照强度')
    timestamp = db.Column(db.DATETIME, nullable=False, comment='数据采集时间')
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'device_name': self.device.name if self.device else None,
            'temperature': self.temperature,
            'humidity': self.humidity,
            'co_concentration': self.co_concentration,
            'flame_detected': self.flame_detected,
            'light_intensity': self.light_intensity,
            'timestamp': self.timestamp.strftime('%Y-%m-%d %H:%M:%S') if self.timestamp else None,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }
