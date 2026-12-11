export default function Home({ onLogin }) {
  const cards = [['Donate Blood', 'Be a hero today'], ['Find Blood', 'For your loved ones'], ['Become a Donor', 'Join our mission'], ['Blood Bank Info', 'Know more']]
  return (
    <div className="home">
      <nav className="nav">
        <div className="logo">Blood Bank <small>Donate Life... Share Life...</small></div>
        <div className="links"><a href="#home">Home</a><a href="#about">About</a><a href="#services">Services</a><a href="#contact">Contact</a>
          <button className="btn" onClick={onLogin}>Login</button></div>
      </nav>
      <section id="home" className="hero">
        <h1>Donate Blood, Save Lives</h1>
        <p>A single drop can make a big difference.</p>
        <button className="btn" onClick={onLogin}>Donate Now</button>
      </section>
      <div className="grid4">{cards.map(([t, s]) => <div key={t} className="card click" onClick={onLogin}><b>{t}</b><span>{s}</span></div>)}</div>
      <section id="about" className="sec"><h2>About Our Blood Bank</h2><p>We are committed to ensure safe, reliable and timely blood supply for those in need.</p></section>
      <section id="services" className="sec"><h2>Services</h2><p>Donor registration and eligibility check. Blood request support for patients and hospitals. Blood donation camps near you.</p></section>
      <section id="contact" className="sec"><h2>Contact Us</h2><p>12, Main Road, Madurai, Tamil Nadu · +91 98765 43210 · help@bloodbank.com</p></section>
      <footer className="foot">© 2026 Blood Bank. Donate Life... Share Life...</footer>
    </div>
  )
}
