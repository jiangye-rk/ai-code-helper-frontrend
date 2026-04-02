const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const deps = {
  vue: 'https://unpkg.com/vue@3.4.21/dist/vue.esm-browser.js',
  axios: 'https://unpkg.com/axios@1.6.8/dist/esm/axios.js'
};

const nodeModulesDir = path.join(__dirname, 'node_modules');

// 创建目录
if (!fs.existsSync(nodeModulesDir)) {
  fs.mkdirSync(nodeModulesDir, { recursive: true });
}

// 下载文件的函数
function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // 重定向
        downloadFile(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(`Downloaded: ${path.basename(dest)}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function main() {
  console.log('Installing dependencies manually...\n');

  // 创建 vue 目录
  const vueDir = path.join(nodeModulesDir, 'vue');
  if (!fs.existsSync(vueDir)) {
    fs.mkdirSync(vueDir, { recursive: true });
  }

  // 下载 Vue
  await downloadFile(deps.vue, path.join(vueDir, 'dist', 'vue.esm-browser.js'));

  // 创建 axios 目录
  const axiosDir = path.join(nodeModulesDir, 'axios');
  if (!fs.existsSync(axiosDir)) {
    fs.mkdirSync(axiosDir, { recursive: true });
  }

  // 下载 Axios
  await downloadFile(deps.axios, path.join(axiosDir, 'index.js'));

  console.log('\nDependencies installed successfully!');
  console.log('\nYou can now run the CDN version by opening index-cdn.html in your browser.');
}

main().catch(console.error);
