// Lecture des couleurs d'un produit, partagée par la boutique et l'administration :
// ce que l'administration affiche est exactement ce que le client pourra choisir.
(() => {
  const plain = (value = '') => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const hex = { noir:'#171717', blanc:'#f6f4ef', gris:'#8b9097', argent:'#c3c8ce', graphite:'#50545b', beige:'#d8c6a5', creme:'#efe6d2', camel:'#b98a56', marron:'#6b4a33', bleu:'#2f5f9e', marine:'#16294b', nuit:'#1a2238', ciel:'#8fbcdc', turquoise:'#3aa6a6', vert:'#4c6444', kaki:'#6f7053', rouge:'#b3262b', bordeaux:'#6a1f2e', orange:'#e0762f', jaune:'#e6c04a', rose:'#dc9fb0', violet:'#6d4f8f' };
  const spelling = { baige:'beige', baije:'beige', beije:'beige', creme:'crème', rouje:'rouge', blanche:'blanc', noire:'noir', grise:'gris', verte:'vert', bleue:'bleu', maron:'marron', fonce:'foncé' };
  const blues = new Set(['marine', 'nuit', 'ciel']);
  const details = new Set(['clair', 'fonce', 'cuir', 'daim', 'mat', 'pastel', 'fluo']);

  // Couleurs proposées en un geste dans l'administration.
  const common = ['Noir', 'Blanc', 'Gris', 'Beige', 'Marron', 'Bleu', 'Bleu marine', 'Bleu ciel', 'Vert', 'Kaki', 'Rouge', 'Bordeaux', 'Orange', 'Jaune', 'Rose', 'Violet'];

  const capitalize = text => text && text[0].toUpperCase() + text.slice(1);

  // « noir bleu marine » donne [[noir], [bleu, marine]] : « marine » ou « cuir »
  // précisent la couleur qui les précède au lieu d'en ajouter une.
  function read(text) {
    const colors = [];
    let unknown = false;
    for (const typed of text.split(/[\s'’-]+/).filter(Boolean)) {
      const word = spelling[plain(typed)] || typed.toLowerCase(), key = plain(word), last = colors.at(-1);
      if (last && (details.has(key) || (last[0] === 'bleu' && blues.has(key)))) last.push(word);
      else if (hex[key]) colors.push([word]);
      else unknown = true;
    }
    return { colors, unknown };
  }
  const label = words => capitalize(words.join(' '));

  // Les virgules, points, doubles espaces, « + », « & » et « et » séparent les
  // choix : sur téléphone, deux espaces tapés de suite deviennent un point.
  const separators = /[,،;.+&|•\n]|['’](?=\s|$)|\s+-\s+|\s{2,}|\s+(?:et|ou)\s+/i;

  // « Noir gris vert » seul désigne trois choix ; « Noir / Gris » en reste un,
  // tout comme « Noir gris » au milieu d'une liste déjà séparée.
  function split(values) {
    const parts = (Array.isArray(values) ? values : [values])
      .flatMap(value => String(value ?? '').replace(/\s*\/\s*/g, '/').split(separators))
      .map(part => part.replace(/^[\s/'’*-]+|[\s/'’*-]+$/g, ''))
      .filter(Boolean);
    const choices = parts.flatMap(part => {
      const tones = part.split('/').filter(Boolean).map(tone => ({ tone, ...read(tone) }));
      if (tones.length > 1) return tones.map(({ tone, colors, unknown }) => unknown ? capitalize(tone) : colors.map(label).join(' ')).join(' / ');
      const { colors, unknown } = tones[0];
      if (unknown) return capitalize(part);
      return colors.length === 2 && parts.length > 1 ? colors.map(label).join(' / ') : colors.map(label);
    });
    const seen = new Set();
    return choices.filter(choice => !seen.has(plain(choice)) && seen.add(plain(choice)));
  }

  const mix = (color, target, amount) => `#${[1, 3, 5].map(at => Math.round(parseInt(color.slice(at, at + 2), 16) * (1 - amount) + target * amount).toString(16).padStart(2, '0')).join('')}`;
  function tone(words) {
    const keys = words.map(plain), base = hex[keys.find(key => blues.has(key)) || keys[0]];
    return keys.includes('clair') || keys.includes('pastel') ? mix(base, 255, .4) : keys.includes('fonce') ? mix(base, 0, .4) : base;
  }
  // Fond CSS de la pastille, vide quand la couleur n'est pas reconnue.
  function swatch(name) {
    const tones = String(name).split('/').flatMap(part => read(part).colors).map(tone);
    if (!tones.length) return '';
    return tones.length === 1 ? tones[0] : `linear-gradient(135deg, ${tones[0]} 50%, ${tones[1]} 50%)`;
  }

  window.ModaColors = { common, plain, split, swatch };
})();
