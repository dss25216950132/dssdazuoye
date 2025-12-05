// 轮播图脚本：适配"横向滑动"的CSS样式，实现自动播放、手动切换、指示器联动
document.addEventListener('DOMContentLoaded', function() {
    // 1. 获取轮播图相关DOM元素（与CSS类名/ID对应）
    // 图片容器（对应CSS类.banner-imgs，用于控制横向滑动）
    const bannerImgs = document.getElementById('banner-imgs'); 
    // 指示器小圆点集合（对应CSS类.dot，用于标记当前轮播图）
    const dotItems = document.querySelectorAll('.dot'); 
    // 左箭头按钮（对应CSS类.banner-prev，用于手动切换上一张）
    const prevBtn = document.querySelector('.banner-prev'); 
    // 右箭头按钮（对应CSS类.banner-next，用于手动切换下一张）
    const nextBtn = document.querySelector('.banner-next'); 

    // 2. 初始化变量
    // 轮播图数量（由指示器小圆点数量决定，默认3张）
    const imgCount = dotItems.length; 
    // 当前显示的轮播图索引（默认从第1张开始，索引为0）
    let currentIndex = 0; 
    // 自动播放定时器（用于控制3秒切换一次）
    let autoPlayTimer = null; 

    // 3. 核心函数：切换轮播图（通过控制transform偏移实现横向滑动）
    function switchBanner(targetIndex) {
        // 边界判断：避免索引超出轮播图数量范围
        if (targetIndex >= imgCount) targetIndex = 0;   // 超出最后一张，回到第一张
        if (targetIndex < 0) targetIndex = imgCount - 1; // 小于第一张，跳到最后一张

        // 计算偏移量：每张轮播图占100%宽度，偏移量 = -目标索引 * 100%
        const offset = -targetIndex * 100;
        // 通过CSS transform实现横向滑动（平滑过渡由CSS的transition控制）
        bannerImgs.style.transform = `translateX(${offset}%)`;

        // 更新指示器小圆点的选中状态（给对应索引的小圆点添加active类）
        dotItems.forEach((dot, index) => {
            dot.classList.toggle('active', index === targetIndex);
        });

        // 更新当前轮播图的索引
        currentIndex = targetIndex;
    }

    // 4. 左箭头点击事件：切换到上一张轮播图
    prevBtn.addEventListener('click', function() {
        switchBanner(currentIndex - 1); // 调用切换函数，索引-1
        restartAutoPlay(); // 手动操作后，重新启动自动播放
    });

    // 5. 右箭头点击事件：切换到下一张轮播图
    nextBtn.addEventListener('click', function() {
        switchBanner(currentIndex + 1); // 调用切换函数，索引+1
        restartAutoPlay(); // 手动操作后，重新启动自动播放
    });

    // 6. 指示器小圆点点击事件：切换到对应索引的轮播图
    dotItems.forEach((dot, index) => {
        dot.addEventListener('click', function() {
            switchBanner(index); // 调用切换函数，索引为点击的小圆点索引
            restartAutoPlay(); // 手动操作后，重新启动自动播放
        });
    });

    // 7. 自动播放函数：3秒切换一次轮播图
    function startAutoPlay() {
        autoPlayTimer = setInterval(() => {
            switchBanner(currentIndex + 1); // 每隔3秒，切换到下一张
        }, 3000);
    }

    // 8. 重新启动自动播放函数：手动操作后重置定时器
    function restartAutoPlay() {
        clearInterval(autoPlayTimer); // 清除原有定时器
        startAutoPlay(); // 启动新的自动播放定时器
    }

    // 9. 鼠标hover轮播图容器时：暂停自动播放
    bannerImgs.parentElement.addEventListener('mouseenter', function() {
        clearInterval(autoPlayTimer); // 清除自动播放定时器
    });

    // 10. 鼠标离开轮播图容器时：恢复自动播放
    bannerImgs.parentElement.addEventListener('mouseleave', function() {
        startAutoPlay(); // 启动自动播放
    });

    // 初始化轮播图（页面加载完成后执行）
    switchBanner(0); // 默认显示第1张轮播图（索引0）
    startAutoPlay(); // 启动自动播放
});