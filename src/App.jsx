import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './pages/hero.jsx';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Experience from './components/Experience';
import AboutPage from './pages/AboutPage'; // Import the new page
import Contact from './components/Contact';
import { Element } from 'react-scroll';

const MainHome = () => (
  <>
    <Element name="home">
      <Hero />
    </Element>

    <Element name="skills">
      <Skills />
    </Element>

    <Element name="projects">
      <Projects />
    </Element>

    <Element name="experience">
      <Experience />
    </Element>

    <Element name="contact">
      <Contact />
    </Element>
  </>
);


function App() {
  return (
    <Router>
      <div className="w-full min-h-screen bg-black text-white selection:bg-orange-500 selection:text-white">
        <Navbar />

        <Routes>
          <Route path="/" element={<MainHome />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>

        <footer className="py-8 text-center text-gray-500 text-sm bg-neutral-900 border-t border-neutral-800">
          <p>© {new Date().getFullYear()} Abhinivesh. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;