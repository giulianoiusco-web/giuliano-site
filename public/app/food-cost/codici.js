/* Food cost SOS Cucina · codice di sblocco (nessuna interfaccia).
   Fino a GRATIS piatti l'app è gratuita; oltre serve un codice, controllato qui sul dispositivo, anche senza rete.
   Nel file ci sono solo le impronte dei codici (SHA-256 accorciato), mai i codici. L'elenco vero resta sul PC di SOS Cucina.
   ATTIVA = false: nessun limite e nessuna traccia del codice nell'app. Si accende solo quando la vendita è aperta. */
(function (g) {
'use strict';
const ATTIVA = false, GRATIS = 5, PAGINA = 'https://soscucina.it/app-food-cost';
const IMPRONTE = '007ed213934fa112 076ddc01539c77a8 08f1d5d48f27bab6 0a9b03677d640112 101ee21787595c51 1086323f6ac117fb 1297b9686c3a8d12 13fdc88edb3e66c7 143157c8b91c71a2 20acd63e5fe35680 27b0737861cc3f16 2ce30e3a6006f040 30e7ca55c24ee8e5 31d740c5dfafb229 32afea1c842fe5bc 3406c11b4bf525e8 3531623015235822 37cc0c737d203c3c 396a013f7922a9eb 3e07e64451993629 3edc63700c88ca6f 42ce59f8217383fc 45600ceffacbf7d7 49b8dc6ef72bde92 4bc5900221e518b6 4dc4307a819fdb29 51e90b7f21b0a1ce 56060812b041772f 5839b44eb9ed5da1 5841dc0921a05dfb 5ac0bae310f19dc8 5be7afb87049b955 5cd491f57694bfbd 5fefbc6a1619ae6a 61914df93072326a 669fdf6bd117e2f1 67d6f16fdcb58dd7 6b13d9880d8ff360 6b2fa1a61618d67a 6da57057d0cb5cb8 6f69d53e5d69b966 705b9f34006bf89a 734fffd70783288d 74626fbeaeb04d39 76b2294c286ab278 7b1fce6370ef5064 7b54e1d4d2840450 7e20a1af00cc896f 81d47f49e861f1a2 87522d51ac5d641d 87a39a1e942611c5 88c45c31db2dcc1a 8c49a1bc85ae5ebf 8e0b7966380687c0 90e86d4df02d6207 910a7c0c420554f2 9284656f7b0addee 9504737c33aa262f 9c37db36e3565e80 9c680b96f03b3476 9d0884f2fb7a4820 a654c3cbd22cf18c a6e88e058b50fc98 a9f619a2bb4b0078 aa3c2b0a1194ebba abd95cab09ff5ea4 aca8a8eeec1a4911 ad97a4bcae04fa65 ade0c1cc4eed2237 b2a1bee3650bb679 b2fd118aaa671c11 b334be9a0af4f82d b88caf465537b693 c681473eb43bf67c c864d684726790e4 c871e4f5a245faf0 c95723b32f9a342e ca2a41eedc5ecc90 cccf8d12f401e8ad cf993236021c33bf d0023273943ab1a9 d0b1eff32f53dc7b d1c03d3bf85d29c0 d84c63161fe91786 d874bcf495fe46b2 d896714b422f717b d8f6153563382449 da3ddb4b61c370a3 da6d89fc1fa1c845 dc323697734632b5 ddfde6203336098a e1ba1d7990ae74e6 e41ad673714ecf11 e4b6d2b0ecb97b3f e601f3de0af803f4 e923f52588d28824 e98f78e392c549f8 f0490f81aa0f127c f04b6b76c2795756 ff15ea9956108f97';
// accetta minuscole, spazi, trattini, tutta la riga dell'email; O e 0, I, L e 1 si confondono: si leggono uguali
function pulisci(t) {
  t = String(t || '').toUpperCase();
  const m = t.match(/\bFC[\s\-–]*([0-9A-Z]{4})[\s\-–]*([0-9A-Z]{4})[\s\-–]*([0-9A-Z]{4})(?![0-9A-Z])/);
  const c = (m ? m[1] + m[2] + m[3] : t.replace(/[^0-9A-Z]/g, '')).replace(/O/g, '0').replace(/[IL]/g, '1');
  return /^[0-9A-Z]{12}$/.test(c) ? c : '';
}
const scrivi = c => c ? 'FC-' + c.match(/.{4}/g).join('-') : '';
// true = buono, false = non è un nostro codice, null = questo browser non può controllarlo
async function valido(t) {
  const c = pulisci(t); if (!c) return false;
  if (!g.crypto || !g.crypto.subtle) return null;
  const h = [...new Uint8Array(await g.crypto.subtle.digest('SHA-256', new TextEncoder().encode('soscucina-foodcost:' + c)))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
  return IMPRONTE.split(' ').includes(h);
}
g.FCCOD = { ATTIVA, GRATIS, PAGINA, pulisci, scrivi, valido };
})(typeof window !== 'undefined' ? window : globalThis);
