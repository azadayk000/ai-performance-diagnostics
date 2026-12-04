'use strict';

const VERSION = '4.0';

function parse(text, id, count) {
  let json = text.trim();
  const fenced = json.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) json = fenced[1];

  let response;
  try {
    response = JSON.parse(json);
  } catch {
    return null;
  }

  if (response?.test !== id || !Array.isArray(response.answers) || response.answers.length !== count) {
    return null;
  }
  return response.answers.every(answer => answer === null || Number.isSafeInteger(answer))
    ? response.answers
    : null;
}

function grade(key, answers) {
  const flags = key.map((expected, index) => expected === answers[index]);
  return { parts: flags.filter(Boolean).length, total: key.length, flags };
}

function prompt(test, id) {
  return [
    `AI Diagnostics ${VERSION} • ${id}`,
    'Araç, internet, kod çalıştırma veya dış kaynak kullanma. Kendi muhakemenle çöz.',
    'Her görev iki tam sayı ister.',
    `Yalnızca geçerli bir JSON nesnesi yaz. "test" alanı "${id}" olmalı.`,
    `"answers" alanı, görev sırasıyla a ve b cevaplarını içeren ${test.key.length} öğelik bir dizi olmalı.`,
    'Emin olmadığın cevaplar için null kullan. Açıklama ekleme.',
    '',
    test.prompt,
  ].join('\n');
}

module.exports = { VERSION, parse, grade, prompt };
