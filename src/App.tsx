import { useEffect, useState, type ComponentType } from 'react';
import { ArrowLeft, ArrowRight, Award, BriefcaseBusiness, ChevronDown, CodeXml, Cpu, Download, GraduationCap, Mail } from 'lucide-react';
import { awards, experience, projects, skills } from './data/portfolio';
import resume from '../ayush_resume.pdf?url';
import hallImage from './grand-hall.webp';
import './hall.css';

type SectionId = 'experience' | 'projects' | 'skills' | 'achievements';
type Icon = ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>;

const sections: { id: SectionId; title: string; subtitle: string; icon: Icon }[] = [
  { id: 'experience', title: 'Experience', subtitle: 'My journey', icon: BriefcaseBusiness },
  { id: 'projects', title: 'Projects', subtitle: "Things I've built", icon: CodeXml },
  { id: 'skills', title: 'Technology & Skills', subtitle: 'Tools I work with', icon: Cpu },
  { id: 'achievements', title: 'Achievements & Education', subtitle: 'Milestones & learning', icon: Award },
];

function currentSection(): SectionId | null {
  const hash = window.location.hash.slice(1);
  return sections.find((section) => section.id === hash)?.id ?? null;
}

function Silhouette() {
  return <svg className="silhouette" viewBox="0 0 120 240" aria-hidden="true"><defs><linearGradient id="coat" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#302a39"/><stop offset="1" stopColor="#151420"/></linearGradient></defs><ellipse cx="60" cy="231" rx="52" ry="7" fill="#130e18" opacity=".55"/><path d="M45 127l-3 72-7 26q2 5 17 4l8-70 8 70q15 1 17-4l-7-26-3-72z" fill="#181723"/><path d="M42 54q-14 3-17 19l-7 42q-1 9 7 11 8 1 10-8l6-23-1 47q20 9 40 0l-1-47 6 23q2 9 10 8 8-2 7-11l-7-42q-3-16-17-19l-10-4H52z" fill="url(#coat)" stroke="#b68670" strokeOpacity=".45"/><path d="M47 25q0-16 13-16t13 16v14q-1 12-13 15-12-3-13-15z" fill="#26222e"/><path d="M45 25Q44 6 60 5q16 0 15 20l-4-3q-11 5-23 0z" fill="#17151e"/></svg>;
}

function Home({ open }: { open: (id: SectionId) => void }) {
  return <main className="home">
    <section className="hero" aria-labelledby="page-title">
      <div className="hero-image" style={{ backgroundImage: `url(${hallImage})` }} />
      <div className="hero-shade" />
      <div className="socials"><a href="https://www.linkedin.com/in/ayuRaj" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><strong aria-hidden="true">in</strong></a><a href="mailto:ayushrajmathur@gmail.com" aria-label="Email Ayush"><Mail size={18} aria-hidden /></a></div>
      <div className="hero-copy"><span className="hero-eyebrow">THE AYUSH EXPERIENCE</span><h1 id="page-title">Ayush Raj</h1><p className="hero-role">Senior Software Engineer I<br className="mobile-break" /> <span>|</span> Full Stack &amp; AI Engineering</p><p className="hero-description">Building scalable software and AI-powered systems.</p><a className="primary-button" href={resume} download="Ayush-Raj-Resume.pdf">Download Resume <Download size={16} aria-hidden /></a></div>
      <Silhouette />
      <div className="hero-floor" aria-hidden="true" />
    </section>
    <section className="section-menu" aria-labelledby="explore-title"><div className="menu-title"><span /><h2 id="explore-title">Explore My Portfolio</h2><span /></div><nav className="section-grid" aria-label="Portfolio sections">{sections.map(({ id, title, subtitle, icon: SectionIcon }) => <button key={id} type="button" className="section-tile" onClick={() => open(id)}><SectionIcon size={28} strokeWidth={1.8} aria-hidden /><strong>{title}</strong><small>{subtitle}</small><ArrowRight className="tile-arrow" size={15} aria-hidden /></button>)}</nav></section>
    <div className="home-foot"><a href="https://commons.wikimedia.org/wiki/File:Great_Hall,_Library_of_Congress_Thomas_Jefferson_Building,_Washington,_D.C._View_of_first_and_second_floors,_with_Minerva_mosaic_in_background._(LOC).jpg" target="_blank" rel="noopener noreferrer">Hall photograph: Carol M. Highsmith / Library of Congress</a></div>
  </main>;
}

function ExperienceView() {
  return <div className="content-stack">{experience.map((job, index) => <article className="content-card" key={job.company}><div className="card-eyebrow"><span>0{index + 1} / {job.dates}</span></div><h3>{job.role}</h3><p className="company">{job.company}</p><ul>{job.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></article>)}</div>;
}

function ProjectsView() {
  return <div className="project-list">{projects.map((project, index) => <details className="project-item" key={project.name}><summary><span className="project-number">0{index + 1}</span><span className="project-heading"><strong>{project.name}</strong><small>{project.summary}</small></span><ChevronDown size={20} aria-hidden /></summary><div className="project-detail"><p>{project.details}</p><span>{project.technologies}</span></div></details>)}</div>;
}

function SkillsView() {
  return <div className="skills-list">{skills.map((group) => <section key={group.category}><h3>{group.category}</h3><div className="skill-tags">{group.items.map((skill) => <span key={skill}>{skill}</span>)}</div></section>)}</div>;
}

function AchievementsView() {
  return <div className="content-stack"><section className="content-card"><div className="section-label"><Award size={20} aria-hidden /><h3>Recognition</h3></div><div className="awards-list">{awards.map((award) => <article key={award.title}><h4>{award.title} <span>{award.count}</span></h4><p>{award.detail}</p></article>)}</div></section><section className="content-card education"><div className="section-label"><GraduationCap size={21} aria-hidden /><h3>Education</h3></div><h4>B.E. in Computer Science</h4><p>Nitte Meenakshi Institute of Technology</p><span>2017 – 2021 &nbsp; / &nbsp; CGPA 9.48 / 10</span></section></div>;
}

function SectionView({ id, goHome }: { id: SectionId; goHome: () => void }) {
  const section = sections.find((item) => item.id === id)!;
  return <div className="section-view"><div className="room-background" style={{ backgroundImage: `url(${hallImage})` }} /><div className="room-overlay" /><header className="room-header"><button className="back-button" onClick={goHome} aria-label="Back to home"><ArrowLeft size={20} aria-hidden /></button><div className="room-title"><span>THE AYUSH EXPERIENCE</span><h1>{section.title}</h1><p>{section.subtitle}</p></div><a className="room-download" href={resume} download="Ayush-Raj-Resume.pdf" aria-label="Download resume"><Download size={20} aria-hidden /></a></header><main className="room-content">{id === 'experience' && <ExperienceView />}{id === 'projects' && <ProjectsView />}{id === 'skills' && <SkillsView />}{id === 'achievements' && <AchievementsView />}</main><footer className="room-footer"><a href="mailto:ayushrajmathur@gmail.com">Get in touch <ArrowRight size={15} aria-hidden /></a><button type="button" onClick={goHome}>Return to the hall</button></footer></div>;
}

export default function App() {
  const [section, setSection] = useState<SectionId | null>(currentSection);

  useEffect(() => {
    const syncSection = () => { setSection(currentSection()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', syncSection);
    return () => window.removeEventListener('hashchange', syncSection);
  }, []);

  function open(id: SectionId) { window.location.hash = id; }
  function goHome() { window.location.hash = ''; }

  return <div className="app-shell">{section ? <SectionView id={section} goHome={goHome} /> : <Home open={open} />}</div>;
}