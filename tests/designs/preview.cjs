const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const site = path.resolve(__dirname,process.env.DEMO ? '../artifacts/demo' : '../../_site');
http.createServer((req,res)=>{
  const url = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const preview = url.startsWith('/ideas/');
  const root = preview ? __dirname : site;
  const target = path.resolve(root,'.'+(preview ? url.slice(6) : url));
  const file = [target,path.join(target,'index.html'),target+'.html'].find(f=>f.startsWith(root+path.sep) && fs.existsSync(f) && fs.statSync(f).isFile());
  const type = file && ({html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',ipynb:'application/x-ipynb+json',json:'application/json',ico:'image/x-icon'})[path.extname(file).slice(1)];
  if(!type) return res.writeHead(404).end();
  res.setHeader('Content-Type',type);
  if ((process.env.CONTROLS || process.env.MONO || process.env.INK) && !preview && type.startsWith('text/html')) {
    const styles = process.env.INK ? ['controls','mono','ink'] : process.env.MONO ? ['controls','mono'] : ['controls'];
    const links = styles.map(name => `<link rel="stylesheet" href="/ideas/${name}.css">`).join('');
    return res.end(fs.readFileSync(file,'utf8').replace('</head>', links+'</head>').replace('/preview/assets/js/orb.js', process.env.INK ? '/ideas/ink.js' : '/preview/assets/js/orb.js'));
  }
  fs.createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT || 4029),'127.0.0.1');
