-- 测试数据脚本

-- 1. 添加科室数据
INSERT INTO departments (name, type) VALUES
('内科病房', 'ward'),
('外科病房', 'ward'),
('检验科', 'non_ward'),
('药房', 'non_ward'),
('手术室', 'non_ward')
ON DUPLICATE KEY UPDATE name = VALUES(name), type = VALUES(type);

-- 2. 添加用户数据
-- 密码使用 MD5 加密，实际项目中应该使用更安全的加密方式
INSERT INTO users (account, password_hash, nickname, department_id, role) VALUES
('admin', MD5('admin123'), '管理员', 1, 'admin'),
('doctor1', MD5('doctor123'), '内科医生', 1, 'user'),
('doctor2', MD5('doctor123'), '外科医生', 2, 'user'),
('lab', MD5('lab123'), '检验员', 3, 'user')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), nickname = VALUES(nickname), department_id = VALUES(department_id), role = VALUES(role);

-- 3. 添加设备数据
INSERT INTO devices (device_id, department_id, name, ip_address, port, status, auto_window_angle) VALUES
('DEV-001', 1, '内科病房1号窗', '192.168.1.100', 8080, 'online', 90),
('DEV-002', 1, '内科病房2号窗', '192.168.1.101', 8080, 'online', 90),
('DEV-003', 2, '外科病房1号窗', '192.168.1.102', 8080, 'online', 90),
('DEV-004', 3, '检验科通风窗', '192.168.1.103', 8080, 'online', 90)
ON DUPLICATE KEY UPDATE department_id = VALUES(department_id), name = VALUES(name), ip_address = VALUES(ip_address), port = VALUES(port), status = VALUES(status), auto_window_angle = VALUES(auto_window_angle);

-- 4. 添加环境数据
INSERT INTO environment_data (device_id, temperature, humidity, co_concentration, flame_detected, light_intensity, timestamp) VALUES
(1, 25.5, 55, 15, FALSE, 300, NOW() - INTERVAL 1 HOUR),
(1, 26.0, 56, 18, FALSE, 320, NOW() - INTERVAL 30 MINUTE),
(1, 26.5, 57, 25, FALSE, 350, NOW() - INTERVAL 10 MINUTE),
(2, 24.5, 50, 5, FALSE, 280, NOW() - INTERVAL 45 MINUTE),
(3, 25.0, 52, 8, FALSE, 310, NOW() - INTERVAL 20 MINUTE),
(4, 23.5, 48, 3, FALSE, 250, NOW() - INTERVAL 15 MINUTE)
ON DUPLICATE KEY UPDATE temperature = VALUES(temperature), humidity = VALUES(humidity), co_concentration = VALUES(co_concentration), flame_detected = VALUES(flame_detected), light_intensity = VALUES(light_intensity), timestamp = VALUES(timestamp);

-- 5. 添加报警数据
-- CO超标报警
INSERT INTO alerts (device_id, alert_type, message, status, timestamp) VALUES
(1, 'co_exceed', 'CO浓度超标: 25', 'unprocessed', NOW() - INTERVAL 10 MINUTE),
(1, 'co_exceed', 'CO浓度超标: 18', 'viewed', NOW() - INTERVAL 30 MINUTE),
(1, 'co_exceed', 'CO浓度超标: 15', 'processed', NOW() - INTERVAL 1 HOUR);

-- 火焰报警
INSERT INTO alerts (device_id, alert_type, message, status, timestamp) VALUES
(2, 'flame', '检测到火焰', 'unprocessed', NOW() - INTERVAL 5 MINUTE);

-- 温湿度异常报警
INSERT INTO alerts (device_id, alert_type, message, status, timestamp) VALUES
(3, 'temp_humidity_abnormal', '温度异常: 28.5℃', 'processed', NOW() - INTERVAL 45 MINUTE),
(4, 'temp_humidity_abnormal', '湿度异常: 35%', 'false_alarm', NOW() - INTERVAL 2 HOUR);

-- 6. 添加系统配置数据
INSERT INTO system_configs (config_key, config_value, description) VALUES
('co_threshold', '10', 'CO浓度报警阈值'),
('temp_min', '18', '温度最小值（℃）'),
('temp_max', '28', '温度最大值（℃）'),
('humidity_min', '40', '湿度最小值（%）'),
('humidity_max', '60', '湿度最大值（%）'),
('flame_sensitivity', '500', '火焰检测灵敏度'),
('auto_window_angle_co', '90', 'CO超标时自动开窗角度'),
('auto_window_angle_temp', '60', '温度异常时自动开窗角度'),
('auto_window_angle_humidity', '45', '湿度异常时自动开窗角度')
ON DUPLICATE KEY UPDATE config_value = VALUES(config_value), description = VALUES(description);
