const FEATURES = [
  ["Three strengths", "Play Stockfish on easy, medium or hard, with 5, 10 or 15 minutes each."],
  ["Game analysis", "Step through any saved game. Stockfish marks mistakes and shows the better move."],
  ["Leaderboard", "A win earns 10, 20 or 30 points by strength. A draw earns half."],
  ["Progress", "Your profile tracks score, streaks and the days you played."],
];
const TEAM = [
  ["Aprajita Kumari", "Backend Developer"],
  ["Roshni Kumari", "Frontend Developer"],
  ["Sakshi Kumari", "Game Developer"],
  ["Ayush Kumar Singh", "Full Stack Developer"],
  ["Prince Kumar", "Designer"],
  ["Gobind Kumar", "QA Tester"],
];

const List = ({ title, items, columns }) => (
  <section className="mt-14">
    <h2 className="font-title text-4xl mb-5">{title}</h2>
    <dl className={`grid gap-4 stagger ${columns}`}>
      {items.map(([name, text]) => (
        <div key={name} className="panel panel-lift p-5">
          <dt className="font-medium">{name}</dt>
          <dd className="text-soft mt-1">{text}</dd>
        </div>
      ))}
    </dl>
  </section>
);

const About = () => (
  <div className="page max-w-4xl">
    <h1 className="title-red">About KnightMare</h1>
    <p className="mt-4 text-lg text-soft max-w-2xl">Our mission is to make chess accessible, engaging and fun for everyone, from beginners to advanced players. Step into the world of KnightMare, where strategy meets darkness.</p>
    <List title="What you can do" items={FEATURES} columns="sm:grid-cols-2" />
    <List title="The team" items={TEAM} columns="sm:grid-cols-2 lg:grid-cols-3" />
  </div>
);

export default About;
