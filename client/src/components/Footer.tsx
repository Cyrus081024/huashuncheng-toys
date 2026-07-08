export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-col">
            <h4>🚗 华顺诚玩具</h4>
            <p>专业玩具遥控车与吸塑产品制造商，提供高品质玩具产品和定制吸塑包装解决方案。</p>
          </div>
          <div className="footer-col">
            <h4>产品分类</h4>
            <a href="/products?category=1">玩具遥控车</a>
            <a href="/products?category=2">吸塑产品</a>
            <a href="/products">全部商品</a>
          </div>
          <div className="footer-col">
            <h4>客户服务</h4>
            <a href="/orders">订单查询</a>
            <a href="/profile">个人中心</a>
            <a href="/cart">购物车</a>
          </div>
          <div className="footer-col">
            <h4>联系我们</h4>
            <p>电话: 400-888-9999</p>
            <p>邮箱: service@toy-fun.com</p>
            <p>地址: 广东省汕头市澄海区玩具产业园</p>
          </div>
        </div>
        <div className="footer-bottom">
          © 2024 华顺诚玩具有限公司. All Rights Reserved. 粤ICP备XXXXXXXX号
        </div>
      </div>
    </footer>
  );
}
