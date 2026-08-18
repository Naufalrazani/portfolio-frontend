import Hero from "../features/profile/Hero";
import About from "../features/profile/About";
import Skills from "../features/skills/Skills";
import Experience from "../features/experience/Experience";
import Education from "../features/education/Education";
import Projects from "../features/projects/Projects";
import Certificates from "../features/certificates/Certificates";
import Achievements from "../features/achievements/Achievements";
import Contact from "../features/contact/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Education />
      <Projects />
      <Certificates />
      <Achievements />
      <Contact />
    </>
  );
}
