export default function Footer() {
    return (
        <footer className="relative flex flex-wrap items-center justify-center gap-1.5 text-center text-sm text-gray-600 py-4 px-4">
            <span>
                © {new Date().getFullYear()} Zaviyathul Khairiya Jumua'h Masjid, Colombo 15.
                All Rights Reserved.
            </span>
            {/* Seylora */}
            <a
                href="https://www.facebook.com/seylorait"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-1.5"
            >
                <span className="text-[11px] font-medium text-slate-400 sm:text-sm">
                    Developed By
                </span>

                <span className="text-[11px] font-bold text-slate-700 transition-colors group-hover:text-orange-500 sm:text-sm">
                    Seylora IT Solutions
                </span>
            </a>

            {/* Version number */}
            <span className="absolute bottom-3 right-12 text-l text-gray-400">
                V3.1.0
            </span>
        </footer>
    );
}