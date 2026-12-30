import Image from "next/image";

type Props = { title: React.ReactNode; intro: string; image?: { src: string; alt: string } };

export default function PageHead({ title, intro, image }: Props) {
  return (
    <header className="wrap page-head">
      <div className="page-head-row"><h1>{title}</h1><p className="intro">{intro}</p></div>
      {image && <div className="page-head-img"><Image src={image.src} alt={image.alt} fill priority sizes="92vw" /></div>}
    </header>
  );
}
