import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-black/50 py-10 backdrop-blur-md">
      <div className="container mx-auto px-4 text-center text-zinc-400">
        <div className="mb-8 flex justify-center space-x-8 text-sm font-medium">
          <Link href="/tos" className="hover:text-primary">Terms of Service</Link>
          <Link href="#" className="hover:text-primary">Privacy Policy</Link>
          <Link href="#" className="hover:text-primary">Cookie Policy</Link>
        </div>
        <p className="text-sm">
          &copy; {new Date().getFullYear()} Budding Portfolio. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

