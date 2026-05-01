-- 医院智能开窗系统数据库表结构

-- 1. 科室表
CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL COMMENT '科室名称',
    type ENUM('ward', 'non_ward') NOT NULL COMMENT '科室类型：ward-病房，non_ward-非病房',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    account VARCHAR(50) UNIQUE COMMENT '登录账号',
    password_hash VARCHAR(255) COMMENT '密码哈希',
    nickname VARCHAR(50) NOT NULL COMMENT '用户昵称',
    avatar_url VARCHAR(255) COMMENT '头像URL',
    department_id INT COMMENT '所属科室ID，关联departments表',
    role ENUM('user', 'admin') NOT NULL DEFAULT 'user' COMMENT '角色：user-普通用户，admin-管理员',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. 设备表
CREATE TABLE IF NOT EXISTS devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(50) NOT NULL UNIQUE COMMENT '设备编号',
    department_id INT COMMENT '所属科室ID，关联departments表',
    name VARCHAR(100) NOT NULL COMMENT '设备名称',
    ip_address VARCHAR(50) COMMENT '设备IP地址',
    port INT COMMENT '设备端口',
    status ENUM('online', 'offline') DEFAULT 'offline' COMMENT '设备状态：online-在线，offline-离线',
    auto_window_angle INT DEFAULT 90 COMMENT '自动开窗基准角度（0-180°）',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. 环境数据表
CREATE TABLE IF NOT EXISTS environment_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL COMMENT '设备ID，关联devices表',
    temperature FLOAT COMMENT '温度（℃）',
    humidity FLOAT COMMENT '湿度（%）',
    co_concentration FLOAT COMMENT 'CO浓度',
    flame_detected BOOLEAN DEFAULT FALSE COMMENT '火焰检测状态',
    light_intensity INT COMMENT '光照强度',
    timestamp DATETIME NOT NULL COMMENT '数据采集时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. 开窗记录表
CREATE TABLE IF NOT EXISTS window_operations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL COMMENT '设备ID，关联devices表',
    operation_type ENUM('auto', 'manual') NOT NULL COMMENT '操作类型：auto-自动，manual-手动',
    trigger_condition VARCHAR(255) COMMENT '触发条件（自动模式下）',
    angle INT NOT NULL COMMENT '开窗角度（0-180°）',
    timestamp DATETIME NOT NULL COMMENT '操作时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. 报警事件表
CREATE TABLE IF NOT EXISTS alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL COMMENT '设备ID，关联devices表',
    alert_type ENUM('co_exceed', 'flame', 'temp_humidity_abnormal') NOT NULL COMMENT '报警类型：co_exceed-CO超标，flame-火焰，temp_humidity_abnormal-温湿度异常',
    message VARCHAR(255) NOT NULL COMMENT '报警信息',
    status ENUM('unprocessed', 'viewed', 'processed', 'false_alarm') DEFAULT 'unprocessed' COMMENT '处理状态：unprocessed-未处理，viewed-已查看，processed-已处理，false_alarm-误报',
    timestamp DATETIME NOT NULL COMMENT '报警时间',
    processed_by INT COMMENT '处理人ID，关联users表',
    processed_at DATETIME COMMENT '处理时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    FOREIGN KEY (processed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. 系统配置表
CREATE TABLE IF NOT EXISTS system_configs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(50) NOT NULL UNIQUE COMMENT '配置键',
    config_value VARCHAR(255) NOT NULL COMMENT '配置值',
    description VARCHAR(255) COMMENT '配置描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入默认系统配置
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

-- 8. 手动开窗计数表
CREATE TABLE IF NOT EXISTS manual_window_counts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL COMMENT '设备ID，关联devices表',
    count INT DEFAULT 0 COMMENT '手动开窗次数',
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;