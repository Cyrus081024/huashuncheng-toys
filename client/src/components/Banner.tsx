import { Link } from 'react-router-dom';

interface BannerItem {
  title: string;
  subtitle: string;
  link: string;
  btnText: string;
  bgColor?: string;
}

const banners: BannerItem[] = [
  { title: '极速遥控车 · 燃动全场', subtitle: '全新X系列越野遥控车震撼上市，四驱动力，越野无极限', link: '/products?category=1', btnText: '立即选购', bgColor: '#a4161a' },
  { title: '专业吸塑包装定制', subtitle: '食品级材质 · 精准开模 · 来图定制 · 小批量可接', link: '/products?category=2', btnText: '了解更多', bgColor: '#1d3557' },
];

export default function Banner() {
  const banner = banners[0];

  return (
    <div className="banner" style={{ background: banner.bgColor }}>
      <div className="banner-content">
        <h2>{banner.title}</h2>
        <p>{banner.subtitle}</p>
        <Link to={banner.link} className="btn btn-lg" style={{ background: '#fff', color: banner.bgColor, width: 'fit-content' }}>
          {banner.btnText}
        </Link>
      </div>
    </div>
  );
}
