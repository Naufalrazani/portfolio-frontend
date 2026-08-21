import {
  SiGithub,
  SiInstagram,
  SiYoutube,
  SiFacebook,
  SiX,
  SiReact,
  SiNodedotjs,
  SiPython,
  SiPostgresql,
  SiJavascript,
  SiTypescript,
  SiExpress,
  SiPrisma,
  SiTailwindcss,
} from "react-icons/si";
import { BsDatabase } from "react-icons/bs";
import { FaLinkedinIn } from "react-icons/fa";
import { FiCpu, FiMessageSquare, FiBarChart2 } from "react-icons/fi";

const socialIcons = {
  github: SiGithub,
  linkedin: FaLinkedinIn,
  instagram: SiInstagram,
  youtube: SiYoutube,
  facebook: SiFacebook,
  twitter: SiX,
  email: null,
  website: null,
};

const techIcons = {
  react: SiReact,
  "node.js": SiNodedotjs,
  python: SiPython,
  postgresql: SiPostgresql,
  javascript: SiJavascript,
  typescript: SiTypescript,
  express: SiExpress,
  prisma: SiPrisma,
  tailwind: SiTailwindcss,
  "machine learning": FiCpu,
  "natural language processing": FiMessageSquare,
  "data visualization": FiBarChart2,
  SQL: BsDatabase,
};

function normalize(str) {
  return (str || "").toLowerCase().trim();
}

export function getSocialIcon(platform) {
  const key = normalize(platform);
  const Icon = socialIcons[key];
  if (!Icon) return null;
  return <Icon className="h-4 w-4" />;
}

export function getTechIcon(name) {
  const key = normalize(name);
  const Icon = techIcons[key];
  if (!Icon) return null;
  return <Icon className="h-3.5 w-3.5" />;
}
