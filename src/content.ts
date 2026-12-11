import {
  siTailwindcss, siVercel, siTypescript, siFramer, siMongodb, siPostgresql, siNextdotjs, siSupabase, siJavascript, siReact, siOpenjdk, siFlutter,
  siCloudflare, siThreedotjs, siGsap, siGithub, siInstagram,
} from 'simple-icons'

export const site = {
  name: 'Kobit Gurung',
  first: 'Kobit',
  last: 'Gurung',
  eyebrow: 'Pokhara, Nepal',
  role: 'Full-Stack Developer · Django & Next.js',
  tagline: '',
  roleLine: 'I design and build websites with Next.js and Django. My art practice shapes how I use color, composition, and motion.',
  email: 'kobitgrg22@gmail.com',
  nav: [
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Work' },
    { id: 'timeline', label: 'Background' },
    { id: 'contact', label: 'Contact' },
  ],
}

export const about = {
  title: 'Developer, artist, and IT student.',
  paragraphs: [
    'I live in Pokhara and study Information Technology at Pokhara Informatics College. I also make art and build websites.',
    'I pay attention to how a page is composed: the spacing, colors, images, and how things move as you scroll.',
    'I use Next.js for the frontend and Django for backend systems and REST APIs. My projects include storefronts, dashboards, and gallery websites.',
  ],
}

export type StackItem = { name: string; color: string; path: string }
export const stackGroups: { title: string; items: StackItem[] }[] = [
  { title: 'Frontend', items: [
    { name: 'TypeScript', color: '#3178C6', path: siTypescript.path },
    { name: 'Next.js', color: 'currentColor', path: siNextdotjs.path },
    { name: 'React', color: '#087EA4', path: siReact.path },
    { name: 'JavaScript', color: '#D9B600', path: siJavascript.path },
    { name: 'Tailwind CSS', color: '#06B6D4', path: siTailwindcss.path },
  ] },
  { title: 'Animation', items: [
    { name: 'Framer Motion', color: '#BB4BFF', path: siFramer.path },
    { name: 'Motion', color: '#D5B900', path: 'M0 4h6l-6 16V4zm8 0h6L8 20H2L8 4zm8 0h8l-6 16h-8l6-16z' },
    { name: 'Three.js', color: 'currentColor', path: siThreedotjs.path },
    { name: 'GSAP', color: '#57A500', path: siGsap.path },
  ] },
  { title: 'Databases & Backend', items: [
    { name: 'Django', color: '#092E20', path: 'M0 2h6v4h5V2h6v16c0 3-2 4-5 4H5v-4h6v-2H6c-4 0-6-2-6-6V2zm6 8c0 2 1 3 3 3h2V9H6v1z' },
    { name: 'MongoDB', color: '#47A248', path: siMongodb.path },
    { name: 'PostgreSQL', color: '#4169E1', path: siPostgresql.path },
    { name: 'Supabase', color: '#3ECF8E', path: siSupabase.path },
  ] },
  { title: 'Deployment', items: [
    { name: 'Vercel', color: 'currentColor', path: siVercel.path },
    { name: 'Cloudflare', color: '#F38020', path: siCloudflare.path },
  ] },
]

export type Project = {
  slug: string; title: string; blurb: string; tags: string[]
  video: string; poster: string; href?: string
}
export const projects: Project[] = [
  { slug: 'orhanza', title: 'Orhanza', blurb: 'A tailoring storefront with scroll animations and a clothing carousel.', tags: ['Next.js', 'Brand site', 'E-commerce UI'], video: '/media/orhanza.mp4', poster: '/media/orhanza.jpg' },
  { slug: 'routineos', title: 'RoutineOS', blurb: 'Personal dashboard for priorities, calendar, workload and weekly review.', tags: ['Dashboard', 'Productivity', 'UI design'], video: '/media/routineos.mp4', poster: '/media/routineos.jpg' },
  { slug: 'sajawat', title: 'Sajawat Interiors', blurb: 'A website for an interior design studio, featuring photographs of its work.', tags: ['Website', 'Interior design'], video: '/media/sajawat.mp4', poster: '/media/sajawat.jpg' },
  { slug: 'ghost-villa', title: "G'Host Villa", blurb: 'One-page site for a Sarangkot stay with rooms, menu and WhatsApp booking.', tags: ['Next.js', 'Hospitality', 'WhatsApp booking'], video: '/media/ghost-villa.mp4', poster: '/media/ghost-villa.jpg' },
  { slug: 'duluwa-art', title: 'Duluwa Art', blurb: 'A gallery and shop for Himalayan watercolour paintings, organized by series.', tags: ['Website', 'Gallery', 'Shop'], video: '/media/duluwa-art.mp4', poster: '/media/duluwa-art.jpg' },
]

export const timeline = [
  { date: '2024 - Present', label: 'Studies', title: 'Bachelor of Information Technology', body: 'I study at Pokhara Informatics College, affiliated with London Metropolitan University.', note: 'Pokhara, Nepal', tags: ['BIT', 'Information Technology'] },
  { date: 'Sep 22 - Present', label: 'Internship', title: 'Full Stack Developer Intern', body: 'I joined Everacy Tech as a full stack developer intern.', note: 'Everacy Tech', tags: ['Everacy Tech', 'Full Stack Development', 'Internship'] },
  { date: 'Art practice', label: 'Art', title: 'Composition and color', body: 'I make art alongside my development work. That practice influences how I arrange text, choose colors, and use images on a website.', note: 'Art and web design', tags: ['Composition', 'Color', 'Layout'] },
  { date: 'Selected work', label: 'Projects', title: 'Websites and applications', body: 'Orhanza is a tailoring storefront. RoutineOS is a personal dashboard. Other projects include an interior design site, a hospitality site, and an art gallery.', note: 'See the Work section for previews', tags: ['Storefronts', 'Dashboards', 'Galleries'] },
  { date: 'Development', label: 'Stack', title: 'Next.js and Django', body: 'I build frontends with Next.js and React, and backend systems with Django. I use Three.js and GSAP for 3D scenes and scroll animations.', note: 'See the About section for the full stack', tags: ['Next.js', 'Django', 'Three.js'] },
]

export const socials = [
  { name: 'GitHub', href: 'https://github.com/kobitgrg2418', path: siGithub.path },
  { name: 'LinkedIn', href: 'https://linkedin.com/', lucide: 'link' as const },
  { name: 'Instagram', href: 'https://instagram.com/', path: siInstagram.path },
]
