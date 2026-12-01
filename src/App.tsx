import MatrixRain from './components/MatrixRain';
import ScrollProgress from './components/ScrollProgress';
import Landing from './pages/Landing';
import Success from './pages/Success';

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '');
  return (
    <>
      <MatrixRain />
      <div className="vignette" aria-hidden />
      <ScrollProgress />
      {path === '/success' ? <Success /> : <Landing />}
    </>
  );
}
