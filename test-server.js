const path = require('path');
const fs = require('fs');

const filesDir = path.join(__dirname, 'files');
const slicesDir = path.join(filesDir, 'slices');
const testFile = path.join(slicesDir, 'bld_001.pwmb');

console.log('Current directory:', __dirname);
console.log('Files directory:', filesDir);
console.log('Files directory exists?', fs.existsSync(filesDir));
console.log('Slices directory:', slicesDir);
console.log('Slices directory exists?', fs.existsSync(slicesDir));
console.log('Test file:', testFile);
console.log('Test file exists?', fs.existsSync(testFile));

if (fs.existsSync(slicesDir)) {
  console.log('Contents of slices:', fs.readdirSync(slicesDir));
}