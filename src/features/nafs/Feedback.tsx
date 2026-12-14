import { motion } from 'framer-motion';
import { MISCONCEPTIONS } from '../../data/misconceptions';
import type { Question } from '../../data/types';
import { MathText } from '../../components/MathText';
import { Icon3D } from '../../components/Icon3D';

interface Props {
  question: Question;
  selected: number;
  willRetry: boolean;
  onNext: () => void;
  isLast: boolean;
}

/** تغذية راجعة فورية تعرض نتيجة الإجابة وشرحها */
export function Feedback({ question, selected, willRetry, onNext, isLast }: Props) {
  const correct = selected === 0;
  const misconception = MISCONCEPTIONS[question.options[selected]?.misconception ?? ''];

  return (
    <motion.div
      className={`feedback ${correct ? 'is-correct' : 'is-wrong'}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
    >
      <h3 className="feedback-title">
        <Icon3D name={correct ? 'party' : 'bulb'} size={48} />
        {correct ? 'أحسنتِ! إجابة رائعة، أنتِ تقتربين من القمة' : 'محاولة جميلة! لنكتشف معًا الإجابة الصحيحة'}
      </h3>

      {!correct && misconception && (
        <div className="diagnosis">
          <span className="diagnosis-tag"><Icon3D name="magnifier" size={24} />التشخيص</span>
          <strong>{misconception.title}</strong>
          <MathText as="p">{misconception.fix}</MathText>
        </div>
      )}

      <div className="why">
        <strong>لماذا هذه الإجابة صحيحة؟</strong>
        <MathText as="p">{question.explanation}</MathText>
      </div>

      {willRetry && <p className="small muted">↺ سيرجع لك هذا السؤال في آخر الجلسة لتجربي مرة ثانية.</p>}

      <button className="btn btn-primary btn-lg btn-block" onClick={onNext} autoFocus>
        {isLast ? 'أظهري النتيجة' : 'السؤال التالي ←'}
      </button>
    </motion.div>
  );
}
