import brand from '../brand.json';

export default function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap font-extrabold tracking-tight">
      <img src={brand.logo} alt="" width="36" height="36" className="shrink-0" />
      <span>{brand.logoAlt}</span>
    </span>
  );
}
