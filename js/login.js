// 登录/注册页专属脚本：实现所有交互功能
document.addEventListener('DOMContentLoaded', function() {
    // 1. 获取页面所有需要操作的元素
    // 标签页相关元素
    const tabItems = document.querySelectorAll('.tab-item'); // 登录/注册标签
    const tabContents = document.querySelectorAll('.tab-content'); // 表单内容

    // 登录表单相关元素
    const loginForm = document.getElementById('login-form'); // 登录表单
    const loginPhone = document.getElementById('login-phone'); // 登录手机号输入框
    const loginCode = document.getElementById('login-code'); // 登录验证码输入框
    const getLoginCodeBtn = document.getElementById('get-login-code'); // 登录获取验证码按钮
    const loginPhoneError = document.getElementById('login-phone-error'); // 手机号错误提示
    const loginCodeError = document.getElementById('login-code-error'); // 验证码错误提示

    // 注册表单相关元素
    const registerForm = document.getElementById('register-form'); // 注册表单
    const registerPhone = document.getElementById('register-phone'); // 注册手机号输入框
    const registerCode = document.getElementById('register-code'); // 注册验证码输入框
    const getRegisterCodeBtn = document.getElementById('get-register-code'); // 注册获取验证码按钮
    const registerPwd = document.getElementById('register-pwd'); // 注册密码输入框
    const registerPhoneError = document.getElementById('register-phone-error'); // 注册手机号错误提示
    const registerCodeError = document.getElementById('register-code-error'); // 注册验证码错误提示
    const registerPwdError = document.getElementById('register-pwd-error'); // 密码错误提示
    const strengthItems = document.querySelectorAll('.strength-item'); // 密码强度进度条

    // 2. 标签页切换功能：点击登录/注册标签，显示对应表单
    tabItems.forEach(tab => {
        tab.addEventListener('click', function() {
            // 获取当前点击标签的标识（login/register）
            const tabName = this.getAttribute('data-tab');

            // 切换标签选中状态：移除所有标签的active类，给当前标签加active类
            tabItems.forEach(item => item.classList.remove('active'));
            this.classList.add('active');

            // 切换表单显示：移除所有表单的active类，给对应表单加active类
            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });

    // 3. 验证码倒计时功能（通用函数：传入按钮元素，实现60秒倒计时）
    function startCodeCountdown(btn) {
        const countdown = 60; // 倒计时秒数
        let seconds = countdown;

        btn.disabled = true; // 禁用按钮，防止重复点击
        btn.textContent = `重新发送(${seconds}s)`; // 显示倒计时文字

        // 定时器：每秒减少1秒，直到0秒
        const timer = setInterval(() => {
            seconds--;
            btn.textContent = `重新发送(${seconds}s)`;

            // 倒计时结束：恢复按钮状态
            if (seconds <= 0) {
                clearInterval(timer); // 清除定时器
                btn.disabled = false; // 启用按钮
                btn.textContent = '获取验证码'; // 恢复按钮文字
            }
        }, 1000); // 每1000毫秒（1秒）执行一次
    }

    // 4. 登录表单：获取验证码按钮点击事件
    getLoginCodeBtn.addEventListener('click', function() {
        const phone = loginPhone.value.trim(); // 获取手机号，去掉前后空格
        const phoneReg = /^1[3-9]\d{9}$/; // 手机号正则：1开头，第二位3-9，后面9位数字

        // 验证手机号格式
        if (!phoneReg.test(phone)) {
            loginPhoneError.style.display = 'block'; // 显示错误提示
            return; // 格式错误，不发送验证码
        }

        loginPhoneError.style.display = 'none'; // 手机号格式正确，隐藏错误提示
        startCodeCountdown(getLoginCodeBtn); // 启动倒计时

        // 模拟发送验证码（实际项目中会调用后端接口，这里仅做演示）
        console.log(`向手机号 ${phone} 发送登录验证码：123456`);
        alert(`验证码已发送到 ${phone}，验证码为：123456（仅演示）`);
    });

    // 5. 注册表单：获取验证码按钮点击事件
    getRegisterCodeBtn.addEventListener('click', function() {
        const phone = registerPhone.value.trim();
        const phoneReg = /^1[3-9]\d{9}$/;

        // 验证手机号格式
        if (!phoneReg.test(phone)) {
            registerPhoneError.style.display = 'block';
            return;
        }

        // 检查手机号是否已注册（从本地存储读取已注册用户）
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
        const isRegistered = registeredUsers.some(user => user.phone === phone);

        if (isRegistered) {
            registerPhoneError.textContent = '该手机号已注册';
            registerPhoneError.style.display = 'block';
            return;
        }

        registerPhoneError.style.display = 'none'; // 手机号可用，隐藏错误提示
        startCodeCountdown(getRegisterCodeBtn); // 启动倒计时

        // 模拟发送注册验证码
        console.log(`向手机号 ${phone} 发送注册验证码：654321`);
        alert(`验证码已发送到 ${phone}，验证码为：654321（仅演示）`);
    });

    // 6. 注册表单：密码强度检测（实时显示强度）
    registerPwd.addEventListener('input', function() {
        const pwd = this.value; // 获取当前输入的密码
        let strength = 0; // 密码强度：0=弱，1=中，2=强

        // 强度规则：
        // 1. 长度≥6 → 强度+1
        // 2. 包含字母+数字 → 强度+1
        // 3. 长度≥12 → 强度+1
        if (pwd.length >= 6) strength++;
        if (/[a-zA-Z]/.test(pwd) && /\d/.test(pwd)) strength++;
        if (pwd.length >= 12) strength++;

        // 更新强度进度条：根据强度显示对应数量的红色进度条
        strengthItems.forEach((item, index) => {
            if (index < strength) {
                item.classList.add('active'); // 激活进度条（红色）
            } else {
                item.classList.remove('active'); // 未激活（灰色）
            }
        });

        // 验证密码格式（6-16位字母+数字）
        const pwdReg = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{6,16}$/;
        if (!pwdReg.test(pwd)) {
            registerPwdError.style.display = 'block'; // 显示错误提示
        } else {
            registerPwdError.style.display = 'none'; // 格式正确，隐藏提示
        }
    });

    // 7. 登录表单提交事件（点击登录按钮）
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault(); // 阻止表单默认提交行为（避免刷新页面）

        const phone = loginPhone.value.trim();
        const code = loginCode.value.trim();
        const phoneReg = /^1[3-9]\d{9}$/;
        let isPass = true; // 验证是否通过

        // 1. 验证手机号格式
        if (!phoneReg.test(phone)) {
            loginPhoneError.style.display = 'block';
            isPass = false;
        } else {
            loginPhoneError.style.display = 'none';
        }

        // 2. 验证验证码（演示用固定验证码：123456）
        if (code !== '123456') {
            loginCodeError.style.display = 'block';
            isPass = false;
        } else {
            loginCodeError.style.display = 'none';
        }

        // 3. 验证用户是否已注册
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
        const user = registeredUsers.find(u => u.phone === phone);

        if (!user) {
            loginPhoneError.textContent = '该手机号未注册';
            loginPhoneError.style.display = 'block';
            isPass = false;
        }

        // 所有验证通过：执行登录逻辑
        if (isPass) {
            const rememberLogin = document.getElementById('remember-login').checked; // 是否记住登录

            // 保存登录状态到本地存储
            localStorage.setItem('currentUser', JSON.stringify({
                phone: phone,
                loginTime: new Date().getTime() // 登录时间（用于7天过期判断）
            }));

            // 记住登录状态：7天有效期（如果勾选）
            if (rememberLogin) {
                localStorage.setItem('rememberLogin', 'true');
            } else {
                localStorage.setItem('rememberLogin', 'false');
            }

            alert('登录成功！即将跳转到首页');
            window.location.href = '../index.html'; // 跳转到首页
        }
    });

    // 8. 注册表单提交事件（点击注册并登录按钮）
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault(); // 阻止默认提交

        const phone = registerPhone.value.trim();
        const code = registerCode.value.trim();
        const pwd = registerPwd.value.trim();
        const phoneReg = /^1[3-9]\d{9}$/;
        const pwdReg = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{6,16}$/;
        let isPass = true;

        // 1. 验证手机号格式
        if (!phoneReg.test(phone)) {
            registerPhoneError.style.display = 'block';
            isPass = false;
        } else {
            registerPhoneError.style.display = 'none';
        }

        // 2. 验证验证码（演示用固定验证码：654321）
        if (code !== '654321') {
            registerCodeError.style.display = 'block';
            isPass = false;
        } else {
            registerCodeError.style.display = 'none';
        }

        // 3. 验证密码格式
        if (!pwdReg.test(pwd)) {
            registerPwdError.style.display = 'block';
            isPass = false;
        } else {
            registerPwdError.style.display = 'none';
        }

        // 所有验证通过：执行注册逻辑
        if (isPass) {
            // 从本地存储读取已注册用户，添加新用户
            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
            registeredUsers.push({
                phone: phone,
                pwd: pwd, // 实际项目中会加密存储，这里仅演示
                registerTime: new Date().getTime()
            });

            // 保存新用户到本地存储
            localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

            // 自动登录：保存当前登录状态
            localStorage.setItem('currentUser', JSON.stringify({
                phone: phone,
                loginTime: new Date().getTime()
            }));
            localStorage.setItem('rememberLogin', 'true');

            alert('注册并登录成功！即将跳转到首页');
            window.location.href = '../index.html'; // 跳转到首页
        }
    });

    // 9. 更新购物车数量（从本地存储读取数据）
    updateCartCount();
});