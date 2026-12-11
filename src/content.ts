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
  roleLine: 'I bring an artistic eye for composition and creativity to every project, crafting visually engaging frontends and immersive web experiences.',
  email: 'kobitgrg22@gmail.com',
  nav: [
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Work' },
    { id: 'timeline', label: 'Journey' },
    { id: 'contact', label: 'Contact' },
  ],
}

export const about = {
  title: 'A student-builder turning curiosity into shipped software.',
  paragraphs: [
    'I am a Full Stack Developer and real-life artist based in Pokhara. My specialty is creating visually appealing frontends and immersive, interactive experiences that make websites feel alive.',
    'I bring an artistic eye for composition, color, and detail to the web, combining thoughtful design with responsive interfaces, purposeful animation, and engaging interactions.',
    'Working with Next.js and Django, I connect those experiences to reliable backend systems and REST APIs to build complete, useful digital products.',
  ],
  stats: [
    { value: '1', label: 'AI product in beta' },
    { value: '15+', label: 'Tools & frameworks' },
    { value: '∞', label: 'Curiosity loops' },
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
  { slug: 'orhanza', title: 'Orhanza', blurb: 'Bespoke tailoring storefront with a scroll-driven hero and a selected-pieces carousel.', tags: ['Next.js', 'Brand site', 'E-commerce UI'], video: '/media/orhanza.mp4', poster: '/media/orhanza.jpg' },
  { slug: 'routineos', title: 'RoutineOS', blurb: 'Personal dashboard for priorities, calendar, workload and weekly review.', tags: ['Dashboard', 'Productivity', 'UI design'], video: '/media/routineos.mp4', poster: '/media/routineos.jpg' },
  { slug: 'sajawat', title: 'Sajawat Interiors', blurb: 'Calm, image-led site for an interior design studio.', tags: ['Website', 'Interior design'], video: '/media/sajawat.mp4', poster: '/media/sajawat.jpg' },
  { slug: 'ghost-villa', title: "G'Host Villa", blurb: 'One-page site for a Sarangkot stay with rooms, menu and WhatsApp booking.', tags: ['Next.js', 'Hospitality', 'WhatsApp booking'], video: '/media/ghost-villa.mp4', poster: '/media/ghost-villa.jpg' },
  { slug: 'duluwa-art', title: 'Duluwa Art', blurb: 'Gallery storefront for Himalayan watercolour work, with series and a shop grid.', tags: ['Website', 'Gallery', 'Shop'], video: '/media/duluwa-art.mp4', poster: '/media/duluwa-art.jpg' },
]

export const timeline = [
  { date: '2024 ? Present', label: 'Learning', title: 'Building the foundation.', body: 'Studying for a Bachelor of Information Technology at Pokhara Informatics College, affiliated with London Metropolitan University.', note: 'Pokhara Informatics College', tags: ['BIT', 'Technology', 'Curiosity'] },
  { date: 'Ongoing', label: 'Creating', title: 'An artist?s eye. A developer?s mindset.', body: 'Bringing composition, color, and attention to detail from art into the web. Exploring how thoughtful design and purposeful motion can make digital experiences feel alive.', note: 'Art meets interaction', tags: ['Composition', 'Color', 'Motion'] },
  { date: 'Selected work', label: 'Building', title: 'Ideas become experiences.', body: 'From storefronts and personal dashboards to an art gallery and a hospitality website, each project is a place to bring design and development together.', note: 'Explore the projects above', tags: ['Next.js', 'Django', 'Web experiences'] },
  { date: 'Looking ahead', label: 'Exploring', title: 'The next chapter is open.', body: 'Continuing to learn, experiment, and bring an artistic perspective to useful digital products. There is always another idea worth exploring.', note: 'A work in progress', tags: ['Experimentation', 'Creativity', 'Growth'] },
]

export const socials = [
  { name: 'GitHub', href: 'https://github.com/kobitgrg2418', path: siGithub.path },
  { name: 'LinkedIn', href: 'https://linkedin.com/', lucide: 'link' as const },
  { name: 'Instagram', href: 'https://instagram.com/', path: siInstagram.path },
]
