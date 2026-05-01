import socket
import threading
import json
from app.models.device import Device
from app.models.environment_data import EnvironmentData
from app.models.window_operation import WindowOperation
from app.models.alert import Alert
from app.models.manual_window_count import ManualWindowCount
from app.models.system_config import SystemConfig
from app import db
from datetime import datetime
import logging

# 配置日志（已修复错误）
logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger('tcp_server')

# 全局变量
clients = {}


class ClientHandler(threading.Thread):
    def __init__(self, client_socket, client_address, app):
        super().__init__()
        self.client_socket = client_socket
        self.client_address = client_address
        self.app = app
        self.device_id = None
        self.device = None

    def run(self):
        logger.info(f'新客户端连接: {self.client_address}')
        buffer = ''

        with self.app.app_context():
            try:
                while True:
                    data = self.client_socket.recv(1024)
                    if not data:
                        break

                    try:
                        data_str = data.decode('utf-8')
                        buffer += data_str
                        logger.info(f'接收到数据: {repr(data_str)}')

                        while '\n' in buffer or (buffer.count('{') == buffer.count('}') and buffer.count('{') > 0):
                            if '\n' in buffer:
                                line, buffer = buffer.split('\n', 1)
                            else:
                                line = buffer
                                buffer = ''

                            line = line.strip()
                            if line:
                                try:
                                    payload = json.loads(line)
                                    logger.info(f'解析JSON成功: payload_keys={list(payload.keys())}')

                                    if 'device_id' in payload:
                                        self.device_id = payload['device_id']
                                        logger.info(
                                            f'处理设备注册: device_id={self.device_id}, clients地址={id(clients)}')
                                        self.device = Device.query.filter_by(device_id=self.device_id).first()
                                        if self.device:
                                            self.device.status = 'online'
                                            self.device.ip_address = self.client_address[0]
                                            db.session.commit()
                                            logger.info(f'设备 {self.device_id} 已注册并在线')
                                        else:
                                            self.device = Device(
                                                device_id=self.device_id,
                                                device_name=f'设备 {self.device_id}',
                                                ip_address=self.client_address[0],
                                                status='online',
                                                max_retries=90
                                            )
                                            db.session.add(self.device)
                                            db.session.commit()
                                            logger.info(f'为设备 {self.device_id} 创建了新的设备记录')
                                        clients[self.device_id] = self.client_socket
                                        logger.info(
                                            f'客户端连接已保存到 clients 字典: {list(clients.keys())}, clients地址={id(clients)}')

                                    if 'environment_data' in payload and self.device:
                                        self.handle_environment_data(payload['environment_data'])

                                    elif 'window_operation' in payload:
                                        if self.device:
                                            logger.info(f'处理开窗操作: {payload["window_operation"]}')
                                            self.handle_window_operation(payload['window_operation'])
                                        else:
                                            logger.warning(
                                                f'设备未注册，window_operation: {payload["window_operation"]}')

                                    elif 'manual_window_count' in payload:
                                        if self.device:
                                            logger.info(f'处理手动计数: {payload["manual_window_count"]}')
                                            self.handle_manual_window_count(payload['manual_window_count'])
                                        else:
                                            logger.warning(
                                                f'设备未注册，manual_window_count: {payload["manual_window_count"]}')

                                    elif 'alert' in payload:
                                        self.handle_alert(payload['alert'])

                                    elif 'status' in payload:
                                        self.handle_device_status(payload['status'])

                                except json.JSONDecodeError as e:
                                    logger.error(f'JSON解析错误: {e}')
                                except Exception as e:
                                    logger.error(f'处理单条数据错误: {e}')

                    except Exception as e:
                        logger.error(f'接收数据错误: {e}')

            except Exception as e:
                logger.error(f'客户端处理错误: {e}')
            finally:
                if self.device_id:
                    if self.device:
                        self.device.status = 'offline'
                        db.session.commit()
                    if self.device_id in clients:
                        del clients[self.device_id]

                self.client_socket.close()
                logger.info(f'客户端断开连接: {self.client_address}')

    def handle_environment_data(self, data):
        if not self.device:
            logger.warning('设备未注册，无法处理环境数据')
            return

        temperature = data.get('temperature')
        humidity = data.get('humidity')
        co_concentration = data.get('co_concentration')
        flame_detected = data.get('flame_detected', False)
        light_intensity = data.get('light_intensity')
        timestamp_str = data.get('timestamp')

        if timestamp_str:
            timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        else:
            timestamp = datetime.utcnow()

        env_data = EnvironmentData(
            device_id=self.device.id,
            temperature=temperature,
            humidity=humidity,
            co_concentration=co_concentration,
            flame_detected=flame_detected,
            light_intensity=light_intensity,
            timestamp=timestamp
        )
        db.session.add(env_data)
        db.session.commit()
        logger.info(f'为设备 {self.device.device_id} 存储了环境数据')
        self.check_alerts(temperature, humidity, co_concentration, flame_detected)

    def handle_window_operation(self, data):
        if not self.device:
            logger.warning('设备未注册，无法处理开窗操作')
            return

        operation_type = data.get('operation_type')
        trigger_condition = data.get('trigger_condition')
        angle = data.get('angle')

        logger.info(f'解析开窗操作数据: operation_type={operation_type}, trigger={trigger_condition}, angle={angle}')

        if not operation_type or angle is None:
            logger.error(f'开窗操作数据不完整: {data}')
            return

        operation = WindowOperation(
            device_id=self.device.id,
            operation_type=operation_type,
            trigger_condition=trigger_condition,
            angle=angle,
            timestamp=datetime.utcnow()
        )
        db.session.add(operation)
        db.session.commit()
        logger.info(f'开窗操作已成功保存到数据库: device_id={self.device.id}, angle={angle}')

    def handle_manual_window_count(self, data):
        if not self.device:
            logger.warning('设备未注册，无法处理手动开窗计数')
            return

        count = data.get('count', 0)
        logger.info(f'解析手动计数数据: count={count}')

        manual_count = ManualWindowCount.query.filter_by(device_id=self.device.id).first()
        if not manual_count:
            manual_count = ManualWindowCount(
                device_id=self.device.id,
                count=count
            )
            db.session.add(manual_count)
        else:
            manual_count.count = count

        db.session.commit()

    def handle_alert(self, data):
        if not self.device:
            logger.warning('设备未注册，无法处理报警事件')
            return

        alert_type = data.get('alert_type')
        message = data.get('message')
        timestamp_str = data.get('timestamp')

        if timestamp_str:
            timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        else:
            timestamp = datetime.utcnow()

        alert = Alert(
            device_id=self.device.id,
            alert_type=alert_type,
            message=message,
            timestamp=timestamp
        )
        db.session.add(alert)
        db.session.commit()

        if self.device.department:
            department_type = self.device.department.type
            if department_type == 'ward':
                self.send_command({'type': 'alert_mode', 'mode': 'low_volume'})
            else:
                self.send_command({'type': 'alert_mode', 'mode': 'normal'})

    def handle_device_status(self, status):
        if not self.device:
            logger.warning('设备未注册，无法处理状态更新')
            return

        self.device.status = status
        db.session.commit()

    def check_alerts(self, temperature, humidity, co_concentration, flame_detected):
        if not self.device:
            return

        try:
            co_threshold = float(SystemConfig.query.filter_by(config_key='co_threshold').first().config_value)
            temp_min = float(SystemConfig.query.filter_by(config_key='temp_min').first().config_value)
            temp_max = float(SystemConfig.query.filter_by(config_key='temp_max').first().config_value)
            humidity_min = float(SystemConfig.query.filter_by(config_key='humidity_min').first().config_value)
            humidity_max = float(SystemConfig.query.filter_by(config_key='humidity_max').first().config_value)
        except Exception as e:
            logger.error(f'获取报警阈值错误: {e}')
            return

        if co_concentration and co_concentration > co_threshold:
            alert = Alert(
                device_id=self.device.id,
                alert_type='co_exceed',
                message=f'CO浓度超标: {co_concentration}',
                timestamp=datetime.utcnow()
            )
            db.session.add(alert)

        if flame_detected:
            alert = Alert(
                device_id=self.device.id,
                alert_type='flame',
                message='检测到火焰',
                timestamp=datetime.utcnow()
            )
            db.session.add(alert)

        temp_humidity_issues = []
        if temperature:
            if temperature < temp_min:
                temp_humidity_issues.append(f'温度过低: {temperature}℃')
            elif temperature > temp_max:
                temp_humidity_issues.append(f'温度过高: {temperature}℃')

        if humidity:
            if humidity < humidity_min:
                temp_humidity_issues.append(f'湿度过低: {humidity}%')
            elif humidity > humidity_max:
                temp_humidity_issues.append(f'湿度过高: {humidity}%')

        if temp_humidity_issues:
            alert = Alert(
                device_id=self.device.id,
                alert_type='temp_humidity_abnormal',
                message='; '.join(temp_humidity_issues),
                timestamp=datetime.utcnow()
            )
            db.session.add(alert)

        try:
            db.session.commit()
        except Exception as e:
            logger.error(f'提交报警错误: {e}')
            db.session.rollback()

    def send_command(self, command):
        """发送命令到设备（已修复：加换行符，去除JSON空格）"""
        if self.device_id and self.device_id in clients:
            try:
                # 关键修改：添加 separators 参数去除空格
                msg = json.dumps(command, separators=(',', ':')) + "\n"
                clients[self.device_id].send(msg.encode('utf-8'))
                logger.info(f'已发送命令到设备 {self.device_id}: {command}')
                return True
            except Exception as e:
                logger.error(f'发送命令错误: {e}')
                return False
        else:
            logger.warning(f'设备 {self.device_id} 未连接')
            return False


