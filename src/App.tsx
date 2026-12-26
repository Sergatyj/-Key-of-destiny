import MatrixRain from './components/MatrixRain';
import ScrollProgress from './components/ScrollProgress';
import LangSwitch from './components/LangSwitch';
import { useLang } from './lang';
import Landing from './pages/Landing';
import Plan from './pages/Plan';
import PlanPl from './pages/PlanPl';
import PlanUk from './pages/PlanUk';
import Success from './pages/Success';

export default function App() {
  const lang = useLang();
  const path = window.location.pathname.replace(/\/+$/, '');
  return (
    <>
      <MatrixRain />
      <div className="vignette" aria-hidden />
      <ScrollProgress />
      {path !== '/success' && path !== '/plan' ? null : <LangSwitch />}
      {path === '/success' ? <Success /> : path === '/plan' ? lang === 'pl' ? <PlanPl key="pl" /> : lang === 'uk' ? <PlanUk key="uk" /> : <Plan key="ru" /> : <Landing />}
    </>
  );
}
