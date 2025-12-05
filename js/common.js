// 公共脚本：所有页面都会用到的通用功能
// 1. 更新导航栏购物车数量（后续添加商品到购物车后，会自动更新这个数字）
function updateCartCount() {
    // localStorage是浏览器本地存储，用来保存购物车数据（关闭网页也不会丢）
    // JSON.parse：把存储的字符串数据转成数组；如果没有数据，默认是空数组
    let cartList = JSON.parse(localStorage.getItem('cartList')) || [];
    
    let totalCount = 0; // 初始化购物车总数量为0
    // 遍历购物车数组，把每个商品的数量加起来
    cartList.forEach(item => {
        totalCount += item.quantity;
    });

    // 找到页面上所有显示购物车数量的元素（导航栏里的cart-count）
    const cartCountEls = document.querySelectorAll('.cart-count');
    // 把计算好的总数量显示到页面上
    cartCountEls.forEach(el => {
        el.textContent = totalCount;
    });
}

// 2. 格式化价格（比如 99 → 99.00 元，确保价格显示统一）
function formatPrice(price) {
    return parseFloat(price).toFixed(2);
}