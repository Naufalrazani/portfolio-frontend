import {
  SiGithub,
  SiGit,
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
  SiHtml5,
  SiCss,
} from "react-icons/si";

import {
  FaLinkedinIn,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaBrain,
  FaLanguage,
  FaChartBar,
  FaSmile,
} from "react-icons/fa";

import { BsDatabase } from "react-icons/bs";

const socialIcons = {
  github: SiGithub,
  linkedin: FaLinkedinIn,
  instagram: SiInstagram,
  youtube: SiYoutube,
  facebook: SiFacebook,
  twitter: SiX,
  x: SiX,
  email: null,
  website: null,
};

const techIcons = {
  git: SiGit,
  github: SiGithub,
  html: SiHtml5,
  html5: SiHtml5,
  css: SiCss,
  javascript: SiJavascript,
  js: SiJavascript,
  typescript: SiTypescript,
  ts: SiTypescript,
  react: SiReact,
  "react.js": SiReact,
  reactjs: SiReact,
  tailwind: SiTailwindcss,
  "tailwind css": SiTailwindcss,
  tailwindcss: SiTailwindcss,
  node: SiNodedotjs,
  "node.js": SiNodedotjs,
  nodejs: SiNodedotjs,
  express: SiExpress,
  "express.js": SiExpress,
  expressjs: SiExpress,
  postgresql: SiPostgresql,
  postgres: SiPostgresql,
  prisma: SiPrisma,
  sql: BsDatabase,
  python: SiPython,
  "machine learning": FaBrain,
  ml: FaBrain,
  "natural language processing": FaLanguage,
  nlp: FaLanguage,
  "sentiment analysis": FaSmile,
  "data visualization": FaChartBar,
  "microsoft word": FaFileWord,
  word: FaFileWord,
  "microsoft excel": FaFileExcel,
  excel: FaFileExcel,
  "microsoft powerpoint": FaFilePowerpoint,
  powerpoint: FaFilePowerpoint,
  "power point": FaFilePowerpoint,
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
