// 商品相关脚本：渲染商品列表、加入购物车功能
document.addEventListener('DOMContentLoaded', function() {
    // 1. 获取商品列表容器（页面上显示商品的区域）
    const goodsListEl = document.getElementById('goods-list');

    // 2. 从goods.json文件读取商品数据（模拟后端接口请求）
    fetch('../database/goods.json') // 读取JSON文件路径
        .then(response => {
            // 检查请求是否成功（response.ok表示状态码200-299）
            if (!response.ok) {
                throw new Error('读取商品数据失败');
            }
            return response.json(); // 把响应数据转为JSON格式
        })
        .then(data => {
            const goodsList = data.goodsList; // 获取商品列表数组
            renderGoodsList(goodsList); // 调用渲染函数，显示商品到页面
        })
        .catch(error => {
            // 捕获错误（比如文件路径错、文件不存在）
            console.error('商品数据加载失败：', error);
            goodsListEl.innerHTML = '<p style="color: red;">商品加载失败，请刷新页面重试</p>';
        });

    // 3. 渲染商品列表函数：把商品数据转为HTML，显示到页面
    function renderGoodsList(goodsList) {
        // 遍历商品列表数组，每个商品生成一个HTML卡片
        goodsList.forEach(goods => {
            // 创建商品卡片元素（div标签，class为goods-item）
            const goodsItem = document.createElement('div');
            goodsItem.className = 'goods-item';

            // 商品卡片HTML结构：包含图片、名称、价格、加入购物车按钮
            goodsItem.innerHTML = `
                <!-- 商品图片：点击跳转到商品详情页（暂用#占位） -->
                <a href="../pages/goods.html?id=${goods.id}" target="_blank">
                    <img src="${goods.imgUrl}" alt="${goods.name}">
                </a>
                <!-- 商品名称：点击跳转到商品详情页 -->
                <a href="../pages/goods.html?id=${goods.id}" target="_blank" class="goods-name">
                    ${goods.name}
                </a>
                <!-- 商品价格：格式化显示2位小数 -->
                <div class="goods-price">¥${formatPrice(goods.price)}</div>
                <!-- 加入购物车按钮：绑定点击事件 -->
                <button class="add-cart-btn" data-goods-id="${goods.id}" 
                        data-goods-name="${goods.name}" 
                        data-goods-price="${goods.price}" 
                        data-goods-img="${goods.imgUrl}">
                    加入购物车
                </button>
            `;

            // 把生成的商品卡片添加到页面容器中
            goodsListEl.appendChild(goodsItem);
        });

        // 4. 给所有"加入购物车"按钮绑定点击事件
        bindAddCartEvent();
    }

    // 5. 绑定加入购物车事件：点击按钮时添加商品到购物车
    function bindAddCartEvent() {
        // 获取所有加入购物车按钮
        const addCartBtns = document.querySelectorAll('.add-cart-btn');

        addCartBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                // 从按钮的data-*属性中获取商品信息（之前渲染时存储的）
                const goodsId = parseInt(this.getAttribute('data-goods-id')); // 商品ID
                const goodsName = this.getAttribute('data-goods-name'); // 商品名称
                const goodsPrice = parseFloat(this.getAttribute('data-goods-price')); // 商品价格
                const goodsImg = this.getAttribute('data-goods-img'); // 商品图片路径

                // 调用加入购物车核心函数
                addToCart({
                    id: goodsId,
                    name: goodsName,
                    price: goodsPrice,
                    imgUrl: goodsImg,
                    quantity: 1 // 加入购物车的数量，默认1件
                });
            });
        });
    }

    // 6. 加入购物车核心函数：把商品保存到本地存储
    function addToCart(goods) {
        // 从本地存储读取已有的购物车数据（没有则默认空数组）
        let cartList = JSON.parse(localStorage.getItem('cartList')) || [];

        // 检查商品是否已在购物车中（通过商品ID判断）
        const existingGoodsIndex = cartList.findIndex(item => item.id === goods.id);

        if (existingGoodsIndex !== -1) {
            // 商品已存在：数量+1
            cartList[existingGoodsIndex].quantity += goods.quantity;
            alert(`"${goods.name}" 已在购物车中，数量+1！`);
        } else {
            // 商品不存在：添加到购物车数组
            cartList.push(goods);
            alert(`"${goods.name}" 已成功加入购物车！`);
        }

        // 把更新后的购物车数据保存到本地存储（JSON.stringify转为字符串）
        localStorage.setItem('cartList', JSON.stringify(cartList));

        // 更新导航栏购物车数量（调用common.js中的公共函数）
        updateCartCount();
    }
});