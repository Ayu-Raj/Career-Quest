export const profile = {
  name: 'Ayush Raj',
  title: 'Senior Software Engineer I',
  specialties: 'Full Stack & AI Engineering',
  introduction: 'Building scalable software and AI-powered experiences, one thoughtful idea at a time.',
  email: 'ayushrajmathur@gmail.com',
};

export const doors = [
  { id: 'experience', number: '01', title: 'Experience', subtitle: 'THE CAREER GALLERY', ornament: 'arch' },
  { id: 'projects', number: '02', title: 'Projects', subtitle: 'THE STUDIO', ornament: 'sun' },
  { id: 'skills', number: '03', title: 'Technology & Skills', subtitle: 'THE TECHNOLOGY GALLERY', ornament: 'star' },
  { id: 'achievements', number: '04', title: 'Achievements & Education', subtitle: 'THE LIBRARY', ornament: 'book' },
] as const;

export type DoorData = (typeof doors)[number];