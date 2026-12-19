// Copies the built site (dist) into XAMPP. Used by:  npm run deploy
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2] || 'C:\\xampp\\htdocs\\oathbox-app';
if (!fs.existsSync(path.dirname(target))) {
  console.error('ERROR: ' + path.dirname(target) + ' not found. Is XAMPP installed in C:\\xampp?');
  process.exit(1);
}
fs.mkdirSync(target, { recursive: true });
fs.cpSync('dist', target, { recursive: true });   // api folder is left untouched
console.log('Copied the site into ' + target);
console.log('Open:  http://localhost/oathbox-app/');
