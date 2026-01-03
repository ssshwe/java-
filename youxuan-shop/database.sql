-- 创建数据库
CREATE DATABASE IF NOT EXISTS youxuan_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE youxuan_shop;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(50) NOT NULL,
    address VARCHAR(200),
    is_admin BOOLEAN DEFAULT FALSE,
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建商品表
CREATE TABLE IF NOT EXISTS goods (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    picture_url VARCHAR(200),
    release_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 创建购物车表
CREATE TABLE IF NOT EXISTS cart (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    good_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (good_id) REFERENCES goods(id),
    UNIQUE KEY uk_user_good (user_id, good_id)
);

-- 创建订单表
CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10, 2) NOT NULL,
    status BOOLEAN DEFAULT FALSE,
    address VARCHAR(200) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 创建订单商品关联表
CREATE TABLE IF NOT EXISTS orders_goods (
    order_id INT NOT NULL,
    good_id INT NOT NULL,
    purchase_quantity INT NOT NULL,
    PRIMARY KEY (order_id, good_id),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (good_id) REFERENCES goods(id)
);

-- 插入测试数据
-- 插入管理员用户
INSERT INTO users (name, password, address, is_admin) VALUES ('admin', 'admin123', '管理员地址', TRUE);

-- 插入普通用户
INSERT INTO users (name, password, address) VALUES ('user1', 'password1', '用户1地址');

-- 插入测试商品
INSERT INTO goods (name, price, picture_url) VALUES 
('iPhone 15', 7999.00, 'iphone15.jpg'),
('华为 Mate 60', 6999.00, 'mate60.jpg'),
('小米 14', 4999.00, 'xiaomi14.jpg'),
('联想拯救者', 8999.00, 'legion.jpg'),
('iPad Pro', 5999.00, 'ipad.jpg'),
('机械键盘', 399.00, 'keyboard.jpg'),
('显示器', 1499.00, 'monitor.jpg'),
('PS5', 3899.00, 'ps5.jpg'),
('牛奶', 59.90, 'milk.jpg');
