// 购物车页专属脚本：实现所有交互功能
document.addEventListener('DOMContentLoaded', function() {
    // 1. 获取页面所有需要操作的元素
    const cartEmptyEl = document.getElementById('cart-empty'); // 购物车为空时显示的内容
    const cartGoodsListEl = document.getElementById('cart-goods-list'); // 购物车有商品时显示的内容
    const cartBodyEl = document.getElementById('cart-body'); // 商品列表容器
    const selectAllEl = document.getElementById('select-all'); // 全选复选框
    const clearCartBtn = document.getElementById('clear-cart-btn'); // 清空购物车按钮
    const selectedCountEl = document.getElementById('selected-count'); // 已选商品数量
    const totalPriceEl = document.getElementById('total-price'); // 总价显示
    const checkoutBtn = document.getElementById('checkout-btn'); // 结算按钮

    // 2. 初始化购物车：读取本地存储数据，渲染页面
    function initCart() {
        renderCartGoods(); // 渲染购物车商品
        updateSelectStatus(); // 更新全选状态和总价
        updateCartCount(); // 更新导航栏购物车数量
    }

    // 3. 从本地存储读取购物车数据（通用函数）
    function getCartList() {
        return JSON.parse(localStorage.getItem('cartList')) || [];
    }

    // 4. 保存购物车数据到本地存储（通用函数）
    function saveCartList(cartList) {
        localStorage.setItem('cartList', JSON.stringify(cartList));
    }

    // 5. 渲染购物车商品：把本地存储的商品显示到页面
    function renderCartGoods() {
        const cartList = getCartList(); // 获取购物车数据

        // 判断购物车是否为空
        if (cartList.length === 0) {
            cartEmptyEl.style.display = 'block'; // 显示"购物车为空"
            cartGoodsListEl.style.display = 'none'; // 隐藏商品列表
            return;
        }

        // 购物车有商品：显示商品列表，隐藏空购物车提示
        cartEmptyEl.style.display = 'none';
        cartGoodsListEl.style.display = 'block';

        // 清空商品列表容器（避免重复渲染）
        cartBodyEl.innerHTML = '';

        // 遍历购物车数据，渲染每个商品项
        cartList.forEach((goods, index) => {
            // 创建商品项元素
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.setAttribute('data-index', index); // 存储商品在数组中的索引，方便后续操作

            // 商品项HTML结构：和表头对应（选择、图片、名称、单价、数量、小计、操作）
            cartItem.innerHTML = `
                <div class="cart-col select-col">
                    <input type="checkbox" class="cart-item-select" ${goods.selected ? 'checked' : ''}>
                </div>
                <div class="cart-col img-col">
                    <a href="../pages/goods.html?id=${goods.id}" target="_blank">
                        <img src="${goods.imgUrl}" alt="${goods.name}" class="cart-item-img">
                    </a>
                </div>
                <div class="cart-col name-col">
                    <a href="../pages/goods.html?id=${goods.id}" target="_blank" class="cart-item-name">
                        ${goods.name}
                    </a>
                </div>
                <div class="cart-col price-col">
                    <span class="cart-item-price">¥${formatPrice(goods.price)}</span>
                </div>
                <div class="cart-col count-col">
                    <div class="quantity-control">
                        <button class="quantity-btn minus-btn">-</button>
                        <input type="number" class="quantity-input" value="${goods.quantity}" min="1">
                        <button class="quantity-btn plus-btn">+</button>
                    </div>
                </div>
                <div class="cart-col total-col">
                    <span class="cart-item-total">¥${formatPrice(goods.price * goods.quantity)}</span>
                </div>
                <div class="cart-col operate-col">
                    <button class="delete-btn">删除</button>
                </div>
            `;

            // 把商品项添加到页面容器
            cartBodyEl.appendChild(cartItem);
        });

        // 给渲染后的商品项绑定事件（修改数量、删除、选择）
        bindCartItemEvents();
    }

    // 6. 给商品项绑定事件（修改数量、删除、选择）
    function bindCartItemEvents() {
        const cartItems = document.querySelectorAll('.cart-item'); // 所有商品项

        cartItems.forEach(item => {
            const index = parseInt(item.getAttribute('data-index')); // 商品索引
            const minusBtn = item.querySelector('.minus-btn'); // 减号按钮
            const plusBtn = item.querySelector('.plus-btn'); // 加号按钮
            const quantityInput = item.querySelector('.quantity-input'); // 数量输入框
            const deleteBtn = item.querySelector('.delete-btn'); // 删除按钮
            const selectBtn = item.querySelector('.cart-item-select'); // 商品选择复选框

            // 6.1 减号按钮：数量-1（最小为1）
            minusBtn.addEventListener('click', function() {
                const cartList = getCartList();
                if (cartList[index].quantity > 1) {
                    cartList[index].quantity--; // 数量减1
                    saveCartList(cartList); // 保存到本地存储
                    renderCartGoods(); // 重新渲染商品
                    updateSelectStatus(); // 更新总价
                }
            });

            // 6.2 加号按钮：数量+1
            plusBtn.addEventListener('click', function() {
                const cartList = getCartList();
                cartList[index].quantity++; // 数量加1
                saveCartList(cartList);
                renderCartGoods();
                updateSelectStatus();
            });

            // 6.3 数量输入框：直接输入数量（限制最小为1）
            quantityInput.addEventListener('change', function() {
                let quantity = parseInt(this.value);
                // 处理非法输入（非数字、小于1）
                if (isNaN(quantity) || quantity < 1) {
                    quantity = 1;
                }
                const cartList = getCartList();
                cartList[index].quantity = quantity; // 更新数量
                saveCartList(cartList);
                renderCartGoods();
                updateSelectStatus();
            });

            // 6.4 删除按钮：删除当前商品
            deleteBtn.addEventListener('click', function() {
                if (confirm('确定要删除该商品吗？')) { // 弹出确认框
                    const cartList = getCartList();
                    cartList.splice(index, 1); // 从数组中删除该商品（索引index，删除1个）
                    saveCartList(cartList);
                    renderCartGoods();
                    updateSelectStatus();
                }
            });

            // 6.5 商品选择复选框：切换选中状态
            selectBtn.addEventListener('change', function() {
                const cartList = getCartList();
                cartList[index].selected = this.checked; // 更新商品选中状态
                saveCartList(cartList);
                updateSelectStatus(); // 更新全选状态和总价
            });
        });
    }

    // 7. 更新全选状态、已选数量、总价
    function updateSelectStatus() {
        const cartList = getCartList();
        if (cartList.length === 0) {
            selectAllEl.checked = false; // 购物车为空时，全选框未选中
            selectedCountEl.textContent = '0'; // 已选数量0
            totalPriceEl.textContent = '¥0.00'; // 总价0
            checkoutBtn.disabled = true; // 结算按钮禁用
            return;
        }

        // 计算已选中的商品数量
        const selectedGoods = cartList.filter(goods => goods.selected);
        const selectedCount = selectedGoods.length;

        // 计算总价（选中商品的单价×数量累加）
        let totalPrice = 0;
        selectedGoods.forEach(goods => {
            totalPrice += goods.price * goods.quantity;
        });

        // 更新页面显示
        selectedCountEl.textContent = selectedCount; // 已选数量
        totalPriceEl.textContent = `¥${formatPrice(totalPrice)}`; // 总价

        // 更新全选框状态：所有商品都选中则全选框选中，否则未选中
        selectAllEl.checked = selectedCount === cartList.length;

        // 结算按钮：有选中商品则启用，否则禁用
        checkoutBtn.disabled = selectedCount === 0;
    }

    // 8. 全选/取消全选功能
    selectAllEl.addEventListener('change', function() {
        const cartList = getCartList();
        // 所有商品的选中状态同步全选框
        cartList.forEach(goods => {
            goods.selected = this.checked;
        });
        saveCartList(cartList);
        updateSelectStatus(); // 更新总价和已选数量
        renderCartGoods(); // 重新渲染商品（更新复选框状态）
    });

    // 9. 清空购物车功能
    clearCartBtn.addEventListener('click', function() {
        if (cartList.length === 0) {
            alert('购物车已为空！');
            return;
        }
        if (confirm('确定要清空购物车吗？所有商品将被删除')) {
            localStorage.removeItem('cartList'); // 清除本地存储的购物车数据
            renderCartGoods(); // 重新渲染（显示空购物车）
            updateSelectStatus();
        }
    });

    // 10. 结算功能（仅演示，实际项目中会跳转到订单确认页）
    checkoutBtn.addEventListener('click', function() {
        const selectedCount = parseInt(selectedCountEl.textContent);
        if (selectedCount === 0) {
            alert('请选择要结算的商品！');
            return;
        }
        alert(`结算成功！共${selectedCount}件商品，总价${totalPriceEl.textContent}，即将跳转到订单确认页（演示）`);
        // 实际项目中会跳转到订单确认页：window.location.href = 'order.html';
    });

    // 11. 初始化购物车（页面加载完成后执行）
    initCart();
});