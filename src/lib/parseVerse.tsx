import React from "react";

type VerseText = string | null | undefined;

export const parseVerse = (text: VerseText): React.ReactNode => {
  if (!text) return null;

  // 🔥 1. Convertir saltos
  let normalized = text
    .replace(/\\par/g, "\n")
    .replace(/\\N/g, "\n");

  // 🔥 2. Detectar bloque completo {\i ...}
  const fullMatch = normalized.match(/^\{\\([ibu]+)\s?([\s\S]*?)\}$/);

  if (fullMatch) {
    const styles = fullMatch[1];
    const content = fullMatch[2];

    return applyStyles(styles, content);
  }

  // 🔥 3. Si no es bloque completo, procesar normal
  return normalized.split("\n").map((line, i) => (
    <React.Fragment key={i}>
      {parseInline(line)}
      {i < normalized.split("\n").length - 1 && <br />}
    </React.Fragment>
  ));
};

/**
 * Aplica estilos (i, b, u)
 */
const applyStyles = (styles: string, content: string): React.ReactNode => {
  let node: React.ReactNode = content;

  if (styles.includes("i")) node = <em>{node}</em>;
  if (styles.includes("b")) node = <strong>{node}</strong>;
  if (styles.includes("u")) node = <u>{node}</u>;
  if (styles.includes("cf6")) node = <em><strong>{node}</strong></em>;

  return node;
};

/**
 * Parser inline por si hay mezclas
 */
const parseInline = (text: string): React.ReactNode[] => {
  const regex = /\{\\([ibucf6]+)\s?([\s\S]*?)\}/g;

  const elements: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    const styles = match[1];
    const content = match[2];

    if (match.index > lastIndex) {
      elements.push(text.slice(lastIndex, match.index));
    }

    elements.push(
      <React.Fragment key={key++}>
        {applyStyles(styles, content)}
      </React.Fragment>
    );

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    elements.push(text.slice(lastIndex));
  }

  return elements;
};