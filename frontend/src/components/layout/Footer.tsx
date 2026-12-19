import { Link } from "react-router-dom";
import { Logo } from "../ui";

export function Footer() {
  return (
    <footer className="bg-primary py-6 text-white">
      <div className="mx-auto flex max-w-page flex-col items-start gap-5 px-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-11">
        <Logo variant="light" />
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium">
          <Link to="/about" className="min-h-11 py-3 hover:text-peach">About Us</Link>
          <Link to="/contact" className="min-h-11 py-3 hover:text-peach">Contact Us</Link>
          <Link to="/privacy" className="min-h-11 py-3 hover:text-peach">Privacy Policy</Link>
        </nav>
        <p className="text-xs font-semibold text-peach">CareConnect <span className="px-1">/</span> Nepal</p>
      </div>
    </footer>
  );
}
