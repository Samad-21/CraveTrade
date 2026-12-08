import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export default function NotFound() {
  return <PageShell><section className="section"><div className="container"><span className="eyebrow">404</span><h1>Resource not found</h1><p>The requested lesson or indicator is not in this static curriculum.</p><Link className="button primary" href="/">Return home</Link></div></section></PageShell>;
}
