const en = {
  difference: 'First difference in output',
  title: 'ESP pseudocode', editor: 'Algorithm editor', run: 'Run', test: 'Test', enter: 'Enter',
  examples: ['Sum', 'Discount', 'Factorial', 'New program'], choose: 'Program', reset: 'Restore example',
  intro: 'Run the program and enter each value when prompted. Edit the code or choose another example.',
  confirm: 'Replace your code and tests with the original example?', completed: 'Completed', running: 'Running…', testing: 'Checking tests…',
  failed: 'The interpreter could not start. Reload this page and try again.', timeout: 'Stopped after the time limit.',
  line: 'Line', column: 'column', steps: 'steps', variables: 'Variables', omitted: 'Variable snapshot omitted due to size.',
  tests: 'Test cases', add: 'Add case', remove: 'Remove case', inputs: 'Inputs', exact: 'Expected output',
  help: 'One input per line. Each Afficher starts a new output line. Only printed values are checked. The last line break is optional.',
  locate: 'Go to code', details: 'Technical details', missingValue: 'Add a line for',
  skipped: 'Skipped', missing: 'More input needed', mismatch: 'Different output', failedCount: 'Failed',
  types: { entier: 'integer', reel: 'real', chaine: 'string', booleen: 'boolean', caractere: 'character' },
}
const fr: typeof en = {
  difference: 'Premier écart dans la sortie',
  title: 'Algorithmes ESP', editor: 'Éditeur d’algorithmes', run: 'Exécuter', test: 'Tester', enter: 'Entrer',
  examples: ['Somme', 'Réduction', 'Factorielle', 'Nouveau programme'], choose: 'Programme', reset: 'Restaurer l’exemple',
  intro: 'Exécute le programme et saisis les valeurs demandées. Modifie le code ou choisis un autre exemple.',
  confirm: 'Remplacer ton code et tes tests par l’exemple d’origine ?', completed: 'Terminé', running: 'Exécution…', testing: 'Vérification des tests…',
  failed: 'Impossible de démarrer l’interpréteur. Recharge la page et réessaie.', timeout: 'Arrêt après dépassement du délai.',
  line: 'Ligne', column: 'colonne', steps: 'étapes', variables: 'Variables', omitted: 'État des variables omis (limite de taille).',
  tests: 'Cas de test', add: 'Ajouter un cas', remove: 'Supprimer ce cas', inputs: 'Entrées', exact: 'Sortie attendue',
  help: 'Une saisie par ligne. Chaque Afficher produit sa propre ligne. Seules les valeurs affichées sont vérifiées. Le dernier retour à la ligne est facultatif.',
  locate: 'Voir dans le code', details: 'Détails techniques', missingValue: 'Ajoute une ligne pour',
  skipped: 'Ignorés', missing: 'Entrées insuffisantes', mismatch: 'Sortie différente', failedCount: 'Échecs',
  types: { entier: 'entier', reel: 'réel', chaine: 'chaîne', booleen: 'booléen', caractere: 'caractère' },
}
export const espCopy = { en, fr }
