import { motion } from 'framer-motion';
import hero from '../../assets/images/hero.webp';

/** خلفية واجهة الدخول: مشهد متحرك بتأثير تقريب بطيء */
export function HeroScene() {
  return (
    <div className="hero-bg" aria-hidden="true">
      <motion.img
        src={hero}
        alt=""
        className="hero-img"
        initial={{ scale: 1.08, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="hero-veil" />
    </div>
  );
}
