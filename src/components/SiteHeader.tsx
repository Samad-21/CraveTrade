import Link from "next/link";
import Image from "next/image";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container nav">
        <Link className="brand" href="/" aria-label="CraveTrade home">
          <Image src="/brand/mark.svg" alt="" width="34" height="34" />
          <span>CraveTrade</span>
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/curriculum">Curriculum</Link>
          <Link href="/indicators">Indicators</Link>
          <Link href="/glossary">Glossary</Link>
          <Link href="/methodology">Methodology</Link>
        </nav>
      </div>
    </header>
  );
}
