// 个人中心页专属脚本：验证登录状态、展示用户信息、订单列表、退出登录
document.addEventListener('DOMContentLoaded', function() {
    // 1. 获取页面所有需要操作的元素
    const userNotLoginEl = document.getElementById('user-not-login'); // 未登录状态容器
    const userLoggedInEl = document.getElementById('user-logged-in'); // 已登录状态容器
    const userPhoneEl = document.getElementById('user-phone'); // 登录手机号显示
    const logoutBtnEl = document.getElementById('logout-btn'); // 退出登录按钮
    const ordersEmptyEl = document.getElementById('orders-empty'); // 订单为空提示
    const orderListEl = document.getElementById('order-list'); // 订单列表容器
    const filterBtnsEl = document.querySelectorAll('.filter-btn'); // 订单筛选按钮
    // 地址管理相关元素
    const addAddressBtnEl = document.getElementById('add-address-btn'); // 新增地址按钮
    const addressListEl = document.getElementById('address-list'); // 地址列表容器
    const addressEmptyEl = document.getElementById('address-empty'); // 地址为空提示
    const addressModalEl = document.getElementById('address-modal'); // 地址编辑弹窗
    const modalTitleEl = document.getElementById('modal-title'); // 弹窗标题
    const addressFormEl = document.getElementById('address-form'); // 地址表单
    const addressIdEl = document.getElementById('address-id'); // 地址ID隐藏字段
    const recipientNameEl = document.getElementById('recipient-name'); // 收货人输入框
    const recipientPhoneEl = document.getElementById('recipient-phone'); // 手机号输入框
    const addressProvinceEl = document.getElementById('address-province'); // 省份城市输入框
    const addressDetailEl = document.getElementById('address-detail'); // 详细地址输入框
    const addressZipcodeEl = document.getElementById('address-zipcode'); // 邮政编码输入框
    const isDefaultEl = document.getElementById('is-default'); // 设置默认地址复选框
    const cancelBtnEl = document.getElementById('cancel-btn'); // 取消按钮

    // 2. 初始化个人中心：验证登录状态
    function initUserCenter() {
        checkLoginStatus(); // 检查用户是否登录
        updateCartCount(); // 更新导航栏购物车数量
        generateMockOrders(); // 生成模拟订单数据（实际项目从后端获取）

        // 新增：初始化地址管理（已登录时才加载）
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const rememberLogin = localStorage.getItem('rememberLogin') === 'true';
    if (currentUser && (rememberLogin || isLoginValid(currentUser.loginTime))) {
        initAddressManagement();
    }
}

    // 3. 检查用户登录状态（从本地存储读取）
    function checkLoginStatus() {
        // 从本地存储读取当前登录用户信息
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        // 从本地存储读取"记住登录"状态
        const rememberLogin = localStorage.getItem('rememberLogin') === 'true';

        // 判断是否登录：有用户信息 +（记住登录 或 登录时间未过期）
        if (currentUser && (rememberLogin || isLoginValid(currentUser.loginTime))) {
            // 已登录：显示已登录状态，隐藏未登录状态
            userNotLoginEl.style.display = 'none';
            userLoggedInEl.style.display = 'block';
            // 显示登录手机号（中间4位打码，保护隐私）
            userPhoneEl.textContent = formatPhone(currentUser.phone);
            // 渲染订单列表（默认显示全部订单）
            renderOrders('all');
        } else {
            // 未登录：显示未登录状态，隐藏已登录状态
            userNotLoginEl.style.display = 'block';
            userLoggedInEl.style.display = 'none';
            // 清除过期的登录状态
            localStorage.removeItem('currentUser');
        }
    }

    // 4. 验证登录是否有效（7天有效期）
    function isLoginValid(loginTime) {
        const now = new Date().getTime(); // 当前时间戳（毫秒）
        const sevenDays = 7 * 24 * 60 * 60 * 1000; // 7天的毫秒数（604800000）
        // 登录时间 + 7天 > 当前时间 → 未过期
        return loginTime + sevenDays > now;
    }

    // 5. 手机号格式化：中间4位打码（例如：138****8000）
    function formatPhone(phone) {
        if (!phone) return '';
        // 正则替换：第4-7位数字改为*
        return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3');
    }

    // 6. 生成模拟订单数据（实际项目从后端接口获取，这里仅演示）
    function generateMockOrders() {
        // 从本地存储读取已有的模拟订单
        let mockOrders = JSON.parse(localStorage.getItem('mockOrders'));
        // 如果没有模拟订单，生成3个测试订单
        if (!mockOrders) {
            // 从goods.json读取商品数据，用于生成订单商品
            fetch('../database/goods.json')
                .then(response => response.json())
                .then(data => {
                    const goodsList = data.goodsList; // 所有商品列表
                    // 生成3个模拟订单
                    mockOrders = [
                        {
                            id: 'OD' + Date.now() + '001', // 订单号（唯一）
                            createTime: Date.now() - 3600 * 1000, // 订单创建时间（1小时前）
                            status: 'pending', // 订单状态：待付款
                            goods: [ // 订单中的商品
                                {
                                    id: goodsList[0].id,
                                    name: goodsList[0].name,
                                    price: goodsList[0].price,
                                    imgUrl: goodsList[0].imgUrl,
                                    quantity: 1
                                }
                            ],
                            totalPrice: goodsList[0].price * 1 // 订单总价
                        },
                        {
                            id: 'OD' + Date.now() + '002',
                            createTime: Date.now() - 24 * 3600 * 1000, // 24小时前
                            status: 'paid', // 已付款
                            goods: [
                                {
                                    id: goodsList[1].id,
                                    name: goodsList[1].name,
                                    price: goodsList[1].price,
                                    imgUrl: goodsList[1].imgUrl,
                                    quantity: 1
                                }
                            ],
                            totalPrice: goodsList[1].price * 1
                        },
                        {
                            id: 'OD' + Date.now() + '003',
                            createTime: Date.now() - 3 * 24 * 3600 * 1000, // 3天前
                            status: 'completed', // 已完成
                            goods: [
                                {
                                    id: goodsList[2].id,
                                    name: goodsList[2].name,
                                    price: goodsList[2].price,
                                    imgUrl: goodsList[2].imgUrl,
                                    quantity: 1
                                },
                                {
                                    id: goodsList[3].id,
                                    name: goodsList[3].name,
                                    price: goodsList[3].price,
                                    imgUrl: goodsList[3].imgUrl,
                                    quantity: 1
                                }
                            ],
                            totalPrice: goodsList[2].price + goodsList[3].price
                        }
                    ];
                    // 保存模拟订单到本地存储（下次打开不重复生成）
                    localStorage.setItem('mockOrders', JSON.stringify(mockOrders));
                    // 渲染订单列表
                    renderOrders('all');
                });
        } else {
            // 已有模拟订单，直接渲染
            renderOrders('all');
        }
    }

    // 7. 渲染订单列表（根据筛选状态）
    function renderOrders(filterStatus) {
        // 从本地存储读取模拟订单
        const mockOrders = JSON.parse(localStorage.getItem('mockOrders')) || [];
        // 根据筛选状态过滤订单
        let filteredOrders = [];
        if (filterStatus === 'all') {
            // 全部订单：显示所有订单
            filteredOrders = mockOrders;
        } else {
            // 按状态筛选：只显示对应状态的订单
            filteredOrders = mockOrders.filter(order => order.status === filterStatus);
        }

        // 判断筛选后是否有订单
        if (filteredOrders.length === 0) {
            orderListEl.innerHTML = ''; // 清空订单列表
            ordersEmptyEl.style.display = 'block'; // 显示"暂无订单"
            return;
        }

        // 有订单：隐藏空提示，渲染订单列表
        ordersEmptyEl.style.display = 'none';
        orderListEl.innerHTML = ''; // 清空原有订单

        // 遍历筛选后的订单，渲染每个订单项
        filteredOrders.forEach(order => {
            // 创建订单项元素
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';

            // 订单状态文字映射（状态值→中文显示）
            const statusTextMap = {
                'pending': '待付款',
                'paid': '已付款',
                'shipped': '已发货',
                'completed': '已完成'
            };

            // 订单商品HTML：遍历订单中的商品，生成商品列表
            let goodsHtml = '';
            order.goods.forEach(goods => {
                goodsHtml += `
                    <div class="order-goods-item">
                        <img src="${goods.imgUrl}" alt="${goods.name}" class="order-goods-img">
                        <div class="order-goods-info">
                            <div class="order-goods-name">${goods.name}</div>
                            <div class="order-goods-price">¥${formatPrice(goods.price)} × ${goods.quantity}</div>
                        </div>
                    </div>
                `;
            });

            // 订单操作按钮：根据订单状态显示不同按钮
            let operateBtnHtml = '';
            if (order.status === 'pending') {
                // 待付款：显示"付款"和"查看详情"
                operateBtnHtml = `
                    <button class="operate-btn pay-btn">付款</button>
                    <button class="operate-btn view-btn">查看详情</button>
                `;
            } else {
                // 其他状态：只显示"查看详情"
                operateBtnHtml = `
                    <button class="operate-btn view-btn">查看详情</button>
                `;
            }

            // 订单项完整HTML结构
            orderItem.innerHTML = `
                <!-- 订单头部：订单号+状态 -->
                <div class="order-header">
                    <div class="order-no">订单号：${order.id}</div>
                    <div class="order-status ${order.status}">${statusTextMap[order.status]}</div>
                </div>
                <!-- 订单商品列表 -->
                <div class="order-goods">
                    ${goodsHtml}
                </div>
                <!-- 订单底部：总价+操作按钮 -->
                <div class="order-footer">
                    <div class="order-total">
                        总价：<span class="total-price">¥${formatPrice(order.totalPrice)}</span>
                    </div>
                    <div class="order-operate">
                        ${operateBtnHtml}
                    </div>
                </div>
            `;

            // 把订单项添加到页面容器
            orderListEl.appendChild(orderItem);
        });

        // 绑定订单操作按钮事件（付款、查看详情）
        bindOrderOperateEvents();
    }

    // 8. 绑定订单操作按钮事件
    function bindOrderOperateEvents() {
        const payBtns = document.querySelectorAll('.pay-btn'); // 付款按钮
        const viewBtns = document.querySelectorAll('.view-btn'); // 查看详情按钮

        // 付款按钮事件（仅演示）
        payBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                alert('演示：跳转到支付页面（实际项目中会调用支付接口）');
            });
        });

        // 查看详情按钮事件（仅演示）
        viewBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const orderItem = this.closest('.order-item'); // 找到当前订单项
                const orderNo = orderItem.querySelector('.order-no').textContent; // 获取订单号
                alert(`查看订单详情：${orderNo}（实际项目中跳转到订单详情页）`);
            });
        });
    }

    // 9. 订单筛选按钮事件：切换筛选状态
    filterBtnsEl.forEach(btn => {
        btn.addEventListener('click', function() {
            // 切换筛选按钮选中状态
            filterBtnsEl.forEach(item => item.classList.remove('active'));
            this.classList.add('active');
            // 获取当前筛选状态（data-status属性）
            const filterStatus = this.getAttribute('data-status');
            // 渲染对应状态的订单
            renderOrders(filterStatus);
        });
    });

    // 10. 退出登录功能
    logoutBtnEl.addEventListener('click', function() {
        if (confirm('确定要退出登录吗？')) {
            // 清除本地存储的登录状态和用户信息
            localStorage.removeItem('currentUser');
            localStorage.removeItem('rememberLogin');
            // 刷新页面，回到未登录状态
            window.location.reload();
        }
    });

    // 11. 初始化个人中心（页面加载完成后执行）
    initUserCenter();
});
// ------------------------------ 地址管理核心功能 ------------------------------
// 初始化地址管理：加载地址列表、绑定事件
function initAddressManagement() {
    renderAddressList(); // 渲染地址列表
    bindAddressEvents(); // 绑定地址相关事件
}

