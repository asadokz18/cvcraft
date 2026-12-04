import { normalizeCV } from './cvSchema';

/**
 * Demo content used ONLY for template thumbnails and previews.
 * It is never copied into a user's CV.
 */
export const buildSampleCV = (category) => {
  const skills = category?.skills || {};
  const pick = (arr, n, fallback) => (arr?.length ? arr.slice(0, n) : fallback).map((name, i) => ({ name, level: ['Expert', 'Advanced', 'Advanced', 'Intermediate'][i % 4] }));
  const role = category?.name || 'Web Developer';
  return normalizeCV({
    title: 'Sample',
    personal: {
      fullName: 'Asad Ullah',
      title: role,
      email: 'asadokz18@gmail.com',
      phone: '0334-8761317 / 0330-3131907',
      city: 'Rawalpindi',
      country: 'Pakistan',
      linkedin: 'linkedin.com/in/asadok18',
      github: 'github.com/asadokz18',
      portfolio: 'asadokz18-portfolio.vercel.app',
      photo: '/logo-avatar.jpg',
    },
    summary: {
      professionalSummary: 'Computer Science graduate (BS Computer Science) and aspiring Full Stack Web Developer with hands-on training in web design and development. Skilled in building responsive, user-friendly websites using HTML, CSS, and JavaScript, with growing experience in React, Node.js, and Express, and working knowledge of MySQL and MongoDB. Passionate about writing clean code, solving problems, and building complete web applications from front-end to back-end.',
    },
    experience: [],
    education: [
      { degree: 'BS Computer Science', field: '', institution: 'FATA University, FR Kohat', startYear: '2022', endYear: '2026', grade: 'CGPA: 3.43 | Grade: B' },
      { degree: 'F.Sc. Pre-Engineering', field: '', institution: 'Govt Higher Secondary School Muslim Abad Kohat', startYear: '', endYear: '2021', grade: '706 / 1100 marks | Grade: B | Board of Intermediate and Secondary Education, Kohat' },
      { degree: 'Matric (Science)', field: '', institution: 'University Model School Jarma Kohat', startYear: '', endYear: '2019', grade: '829 / 1100 marks | Grade: A | Board of Intermediate and Secondary Education, Kohat' },
    ],
    skills: {
      technical: pick(skills.technical, 10, ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js & Express', 'Python (Advanced)', 'C', 'C++', 'MySQL', 'MongoDB']),
      professional: pick(skills.professional, 6, ['Web & Mobile App Development', 'OOP & Data Structures', 'Database Systems', 'Machine Learning & AI', 'Computer Networks & OS', 'MS Office Suite']),
      soft: pick(skills.soft, 3, ['Software Engineering', 'Software Project Management', 'Information Security']),
    },
    projects: [],
    certifications: [
      { name: 'Web and Mobile App Development (Batch-03)', issuer: 'Mohsin and Huma I.T Center, Saylani Mass IT Training Program' },
      { name: 'Advance Python Programming & Applications', issuer: "NAVTTC, Prime Minister's Youth Skills Development Program — Dept. of Computer Science, FATA University (Summer of Code B-II, Grade A+)", issueDate: '2025-09', expiryDate: '2025-11' },
      { name: '5 Minute Typing Test (42 WPM, 95% accuracy)', issuer: 'Typing.com Certificate of Achievement', issueDate: '2026-06', url: 'https://typing.com/student/verify#410616193-175202460' },
    ],
    languages: [
      { name: 'Pashto', level: 'Native' },
      { name: 'Urdu', level: 'Good' },
      { name: 'English', level: 'Intermediate' },
    ],
    additional: {},
    enabledSections: [],
  });
};
