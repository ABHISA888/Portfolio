'use client';
import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FaGithub, FaStar, FaCodeBranch, FaExternalLinkAlt } from "react-icons/fa";

const projects = [
    {
        id: 1,
        title: "Elegant E-Commerce",
        description: "A sophisticated online store with smooth animations and modern UX",
        image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=250&fit=crop",
        tags: ["React", "Tailwind", "Framer Motion"],
        link: "https://github.com/ABHISA888/E-Commerce-follow-along.git",
        color: "from-pink-500 to-rose-500"
    },
    {
        id: 2,
        title: "Word Hunt",
        description: "A word search game with a twist",
        image: "https://images.unsplash.com/photo-1632516196238-d6216a4224c5?w=400&h=250&fit=crop", // Placeholder
        tags: ["Three.js", "WebGL", "GSAP"],
        link: "https://github.com/ABHISA888/Word_Hunt.git",
        color: "from-emerald-500 to-green-500"
    },
    {
        id: 3,
        title: "Capstone Project (Indiehub)",
        description: "A platform for indie developers to showcase their work and connect with others",
        image: "https://images.unsplash.com/photo-1593642532842-98d0fd5ebc1a?w=400&h=250&fit=crop",
        tags: ["React Native", "UI/UX", "Animation"],
        link: "https://github.com/kalviumcommunity/S76_Abhinivesh_Capstone_Indiehub.git",
        color: "from-blue-500 to-cyan-500"
    },
    {
        id: 4,
        title: "AI enthusiast's Hub",
        description: "A platform for indie developers to showcase their work and connect with others",
        image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=250&fit=crop",
        tags: ["React Native", "UI/UX", "Animation"],
        link: "https://github.com/kalviumcommunity/S76_AI_Enthusiasts_Hub.git",
        color: "from-violet-500 to-purple-500"
    },
    {
        id: 5,
        title: "OpenHub AI",
        description: "An open platform that empowers indie developers to showcase their AI-powered projects, gain visibility, and collaborate with other creators.",
        image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg", // Placeholder as per request
        tags: ["React.js", "Node.js", "Express", "MongoDB", "UI/UX"],
        link: "https://github.com/Team-CodeFox/OpenHub-AI.git",
        color: "from-orange-500 to-red-500"
    },
    {
        id: 6,
        title: "GitGenei",
        description: "An AI-driven documentation assistant that automatically summarizes GitHub repositories, explains codebases, and generates technical overviews.",
        image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
        tags: ["React.js", "OpenAI API", "Tailwind CSS", "Next.js"],
        link: "https://github.com/Team-CodeFox/GitGenei.git",
        color: "from-gray-500 to-gray-900"
    }
];

const Projects = () => {
    const containerRef = useRef(null);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return (
        <section ref={containerRef} className="relative w-full py-[var(--space-section-y)] bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white overflow-hidden transition-colors duration-300">
            <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
                {/* <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="mb-16"
                >
                    <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neutral-900 to-gray-500 dark:from-white dark:to-gray-500 transition-all duration-300">
                        Selected Works
                    </h2>
                </motion.div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
                    {projects.map((project, i) => (
                        <ProjectCard key={project.id} project={project} index={i} />
                    ))}
                </div> */}

                {/* Real-time GitHub Section */}
                <GithubSection isMobile={isMobile} />
            </div>
        </section>
    );
};

const ProjectCard = ({ project, index }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            viewport={{ once: true, margin: "-100px" }}
            className="group relative h-[400px] rounded-3xl overflow-hidden cursor-pointer border border-white/5 bg-neutral-900"
            onClick={() => window.open(project.link, "_blank")}
        >
            {/* Background Image / Placeholder */}
            <div className="absolute inset-0 bg-neutral-800">
                <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-40"
                    onError={(e) => { e.target.style.display = 'none' }} // Fallback to bg color if broken
                />
            </div>

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80" />

            {/* Content */}
            <div className="absolute inset-0 p-4 md:p-8 flex flex-col justify-end">
                <div className="mb-2 md:mb-4 flex flex-wrap gap-1 md:gap-2">
                    {project.tags.map(tag => (
                        <span key={tag} className="text-[8px] md:text-xs font-bold px-1.5 md:px-2 py-0.5 md:py-1 bg-white/10 rounded-full text-white/80 backdrop-blur-sm">
                            {tag}
                        </span>
                    ))}
                </div>

                <h3 className="text-lg md:text-3xl font-bold mb-1 md:mb-2 text-white group-hover:text-orange-500 transition-colors leading-tight">{project.title}</h3>
                <p className="hidden md:block text-gray-300 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-4 group-hover:translate-y-0">
                    {project.description}
                </p>
            </div>
        </motion.div>
    );
};

const GithubSection = ({ isMobile }) => {
    const [repos, setRepos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRepos = async () => {
            try {
                const response = await fetch("https://api.github.com/users/ABHISA888/repos?sort=updated&per_page=6");
                if (!response.ok) throw new Error("Failed to fetch");
                const data = await response.json();
                setRepos(data);
            } catch (error) {
                console.error("Error fetching repos:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRepos();
    }, []);

    if (loading) return <div className="text-center text-gray-500 py-12">Loading GitHub Activity...</div>;

    return (
        <div className="mt-8 sm:mt-16">
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="text-[clamp(1.85rem,4.5vw,3rem)] font-bold mb-8 sm:mb-12 text-center"
            >
                Latest form <span className="text-orange-500">GitHub</span>
            </motion.h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                {repos.map((repo, i) => (
                    <GithubCard key={repo.id} repo={repo} index={i} isMobile={isMobile} />
                ))}
            </div>

            <div className="flex justify-center mt-10 sm:mt-12">
                <a
                    href="https://github.com/ABHISA888"
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] flex items-center gap-2 px-6 py-3 bg-neutral-900 dark:bg-neutral-800 hover:bg-orange-500 dark:hover:bg-orange-500 rounded-full transition-colors text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                >
                    <FaGithub size={20} aria-hidden="true" />
                    <span>View All Repositories</span>
                </a>
            </div>
        </div>
    );
};

const GithubCard = ({ repo, index, isMobile }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="group p-5 sm:p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl hover:border-orange-500/50 transition-all hover:-translate-y-1 shadow-sm dark:shadow-none flex flex-col justify-between min-w-0"
        >
            <div>
                <div className="flex justify-between items-start mb-3 sm:mb-4 gap-2">
                    <div className="p-2.5 sm:p-3 bg-neutral-100 dark:bg-neutral-800 rounded-lg text-orange-500 group-hover:text-white group-hover:bg-orange-500 transition-colors shrink-0">
                        <FaGithub size={isMobile ? 18 : 24} aria-hidden="true" />
                    </div>
                    <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${repo.name} on GitHub`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-neutral-500 dark:text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    >
                        <FaExternalLinkAlt size={isMobile ? 14 : 16} aria-hidden="true" />
                    </a>
                </div>

                <h3 className="text-base sm:text-xl font-bold text-neutral-900 dark:text-white mb-2 truncate">{repo.name}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 min-h-[2.5rem] mb-4 sm:mb-6 font-medium">
                    {repo.description || "No description available for this project."}
                </p>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-neutral-100 dark:border-white/5">
                <div className="flex items-center gap-2 sm:gap-4">
                    {repo.language && (
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-yellow-400 shrink-0" />
                            <span className="truncate">{repo.language}</span>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <div className="flex items-center gap-1">
                        <FaStar size={12} aria-hidden="true" />
                        <span>{repo.stargazers_count}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default Projects;
