import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link as ScrollLink } from "react-scroll";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";


const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const isHome = location.pathname === "/";

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleSectionClick = (section) => {
        if (!isHome) {
            navigate("/", { state: { scrollTo: section } });
            // Simple navigation to home. 
            // Ideally we'd scroll after nav, but standard hash link /#id works too.
            // keeping it simple:
            // window.location.href = `/#${section}`; 
        }
    };

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5 }}
            className={`fixed top-0 left-0 w-full z-[1000] transition-all duration-300 ${scrolled ? "bg-black/80 backdrop-blur-md py-4" : "bg-transparent py-6"
                }`}
        >
            <div className="container mx-auto px-6 flex items-center justify-between">
                <RouterLink to="/" className="text-2xl font-bold tracking-tighter text-white">
                    Abhinivesh<span className="text-orange-500">.</span>
                </RouterLink>

                <ul className="hidden md:flex gap-8 items-center text-sm font-medium text-gray-300">
                    <li>
                        <RouterLink to="/" className={`cursor-pointer hover:text-orange-500 transition-colors ${isHome ? 'text-white' : ''}`}>
                            Home
                        </RouterLink>
                    </li>

                    {/* Sections */}
                    {["Skills", "Projects", "Experience", "Contact"].map((item) => (
                        <li key={item}>
                            {isHome ? (
                                <ScrollLink
                                    to={item.toLowerCase()}
                                    smooth={true}
                                    duration={500}
                                    className="cursor-pointer hover:text-orange-500 transition-colors"
                                >
                                    {item}
                                </ScrollLink>
                            ) : (
                                <a href={`/#${item.toLowerCase()}`} className="cursor-pointer hover:text-orange-500 transition-colors">
                                    {item}
                                </a>
                            )}
                        </li>
                    ))}

                    <li>
                        <RouterLink
                            to="/about"
                            className={`cursor-pointer hover:text-orange-500 transition-colors ${!isHome ? 'text-white border-b border-orange-500' : ''}`}
                        >
                            About Me
                        </RouterLink>
                    </li>
                </ul>

                <div className="hidden md:flex gap-4">
                    <a
                        href="/src/assets/Abhinivesh S resume.pdf"
                        download="Abhinivesh_Resume.pdf"
                        className="px-5 py-2 border border-white/20 text-white text-sm font-bold rounded-full hover:bg-white/10 transition-colors"
                    >
                        Resume
                    </a>
                    <RouterLink
                        to="/about"
                        className="px-6 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-gray-200 transition-colors"
                    >
                        Let's Talk
                    </RouterLink>
                </div>

                {/* Mobile Menu Toggle */}
                <div className="md:hidden text-white cursor-pointer" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                    {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "100vh" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden fixed inset-0 bg-black z-40 flex flex-col items-center justify-center space-y-8 pt-20"
                    >
                        {["Skills", "Projects", "Experience", "Contact"].map((item) => (
                            // Reusing logic for internal/external nav
                            isHome ? (
                                <ScrollLink
                                    key={item}
                                    to={item.toLowerCase()}
                                    smooth={true}
                                    duration={500}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-2xl font-bold text-gray-300 hover:text-orange-500 cursor-pointer"
                                >
                                    {item}
                                </ScrollLink>
                            ) : (
                                <a
                                    key={item}
                                    href={`/#${item.toLowerCase()}`}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-2xl font-bold text-gray-300 hover:text-orange-500 cursor-pointer"
                                >
                                    {item}
                                </a>
                            )
                        ))}

                        <RouterLink
                            to="/about"
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-2xl font-bold text-gray-300 hover:text-orange-500"
                        >
                            About Me
                        </RouterLink>

                        <div className="flex flex-col gap-6 mt-8">
                            <a
                                href="/src/assets/Abhinivesh S resume.pdf"
                                download="Abhinivesh_Resume.pdf"
                                className="px-8 py-3 border border-white/20 text-white text-lg font-bold rounded-full hover:bg-white/10 transition-colors text-center"
                            >
                                Resume
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
};

export default Navbar;
