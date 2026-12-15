import { useLenis } from "./hooks/useLenis";
import { Header } from "./sections/Header";
import { Overview } from "./sections/Overview";
import { Deadlock } from "./sections/Deadlock";
import { Design } from "./sections/Design";
import { Implementation } from "./sections/Implementation";
import { Correctness } from "./sections/Correctness";
import { Simulator } from "./sections/Simulator";
import { Playground } from "./sections/Playground";
import { Experiments } from "./sections/Experiments";
import { ResultsSection } from "./sections/ResultsSection";
import { RealData } from "./sections/RealData";
import { Answers } from "./sections/Answers";
import { Footer } from "./sections/Footer";
import { Rail } from "./components/Rail";

export default function App() {
  useLenis();
  return (
    <>
      <Rail />
      <Header />
      <main>
        <Overview />
        <Deadlock />
        <Design />
        <Implementation />
        <Correctness />
        <Simulator />
        <Playground />
        <Experiments />
        <ResultsSection />
        <RealData />
        <Answers />
      </main>
      <Footer />
    </>
  );
}