def send_command_to_device(device_id, command):
    """向指定设备发送命令（已修复：加换行符，去除JSON空格）"""
    logger.info(
        f'send_command_to_device 被调用: device_id={device_id}, 当前clients={list(clients.keys())}, clients地址={id(clients)}')
    if device_id in clients:
        try:
            # 关键修改：添加 separators 参数去除空格
            message = json.dumps(command, separators=(',', ':')) + "\n"
            clients[device_id].send(message.encode('utf-8'))
            logger.info(f'已发送命令到设备 {device_id}: {command}')
            return True
        except Exception as e:
            logger.error(f'发送命令错误: {e}')
            if device_id in clients:
                del clients[device_id]
            return False
    else:
        logger.warning(f'设备 {device_id} 未连接')
        return False


def start_tcp_server(app):
    global clients
    logger.info(f'TCP服务器启动时，clients字典地址: {id(clients)}')

    server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)

    host = '0.0.0.0'
    port = 8080
    server_socket.bind((host, port))

    server_socket.listen(5)
    logger.info(f'TCP服务端已启动，监听地址: {host}:{port}')

    try:
        while True:
            client_socket, client_address = server_socket.accept()
            handler = ClientHandler(client_socket, client_address, app)
            handler.start()

    except KeyboardInterrupt:
        logger.info('TCP服务端正在关闭...')
    except Exception as e:
        logger.error(f'TCP服务端错误: {e}')
    finally:
        server_socket.close()
        logger.info('TCP服务端已关闭')
