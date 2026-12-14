import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { LESSONS, LEVEL_LABEL, QUESTION_TYPE_LABEL } from '../../data';
import type { Question } from '../../data/types';
import { MathText } from '../../components/MathText';
import { shuffle } from '../../lib/random';

const LETTERS = ['أ', 'ب', 'ج', 'د'];

interface Props {
  question: Question;
  /** موضع الخيار المختار وفق ترتيب البيانات الأصلي، أو null قبل الاختيار */
  selected: number | null;
  /** إظهار الإجابة الصحيحة والخاطئة */
  reveal: boolean;
  onSelect: (originalIndex: number) => void;
}

/** بطاقة سؤال بأربعة خيارات مخلوطة الترتيب؛ الخيار صفر في البيانات هو الصحيح */
export function QuestionCard({ question, selected, reveal, onSelect }: Props) {
  const order = useMemo(() => shuffle([0, 1, 2, 3]), [question.id]);
  const lesson = LESSONS[question.lessonId]?.lesson;

  return (
    <motion.div
      key={question.id}
      className="card question-card"
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22 }}
    >
      <div className="row q-chips">
        <span className="chip">{QUESTION_TYPE_LABEL[question.type]}</span>
        <span className="chip chip-pink">{LEVEL_LABEL[question.level]}</span>
        {lesson && <span className="chip q-lesson"><MathText>{lesson.title}</MathText></span>}
      </div>
      <MathText as="div" className="q-prompt">{question.prompt}</MathText>
      <div className="options" role="radiogroup">
        {order.map((originalIndex, position) => {
          const option = question.options[originalIndex];
          const isCorrect = originalIndex === 0;
          const isSelected = selected === originalIndex;
          let state = '';
          if (reveal && isCorrect) state = 'correct';
          else if (reveal && isSelected) state = 'wrong';
          else if (isSelected) state = 'selected';
          return (
            <motion.button
              key={originalIndex}
              className={`option ${state}`}
              onClick={() => onSelect(originalIndex)}
              disabled={reveal}
              role="radio"
              aria-checked={isSelected}
              whileTap={{ scale: 0.98 }}
              animate={state === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : {}}
            >
              <span className="option-letter">{LETTERS[position]}</span>
              <MathText className="option-text">{option.text}</MathText>
              {reveal && isCorrect && <span className="option-mark">✓</span>}
              {reveal && isSelected && !isCorrect && <span className="option-mark">✗</span>}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
