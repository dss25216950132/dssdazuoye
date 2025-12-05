// 商品详情页专属脚本：实现商品加载、数量控制、加入购物车、立即购买
document.addEventListener('DOMContentLoaded', function() {
    // 1. 获取页面所有需要操作的元素
    const goodsLoadingEl = document.getElementById('goods-loading'); // 加载中提示
    const goodsErrorEl = document.getElementById('goods-error'); // 加载失败提示
    const goodsDetailContentEl = document.getElementById('goods-detail-content'); // 商品详情内容
    const goodsMainImgEl = document.getElementById('goods-main-img'); // 商品主图
    const goodsNameEl = document.getElementById('goods-name'); // 商品名称
    const goodsPriceEl = document.getElementById('goods-price'); // 商品价格
    const goodsDescEl = document.getElementById('goods-desc'); // 商品简介
    const minusBtnEl = document.getElementById('minus-btn'); // 减号按钮
    const plusBtnEl = document.getElementById('plus-btn'); // 加号按钮
    const quantityInputEl = document.getElementById('quantity-input'); // 数量输入框
    const addCartBtnEl = document.getElementById('add-cart-btn'); // 加入购物车按钮
    const buyNowBtnEl = document.getElementById('buy-now-btn'); // 立即购买按钮

    // 2. 从URL中获取商品ID（首页商品卡片跳转时携带的?id=xxx）
    function getGoodsIdFromUrl() {
        // 获取当前页面URL（例如：http://127.0.0.1:5500/pages/goods.html?id=1）
        const url = window.location.href;
        // 分割URL，获取?id=xxx部分（例如：["http://...goods.html", "id=1"]）
        const urlParams = url.split('?');
        // 如果没有?id参数，返回null
        if (urlParams.length < 2) {
            return null;
        }
        // 分割参数部分，获取商品ID（例如：["id", "1"] → 取第2个元素）
        const params = urlParams[1].split('=');
        return params[0] === 'id' ? parseInt(params[1]) : null;
    }

    // 3. 加载商品详情数据（从goods.json读取对应ID的商品）
    function loadGoodsDetail() {
        const goodsId = getGoodsIdFromUrl(); // 获取商品ID
        // 如果没有商品ID，显示加载失败
        if (!goodsId) {
            showError();
            return;
        }

        // 从goods.json读取商品数据（模拟后端接口请求）
        fetch('../database/goods.json')
            .then(response => {
                // 检查请求是否成功（状态码200-299）
                if (!response.ok) {
                    throw new Error('商品数据请求失败');
                }
                return response.json(); // 转为JSON格式
            })
            .then(data => {
                const goodsList = data.goodsList; // 获取所有商品列表
                // 查找当前商品ID对应的商品（通过id匹配）
                const targetGoods = goodsList.find(goods => goods.id === goodsId);
                // 如果没找到对应商品，显示加载失败
                if (!targetGoods) {
                    showError();
                    return;
                }
                // 找到商品，渲染到页面
                renderGoodsDetail(targetGoods);
            })
            .catch(error => {
                // 捕获所有错误（文件不存在、网络错误等）
                console.error('商品加载失败：', error);
                showError();
            });
    }

    // 4. 渲染商品详情到页面
    function renderGoodsDetail(goods) {
        // 设置商品图片（src和alt属性）
        goodsMainImgEl.src = goods.imgUrl;
        goodsMainImgEl.alt = goods.name;
        // 设置商品名称
        goodsNameEl.textContent = goods.name;
        // 设置商品价格（格式化2位小数）
        goodsPriceEl.textContent = `¥${formatPrice(goods.price)}`;
        // 设置商品简介
        goodsDescEl.textContent = goods.desc;

        // 存储商品信息到元素属性（后续加入购物车时使用）
        goodsDetailContentEl.setAttribute('data-goods-id', goods.id);
        goodsDetailContentEl.setAttribute('data-goods-name', goods.name);
        goodsDetailContentEl.setAttribute('data-goods-price', goods.price);
        goodsDetailContentEl.setAttribute('data-goods-img', goods.imgUrl);

        // 隐藏加载中提示，显示商品详情
        goodsLoadingEl.style.display = 'none';
        goodsDetailContentEl.style.display = 'block';

        // 绑定数量控制和按钮事件
        bindEvents();
        // 更新导航栏购物车数量
        updateCartCount();
    }

    // 5. 显示加载失败状态
    function showError() {
        goodsLoadingEl.style.display = 'none';
        goodsErrorEl.style.display = 'block';
    }

    // 6. 绑定页面交互事件（数量控制、加入购物车、立即购买）
    function bindEvents() {
        // 6.1 减号按钮：数量-1（最小为1）
        minusBtnEl.addEventListener('click', function() {
            // 获取当前输入框的数量
            let quantity = parseInt(quantityInputEl.value);
            // 数量不能小于1，否则保持1
            if (quantity > 1) {
                quantity--;
                quantityInputEl.value = quantity;
            }
        });

        // 6.2 加号按钮：数量+1
        plusBtnEl.addEventListener('click', function() {
            let quantity = parseInt(quantityInputEl.value);
            quantity++; // 数量+1
            quantityInputEl.value = quantity;
        });

        // 6.3 数量输入框：限制输入合法数字（最小为1）
        quantityInputEl.addEventListener('change', function() {
            let quantity = parseInt(this.value);
            // 处理非法输入（非数字、小于1）
            if (isNaN(quantity) || quantity < 1) {
                quantity = 1; // 非法输入默认设为1
                this.value = quantity;
            }
        });

        // 6.4 加入购物车按钮：添加商品到购物车
        addCartBtnEl.addEventListener('click', function() {
            // 获取商品信息（从元素属性中读取）
            const goodsId = parseInt(goodsDetailContentEl.getAttribute('data-goods-id'));
            const goodsName = goodsDetailContentEl.getAttribute('data-goods-name');
            const goodsPrice = parseFloat(goodsDetailContentEl.getAttribute('data-goods-price'));
            const goodsImg = goodsDetailContentEl.getAttribute('data-goods-img');
            const quantity = parseInt(quantityInputEl.value); // 获取选择的数量

            // 调用加入购物车核心函数（和首页复用逻辑）
            addToCart({
                id: goodsId,
                name: goodsName,
                price: goodsPrice,
                imgUrl: goodsImg,
                quantity: quantity,
                selected: true // 默认选中商品
            });
        });

        // 6.5 立即购买按钮：跳转到结算页（演示用，实际跳订单页）
        buyNowBtnEl.addEventListener('click', function() {
            const quantity = parseInt(quantityInputEl.value);
            // 获取商品信息
            const goodsId = parseInt(goodsDetailContentEl.getAttribute('data-goods-id'));
            const goodsName = goodsDetailContentEl.getAttribute('data-goods-name');
            const goodsPrice = parseFloat(goodsDetailContentEl.getAttribute('data-goods-price'));
            const goodsImg = goodsDetailContentEl.getAttribute('data-goods-img');

            // 模拟：先把商品添加到购物车，再跳转到购物车结算
            const targetGoods = {
                id: goodsId,
                name: goodsName,
                price: goodsPrice,
                imgUrl: goodsImg,
                quantity: quantity,
                selected: true
            };

            addToCart(targetGoods, true); // 第二个参数表示"立即购买"
        });
    }

    // 7. 加入购物车核心函数（支持立即购买）
    function addToCart(goods, isBuyNow = false) {
        // 从本地存储读取购物车数据
        let cartList = JSON.parse(localStorage.getItem('cartList')) || [];
        // 检查商品是否已在购物车中（通过ID判断）
        const existingIndex = cartList.findIndex(item => item.id === goods.id);

        if (existingIndex !== -1) {
            // 商品已存在：更新数量（立即购买时直接覆盖为选择的数量）
            cartList[existingIndex].quantity = isBuyNow ? goods.quantity : cartList[existingIndex].quantity + goods.quantity;
            cartList[existingIndex].selected = true; // 立即购买时默认选中
            alert(`"${goods.name}" 已在购物车中，数量已更新为 ${cartList[existingIndex].quantity} 件！`);
        } else {
            // 商品不存在：添加到购物车
            cartList.push(goods);
            alert(`"${goods.name}" 已成功加入购物车！`);
        }

        // 保存更新后的购物车数据到本地存储
        localStorage.setItem('cartList', JSON.stringify(cartList));
        // 更新导航栏购物车数量
        updateCartCount();

        // 如果是立即购买，跳转到购物车页
        if (isBuyNow) {
            window.location.href = 'cart.html';
        }
    }

    // 8. 初始化：加载商品详情
    loadGoodsDetail();
});