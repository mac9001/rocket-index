import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { RocketComparer } from '../components/RocketComparer';

const COMPARE_FAQS = [
  {
    q: 'How do I compare a deep-space probe against an orbital rocket?',
    a: 'Select any two vehicles from the dropdowns. While orbital payload and liftoff thrust apply solely to launch vehicles (showing N/A for probes and rovers), physical height, wet mass, agency, era, launch site, and true-scale height silhouettes update side by side for every pairing.',
  },
  {
    q: 'Why does Saturn V compare differently against Starship?',
    a: 'Saturn V was a fully expendable three-stage kerosene/hydrogen lunar stack reaching 110.6 m and 140 metric tons to LEO. Starship is taller (121.3 m), heavier at liftoff (5,000 t), uses full-flow methalox Raptor engines delivering 74,400 kN of thrust, and targets full rapid reusability.',
  },
];

export function ComparePage() {
  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Head-to-Head Engineering Tool</p>
        <h1>Compare Rockets &amp; Spacecraft</h1>
        <p className="hero-lead">
          Evaluate any two orbital launch vehicles, human spacecraft, space stations, observatories, or planetary
          probes across dimensions, propulsion, orbital lift capacity, reliability, and linear height scale.
        </p>
      </header>

      <RocketComparer />

      <article className="editorial-card">
        <p className="eyebrow">Methodology Note</p>
        <h2>Interpreting Rocket Comparisons Across Eras</h2>
        <p>
          Direct comparisons between 1960s lunar rockets, 1980s winged orbiters, and modern reusable boosters reveal
          fundamental shifts in aerospace engineering priorities. Cold War programs like Saturn V, N1, and Energia
          optimized for peak one-shot mass to Low Earth Orbit and lunar trajectories without regard to hardware recovery
          costs. By contrast, commercial systems such as Falcon 9, Falcon Heavy, New Glenn, Neutron, and Starship trade
          moderate expendable payload penalties for structural landing legs, grid fins, deep throttling margins, and
          thermal protection tiles that bring primary stages home intact.
        </p>
        <p>
          When evaluating launch vehicles side by side, inspect both peak liftoff thrust and orbital transfer drop-off
          from LEO to GTO, TLI, and Mars. Hydrogen-rich upper stages (such as Centaur, DCSS, S-IVB, and Ariane’s Vinci)
          typically lose far less performance on high-energy escape burns than kerosene or hypergolic stages thanks to
          their substantially higher specific impulse. Explore the <Link to="/vehicles/">complete directory</Link> or
          test your exact mission mass inside the <Link to="/">home-page Payload Calculator</Link>.
        </p>
      </article>

      <FaqAccordion heading="Comparison FAQ" items={COMPARE_FAQS} />
    </div>
  );
}
