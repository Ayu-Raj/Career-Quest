import { ArrowUpRight, Download, Mail, MessageCircle, Phone } from 'lucide-react';
import type { HudState } from '../game/engine';
import type { RoomId } from '../game/level';
import { awards, education, jobs, profile, skills, type Job } from '../data/resume';
import photo from '../../ayush.jpg';

export type Overlay = RoomId | 'education' | 'finale';

export const overlayTitles: Record<Overlay, { kicker: string; title: string }> = {
  abhs: { kicker: 'WORLD 2 · EXPERIENCE', title: 'OneAdvanced' },
  lexisnexis: { kicker: 'WORLD 1 · EXPERIENCE', title: 'LexisNexis' },
  skills: { kicker: 'WORLD 3 · SKILLS VAULT', title: 'Technology & skills' },
  awards: { kicker: 'WORLD 4 · TROPHY ROOM', title: 'Awards' },
  education: { kicker: 'THE BILLBOARD', title: 'Education' },
  finale: { kicker: 'CONTACT', title: 'Thanks for playing!' },
};

function JobRoom({ job }: { job: Job }) {
  return (
    <>
      <div className="job-meta"><span>{job.dates}</span><h3>{job.role}</h3><p>{job.company}</p></div>
      <p className="room-intro">{job.intro}</p>
      <h4 className="room-subhead">KEY WORK</h4>
      <div className="highlight-grid">
        {job.highlights.map((highlight) => (
          <article className="highlight" key={highlight.title}>
            <h5>{highlight.title}</h5>
            <p>{highlight.text}</p>
            <div className="tags">{highlight.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </article>
        ))}
      </div>
      <h4 className="room-subhead">{job.alsoTitle.toUpperCase()}</h4>
      <ul className="also-list">{job.alsoDid.map((item) => <li key={item}>{item}</li>)}</ul>
    </>
  );
}

function SkillsRoom() {
  return (
    <div className="skill-groups">
      {skills.map((group) => (
        <section key={group.group}>
          <h4 className="room-subhead">{group.group.toUpperCase()}</h4>
          <div className="tags large">{group.items.map((item) => <span key={item}>{item}</span>)}</div>
        </section>
      ))}
    </div>
  );
}

function AwardsRoom() {
  return (
    <>
      <h4 className="room-subhead">RECOGNITION</h4>
      <div className="award-list">
        {awards.map((award) => (
          <article key={award.title}>
            <span className="award-star" aria-hidden="true">★</span>
            <div><h5>{award.title} {award.count && <b>{award.count}</b>}</h5><p>{award.detail}</p></div>
          </article>
        ))}
      </div>
    </>
  );
}

function EducationRoom() {
  return (
    <article className="highlight">
      <h5>{education.degree}</h5>
      <p>{education.school}</p>
      <div className="tags"><span>{education.years}</span><span>{education.grade}</span></div>
    </article>
  );
}

function Finale({ hud, resume }: { hud: HudState | null; resume: string }) {
  const phoneDigits = profile.phone.replace(/[^\d+]/g, '');
  return (
    <>
      <div className="finale-hero">
        <img className="finale-photo" src={photo} alt="Ayush Raj" width="112" height="112" />
        <p className="room-intro">{hud ? "Thanks for exploring my work. I'd love to hear from you, so let's build something together." : "I'd love to hear from you. Let's build something together."}</p>
      </div>
      {hud && (
        <div className="score-card">
          <div><b>{hud.skills}/{hud.totalSkills}</b><span>SKILLS</span></div>
          <div><b>{hud.stars}/{hud.totalStars}</b><span>AWARDS</span></div>
          <div><b>{hud.bugs}</b><span>BUGS FIXED</span></div>
        </div>
      )}
      <div className="contact-links">
        <a className="pixel-button primary" href={`mailto:${profile.email}`}><Mail aria-hidden="true" /> Email me</a>
        <a className="pixel-button icon-only" href={`tel:${phoneDigits}`} aria-label={`Call ${profile.phone}`} title="Call"><Phone aria-hidden="true" /></a>
        <a className="pixel-button icon-only" href={`https://wa.me/${phoneDigits.slice(1)}`} target="_blank" rel="noopener noreferrer" aria-label="Message on WhatsApp" title="WhatsApp"><MessageCircle aria-hidden="true" /></a>
        <a className="pixel-button" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><ArrowUpRight aria-hidden="true" /> LinkedIn</a>
        <a className="pixel-button" href={resume} download="Ayush-Raj-Resume.pdf"><Download aria-hidden="true" /> Resume</a>
      </div>
    </>
  );
}

export function RoomContent({ overlay, hud, resume }: { overlay: Overlay; hud: HudState | null; resume: string }) {
  if (overlay === 'abhs') return <JobRoom job={jobs.abhs} />;
  if (overlay === 'lexisnexis') return <JobRoom job={jobs.lexisnexis} />;
  if (overlay === 'skills') return <SkillsRoom />;
  if (overlay === 'education') return <EducationRoom />;
  if (overlay === 'awards') return <AwardsRoom />;
  return <Finale hud={hud} resume={resume} />;
}