// 从本地存储获取地址列表（按用户手机号区分，避免多用户冲突）
function getAddressList() {
    // 获取当前登录用户手机号
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return [];
    
    // 本地存储结构：{ "手机号": [地址列表] }
    const allAddresses = JSON.parse(localStorage.getItem('allAddresses')) || {};
    // 返回当前用户的地址列表（没有则返回空数组）
    return allAddresses[currentUser.phone] || [];
}

// 保存地址列表到本地存储
function saveAddressList(addressList) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    const allAddresses = JSON.parse(localStorage.getItem('allAddresses')) || {};
    // 按当前用户手机号存储地址列表
    allAddresses[currentUser.phone] = addressList;
    localStorage.setItem('allAddresses', JSON.stringify(allAddresses));
}

// 渲染地址列表
function renderAddressList() {
    const addressList = getAddressList(); // 获取当前用户地址列表
    
    // 判断地址列表是否为空
    if (addressList.length === 0) {
        addressListEl.innerHTML = ''; // 清空地址列表
        addressEmptyEl.style.display = 'block'; // 显示"暂无地址"提示
        return;
    }
    
    // 有地址：隐藏空提示，渲染地址列表
    addressEmptyEl.style.display = 'none';
    addressListEl.innerHTML = ''; // 清空原有地址
    
    // 遍历地址列表，渲染每个地址项
    addressList.forEach(address => {
        const addressItem = document.createElement('div');
        // 若为默认地址，添加default类
        addressItem.className = `address-item ${address.isDefault ? 'default' : ''}`;
        // 地址项HTML结构
        addressItem.innerHTML = `
            <div class="address-recipient">
                <span>${address.recipientName}</span>
                <span>${address.recipientPhone}</span>
            </div>
            <div class="address-content">
                ${address.addressProvince} ${address.addressDetail} ${address.addressZipcode ? '（邮编：' + address.addressZipcode + '）' : ''}
            </div>
            <div class="address-operate-btn">
                <button class="address-btn edit-btn" data-id="${address.id}">编辑</button>
                <button class="address-btn delete-btn" data-id="${address.id}">删除</button>
                ${!address.isDefault ? '<button class="address-btn set-default-btn" data-id="' + address.id + '">设为默认</button>' : ''}
            </div>
        `;
        // 添加到地址列表容器
        addressListEl.appendChild(addressItem);
    });
}

