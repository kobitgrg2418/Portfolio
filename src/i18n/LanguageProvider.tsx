'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export const languages = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'zh', label: 'Chinese', native: '中文' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'ne', label: 'Nepali', native: 'नेपाली' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'ru', label: 'Russian', native: 'Русский' },
  { code: 'de', label: 'German', native: 'Deutsch' },
  { code: 'fr', label: 'French', native: 'Français' },
] as const

export type Language = typeof languages[number]['code']
type Copy = {
  nav: [string, string, string, string]
  hero: { roleLine: string; projects: string; roles: [string, string]; scroll: string }
  about: { eyebrow: string; title: string; paragraphs: [string, string, string]; stack: string }
  projects: { eyebrow: string; title: string }
  timeline: { eyebrow: string; title: string; intro: string; hint: string }
  contact: { eyebrow: string; title: string; name: string; email: string; budget: string; range: string; details: string; placeholder: string; submit: string; reply: string }
  footer: { description: string; based: string; explore: string; connect: string; rights: string; top: string }
}

const copy: Record<Language, Copy> = {
  hi: {
    nav: ['परिचय', 'प्रोजेक्ट', 'अनुभव', 'संपर्क'],
    hero: { roleLine: 'मैं Next.js और Django से वेबसाइट डिज़ाइन और विकसित करता हूँ। मेरी कला रंगों, रचना और गति के इस्तेमाल को आकार देती है।', projects: 'प्रोजेक्ट देखें', roles: ['फुल स्टैक डेवलपर', 'कलाकार'], scroll: 'स्क्रॉल करें' },
    about: { eyebrow: '01 — परिचय', title: 'डेवलपर, कलाकार और IT छात्र।', paragraphs: ['मैं पोखरा में रहता हूँ और पोखरा इन्फॉर्मेटिक्स कॉलेज में सूचना प्रौद्योगिकी पढ़ता हूँ। मैं कला और वेबसाइट भी बनाता हूँ।', 'मैं पेज की बनावट पर ध्यान देता हूँ: खाली जगह, रंग, चित्र और स्क्रॉल करते समय उनकी गति।', 'मैं फ्रंटएंड के लिए Next.js और बैकएंड सिस्टम तथा REST API के लिए Django इस्तेमाल करता हूँ। मेरे प्रोजेक्ट में ऑनलाइन स्टोर, डैशबोर्ड और गैलरी वेबसाइट शामिल हैं।'], stack: 'तकनीकें' },
    projects: { eyebrow: '02 — चुनिंदा काम', title: 'प्रोजेक्ट' },
    timeline: { eyebrow: '03 / अनुभव', title: 'पढ़ाई और काम।', intro: 'मेरी शिक्षा और कार्य अनुभव।', hint: 'आगे देखने के लिए स्क्रॉल करें' },
    contact: { eyebrow: '04 / संपर्क करें', title: 'कोई प्रोजेक्ट सोच रहे हैं? आइए साथ काम करें।', name: 'नाम', email: 'ईमेल', budget: 'बजट', range: 'बजट सीमा चुनें', details: 'प्रोजेक्ट का विवरण', placeholder: 'आप क्या बना रहे हैं?', submit: 'संदेश भेजें', reply: 'आपको एक कार्यदिवस के भीतर जवाब मिलेगा।' },
    footer: { description: 'वेब डेवलपर और कलाकार।', based: 'पोखरा, नेपाल में स्थित', explore: 'देखें', connect: 'जुड़ें', rights: 'सर्वाधिकार सुरक्षित।', top: 'ऊपर जाएँ' },
  },
  en: {
    nav: ['About', 'Work', 'Background', 'Contact'],
    hero: { roleLine: 'I design and build websites with Next.js and Django. My art practice shapes how I use color, composition, and motion.', projects: 'View projects', roles: ['Full Stack Developer', 'Artist'], scroll: 'Scroll' },
    about: { eyebrow: '01 — About', title: 'Developer, artist, and IT student.', paragraphs: ['I live in Pokhara and study Information Technology at Pokhara Informatics College. I also make art and build websites.', 'I pay attention to how a page is composed: the spacing, colors, images, and how things move as you scroll.', 'I use Next.js for the frontend and Django for backend systems and REST APIs. My projects include storefronts, dashboards, and gallery websites.'], stack: 'Tech Stack' },
    projects: { eyebrow: '02 — Selected work', title: 'Projects' },
    timeline: { eyebrow: '03 / Background', title: 'Studies & work.', intro: 'My education and work experience.', hint: 'Scroll to follow' },
    contact: { eyebrow: '04 / Get in touch', title: 'Have a project on your mind? Let’s collaborate.', name: 'Name', email: 'Email', budget: 'Budget', range: 'Select a range', details: 'Project details', placeholder: 'What are you building?', submit: 'Send message', reply: 'You can expect a reply within one working day.' },
    footer: { description: 'Web developer and artist.', based: 'Based in Pokhara, Nepal', explore: 'Explore', connect: 'Connect', rights: 'All rights reserved.', top: 'Back to top' },
  },
  zh: {
    nav: ['关于我', '作品', '经历', '联系'],
    hero: { roleLine: '我使用 Next.js 和 Django 设计并构建网站。艺术实践影响着我对色彩、构图和动态效果的运用。', projects: '查看项目', roles: ['全栈开发者', '艺术家'], scroll: '滚动' },
    about: { eyebrow: '01 — 关于', title: '开发者、艺术家与 IT 学生。', paragraphs: ['我住在博卡拉，就读于博卡拉信息学院的信息技术专业。我也创作艺术并建设网站。', '我关注页面的构成：间距、色彩、图像，以及滚动时的动态效果。', '我使用 Next.js 开发前端，使用 Django 构建后端系统和 REST API。项目包括商店、仪表盘和画廊网站。'], stack: '技术栈' },
    projects: { eyebrow: '02 — 精选作品', title: '项目' },
    timeline: { eyebrow: '03 / 经历', title: '学习与工作。', intro: '我的教育和工作经历。', hint: '滚动查看' },
    contact: { eyebrow: '04 / 联系我', title: '有项目想法吗？一起合作吧。', name: '姓名', email: '电子邮箱', budget: '预算', range: '选择范围', details: '项目详情', placeholder: '你正在构建什么？', submit: '发送消息', reply: '通常会在一个工作日内回复。' },
    footer: { description: '网页开发者与艺术家。', based: '位于尼泊尔博卡拉', explore: '探索', connect: '社交媒体', rights: '保留所有权利。', top: '返回顶部' },
  },
  ja: {
    nav: ['プロフィール', '制作実績', '経歴', 'お問い合わせ'],
    hero: { roleLine: 'Next.js と Django でウェブサイトを設計・開発しています。色彩、構成、動きの使い方には、私のアート活動が生かされています。', projects: '制作実績を見る', roles: ['フルスタック開発者', 'アーティスト'], scroll: 'スクロール' },
    about: { eyebrow: '01 — プロフィール', title: '開発者、アーティスト、IT学生。', paragraphs: ['ポカラに住み、ポカラ・インフォマティクス・カレッジで情報技術を学んでいます。アート制作とウェブサイト開発も行っています。', '余白や色、画像、スクロールに合わせた動きなど、ページ全体の構成を大切にしています。', 'フロントエンドには Next.js、バックエンドシステムと REST API には Django を使用しています。店舗、ダッシュボード、ギャラリーのサイトを制作しています。'], stack: '技術スタック' },
    projects: { eyebrow: '02 — 主な制作実績', title: 'プロジェクト' },
    timeline: { eyebrow: '03 / 経歴', title: '学びと仕事。', intro: '学歴と職務経験。', hint: 'スクロールして見る' },
    contact: { eyebrow: '04 / お問い合わせ', title: 'プロジェクトをお考えですか？一緒に形にしましょう。', name: 'お名前', email: 'メールアドレス', budget: 'ご予算', range: '範囲を選択', details: 'プロジェクトの詳細', placeholder: 'どんなものを作っていますか？', submit: 'メッセージを送る', reply: '通常、1営業日以内に返信します。' },
    footer: { description: 'ウェブ開発者・アーティスト。', based: 'ネパール・ポカラ在住', explore: 'サイト内リンク', connect: 'SNS', rights: '無断転載を禁じます。', top: 'トップへ戻る' },
  },
  ne: {
    nav: ['परिचय', 'काम', 'अनुभव', 'सम्पर्क'],
    hero: { roleLine: 'म Next.js र Django प्रयोग गरेर वेबसाइट डिजाइन र निर्माण गर्छु। मेरो कला अभ्यासले रङ, संरचना र गतिप्रतिको मेरो दृष्टिकोणलाई आकार दिन्छ।', projects: 'काम हेर्नुहोस्', roles: ['फुल स्ट्याक डेभलपर', 'कलाकार'], scroll: 'स्क्रोल' },
    about: { eyebrow: '01 — परिचय', title: 'डेभलपर, कलाकार र IT विद्यार्थी।', paragraphs: ['म पोखरामा बस्छु र पोखरा इन्फर्मेटिक्स कलेजमा सूचना प्रविधि अध्ययन गर्छु। म कला सिर्जना र वेबसाइट निर्माण पनि गर्छु।', 'पेजको संरचना—खाली ठाउँ, रङ, तस्बिर र स्क्रोल गर्दा हुने गति—मा म ध्यान दिन्छु।', 'फ्रन्टएन्डका लागि Next.js र ब्याकएन्ड प्रणाली तथा REST API का लागि Django प्रयोग गर्छु। मेरा परियोजनामा स्टोरफ्रन्ट, ड्यासबोर्ड र ग्यालरी वेबसाइट छन्।'], stack: 'प्रविधि' },
    projects: { eyebrow: '02 — छानिएका काम', title: 'परियोजनाहरू' },
    timeline: { eyebrow: '03 / अनुभव', title: 'अध्ययन र काम।', intro: 'मेरो शिक्षा र कामको अनुभव।', hint: 'हेर्न स्क्रोल गर्नुहोस्' },
    contact: { eyebrow: '04 / सम्पर्क', title: 'कुनै परियोजनाको सोचमा हुनुहुन्छ? सँगै काम गरौँ।', name: 'नाम', email: 'इमेल', budget: 'बजेट', range: 'दायरा छान्नुहोस्', details: 'परियोजनाको विवरण', placeholder: 'तपाईं के बनाउँदै हुनुहुन्छ?', submit: 'सन्देश पठाउनुहोस्', reply: 'एक कार्यदिनभित्र जवाफ पाउने अपेक्षा गर्नुहोस्।' },
    footer: { description: 'वेब डेभलपर र कलाकार।', based: 'पोखरा, नेपालमा आधारित', explore: 'अन्वेषण', connect: 'सम्पर्क', rights: 'सर्वाधिकार सुरक्षित।', top: 'माथि जानुहोस्' },
  },
  es: {
    nav: ['Sobre mí', 'Proyectos', 'Trayectoria', 'Contacto'],
    hero: { roleLine: 'Diseño y desarrollo sitios web con Next.js y Django. Mi práctica artística influye en cómo uso el color, la composición y el movimiento.', projects: 'Ver proyectos', roles: ['Desarrollador full stack', 'Artista'], scroll: 'Desplazar' },
    about: { eyebrow: '01 — Sobre mí', title: 'Desarrollador, artista y estudiante de informática.', paragraphs: ['Vivo en Pokhara y estudio Tecnología de la Información en Pokhara Informatics College. También creo arte y desarrollo sitios web.', 'Cuido la composición de cada página: los espacios, los colores, las imágenes y el movimiento al desplazarse.', 'Uso Next.js para el frontend y Django para sistemas backend y API REST. Mis proyectos incluyen tiendas, paneles y galerías web.'], stack: 'Tecnologías' },
    projects: { eyebrow: '02 — Proyectos destacados', title: 'Proyectos' },
    timeline: { eyebrow: '03 / Trayectoria', title: 'Estudios y trabajo.', intro: 'Mi formación y experiencia laboral.', hint: 'Desplázate para seguir' },
    contact: { eyebrow: '04 / Contacto', title: '¿Tienes un proyecto en mente? Colaboremos.', name: 'Nombre', email: 'Correo electrónico', budget: 'Presupuesto', range: 'Selecciona un rango', details: 'Detalles del proyecto', placeholder: '¿Qué estás creando?', submit: 'Enviar mensaje', reply: 'Puedes esperar una respuesta en un día laborable.' },
    footer: { description: 'Desarrollador web y artista.', based: 'En Pokhara, Nepal', explore: 'Explorar', connect: 'Conectar', rights: 'Todos los derechos reservados.', top: 'Volver arriba' },
  },
  ru: {
    nav: ['Обо мне', 'Работы', 'Опыт', 'Контакты'],
    hero: { roleLine: 'Я проектирую и создаю сайты на Next.js и Django. Художественная практика влияет на мою работу с цветом, композицией и движением.', projects: 'Смотреть проекты', roles: ['Фулстек-разработчик', 'Художник'], scroll: 'Прокрутить' },
    about: { eyebrow: '01 — Обо мне', title: 'Разработчик, художник и студент IT.', paragraphs: ['Я живу в Покхаре и изучаю информационные технологии в Pokhara Informatics College. Также я занимаюсь искусством и создаю сайты.', 'Я уделяю внимание композиции страницы: отступам, цветам, изображениям и анимации при прокрутке.', 'Для интерфейсов я использую Next.js, а для серверных систем и REST API — Django. Среди моих проектов магазины, панели управления и галереи.'], stack: 'Технологии' },
    projects: { eyebrow: '02 — Избранные работы', title: 'Проекты' },
    timeline: { eyebrow: '03 / Опыт', title: 'Учёба и работа.', intro: 'Моё образование и опыт работы.', hint: 'Прокрутите, чтобы продолжить' },
    contact: { eyebrow: '04 / Контакты', title: 'Есть идея проекта? Давайте сотрудничать.', name: 'Имя', email: 'Электронная почта', budget: 'Бюджет', range: 'Выберите диапазон', details: 'Описание проекта', placeholder: 'Что вы создаёте?', submit: 'Отправить сообщение', reply: 'Я отвечу в течение одного рабочего дня.' },
    footer: { description: 'Веб-разработчик и художник.', based: 'Покхара, Непал', explore: 'Разделы', connect: 'Связаться', rights: 'Все права защищены.', top: 'Наверх' },
  },
  de: {
    nav: ['Über mich', 'Projekte', 'Werdegang', 'Kontakt'],
    hero: { roleLine: 'Ich entwerfe und entwickle Websites mit Next.js und Django. Meine Kunst prägt meinen Umgang mit Farbe, Komposition und Bewegung.', projects: 'Projekte ansehen', roles: ['Full-Stack-Entwickler', 'Künstler'], scroll: 'Scrollen' },
    about: { eyebrow: '01 — Über mich', title: 'Entwickler, Künstler und IT-Student.', paragraphs: ['Ich lebe in Pokhara und studiere Informationstechnologie am Pokhara Informatics College. Außerdem mache ich Kunst und entwickle Websites.', 'Ich achte auf den Aufbau einer Seite: Abstände, Farben, Bilder und Bewegungen beim Scrollen.', 'Für das Frontend nutze ich Next.js, für Backend-Systeme und REST-APIs Django. Zu meinen Projekten gehören Shops, Dashboards und Galerie-Websites.'], stack: 'Technologien' },
    projects: { eyebrow: '02 — Ausgewählte Arbeiten', title: 'Projekte' },
    timeline: { eyebrow: '03 / Werdegang', title: 'Studium & Arbeit.', intro: 'Meine Ausbildung und Berufserfahrung.', hint: 'Zum Fortfahren scrollen' },
    contact: { eyebrow: '04 / Kontakt', title: 'Hast du ein Projekt im Kopf? Lass uns zusammenarbeiten.', name: 'Name', email: 'E-Mail', budget: 'Budget', range: 'Bereich auswählen', details: 'Projektdetails', placeholder: 'Was entwickelst du?', submit: 'Nachricht senden', reply: 'Du erhältst in der Regel innerhalb eines Werktags eine Antwort.' },
    footer: { description: 'Webentwickler und Künstler.', based: 'In Pokhara, Nepal', explore: 'Entdecken', connect: 'Kontakt', rights: 'Alle Rechte vorbehalten.', top: 'Nach oben' },
  },
  fr: {
    nav: ['À propos', 'Projets', 'Parcours', 'Contact'],
    hero: { roleLine: 'Je conçois et développe des sites avec Next.js et Django. Ma pratique artistique façonne mon usage de la couleur, de la composition et du mouvement.', projects: 'Voir les projets', roles: ['Développeur full stack', 'Artiste'], scroll: 'Défiler' },
    about: { eyebrow: '01 — À propos', title: 'Développeur, artiste et étudiant en informatique.', paragraphs: ['Je vis à Pokhara et étudie les technologies de l’information au Pokhara Informatics College. Je crée aussi des œuvres et des sites web.', 'Je soigne la composition de chaque page : les espaces, les couleurs, les images et les mouvements au défilement.', 'J’utilise Next.js pour le frontend et Django pour les systèmes backend et les API REST. Mes projets incluent des boutiques, des tableaux de bord et des galeries.'], stack: 'Technologies' },
    projects: { eyebrow: '02 — Projets sélectionnés', title: 'Projets' },
    timeline: { eyebrow: '03 / Parcours', title: 'Études et travail.', intro: 'Mon parcours scolaire et professionnel.', hint: 'Défiler pour continuer' },
    contact: { eyebrow: '04 / Contact', title: 'Un projet en tête ? Collaborons.', name: 'Nom', email: 'E-mail', budget: 'Budget', range: 'Choisir une fourchette', details: 'Détails du projet', placeholder: 'Que construisez-vous ?', submit: 'Envoyer le message', reply: 'Vous recevrez une réponse sous un jour ouvré.' },
    footer: { description: 'Développeur web et artiste.', based: 'À Pokhara, au Népal', explore: 'Explorer', connect: 'Réseaux', rights: 'Tous droits réservés.', top: 'Retour en haut' },
  },
}

type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: Copy }
const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('portfolio-language') as Language | null
      if (saved && languages.some(({ code }) => code === saved)) setLanguageState(saved)
    } catch { /* Language switching still works when browser storage is unavailable. */ }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    window.dispatchEvent(new Event('resize'))
  }, [language])

  const setLanguage = (next: Language) => {
    setLanguageState(next)
    try { localStorage.setItem('portfolio-language', next) } catch { /* Keep the current session usable. */ }
  }
  const value = useMemo(() => ({ language, setLanguage, t: copy[language] }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider')
  return value
}
