# Java优选商城运行指南

## 1. 环境准备

### 1.1 安装MySQL数据库
- 下载地址：https://dev.mysql.com/downloads/mysql/
- 安装完成后，确保MySQL服务已启动
- 记住MySQL的用户名和密码（默认为root/root）

### 1.2 安装Java环境
- 确保已安装Java 17或以上版本
- 下载地址：https://www.oracle.com/java/technologies/downloads/
- 配置环境变量JAVA_HOME

### 1.3 安装Maven（可选，IDE已集成）
- 下载地址：https://maven.apache.org/download.cgi
- 配置环境变量MAVEN_HOME

## 2. 数据库配置

### 2.1 执行SQL脚本

**方法一：使用MySQL命令行**
1. 打开命令行工具（CMD或PowerShell）
2. 登录MySQL：
   ```bash
   mysql -u root -p
   ```
   然后输入密码（默认root）
3. 执行SQL脚本：
   ```bash
   source d:\java优选商城最终版本\youxuan-shop\database.sql
   ```

**方法二：使用MySQL Workbench**
1. 打开MySQL Workbench并连接到数据库
2. 点击"File" -> "Open SQL Script"
3. 选择`database.sql`文件
4. 点击"Execute"按钮（闪电图标）执行脚本

### 2.2 验证数据库

执行以下命令验证数据库和表是否创建成功：
```bash
mysql -u root -p -e "USE youxuan_shop; SHOW TABLES;"
```

应该会看到以下表：
```
+----------------------+
| Tables_in_youxuan_shop |
+----------------------+
| cart                 |
| goods                |
| orders               |
| orders_goods         |
| users                |
+----------------------+
```

## 3. 运行Spring Boot应用

### 3.1 方法一：使用IDE（推荐）

**使用IntelliJ IDEA：**
1. 打开项目文件夹 `d:\java优选商城最终版本\youxuan-shop`
2. 等待Maven依赖下载完成
3. 找到 `src/main/java/com/yxshop/Application.java` 文件
4. 右键点击该文件，选择"Run Application"
5. 等待应用启动，控制台会显示启动日志

**使用Eclipse：**
1. 导入Maven项目：File -> Import -> Maven -> Existing Maven Projects
2. 选择项目文件夹
3. 等待Maven依赖下载完成
4. 找到 `Application.java` 文件
5. 右键点击该文件，选择"Run As" -> "Java Application"

### 3.2 方法二：使用Maven命令

1. 打开命令行工具
2. 进入项目目录：
   ```bash
   cd d:\java优选商城最终版本\youxuan-shop
   ```
3. 使用Maven运行应用：
   ```bash
   mvn spring-boot:run
   ```

### 3.3 方法三：使用jar包运行

1. 先构建jar包：
   ```bash
   mvn clean package
   ```
2. 运行jar包：
   ```bash
   java -jar target/youxuan-shop-0.0.1-SNAPSHOT.jar
   ```

## 4. 访问应用

应用启动成功后，可以通过浏览器访问：

### 4.1 前端页面
- 首页：http://localhost:8080
- 登录页：http://localhost:8080/login.html
- 注册页：http://localhost:8080/register.html
- 购物车：http://localhost:8080/cart.html
- 订单页：http://localhost:8080/order.html
- 管理员商品管理：http://localhost:8080/admin/good.html
- 管理员订单管理：http://localhost:8080/admin/order.html

### 4.2 测试账号

**管理员账号：**
- 用户名：admin
- 密码：admin123

**普通用户账号：**
- 用户名：user1
- 密码：password1

## 5. 常见问题与解决方案

### 5.1 数据库连接失败

**错误信息：**
```
com.mysql.cj.jdbc.exceptions.CommunicationsException: Communications link failure
```

**解决方案：**
1. 检查MySQL服务是否已启动
2. 检查`application.properties`中的数据库配置是否正确
3. 确保MySQL允许远程连接（如果使用远程数据库）

### 5.2 Maven依赖下载失败

**解决方案：**
1. 检查网络连接
2. 清理Maven缓存：
   ```bash
   mvn clean install -U
   ```
3. 更换Maven镜像源

### 5.3 端口被占用

**错误信息：**
```
Web server failed to start. Port 8080 was already in use.
```

**解决方案：**
1. 关闭占用8080端口的应用
2. 或者修改`application.properties`中的端口：
   ```properties
   server.port=8081
   ```

## 6. API接口测试

可以使用Postman或curl工具测试API接口。例如：

### 6.1 用户登录
```bash
curl -X POST http://localhost:8080/user/login -d "name=user1&password=password1"
```

### 6.2 获取商品列表
```bash
curl http://localhost:8080/good/list
```

### 6.3 添加商品到购物车
```bash
curl -X POST http://localhost:8080/cart/add -d "goodId=1&quantity=2"
```

## 7. 停止应用

### 7.1 IDE中运行
- 直接点击停止按钮

### 7.2 命令行运行
- 按 `Ctrl + C` 组合键

### 7.3 jar包运行
- 按 `Ctrl + C` 组合键

## 8. 项目结构说明

```
youxuan-shop/
├── src/
│   ├── main/
│   │   ├── java/com/yxshop/          # Java代码
│   │   │   ├── config/               # 配置类
│   │   │   ├── controller/           # 控制器（API接口）
│   │   │   ├── entity/               # 实体类（数据模型）
│   │   │   ├── interceptor/          # 拦截器（登录验证）
│   │   │   ├── mapper/               # Mapper接口（数据库操作）
│   │   │   ├── service/              # 服务层（业务逻辑）
│   │   │   └── Application.java      # 应用入口
│   │   └── resources/                # 资源文件
│   │       ├── mapper/               # MyBatis映射文件
│   │       ├── static/               # 静态资源（CSS、JS、图片）
│   │       ├── templates/            # Thymeleaf模板文件
│   │       └── application.properties # 配置文件
│   └── test/                         # 测试代码
├── database.sql                      # 数据库脚本
├── pom.xml                           # Maven依赖配置
└── project_summary.txt               # 项目总结
```

## 9. 功能说明

### 9.1 用户功能
- 注册、登录、退出
- 浏览商品
- 加入购物车
- 管理购物车
- 下单
- 查看订单

### 9.2 管理员功能
- 商品管理（上架、修改、删除）
- 订单管理（查看、发货）

## 10. 后续开发建议

1. 密码加密存储（当前为明文存储）
2. 添加商品分类功能
3. 实现订单支付功能
4. 添加用户评价功能
5. 实现商品搜索功能
6. 添加购物车商品数量修改功能
7. 实现商品库存管理
8. 添加分页功能
9. 优化前端页面设计
10. 添加日志记录

---

以上就是Java优选商城的运行指南，希望对你有所帮助！如有问题，请随时联系。