// 绑定地址相关事件（新增、编辑、删除、设置默认、表单提交、取消）
function bindAddressEvents() {
    // 1. 点击"新增地址"：打开弹窗，重置表单
    addAddressBtnEl.addEventListener('click', function() {
        modalTitleEl.textContent = '新增收货地址'; // 弹窗标题
        addressFormEl.reset(); // 重置表单
        addressIdEl.value = ''; // 清空地址ID（新增地址无需ID）
        isDefaultEl.checked = false; // 默认不勾选"设为默认"
        addressModalEl.style.display = 'block'; // 显示弹窗
    });
    
    // 2. 点击"取消"：关闭弹窗
    cancelBtnEl.addEventListener('click', function() {
        addressModalEl.style.display = 'none'; // 隐藏弹窗
    });
    
    // 3. 点击遮罩层：关闭弹窗
    addressModalEl.querySelector('.modal-overlay').addEventListener('click', function() {
        addressModalEl.style.display = 'none';
    });
    
    // 4. 地址表单提交：新增/编辑地址
    addressFormEl.addEventListener('submit', function(e) {
        e.preventDefault(); // 阻止表单默认提交行为
        
        // 获取表单数据
        const addressData = {
            id: addressIdEl.value || generateUniqueId(), // 地址ID（新增时生成，编辑时沿用）
            recipientName: recipientNameEl.value.trim(), // 收货人姓名（去除空格）
            recipientPhone: recipientPhoneEl.value.trim(), // 手机号（去除空格）
            addressProvince: addressProvinceEl.value.trim(), // 省份城市（去除空格）
            addressDetail: addressDetailEl.value.trim(), // 详细地址（去除空格）
            addressZipcode: addressZipcodeEl.value.trim(), // 邮政编码（去除空格）
            isDefault: isDefaultEl.checked // 是否默认地址
        };
        
        // 表单验证
        if (!addressData.recipientName) {
            alert('请输入收货人姓名');
            return;
        }
        if (!/^1[3-9]\d{9}$/.test(addressData.recipientPhone)) {
            alert('请输入正确的手机号');
            return;
        }
        if (!addressData.addressProvince) {
            alert('请输入省份/城市');
            return;
        }
        if (!addressData.addressDetail) {
            alert('请输入详细地址');
            return;
        }
        
        // 获取原有地址列表
        let addressList = getAddressList();
        
        // 判断是新增还是编辑
        if (addressIdEl.value) {
            // 编辑地址：替换原有地址（通过ID匹配）
            const index = addressList.findIndex(item => item.id === addressIdEl.value);
            if (index !== -1) {
                addressList[index] = addressData;
            }
        } else {
            // 新增地址：添加到列表
            addressList.push(addressData);
        }
        
        // 若勾选"设为默认地址"，取消其他地址的默认状态
        if (addressData.isDefault) {
            addressList = addressList.map(item => {
                item.isDefault = item.id === addressData.id; // 只有当前地址设为默认
                return item;
            });
        }
        
        // 保存地址列表到本地存储
        saveAddressList(addressList);
        // 重新渲染地址列表
        renderAddressList();
        // 关闭弹窗
        addressModalEl.style.display = 'none';
        // 提示成功
        alert(addressIdEl.value ? '地址编辑成功' : '地址新增成功');
    });
    
    // 5. 事件委托：绑定地址项的编辑、删除、设为默认事件（动态渲染的元素用委托）
    addressListEl.addEventListener('click', function(e) {
        const target = e.target; // 点击的目标元素
        const addressId = target.getAttribute('data-id'); // 获取地址ID
        if (!addressId) return;
        
        const addressList = getAddressList();
        const addressIndex = addressList.findIndex(item => item.id === addressId);
        if (addressIndex === -1) return;
        
        // 点击"编辑"按钮
        if (target.classList.contains('edit-btn')) {
            const address = addressList[addressIndex];
            // 填充表单数据
            addressIdEl.value = address.id;
            recipientNameEl.value = address.recipientName;
            recipientPhoneEl.value = address.recipientPhone;
            addressProvinceEl.value = address.addressProvince;
            addressDetailEl.value = address.addressDetail;
            addressZipcodeEl.value = address.addressZipcode;
            isDefaultEl.checked = address.isDefault;
            // 弹窗标题改为"编辑收货地址"
            modalTitleEl.textContent = '编辑收货地址';
            // 显示弹窗
            addressModalEl.style.display = 'block';
        }
        
        // 点击"删除"按钮
        else if (target.classList.contains('delete-btn')) {
            if (confirm('确定要删除该地址吗？')) {
                // 从列表中删除地址
                addressList.splice(addressIndex, 1);
                // 保存到本地存储
                saveAddressList(addressList);
                // 重新渲染
                renderAddressList();
                alert('地址删除成功');
            }
        }
        
        // 点击"设为默认"按钮
        else if (target.classList.contains('set-default-btn')) {
            // 所有地址取消默认，当前地址设为默认
            addressList = addressList.map(item => {
                item.isDefault = item.id === addressId;
                return item;
            });
            // 保存并重新渲染
            saveAddressList(addressList);
            renderAddressList();
            alert('默认地址设置成功');
        }
    });
}

// 生成唯一ID（用于地址ID，避免重复）
function generateUniqueId() {
    // 时间戳 + 随机数（确保唯一性）
    return 'ADDR' + Date.now() + Math.floor(Math.random() * 1000);
}