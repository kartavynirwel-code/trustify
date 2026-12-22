import Story from "@/components/Story";
import Services from "@/components/Services";
export default function About() {
  return (
    <section className="inner biography">
      <div className="wrap">
        <small>About Trustify</small>
        <h1>Meet Rishab sareen</h1>
      </div>
      <Story />
      <div className="wrap">
        <h2>Explore insurance</h2>
        <Services />
      </div>
    </section>
  );
}
