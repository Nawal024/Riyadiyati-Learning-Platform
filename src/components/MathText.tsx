import { Fragment, type ReactNode } from 'react';
import { fmt } from '../lib/digits';

/**
 * يعرض نصًا يتضمن صيغًا رياضية مختصرة (انظر data/types.ts):
 *   {أ/ب} كسر   •   س^2 أس   •   س_1 رمز سفلي   •   √{25} جذر
 * وتُحوَّل الأرقام تلقائيًا وفق الإعداد SITE.digits.
 */

type Node =
  | { kind: 'text'; value: string }
  | { kind: 'frac'; num: Node[]; den: Node[] }
  | { kind: 'sup' | 'sub' | 'root' | 'group'; children: Node[] };

/** يعيد موقع القوس المغلق المطابق للقوس المفتوح في الموضع المحدد */
function matchBrace(src: string, start: number): number {
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return i;
  }
  return src.length - 1;
}

/** يقسم النص عند أول فاصل يقع خارج الأقواس */
function splitTopSlash(src: string): [string, string] | null {
  let depth = 0;
  for (let i = 0; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') depth--;
    else if (src[i] === '/' && depth === 0) return [src.slice(0, i), src.slice(i + 1)];
  }
  return null;
}

/** يقرأ محتوى الأس أو الرمز السفلي التالي للعلامة */
function readScript(src: string, i: number): [string, number] {
  if (src[i] === '{') {
    const end = matchBrace(src, i);
    return [src.slice(i + 1, end), end + 1];
  }
  let j = i;
  if (src[j] === '−' || src[j] === '-') j++;
  if (/[0-9]/.test(src[j] ?? '')) {
    while (/[0-9]/.test(src[j] ?? '')) j++;
    return [src.slice(i, j), j];
  }
  return [src.slice(i, i + 1), i + 1];
}

export function parseMath(src: string): Node[] {
  const nodes: Node[] = [];
  let buffer = '';
  const flush = () => {
    if (buffer) nodes.push({ kind: 'text', value: buffer });
    buffer = '';
  };

  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '{') {
      flush();
      const end = matchBrace(src, i);
      const inner = src.slice(i + 1, end);
      const parts = splitTopSlash(inner);
      nodes.push(
        parts
          ? { kind: 'frac', num: parseMath(parts[0].trim()), den: parseMath(parts[1].trim()) }
          : { kind: 'group', children: parseMath(inner) },
      );
      i = end + 1;
    } else if ((ch === '^' || ch === '_') && i + 1 < src.length) {
      flush();
      const [content, next] = readScript(src, i + 1);
      nodes.push({ kind: ch === '^' ? 'sup' : 'sub', children: parseMath(content) });
      i = next;
    } else if (ch === '√' && src[i + 1] === '{') {
      flush();
      const end = matchBrace(src, i + 1);
      nodes.push({ kind: 'root', children: parseMath(src.slice(i + 2, end)) });
      i = end + 1;
    } else {
      buffer += ch;
      i++;
    }
  }
  flush();
  return nodes;
}

function render(nodes: Node[]): ReactNode {
  return nodes.map((node, i) => {
    switch (node.kind) {
      case 'text':
        return <Fragment key={i}>{fmt(node.value)}</Fragment>;
      case 'frac':
        return (
          <span className="frac" key={i}>
            <span className="num">{render(node.num)}</span>
            <span className="den">{render(node.den)}</span>
          </span>
        );
      case 'sup':
        return <sup key={i}>{render(node.children)}</sup>;
      case 'sub':
        return <sub key={i}>{render(node.children)}</sub>;
      case 'root':
        return (
          <span className="root" key={i}>
            <span className="sign">√</span>
            <span className="radicand">{render(node.children)}</span>
          </span>
        );
      default:
        // الأقواس التي لا تحتوي فاصلًا تُعرض كما هي
        return <Fragment key={i}>{'{'}{render(node.children)}{'}'}</Fragment>;
    }
  });
}

interface Props {
  children: string;
  className?: string;
  as?: 'span' | 'div' | 'p';
}

export function MathText({ children, className, as: Tag = 'span' }: Props) {
  return <Tag className={['math', className].filter(Boolean).join(' ')}>{render(parseMath(children))}</Tag>;
}
