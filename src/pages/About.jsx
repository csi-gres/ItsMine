const values = [
  {
    label: 'Technical Skills',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3a6.5 6.5 0 0 0-3.8 11.8c.8.6 1.3 1.4 1.3 2.2h5c0-.8.5-1.6 1.3-2.2A6.5 6.5 0 0 0 12 3Z" />
        <path d="M9.5 20h5M10 17h4M12 1v1M4.2 4.2l1.4 1.4M1 11h2M19.8 4.2l-1.4 1.4M21 11h2" />
      </svg>
    ),
  },
  {
    label: 'Innovation',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 5h16v11H4zM8 20h8M12 16v4M8 9l2.5 2.5L16 7" />
      </svg>
    ),
  },
  {
    label: 'Collaboration',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19v-1.3A4.7 4.7 0 0 1 8.2 13h1.6a4.7 4.7 0 0 1 4.7 4.7V19M16 5.2a3 3 0 0 1 0 5.6M17 13h.8a3.7 3.7 0 0 1 3.7 3.7V19" />
      </svg>
    ),
  },
  {
    label: 'Professional Growth',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
      </svg>
    ),
  },
];

const missions = [
  'To provide a platform for students to explore and learn emerging technologies.',
  'To encourage innovation, creativity, and technical excellence.',
  'To bridge the gap between academic knowledge and industry requirements.',
  'To promote collaboration, teamwork, and knowledge sharing.',
  'To develop leadership, communication, and professional skills among students.',
  'To create opportunities for students through workshops, hackathons, seminars, and technical events.',
];

const objectives = [
  ['Technical Excellence', "Enhance students' technical knowledge through workshops, coding competitions, and hands-on sessions."],
  ['Innovation and Creativity', 'Encourage students to develop innovative ideas and implement real-world solutions.'],
  ['Industry Readiness', 'Expose students to industry trends, emerging technologies, and practical applications.'],
  ['Research and Development', 'Promote research activities, technical paper presentations, and project development.'],
  ['Leadership Development', 'Provide opportunities to organize events, manage teams, and develop leadership qualities.'],
  ['Community Building', 'Build a collaborative environment where students share knowledge and learn from one another.'],
  ['Professional Growth', 'Improve communication, problem-solving, teamwork, and interpersonal skills.'],
  ['Technology Awareness', 'Create awareness about advancements in Artificial Intelligence, Machine Learning, Cybersecurity, Cloud Computing, Web Development, and other emerging domains.'],
];

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m5 10 3.2 3.2L15.5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function About() {
  return (
    <div className="about-page">
      <header className="about-hero">
        <div className="container">
          <div className="about-kicker">About CSI GRIET</div>
          <h1>Building tomorrow&apos;s technology leaders</h1>
          <p className="about-hero-lede">
            A student-driven chapter of the Computer Society of India at GRIET, Hyderabad.
          </p>
        </div>
      </header>

      <section className="about-block about-who" aria-labelledby="about-who-title">
        <div className="container about-split">
          <div className="about-split-head">
            <div className="about-label">Who We Are</div>
            <h2 id="about-who-title">A community for learning, creating, and leading.</h2>
          </div>
          <div className="about-split-body">
            <p className="about-lead">
              CSI GRIET is a student-driven technical community that aims to develop students&apos; technical knowledge,
              practical skills, leadership qualities, and professional abilities through various technical activities
              and collaborative learning.
            </p>
            <ul className="about-values" aria-label="What we build together">
              {values.map((value) => (
                <li className="about-value" key={value.label}>
                  <span className="about-value-icon" aria-hidden="true">{value.icon}</span>
                  <span>{value.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="about-vision" aria-labelledby="about-vision-title">
        <div className="container">
          <div className="about-label about-label-light">Our Vision</div>
          <h2 id="about-vision-title">
            To create a technically empowered community of innovative, skilled, and responsible students who become
            future technology leaders and contribute to society through technological advancements.
          </h2>
        </div>
      </section>

      <section className="about-block about-mission" aria-labelledby="about-mission-title">
        <div className="container about-split">
          <div className="about-split-head">
            <div className="about-label">Our Mission</div>
            <h2 id="about-mission-title">Creating opportunities to grow.</h2>
          </div>
          <ul className="about-mission-list">
            {missions.map((mission) => (
              <li key={mission}>
                <span className="about-check"><CheckIcon /></span>
                <span>{mission}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about-block about-objectives" aria-labelledby="about-objectives-title">
        <div className="container">
          <div className="about-objectives-head">
            <div className="about-label">Our Objectives</div>
            <h2 id="about-objectives-title">What we work toward.</h2>
          </div>
          <ol className="about-objectives-grid">
            {objectives.map(([title, description], index) => (
              <li className="about-objective" key={title}>
                <span className="about-objective-number">{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
