import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import StyledComponentsRegistry from "@/lib/registry";

const poppins = localFont({
  src: [
    { path: "../fonts/Poppins-Light.ttf", weight: "300", style: "normal" },
    { path: "../fonts/Poppins-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Poppins-Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/Poppins-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "Keep Clin | Aplicativo demonstrativo",
  description:
    "Demonstração do aplicativo da Keep Clin: painel com 12 indicadores, pacientes, agenda, atendimento e vendas no WhatsApp, financeiro, prontuários e mais.",
  icons: { icon: `${base}/icon.svg` },
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: "#F8F3F0",
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};


// Recursos que o Safari de iPhones mais antigos (iOS 12 a 17) ainda não tem.
// Roda antes de qualquer outro script e é escrito em JavaScript antigo (ES5) de propósito.
const POLYFILLS = `(function(){
try{
var d=function(o,k,v){if(!o[k])Object.defineProperty(o,k,{value:v,configurable:true,writable:true})};
if(typeof globalThis==='undefined'){window.globalThis=window}
d(Array.prototype,'at',function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return this[n]});
d(String.prototype,'at',function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return this.charAt(n)});
d(Object,'hasOwn',function(o,k){return Object.prototype.hasOwnProperty.call(o,k)});
d(Object,'fromEntries',function(it){var o={};for(var e of it)o[e[0]]=e[1];return o});
d(String.prototype,'replaceAll',function(a,b){return a instanceof RegExp?this.replace(a,b):this.split(a).join(b)});
d(Array.prototype,'findLast',function(f,t){for(var i=this.length-1;i>=0;i--)if(f.call(t,this[i],i,this))return this[i]});
d(Array.prototype,'findLastIndex',function(f,t){for(var i=this.length-1;i>=0;i--)if(f.call(t,this[i],i,this))return i;return -1});
d(Array.prototype,'flat',function(n){n=n===undefined?1:n;return n<1?this.slice():this.reduce(function(a,x){return a.concat(Array.isArray(x)?x.flat(n-1):x)},[])});
d(Array.prototype,'flatMap',function(f,t){return this.map(f,t).flat()});
if(typeof Promise!=='undefined'){
d(Promise,'withResolvers',function(){var r,j,p=new Promise(function(a,b){r=a;j=b});return{promise:p,resolve:r,reject:j}});
d(Promise,'allSettled',function(a){return Promise.all(Array.from(a).map(function(x){return Promise.resolve(x).then(function(v){return{status:'fulfilled',value:v}},function(e){return{status:'rejected',reason:e}})}))});
}
if(typeof structuredClone==='undefined'){window.structuredClone=function(v){return JSON.parse(JSON.stringify(v))}}
if(typeof queueMicrotask==='undefined'){window.queueMicrotask=function(f){Promise.resolve().then(f)}}
}catch(e){}
// Se o aplicativo não iniciar em 8 segundos, avisa em vez de deixar a tela "morta".
setTimeout(function(){
if(window.__kcReady)return;
var b=document.createElement('div');
b.setAttribute('role','alert');
b.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;padding:14px 16px;border-radius:14px;background:#24152F;color:#fff;font:600 14px/1.4 system-ui,-apple-system,sans-serif;text-align:center';
b.textContent='Não foi possível carregar o aplicativo neste navegador. Atualize o iOS/Safari ou abra no Chrome e tente novamente.';
document.body.appendChild(b);
},8000);
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={poppins.variable}>
      <head>
        <meta name="supported-color-schemes" content="light dark" />
        <meta name="darkreader-lock" />
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: POLYFILLS }} />
      </head>
      <body>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  );
}
