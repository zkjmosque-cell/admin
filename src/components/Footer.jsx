export default function Footer() {
    return (
        <footer className="relative text-center text-sm text-gray-600 py-4">
            © {new Date().getFullYear()} Zaviyathul Khairiya Jumua'h Masjid, Colombo 15.
            All Rights Reserved. Designed & Developed by{" "}
            <a
                href="https://www.linkedin.com/in/mohamed-shazeen-9806/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-600 hover:underline cursor-pointer"
            >
                Mohamed Shazeen
            </a>
            .

            {/* Version number */}
            <span className="absolute bottom-3 right-12 text-l text-gray-400">
                V3.1.0
            </span>
        </footer>
    );
}